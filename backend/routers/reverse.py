from fastapi import APIRouter, Query
import httpx, os
from services.nominatim import proxy_reverse
router = APIRouter()

@router.get('/reverse')
async def reverse(lat: float = Query(...), lon: float = Query(...)):
    return await proxy_reverse(lat, lon)
