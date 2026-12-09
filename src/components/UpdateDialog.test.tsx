import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../api", () => ({
  checkForUpdate: vi.fn(),
  downloadUpdate: vi.fn(),
  openUpdateInstaller: vi.fn(),
}));
vi.mock("@tauri-apps/api/event", () => ({ listen: vi.fn(async () => () => {}) }));

import * as api from "../api";
import { checkForUpdate, resetUpdateState } from "../updates";
import UpdateDialog from "./UpdateDialog";

const UPDATE = {
  version: "2.12.0",
  current_version: "2.11.1",
  notes: "New: a user manual.",
  release_url: "https://example.org/releases/v2.12.0",
  installer: { name: "app.msi", size: 1000 },
};

async function offer() {
  vi.mocked(api.checkForUpdate).mockResolvedValue(UPDATE);
  render(<UpdateDialog />);
  await act(() => checkForUpdate());
  return screen.getByRole("dialog");
}

describe("UpdateDialog", () => {
  afterEach(() => act(() => resetUpdateState()));

  it("pops up with what's new when a newer version is out", async () => {
    const dialog = await offer();
    expect(dialog).toHaveTextContent("Version 2.12.0 is out. You have 2.11.1.");
    expect(dialog).toHaveTextContent("New: a user manual.");
    // A stray Enter (mid call sign) mustn't start the update.
    expect(dialog).toHaveFocus();
  });

  it("goes away on Ignore, or Escape", async () => {
    const user = userEvent.setup();
    await offer();
    await user.click(screen.getByRole("button", { name: "Ignore" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await act(() => checkForUpdate());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("Update now downloads and opens the installer, then says what happened", async () => {
    vi.mocked(api.downloadUpdate).mockResolvedValue("/home/me/Downloads/app.deb");
    vi.mocked(api.openUpdateInstaller).mockResolvedValue("in_software_installer");
    const user = userEvent.setup();
    await offer();
    await user.click(screen.getByRole("button", { name: "Update now" }));
    expect(await screen.findByText(/When it's finished, restart/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });
});
