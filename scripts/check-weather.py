"""Reproduce Udaipur's December inputs from public Amazon S3 data."""
import json
from pathlib import Path
from weather import STATIONS, YEARS, station_id, summary

name = "udaipur"
station = STATIONS[name]
for year in YEARS:
    print(f"GET  https://noaa-gsod-pds.s3.amazonaws.com/{year}/{station_id(station)}.csv")
_, result = summary((name, station))
saved = json.loads((Path(__file__).resolve().parents[1] / 'src/climate.json').read_text())
if result.get('12') != saved[name]['12']:
    raise SystemExit('December readings differ from saved data. Check S3 availability and station records.')
print(f"Verified {result['12']['days']} December days. Average low {result['12']['low']}°C.")
