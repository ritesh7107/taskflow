# TaskFlow — FastAPI + React TypeScript

A full-stack project & task manager built with **FastAPI**, **Pydantic v2**, and **SQLAlchemy 2.0** on the backend, and **React + TypeScript + Vite** on the frontend.

## Project Structure

```text
fastapi-backend/
├── app/
│   ├── core/config.py       # Environment-backed settings (pydantic-settings)
│   ├── db/database.py       # SQLAlchemy engine, session dependency, init_db
│   ├── models/              # ORM models (Project, Task)
│   ├── schemas/             # Pydantic request/response schemas
│   ├── routers/             # Health, Projects, and Tasks endpoints
│   └── main.py              # FastAPI app factory, CORS, and lifespan
├── frontend/
│   ├── src/api/client.ts    # Typed fetch client for /health and /api/v1
│   ├── src/components/      # Sidebar, summary bar, filters, list/board, modals
│   └── vite.config.ts       # Vite dev server + proxy to FastAPI
├── tests/                   # Pytest API test suite
├── .env.example
├── pyproject.toml
└── requirements.txt
```

## Setup & Run

```bash
cd /Users/riteshrane/fastapi-backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Start the development server
uvicorn app.main:app --reload
```

Interactive API docs will be available at:
- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

## Endpoints

- `GET /` — API metadata
- `GET /health` — Service & database health check
- `POST /api/v1/projects` — Create a project
- `GET /api/v1/projects` — List projects
- `GET /api/v1/projects/{project_id}` — Get a project
- `GET /api/v1/projects/{project_id}/summary` — Task counts by status for a project
- `PATCH /api/v1/projects/{project_id}` — Update a project
- `DELETE /api/v1/projects/{project_id}` — Delete a project and its tasks
- `POST /api/v1/tasks` — Create a task
- `GET /api/v1/tasks` — List tasks (supports `status`, `priority`, `project_id`, `q`, `limit`, `offset`)
- `GET /api/v1/tasks/{task_id}` — Get a task
- `PATCH /api/v1/tasks/{task_id}` — Update a task
- `DELETE /api/v1/tasks/{task_id}` — Delete a task

## Running Tests

```bash
cd /Users/riteshrane/fastapi-backend
.venv/bin/pytest -v
```

## Frontend UI (React + TypeScript)

Start the FastAPI backend on port `8000`, then in a second terminal run:

```bash
cd /Users/riteshrane/fastapi-backend/frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` and `/health` requests to `http://127.0.0.1:8000`.
