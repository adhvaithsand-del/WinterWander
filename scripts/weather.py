"""Refresh historical December–February climate data from the AWS Open Data Registry."""
import csv, json, statistics, subprocess, concurrent.futures
from pathlib import Path

STATIONS = {
    "manali":"420650", "gulmarg":"420260", "shimla":"420830", "jaipur":"423480",
    "udaipur":"425420", "goa":"431920", "jaisalmer":"423280", "darjeeling":"422950",
    "ooty":"433170", "pondicherry":"433310", "alleppey":"433520"
}
YEARS = range(2022, 2025)
MONTHS = ['12', '01', '02']
def station_id(station):
    return station if len(station) == 11 else station + '99999'

def read_year(station, year):
    url = f"https://noaa-gsod-pds.s3.amazonaws.com/{year}/{station_id(station)}.csv"
    data = subprocess.run(["curl","--max-time","30","--retry","1","-fsSL",url],capture_output=True,text=True)
    if data.returncode: print('Missing', url)
    return list(csv.DictReader(data.stdout.splitlines())) if not data.returncode else []

def summary(item):
    place, station = item
    rows = [row for year in YEARS for row in read_year(station, year)]
    result = {'station':station_id(station)}
    for month in MONTHS:
        days = [row for row in rows if row['DATE'][5:7]==month]
        def readings(key):
            return [(float(row[key])-32)/1.8 for row in days if float(row[key])<999]
        temp, low, high = [readings(k) for k in ('TEMP','MIN','MAX')]
        if len(temp)>=25:
            result[month] = dict(mean=round(statistics.mean(temp)),days=len(temp),
                low=round(statistics.mean(low)) if len(low)>=25 else None,
                high=round(statistics.mean(high)) if len(high)>=25 else None)
    print(place, result)
    return place, result

if __name__ == "__main__":
    with concurrent.futures.ThreadPoolExecutor(5) as executor:
        climate = dict(executor.map(summary, STATIONS.items()))
    path = Path(__file__).resolve().parents[1] / 'src' / 'climate.json'
    if path.exists():
        old = json.loads(path.read_text())
        if any(old[p].get(m) and not climate[p].get(m) for p in old for m in MONTHS):
            raise SystemExit("Coverage dropped. Keeping previous data.")
    path.write_text(json.dumps(climate,indent=2)+'\n')
