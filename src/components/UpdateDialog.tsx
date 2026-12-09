import { useEffect, useRef } from "react";
import { ArrowUpCircle } from "lucide-react";
import { checkForUpdate, dismissUpdate, installUpdate, useUpdateState } from "../updates";

/** How soon after starting the app to look for an update, and how often after. */
const FIRST_CHECK_MS = 10_000;
const CHECK_EVERY_MS = 24 * 60 * 60 * 1000;

/**
 * A popup offering a newer release when there is one: what's new, then
 * Ignore (until the next check) or Update now, which downloads the installer
 * for this computer and opens it (updates.ts). It stays up while the
 * download runs, and says what happened after.
 */
export default function UpdateDialog() {
  const state = useUpdateState();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const first = setTimeout(() => checkForUpdate(), FIRST_CHECK_MS);
    const daily = setInterval(() => checkForUpdate(), CHECK_EVERY_MS);
    return () => {
      clearTimeout(first);
      clearInterval(daily);
    };
  }, []);

  // A failed install keeps the popup, with the reason, so it can be tried again.
  const update =
    state.kind === "available" || state.kind === "downloading" || state.kind === "opened" || state.kind === "error"
      ? state.update
      : undefined;
  const open = update !== undefined;

  // The popup can arrive mid-typing (a call sign, say): focus the panel, not a
  // button, so a stray Enter doesn't start the update.
  useEffect(() => {
    if (open) panel.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open || state.kind === "downloading") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissUpdate();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, state.kind]);

  if (!update) return null;

  const offering = state.kind === "available" || state.kind === "error";
  let body: React.ReactNode;
  if (state.kind === "downloading") {
    body = (
      <p>
        Downloading version {update.version}…
        <progress
          className="update-progress"
          max={100}
          value={state.percent ?? undefined}
          aria-label="Download progress"
        />
        {state.percent != null && <span className="settings-hint">{state.percent}%</span>}
      </p>
    );
  } else if (state.kind === "opened") {
    body =
      state.how === "installer_running" ? (
        <p>The installer for version {update.version} is starting, and this app will close so it can be updated.</p>
      ) : state.how === "in_software_installer" ? (
        <p>
          The installer for version {update.version} is open (saved to{" "}
          <code className="upgrade-banner-path">{state.path}</code>). When it's finished, restart Radio Operations
          Console.
        </p>
      ) : (
        <p>
          Version {update.version} is saved to <code className="upgrade-banner-path">{state.path}</code>, ready to
          run. Close this app and start the new file in its place.
        </p>
      );
  } else {
    body = (
      <>
        <p>
          <strong>Version {update.version}</strong> is out. You have {update.current_version}.
        </p>
        {update.notes && (
          <>
            <h4 className="update-notes-heading">What's new</h4>
            <pre className="update-notes">{update.notes}</pre>
          </>
        )}
        <p className="settings-hint">
          {update.installer ? (
            "Everything you've entered is kept. Updating downloads the installer and opens it."
          ) : (
            <>
              Get it from <code className="upgrade-banner-path">{update.release_url}</code>.
            </>
          )}
        </p>
        {state.kind === "error" && (
          <p className="weather-area-error" role="alert">
            {state.message}
          </p>
        )}
      </>
    );
  }

  return (
    <div className="modal-overlay">
      <div
        ref={panel}
        className="modal-panel update-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="update-dialog-title"
        tabIndex={-1}
      >
        <div className="modal-header">
          <h3 id="update-dialog-title">
            <ArrowUpCircle className="heading-icon" /> {offering ? "A new version is available" : "Updating"}
          </h3>
        </div>
        {body}
        {state.kind !== "downloading" && (
          <div className="update-dialog-actions">
            <button onClick={dismissUpdate}>{offering ? "Ignore" : "Close"}</button>
            {offering && update.installer && (
              <button className="primary" onClick={installUpdate}>
                {state.kind === "error" ? "Try again" : "Update now"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
