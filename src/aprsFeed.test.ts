import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AprsIsPacket } from "./types";

// The backend's feed events, by name, as the store listens for them.
const handlers = new Map<string, (e: { payload: unknown }) => void>();
vi.mock("@tauri-apps/api/event", () => ({
  listen: vi.fn(async (name: string, fn: (e: { payload: unknown }) => void) => {
    handlers.set(name, fn);
    return () => handlers.delete(name);
  }),
}));
vi.mock("./api", () => ({
  startAprsIsStream: vi.fn(async () => {}),
  stopAprsIsStream: vi.fn(async () => {}),
  setWorkOffline: vi.fn(async () => {}),
}));

import * as api from "./api";
import {
  MAX_PACKETS,
  ROLLING_WINDOW_MS,
  getAprsFeed,
  initAprsFeed,
  pruneAprsFeed,
  resetAprsFeed,
  startAprsFeed,
  stopAprsFeed,
} from "./aprsFeed";
import { initWorkOffline, setWorkOffline } from "./workOffline";

const packet = (source: string, receivedAt = new Date().toISOString()): AprsIsPacket => ({
  source,
  dest: "APRS",
  path: "",
  raw: "",
  lat: null,
  lon: null,
  comment: null,
  symbol: null,
  received_at: receivedAt,
});

const emit = (name: string, payload: unknown) => handlers.get(name)?.({ payload });

beforeEach(async () => {
  vi.clearAllMocks();
  initWorkOffline(false);
  resetAprsFeed();
  initAprsFeed();
  // listen() resolves asynchronously.
  await Promise.resolve();
});

afterEach(() => resetAprsFeed());

describe("the APRS feed outside its tab", () => {
  it("keeps running and collecting packets with no view attached (APRSIS-031)", async () => {
    await startAprsFeed("W0LAB", 28.5, -81.4, 75);
    emit("aprs-is-packet", packet("K4ABC"));
    emit("aprs-is-packet", packet("N4XYZ"));

    expect(getAprsFeed().streaming).toBe(true);
    expect(getAprsFeed().packets.map((p) => p.source)).toEqual(["N4XYZ", "K4ABC"]);
    expect(api.stopAprsIsStream).not.toHaveBeenCalled();
  });

  it("stops only when asked (APRSIS-030)", async () => {
    await startAprsFeed("W0LAB", 28.5, -81.4, 75);
    await stopAprsFeed();
    expect(api.stopAprsIsStream).toHaveBeenCalledOnce();
    expect(getAprsFeed().streaming).toBe(false);
    // A packet still in flight from the stopped feed isn't added.
    emit("aprs-is-packet", packet("K4ABC"));
    expect(getAprsFeed().packets).toEqual([]);
  });

  it("starts each feed fresh (APRSIS-032)", async () => {
    await startAprsFeed("W0LAB", 28.5, -81.4, 75);
    emit("aprs-is-packet", packet("K4ABC"));
    await startAprsFeed("W0LAB", 30, -85, 25);
    expect(getAprsFeed().packets).toEqual([]);
    expect(api.startAprsIsStream).toHaveBeenLastCalledWith("W0LAB", 30, -85, 25);
  });

  it("reports a refused start rather than showing live (APRSIS-013)", async () => {
    vi.mocked(api.startAprsIsStream).mockRejectedValueOnce("login rejected");
    await startAprsFeed("W0LAB", 28.5, -81.4, 75);
    expect(getAprsFeed()).toMatchObject({ streaming: false, starting: false, error: "login rejected" });
  });

  it("reports a connection ending on its own (APRSIS-014)", async () => {
    await startAprsFeed("W0LAB", 28.5, -81.4, 75);
    emit("aprs-is-stream-ended", "APRS-IS closed the connection");
    expect(getAprsFeed()).toMatchObject({ streaming: false, error: "APRS-IS closed the connection" });
  });

  it("shows stopped when the operator goes to work offline (APRSIS-034, UX-023)", async () => {
    await startAprsFeed("W0LAB", 28.5, -81.4, 75);
    await setWorkOffline(true);
    expect(getAprsFeed().streaming).toBe(false);
    expect(getAprsFeed().error).toMatch(/working offline/);
  });

  it("keeps the last 30 minutes, at most MAX_PACKETS (APRSIS-021, APRSIS-024)", async () => {
    await startAprsFeed("W0LAB", 28.5, -81.4, 75);
    const now = Date.now();
    emit("aprs-is-packet", packet("OLD", new Date(now - ROLLING_WINDOW_MS - 60_000).toISOString()));
    emit("aprs-is-packet", packet("NEW", new Date(now).toISOString()));
    pruneAprsFeed(now);
    expect(getAprsFeed().packets.map((p) => p.source)).toEqual(["NEW"]);

    for (let i = 0; i < MAX_PACKETS + 10; i++) emit("aprs-is-packet", packet(`C${i}`));
    expect(getAprsFeed().packets).toHaveLength(MAX_PACKETS);
  });
});
