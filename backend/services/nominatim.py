import httpx, os
from shapely.geometry import shape
NOMINATIM_BASE = os.getenv('NOMINATIM_BASE', 'https://nominatim.openstreetmap.org')

async def proxy_reverse(lat, lon):
    url = f"{NOMINATIM_BASE}/reverse?lat={lat}&lon={lon}&format=geojson&polygon_geojson=1&addressdetails=1"
    async with httpx.AsyncClient() as client:
        resp = await client.get(url)
        data = resp.json()
        # 必要なら簡略化
        if 'geometry' in data:
            try:
                geom = shape(data['geometry']).simplify(1e-5)
                data['geometry'] = geom.__geo_interface__
            except Exception:
                pass
        return data
