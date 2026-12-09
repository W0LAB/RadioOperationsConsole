# Working offline

[← User guide](README.md)

Everything core works without the internet: logging, check-ins, reports,
traffic, forms, maps you've already seen, and backups. Online services add to
it when you have a connection.

## Before you go

Spend a few minutes online first:

- **Download the call-sign directories** in **Settings → Offline data**: the
  FCC amateur file (about 200 MB, best on Wi-Fi) and the GMRS file (about
  55 MB). With them, names and locations fill in with no internet. An
  interrupted download picks up where it stopped.
- **Look at the maps for your area** (the check-in map, the location picker)
  at the zoom levels you'll need. Map tiles are kept as you view them. Areas
  you've never viewed stay blank offline, but pins still show.
- **Update the mile-marker roads** in **Settings → Offline data**.
- **Make a backup**: see [History, backups and updates](history-and-backups.md).

## What needs the internet

| Works offline | Needs internet |
| --- | --- |
| Logging, check-ins, reports, traffic, history | QRZ lookups (needs a QRZ XML subscription) |
| Forms and exports | Address and place search |
| Maps you've viewed before | New map areas |
| FCC call-sign lookup, once downloaded | NWS alerts, forecast, radar, HF conditions |
| ZIP, grid-square and mile-marker locations | The APRS feed |

## Working offline on purpose

The **Online** pill in the top bar shows whether your computer has a
connection. Click it to switch to **Working offline**: the app stops reaching
for the internet altogether, which is useful on a metered or unreliable link.
Click it again to go back online. The app remembers your choice when it
restarts.

## Where your data lives

Everything is stored on your own computer, never online:

| | Linux | Windows |
| --- | --- | --- |
| Your records and downloads | `~/.local/share/org.radiooperationsconsole.desktop/` | `%APPDATA%\org.radiooperationsconsole.desktop\` |
| Settings, including your QRZ login | `~/.config/org.radiooperationsconsole.desktop/` | `%APPDATA%\org.radiooperationsconsole.desktop\` |

Use **Backup & Restore** to move or keep your data rather than copying these
files.
