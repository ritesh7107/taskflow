"""Tests for Project endpoints."""

from fastapi.testclient import TestClient


def test_project_crud_and_duplicate_conflict(client: TestClient) -> None:
    create_resp = client.post(
        "/api/v1/projects",
        json={"name": "Backend Revamp", "description": "Core FastAPI service"},
    )
    assert create_resp.status_code == 201
    project = create_resp.json()
    assert project["name"] == "Backend Revamp"
    assert project["description"] == "Core FastAPI service"
    project_id = project["id"]

    duplicate_resp = client.post(
        "/api/v1/projects",
        json={"name": "Backend Revamp"},
    )
    assert duplicate_resp.status_code == 409

    list_resp = client.get("/api/v1/projects")
    assert list_resp.status_code == 200
    assert len(list_resp.json()) == 1

    patch_resp = client.patch(
        f"/api/v1/projects/{project_id}",
        json={"description": "Updated scope"},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["description"] == "Updated scope"

    get_resp = client.get(f"/api/v1/projects/{project_id}")
    assert get_resp.status_code == 200
    assert get_resp.json()["id"] == project_id

    delete_resp = client.delete(f"/api/v1/projects/{project_id}")
    assert delete_resp.status_code == 204

    missing_resp = client.get(f"/api/v1/projects/{project_id}")
    assert missing_resp.status_code == 404


def test_project_summary_and_cascade_delete(client: TestClient) -> None:
    project_id = client.post("/api/v1/projects", json={"name": "Launch"}).json()["id"]

    t1 = client.post(
        "/api/v1/tasks",
        json={"title": "Design schema", "status": "done", "project_id": project_id},
    ).json()
    t2 = client.post(
        "/api/v1/tasks",
        json={"title": "Write tests", "status": "in_progress", "project_id": project_id},
    ).json()
    client.post(
        "/api/v1/tasks",
        json={"title": "Deploy", "status": "todo", "project_id": project_id},
    )

    summary_resp = client.get(f"/api/v1/projects/{project_id}/summary")
    assert summary_resp.status_code == 200
    assert summary_resp.json() == {
        "project_id": project_id,
        "project_name": "Launch",
        "total_tasks": 3,
        "todo": 1,
        "in_progress": 1,
        "done": 1,
    }

    assert client.delete(f"/api/v1/projects/{project_id}").status_code == 204
    assert client.get(f"/api/v1/tasks/{t1['id']}").status_code == 404
    assert client.get(f"/api/v1/tasks/{t2['id']}").status_code == 404
