from fastapi import APIRouter, Query
from services.muni_offline import get_municipality
from services.nominatim import proxy_reverse
router = APIRouter()

@router.get('/municipality')
async def municipality(lat: float = Query(...), lon: float = Query(...)):
    result = get_municipality(lat, lon)
    # result = await get_municipality(lat, lon)
    if result:
        return result
    return await proxy_reverse(lat, lon)
