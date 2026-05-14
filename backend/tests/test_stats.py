from datetime import date, timedelta

from fastapi.testclient import TestClient


def create_task(client: TestClient, **overrides):
    payload = {
        "title": "Stats task",
        "description": "",
        "priority": "medium",
        "due_date": None,
        "tags": "",
    }
    payload.update(overrides)
    return client.post("/api/tasks", json=payload)


def test_stats_returns_expected_fields(client: TestClient):
    today = date.today()
    overdue = create_task(
        client,
        title="Overdue task",
        due_date=(today - timedelta(days=1)).isoformat(),
    ).json()
    due_soon = create_task(
        client,
        title="Due soon task",
        due_date=(today + timedelta(days=3)).isoformat(),
    ).json()
    done = create_task(client, title="Done task").json()

    client.patch(f"/api/tasks/{done['id']}", json={"status": "done"})
    client.patch(f"/api/tasks/{due_soon['id']}", json={"priority": "high"})

    response = client.get("/api/stats")

    assert response.status_code == 200
    data = response.json()
    assert set(data) == {"total", "done", "overdue", "due_this_week", "completion_rate"}
    assert data["total"] == 3
    assert data["done"] == 1
    assert data["overdue"] == 1
    assert data["due_this_week"] == 1
    assert data["completion_rate"] == 33.33
