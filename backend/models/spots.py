import json

def get_spots():
    with open('frontend/src/data/spots.json', encoding='utf-8') as f:
        return json.load(f)
