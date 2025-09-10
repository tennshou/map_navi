from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from routers import reverse, municipality, spots, mock
from routers.municipality import router as municipality_router

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
app.include_router(municipality_router)
app.include_router(reverse.router, prefix="/api")
app.include_router(municipality.router, prefix="/api")
app.include_router(spots.router, prefix="/api")
app.include_router(mock.router, prefix="/mock")
