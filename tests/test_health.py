"""Tests for root and health endpoints."""

from fastapi.testclient import TestClient


def test_root_returns_metadata(client: TestClient) -> None:
    response = client.get("/")
    assert response.status_code == 200
    body = response.json()
    assert body["app"] == "TaskFlow API"
    assert body["docs"] == "/docs"
    assert body["health"] == "/health"


def test_health_check_ok(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["app"] == "TaskFlow API"
