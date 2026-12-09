# Range checks

[← User guide](README.md)

A **Range check** tests how far a repeater reaches. Stations around the area
check in, and each one's exact spot and signal reports show where coverage
is good and where it falls off.

## Setting one up

Create an activity with the type **Range check** and pick the repeater. The
repeater needs a location; distances and map lines are measured from it.
Like a station log, a range check has no start or end.

## Taking a check-in

A range-check check-in won't save until it has everything:

- **Call sign** and name.
- **Cross street:** where the station is.
- **The point on the map:** click it. The cross street labels the point.
- **Station type:** Mobile, Base or HT, plus the antenna for a base station.
- **Power.**
- **We hear them** and **They hear rptr:** how net control hears the
  station, and how the station hears the repeater. Each is one of Full
  quieting, Slight noise, Noisy but readable, Broken or Unreadable.

If something's missing, the form says what and keeps everything you typed.

## Reading the results

The roster shows each station's cross street, distance from the repeater and
both reports. **Show map** colors each station by how well it's heard, so
weak areas stand out. The CSV export includes every field.
