# Weather and APRS

[← User guide](README.md)

Both tabs need the internet. Everything else in the app keeps working
without it.

## Weather

Set your **Weather area** at the top of the Weather tab: an address, ZIP code
or a point on the map. The tab then shows:

- **NWS alerts** in effect for the area, checked again every five minutes
  while the tab is open;
- **the forecast** for the coming days;
- **radar:** a loop of the last hour over the map, with the alert areas
  outlined. Zoom, pan, or open it in full view;
- **HF conditions:** solar flares, geomagnetic storms and whether HF is being
  absorbed right now, with the outlook for the next day or two, from NOAA's
  Space Weather Prediction Center.

When a net starts and ends, the app also records the weather at the net's
location in the net's summary, so you don't have to write it down.

## APRS

The **APRS** tab shows live APRS traffic around a point, on a map and as a list
of stations. It only listens: nothing is ever transmitted.

1. **Choose the center** and a **Radius**, from 15 miles (local) to 300
   miles (state).
2. Click **Start**. You need an operator with a real call sign; APRS-IS
   servers turn made-up ones away.

Each station shows its kind (mobile, home, weather, digipeater…), when it was
last heard, how far away it is and in which direction, and its comment. A
weather station's report is put into words. Click a station to find it on the
map. **Show raw packets** lists the packets themselves.

The feed keeps the last 30 minutes. It **keeps running while you work in other
tabs**, and a pulsing dot on the APRS tab in the side bar shows it's live.
It stops when you click **Stop**, start another area, switch to working
offline, or close the app.
