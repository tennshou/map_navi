from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
import asyncio, json
router = APIRouter()

mock_pos = None

@router.post('/set')
async def set_mock(request: Request):
    data = await request.json()
    global mock_pos
    mock_pos = data
    return {"status": "ok"}

@router.get('/stream')
async def stream_mock():
    async def event_stream():
        while True:
            if mock_pos:
                yield f"data: {json.dumps(mock_pos)}\n\n"
            await asyncio.sleep(1)
    return StreamingResponse(event_stream(), media_type="text/event-stream")
