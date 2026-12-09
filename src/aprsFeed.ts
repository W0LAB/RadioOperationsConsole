import { useSyncExternalStore } from "react";
import { listen } from "@tauri-apps/api/event";
import * as api from "./api";
import type { AprsIsPacket } from "./types";
import { isWorkingOffline, subscribeWorkOffline } from "./workOffline";

/**
 * The live APRS-IS feed, held for the whole app rather than by the APRS tab,
 * so a feed keeps running — and keeps what it has heard — while the operator
 * works in other tabs (APRSIS-031). It stops only when the operator stops it,
 * starts another (APRSIS-032), goes to work offline (UX-023), or the
 * connection ends on its own (APRSIS-014), or when the app closes.
 */
export interface AprsFeedState {
  streaming: boolean;
  starting: boolean;
  error: string | null;
  /** Newest first: the last 30 minutes, at most MAX_PACKETS (APRSIS-021, APRSIS-024). */
  packets: AprsIsPacket[];
}

export const ROLLING_WINDOW_MS = 30 * 60 * 1000;
export const MAX_PACKETS = 500;
const PRUNE_INTERVAL_MS = 30_000;

const IDLE: AprsFeedState = { streaming: false, starting: false, error: null, packets: [] };

let state: AprsFeedState = IDLE;
const listeners = new Set<() => void>();
let started = false;
/** Undoes initAprsFeed, for tests. */
let teardown: (() => void)[] = [];

function setState(patch: Partial<AprsFeedState>) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
}

function withinWindow(packet: AprsIsPacket, cutoffMs: number): boolean {
  const t = Date.parse(packet.received_at);
  return Number.isNaN(t) || t >= cutoffMs;
}

/** Drops packets older than the rolling window. */
export function pruneAprsFeed(nowMs = Date.now()) {
  const cutoff = nowMs - ROLLING_WINDOW_MS;
  const kept = state.packets.filter((p) => withinWindow(p, cutoff));
  if (kept.length !== state.packets.length) setState({ packets: kept });
}

/**
 * Listens for the backend's feed events for the life of the app. Called once
 * at startup, before any feed can be started: Tauri doesn't queue events for
 * a listener that registers late, so packets arriving the instant the login
 * succeeds would otherwise be lost.
 */
export function initAprsFeed() {
  if (started) return;
  started = true;

  const keep = (p: Promise<() => void>) => p.then((fn) => (started ? teardown.push(fn) : fn()));

  keep(listen<AprsIsPacket>("aprs-is-packet", (event) => {
    // A packet still in flight from a feed just stopped isn't shown.
    if (!state.streaming && !state.starting) return;
    const next = [event.payload, ...state.packets];
    setState({ packets: next.length > MAX_PACKETS ? next.slice(0, MAX_PACKETS) : next });
  }));

  keep(listen<string>("aprs-is-stream-ended", (event) => {
    setState({ streaming: false, error: event.payload });
  }));

  // The backend stops the feed on going offline without announcing it.
  teardown.push(
    subscribeWorkOffline(() => {
      if (isWorkingOffline() && state.streaming) {
        setState({ streaming: false, error: "Stopped — you're working offline." });
      }
    })
  );

  // Keeps the window rolling even when nothing new has arrived to trim it.
  const timer = setInterval(() => pruneAprsFeed(), PRUNE_INTERVAL_MS);
  teardown.push(() => clearInterval(timer));
}

export async function startAprsFeed(callSign: string, lat: number, lon: number, radiusKm: number): Promise<void> {
  if (state.starting) return;
  setState({ starting: true, streaming: false, error: null, packets: [] });
  try {
    await api.startAprsIsStream(callSign, lat, lon, radiusKm);
    setState({ starting: false, streaming: true });
  } catch (e) {
    setState({ starting: false, error: String(e) });
  }
}

export async function stopAprsFeed(): Promise<void> {
  setState({ streaming: false });
  try {
    await api.stopAprsIsStream();
  } catch {
    // Best-effort — nothing useful to show the user for a stop failing.
  }
}

export function getAprsFeed(): AprsFeedState {
  return state;
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useAprsFeed(): AprsFeedState {
  return useSyncExternalStore(subscribe, getAprsFeed);
}

/** For tests. */
export function resetAprsFeed() {
  started = false;
  teardown.forEach((fn) => fn());
  teardown = [];
  state = IDLE;
  listeners.forEach((fn) => fn());
}
