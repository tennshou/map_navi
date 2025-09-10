dev:
	concurrently "cd frontend && npm run dev" "cd backend && poetry run uvicorn main:app --reload --port 8000"
