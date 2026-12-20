"""Refresh TripMate's comparison temperatures with the same method as the Indian catalogue."""
from pathlib import Path
import concurrent.futures
import json, sys
from weather import summary, MONTHS

STATIONS = {
    'Interlaken': '067340', 'Zurich': '066700', 'Innsbruck': '111200',
    'Reykjavik': '040300', 'Tromso': '010250', 'Rovaniemi': '028450',
    'London': '037720', 'Paris': '071560', 'Prague': '115670',
    'Rome': '162420', 'Venice': '161050', 'Santorini': '167443',
    'Barcelona': '081810', 'Istanbul': '170640', 'Dubai': '411940',
    'Bali': '971925', 'Phuket': '485650', 'Bangkok': '484560',
    'Malé': '435550', 'Mauritius': '619900', 'Seychelles': '639800',
    'Colombo': '434500', 'Kathmandu': '444540', 'Paro': '433990',
    'Hanoi': '488200', 'Da Nang': '488550', 'Kuala Lumpur': '486500',
    'Singapore': '486980', 'Hong Kong': '450070', 'Seoul': '471080',
    'Tokyo': '476710', 'Sapporo': '474120', 'Kyoto': '477590',
    'Cairo': '623660', 'Banff': '711220', 'Sydney': '947670',
    'New York': '74486094789', 'Amsterdam': '062400', 'Vienna': '110360',
    'Frankfurt': '106370', 'Beijing': '545110', 'Moscow': '275155',
    'Marrakesh': '602300', 'Edinburgh': '031600',
    'Queenstown': '938310', 'Cape Town': '688160', 'Almaty': '368720',
}

if __name__ == '__main__':
    path = Path(__file__).resolve().parents[1] / 'server' / 'winter-means.json'
    means = json.loads(path.read_text()) if path.exists() else {}
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        for city, result in pool.map(summary, [(k,v) for k,v in STATIONS.items() if len(sys.argv)==1 or k in sys.argv[1:]]):
            for month in MONTHS:
                if month in result:
                    means.setdefault(city, {})[month] = result[month]['mean']
    if not means:
        raise SystemExit('No usable data.')
    path.write_text(json.dumps(means, ensure_ascii=False, indent=2)+'\n')
