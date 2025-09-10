"""
GPX/CSV を読み、/mock/stream へ座標を時系列で配信するユーティリティ

# 使い方
python replay_gpx.py input.gpx
python replay_gpx.py input.csv

# 必要パッケージ
- gpxpy, requests
"""
import sys, time, requests, csv
import gpxpy

MOCK_SET_URL = 'http://localhost:8000/mock/set'

if len(sys.argv) < 2:
    print('Usage: python replay_gpx.py <input.gpx|input.csv>')
    sys.exit(1)
input_path = sys.argv[1]

if input_path.endswith('.gpx'):
    with open(input_path) as f:
        gpx = gpxpy.parse(f)
        for track in gpx.tracks:
            for segment in track.segments:
                for point in segment.points:
                    data = {'lon': point.longitude, 'lat': point.latitude, 'z': point.elevation}
                    requests.post(MOCK_SET_URL, json=data)
                    time.sleep(1)
elif input_path.endswith('.csv'):
    with open(input_path) as f:
        reader = csv.DictReader(f)
        for row in reader:
            data = {'lon': float(row['lon']), 'lat': float(row['lat'])}
            if 'z' in row: data['z'] = float(row['z'])
            requests.post(MOCK_SET_URL, json=data)
            time.sleep(1)
else:
    print('Unsupported file type')
