<div align="center">

# Radio Operations Console

**Run your nets, ARES/RACES activations and SKYWARN from one app. It works with no internet.**

[![Latest release](https://img.shields.io/github/v/release/W0LAB/RadioOperationsConsole?label=download)](../../releases/latest) ![Linux · Windows · macOS](https://img.shields.io/badge/runs_on-Linux%20·%20Windows%20·%20macOS-informational) [![License: GPL-3.0-or-later](https://img.shields.io/badge/license-GPL--3.0--or--later-blue)](LICENSE)

**[📘 User Manual (PDF)](https://github.com/W0LAB/RadioOperationsConsole/releases/latest/download/Radio-Operations-Console-User-Manual.pdf)** · [A4](https://github.com/W0LAB/RadioOperationsConsole/releases/latest/download/Radio-Operations-Console-User-Manual-A4.pdf) · [Read online](docs/guide/README.md)

</div>

![Taking check-ins during a SKYWARN activation](docs/images/check-ins.png)

A desktop app for net control. It handles a relaxed weekly net and a full severe-weather activation alike, so you don't have to juggle paper, spreadsheets and browser tabs. Everything core works **offline**. QRZ, weather, APRS and map tiles make it better when you're online, but you never need them.

## What it does

**📻 Run the net**
- Type a call sign and press Enter. Name and location fill in from QRZ, or from an offline copy of the FCC database (amateur and GMRS).
- Run several nets at once, each under the right operator's call sign.
- See which local nets are on this week, with how to tune in and check in, and start one with a click.

**🗺️ Know where everyone is**
- Plot check-ins from an address, cross street, mile marker, grid square or GPS. Maps keep working offline.
- Run range checks with signal reports both ways, colored on the map.
- Watch a live, receive-only APRS feed for your area.

<img src="docs/images/check-in-map.png" alt="Check-ins plotted on a map around the repeater and net control" width="600">

**⛈️ Built for SKYWARN**
- Log spotter reports with NWS hail and wind scales, plotted where the damage is.
- See NWS alerts, the forecast and a NEXRAD radar loop for your area.

**📋 Paperwork done for you**
- Export ICS-213, ICS-214 and ICS-309 forms for Winlink Express or print, plus CSV and readable text.
- Relay traffic with a *To pass* list until each message is delivered.
- Keep a station log that tells you when you last worked a call.
- Run exercises as events, with one combined ICS-214 and ICS-309.
- Keep a full timestamped history of every change, with one-click backup and restore.

## Download

Get the installer for your computer from the **[latest release](../../releases/latest)**:

| Windows | Linux | macOS |
| --- | --- | --- |
| `.msi` or `.exe` | `.deb`, `.rpm` or `.AppImage` | `.dmg` (Apple Silicon and Intel) |

The installers aren't code-signed, so Windows and macOS warn about an unknown developer. On macOS, right-click the app and choose **Open**. Once installed, the app tells you when an update is out and installs it for you.

## First run

New to it? The **[User Manual (PDF)](https://github.com/W0LAB/RadioOperationsConsole/releases/latest/download/Radio-Operations-Console-User-Manual.pdf)** walks through running a net,
SKYWARN, relays, forms and more. Print it or keep it on your laptop for the
field ([A4 paper](https://github.com/W0LAB/RadioOperationsConsole/releases/latest/download/Radio-Operations-Console-User-Manual-A4.pdf)), or [read it online](docs/guide/README.md).

1. On **Operations**, follow the *Getting started* checklist and add yourself as an operator (name and call sign).
2. While you're online, download the FCC call-sign data (**Settings → Offline data**) so call signs fill in in the field.
3. Create an activity, such as your weekly net, open **Check-ins**, and start logging.

**Shortcuts:** `Ctrl+1`–`9` change tabs · `Ctrl+K` jumps to the call-sign box · `Ctrl+[` / `Ctrl+]` switch activity.

## Going into the field

Before you leave, spend a few minutes online:

- **Browse your area's maps** at the zooms you'll need. Map tiles are kept as you view them.
- **Download offline data** in Settings: the FCC call-sign databases (about 200 MB for amateur, 55 MB for GMRS) and Florida mile markers.
- **Make a backup** in **Settings → Backup & Restore**.

| Works offline | Needs internet |
| --- | --- |
| Logging, check-ins, reports, traffic, history, forms | QRZ lookups (needs a QRZ XML subscription) |
| Maps you've viewed before | New map areas and address search |
| FCC call-sign lookup, once downloaded | NWS alerts, forecast and radar |
| ZIP, grid-square and mile-marker locations | APRS-IS feed |

<details>
<summary><strong>Where your data lives</strong></summary>

The app creates these on first run. Back up with **Backup & Restore** rather than copying the files.

| | Linux | Windows |
| --- | --- | --- |
| Database, downloads, safety copies | `~/.local/share/org.radiooperationsconsole.desktop/` | `%APPDATA%\org.radiooperationsconsole.desktop\` |
| Settings, including your QRZ login | `~/.config/org.radiooperationsconsole.desktop/` | `%APPDATA%\org.radiooperationsconsole.desktop\` |

</details>

## Building from source

You need **Node.js 18+**, **Rust 1.88+** and the system libraries Tauri uses. Build on the OS you want to run on.

```bash
git clone https://github.com/W0LAB/RadioOperationsConsole.git
cd RadioOperationsConsole
npm install
npm run tauri dev      # run it
npm run tauri build    # make installers in src-tauri/target/release/bundle/
```

<details>
<summary><strong>Prerequisites on Linux (Debian / Ubuntu)</strong></summary>

```bash
sudo apt install build-essential curl wget file libssl-dev libxdo-dev \
  libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev nodejs npm
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

For Fedora, Arch and others, see Tauri's [Linux prerequisites](https://v2.tauri.app/start/prerequisites/#linux).
</details>

<details>
<summary><strong>Prerequisites on Windows 10 / 11</strong></summary>

From PowerShell, then open a new terminal:

```powershell
winget install Microsoft.VisualStudio.2022.BuildTools --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
winget install Rustlang.Rustup
winget install OpenJS.NodeJS.LTS
```

WebView2 comes with Windows 11 and current Windows 10. If the app opens to a blank window, install the [Evergreen runtime](https://developer.microsoft.com/microsoft-edge/webview2/).
</details>

<details>
<summary><strong>Prerequisites on macOS</strong></summary>

```bash
xcode-select --install
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
brew install node
```

For one build covering Apple Silicon and Intel, add `--target universal-apple-darwin` to `npm run tauri build`.
</details>

## Contributing

Bug reports, ideas and code are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) to get started, [CHANGELOG.md](CHANGELOG.md) for what's new, and [SECURITY.md](SECURITY.md) to report a security problem privately. The specification the app is built from is in [docs/](docs/README.md).

## License and credits

Created and maintained by [W0LAB](https://github.com/W0LAB). Licensed under the [GPL-3.0-or-later](LICENSE): use it, change it and share it, and keep shared changes open too.

The bundled [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) font is © Braille Institute of America, under the [SIL Open Font License 1.1](https://openfontlicense.org).
