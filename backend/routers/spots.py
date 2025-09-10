from fastapi import APIRouter
from models.spots import get_spots
router = APIRouter()

@router.get('/spots')
def spots():
    return get_spots()
