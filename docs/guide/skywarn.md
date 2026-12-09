# SKYWARN

[← User guide](README.md)

A SKYWARN activation is a net of the **SKYWARN** type. Check-ins work as in
[Running a net](running-a-net.md). On top of that you log **spotter reports**:
what someone saw on the ground.

## Logging a spotter report

There are two ways to start one:

- **From the roster:** while the net is open, every check-in has a **Report**
  button. It opens **Spotter Reports** with that station as the reporter,
  and any unhandled traffic they gave becomes the report's details.
- **On the Spotter Reports tab**, for a station calling in fresh or a report
  from someone not on the net.

The form asks in the order you'd ask a spotter:

- **Who:** the reporter, suggested from the stations on the net as you
  type, and the source (Amateur Radio Spotter, Trained Spotter, Emergency
  Management, Public, Law Enforcement).
- **What:** the time (leave blank for now, or type `HH:MM` for earlier
  today), the hazard, its magnitude, and any details.
- **Where:** a location (an intersection, address, landmark, mile marker,
  grid square or GPS), the county, and **📍 Map** to pick the exact spot.

A report needs a reporter, a hazard with a magnitude, and at least a county,
a place or a map point. Press **Enter** to save.

A reporter whose call sign isn't on the net yet is checked in for you. A
report from a station already on the net logs a new line for them, so the
ICS 309 shows each call.

### Magnitudes from the NWS scales

You pick magnitudes from the scales NWS trains spotters on, so you don't have
to remember them under pressure:

- **Hail:** by size and common object, from Pea (0.25 in) to Grapefruit
  (4.50 in). Quarter (1.00 in) is marked as severe.
- **Wind Damage:** by speed, each with what the damage looks like, so a
  caller who can't judge speed can describe what they see. 58–73 mph is
  marked as severe.
- **Flooding, Tornado, Snow/Ice:** by impact or report type, as spotters are
  trained to give them.

If none fits, type your own.

## Passing reports on

Reports go on the station's roster line as traffic. Once you've passed a
report to the NWS, tick **Handled** on the roster. Anything still unhandled
is flagged when you end the net.

To send reports, use an **ICS 213** from **Exports & forms** on the
Operations tab: all reports at once, or one at a time, for Winlink or print.
CSV and plain text are there too. See [Forms and exports](forms-and-exports.md).

## The report map

**Show map** on Spotter Reports plots each report where the damage is, not
where the spotter is, with an icon for each hazard.

## NWS alerts with the net

On a SKYWARN net, the **NWS alerts** panel on Spotter Reports lists the
alerts in effect for the net's area. Tick the ones that matter to keep them
with the net. They're kept with it even after NWS drops them, and they appear in
the summary. This needs the internet.

The net's summary also gives reports by hazard and county, the largest hail
and the strongest wind.

For the live weather itself (alerts, forecast, radar), see
[Weather and APRS](weather-and-aprs.md).
