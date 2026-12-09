# Running a net

[← User guide](README.md)

In the app, a net is an **activity**. This page covers a regular net from
start to finish. SKYWARN activations, station logs, range checks and relays
work the same way, with extras covered on their own pages.

## Create the net

Click **+ New** at the top of the side bar, then fill in:

- **Title**, such as "Tuesday Night Net".
- **Type**:

  | Type | For |
  | --- | --- |
  | Simple net | A casual net: just check-ins. |
  | Directed net | A net run by net control: check-ins and traffic. This is the default. |
  | SKYWARN | A severe-weather activation: check-ins and spotter reports. See [SKYWARN](skywarn.md). |
  | Station log | Your own contacts, with no start or end. See [Station log](station-log.md). |
  | Range check | Testing a repeater's reach. See [Range checks](range-checks.md). |
  | Relay station | Passing traffic on. See [Relay station](relay-station.md). |
  | Other | Anything else. Shows everything. |

- **Operator**: whose call sign the net runs under.
- **When**: the date and time it's scheduled.
- **Frequency**: type it, or pick a repeater from your directory to fill in
  its frequency, offset and tone.
- **Net control**: where you're running it from, if not your usual spot.

Everything except the title can be changed later with **Edit** on the
Operations tab. A quicker way to create a net you join every week is to
start it from the [Nets tab](nets.md).

## Start it

Click **Start net** in the top bar when the net begins. It records the start
time and the weather (when you're online).

Forgot? Check-ins still save. The first one asks **Start the net now?**:
choose **Start now**, or **Not yet: early check-in** if stations are checking
in before the net opens.

## Take check-ins

Go to **Check-ins** (`Ctrl+K` jumps straight to the call-sign box).

1. Type the call sign and press **Enter**. That's all a check-in needs.
2. The name and location fill in from QRZ or the offline FCC directory. You
   can type over either one.
3. If the station has traffic, type it in the **Traffic** box before
   pressing Enter.

With **Rapid-entry mode** ticked, the boxes clear and the cursor goes back to
the call sign after each save, ready for the next station.

As you type a call sign, the app tells you when you last worked that station,
in any net or log.

**Notes from net control:** type in the Traffic box with no call sign (a
bulletin read, a switch to the backup repeater) and the button becomes
**Save note**. It goes on the roster as a line from net control, not as a
check-in.

## The roster

The newest check-in is at the top. **Newest first** flips the order.

- **Traffic** shows on the station's row, highlighted until it's handled.
  Tick **Handled** once it's passed.
- **Fix a mistake:** select a row and click **Edit**. If you correct the call
  sign, the app looks the new one up and asks whether to use its name and
  location.
- **Remove a check-in:** select it and click **Remove**. Nothing is ever
  truly deleted: **Show removed** lists removed check-ins, and you can
  restore them.
- **Show map** plots everyone. See [Locations and maps](locations-and-maps.md).

## End it

Click **End net** in the top bar. The window that opens shows:

- the summary: check-ins, unique stations, traffic and how long the net ran;
- a warning about any traffic not yet marked handled (it won't stop you);
- a box for closing notes;
- buttons to save the check-ins, ICS 309 and summary before you finish.

Then choose **End now**, or **End at** the time of the last check-in if the
net actually ended a while ago.

A closed net is locked so it can't change by accident. You can still fix a
check-in, mark traffic handled and export forms. To add more check-ins,
click **Reopen…** in the top bar and give a reason, which is kept in the
history.

Start and end times can be corrected afterwards in **Edit**, without
reopening.

## Several nets at once

You can have several activities open. The one shown in the top bar and the
side bar's activity card is the one you're working on. Switch with the
number beside its name in the side bar, the **Activity** menu in the top bar,
or `Ctrl+[` and `Ctrl+]`.

## Deleting a net

**Delete…** on the Operations tab removes an activity and everything in it
for good, after you confirm. To just finish a net, end it instead.
