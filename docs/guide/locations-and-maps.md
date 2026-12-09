# Locations and maps

[← User guide](README.md)

## Entering a location

Wherever the app asks where something is (a check-in, a spotter report), one
**Location** box takes whatever you've got:

- an address or cross street: "Main St & 5th Ave, Orlando";
- a mile marker: "MM 182 turnpike", "I-95 exit 12";
- a ZIP code or a grid square;
- GPS coordinates, in any common format.

A line under the box says where it will land on the map. **📍 Map** lets you
click the exact spot instead.

When you type a call sign, the location usually fills in from QRZ or the FCC
directory, so often there's nothing to type.

Mile markers, ZIP codes, grid squares and coordinates are placed offline.
Addresses and cross streets are looked up online after saving. Without a
connection the check-in still saves, at the best guess the app can make, and
you can move the pin later.

Mile-marker data covers Florida's Turnpike, I-95, I-75, US-1 (Keys) and
US-41 (Tamiami Trail). Updates are in **Settings → Offline data**.

## The check-in map

**Show map** on Check-ins plots every station, with lines to the repeater and
to net control. Switch between **Street**, **Dark** and **Satellite**, or open
**Full view** for more room. Each station also gets its grid square and its
distance from net control.

![Check-ins on the map](../images/check-in-map.png)

Net control's position is the activity's own location if it has one, otherwise
your operator location.

To fix a station's spot, select it on the roster and use **Edit** to pick a new
point on the map. A moved pin applies only when you save.

## Repeaters

The **Repeaters** panel on the Operations tab is your directory: name, output
frequency, offset, tones, mode, location and notes. Picking a repeater when
creating a net fills in its frequency in the usual one-line form
(`146.940 -0.600 PL 100.0`) and gives the map the repeater's position.

Retire a repeater you no longer use to hide it from pickers. It can be
restored, or deleted for good from the retired list.

To share your repeaters, use **Export repeaters…** and **Import
repeaters…** below the list. Importing only adds; it never changes a
repeater you already have.

## Saved places

The **Places** panel on the Operations tab keeps spots you use often: home,
the club, the EOC, with notes such as "generator on site". They're offered
whenever you pick a point on a map, and you can save a pinned spot as a new
place from there too.

## Coordinate formats

**Settings → Appearance** chooses how coordinates are shown: decimal degrees,
degrees and decimal minutes, or degrees, minutes and seconds. You can type
them in any of the three.
