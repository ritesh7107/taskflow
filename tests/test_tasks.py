"""Tests for Task endpoints."""

from fastapi.testclient import TestClient


def test_task_crud_lifecycle(client: TestClient) -> None:
    create_resp = client.post(
        "/api/v1/tasks",
        json={
            "title": "Implement auth middleware",
            "description": "Add JWT verification",
            "priority": "high",
            "due_date": "2026-12-15",
        },
    )
    assert create_resp.status_code == 201
    task = create_resp.json()
    assert task["status"] == "todo"
    assert task["priority"] == "high"
    task_id = task["id"]

    patch_resp = client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"status": "done", "priority": "low"},
    )
    assert patch_resp.status_code == 200
    updated = patch_resp.json()
    assert updated["status"] == "done"
    assert updated["priority"] == "low"

    delete_resp = client.delete(f"/api/v1/tasks/{task_id}")
    assert delete_resp.status_code == 204
    assert client.get(f"/api/v1/tasks/{task_id}").status_code == 404


def test_task_filtering_search_and_pagination(client: TestClient) -> None:
    project_id = client.post("/api/v1/projects", json={"name": "API"}).json()["id"]

    client.post(
        "/api/v1/tasks",
        json={"title": "Build FastAPI router", "status": "in_progress", "priority": "high", "project_id": project_id},
    )
    client.post(
        "/api/v1/tasks",
        json={"title": "Write FastAPI docs", "status": "todo", "priority": "medium", "project_id": project_id},
    )
    client.post(
        "/api/v1/tasks",
        json={"title": "Set up CI", "status": "done", "priority": "low"},
    )

    by_status = client.get("/api/v1/tasks", params={"status": "in_progress"}).json()
    assert by_status["total"] == 1
    assert by_status["items"][0]["title"] == "Build FastAPI router"

    by_search = client.get("/api/v1/tasks", params={"q": "fastapi"}).json()
    assert by_search["total"] == 2

    paginated = client.get("/api/v1/tasks", params={"limit": 2, "offset": 1}).json()
    assert paginated["total"] == 3
    assert len(paginated["items"]) == 2


def test_task_rejects_missing_project(client: TestClient) -> None:
    resp = client.post(
        "/api/v1/tasks",
        json={"title": "Orphaned task", "project_id": 9999},
    )
    assert resp.status_code == 404
