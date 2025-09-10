import os, json
from shapely.geometry import shape, Point
import geopandas as gpd
MUNI_DATA_PATH = os.getenv('MUNI_DATA_PATH', './data/municipality.geojson')
gdf = None
try:
    gdf = gpd.read_file(MUNI_DATA_PATH)
except Exception:
    gdf = None

import httpx
import asyncio

async def get_municipality(lat, lon):
    # Overpass APIで市町村ポリゴン取得
    overpass_url = "https://overpass-api.de/api/interpreter"
    query = f"""
    [out:json];
    is_in({lat},{lon})->.a;
    area.a[boundary=administrative][admin_level=7];
    rel(area.a)[type=boundary][boundary=administrative][admin_level=7];
    out geom;
    """
    async with httpx.AsyncClient(timeout=30.0) as client:
        res = await client.post(overpass_url, data=query)
        data = res.json()
    for el in data.get("elements", []):
        if "geometry" in el:
            coords = [(p["lon"], p["lat"]) for p in el["geometry"]]
            polygon = {
                "type": "Polygon",
                "coordinates": [coords]
            }
            return {"geometry": polygon, "city": el.get("tags", {}).get("name")}
    return None
