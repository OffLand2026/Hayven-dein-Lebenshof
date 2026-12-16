"""Sammelt vegane und vegetarische Restaurants, Cafés und Imbisse aus OpenStreetMap
für Deutschland, Österreich und die Schweiz und legt sie in Kacheln von 1 Grad ab.

Ausgabe: docs/data/places/<lat>_<lon>.json  (Liste von Orten)
         docs/data/places/index.json        (Datum, Anzahl, vorhandene Kacheln)

Jeder Ort: [lat, lon, stufe, name, art, adresse, webseite]
  stufe: "o" = 100 % vegan, "y" = vegane Gerichte, "v" = vegetarisch
Daten: © OpenStreetMap-Mitwirkende, ODbL.
"""
import json
import math
import os
import sys
import time
import urllib.parse
import urllib.request

OUT = os.path.join(os.path.dirname(__file__), "..", "docs", "data", "places")
SERVERS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]
COUNTRIES = ["DE", "AT", "CH"]
AMENITY = "^(restaurant|cafe|fast_food|ice_cream|bar|pub|biergarten)$"
KIND = {"restaurant": "Restaurant", "cafe": "Café", "fast_food": "Imbiss", "ice_cream": "Eisdiele", "bar": "Bar", "pub": "Kneipe", "biergarten": "Biergarten"}


def query(country):
    return f"""[out:json][timeout:600];
area["ISO3166-1"="{country}"][admin_level=2]->.a;
(
  nwr["diet:vegan"~"^(yes|only)$"]["amenity"~"{AMENITY}"](area.a);
  nwr["diet:vegetarian"~"^(yes|only)$"]["amenity"~"{AMENITY}"](area.a);
);
out center tags;"""


def fetch(q):
    body = urllib.parse.urlencode({"data": q}).encode()
    for attempt in range(3):
        for url in SERVERS:
            try:
                req = urllib.request.Request(url, data=body, headers={"User-Agent": "Hayven-places/1.0 (GitHub Actions)"})
                with urllib.request.urlopen(req, timeout=700) as r:
                    data = json.load(r)
                if "elements" in data:
                    return data["elements"]
            except Exception as e:  # nächster Server
                print(f"  {url}: {e}", file=sys.stderr)
        time.sleep(30 * (attempt + 1))
    raise SystemExit("Overpass nicht erreichbar")


def row(e):
    t = e.get("tags", {})
    lat = e.get("lat", (e.get("center") or {}).get("lat"))
    lon = e.get("lon", (e.get("center") or {}).get("lon"))
    if lat is None or lon is None:
        return None
    vg = t.get("diet:vegan", "")
    lvl = "o" if vg == "only" else "y" if vg == "yes" else "v"
    street = " ".join(x for x in [t.get("addr:street", ""), t.get("addr:housenumber", "")] if x).strip()
    addr = ", ".join(x for x in [street, t.get("addr:city", "")] if x)
    web = t.get("website") or t.get("contact:website") or ""
    return [round(lat, 5), round(lon, 5), lvl, t.get("name", "")[:60], KIND.get(t.get("amenity"), ""), addr[:80], web[:120]]


def main():
    seen, cells = set(), {}
    for c in COUNTRIES:
        print("Hole", c, flush=True)
        for e in fetch(query(c)):
            key = (e.get("type"), e.get("id"))
            if key in seen:
                continue
            seen.add(key)
            r = row(e)
            if r:
                cells.setdefault(f"{math.floor(r[0])}_{math.floor(r[1])}", []).append(r)
    if sum(len(v) for v in cells.values()) < 1000:
        raise SystemExit("Zu wenige Orte, vermutlich ein Fehler. Nichts überschrieben.")
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith(".json"):
            os.remove(os.path.join(OUT, f))
    for k, v in cells.items():
        v.sort(key=lambda r: (r[2], r[3]))
        with open(os.path.join(OUT, k + ".json"), "w", encoding="utf-8") as fh:
            json.dump(v, fh, ensure_ascii=False, separators=(",", ":"))
    idx = {"date": time.strftime("%Y-%m-%d"), "count": sum(len(v) for v in cells.values()), "cells": sorted(cells)}
    with open(os.path.join(OUT, "index.json"), "w", encoding="utf-8") as fh:
        json.dump(idx, fh, separators=(",", ":"))
    print("Fertig:", idx["count"], "Orte in", len(cells), "Kacheln")


if __name__ == "__main__":
    main()
