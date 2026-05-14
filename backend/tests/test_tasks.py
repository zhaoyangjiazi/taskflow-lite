from fastapi.testclient import TestClient


def test_health_check_returns_ok(client: TestClient):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"ok": True}


def create_task(client: TestClient, **overrides):
    payload = {
        "title": "Write project README",
        "description": "Document local setup",
        "priority": "medium",
        "due_date": "2026-05-20",
        "tags": "work,study",
    }
    payload.update(overrides)
    return client.post("/api/tasks", json=payload)


def test_create_task_success(client: TestClient):
    response = create_task(client)

    assert response.status_code == 201
    data = response.json()
    assert data["id"] is not None
    assert data["title"] == "Write project README"
    assert data["status"] == "todo"
    assert data["priority"] == "medium"


def test_create_task_with_empty_title_returns_422(client: TestClient):
    response = create_task(client, title="")

    assert response.status_code == 422


def test_read_task_list_success(client: TestClient):
    create_task(client, title="First task")
    create_task(client, title="Second task")

    response = client.get("/api/tasks")

    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 2
    assert data["page"] == 1
    assert data["page_size"] == 20
    assert len(data["items"]) == 2


def test_get_task_not_found_returns_404(client: TestClient):
    response = client.get("/api/tasks/999")

    assert response.status_code == 404


def test_update_task_status_to_done_sets_completed_at(client: TestClient):
    created = create_task(client).json()

    response = client.patch(f"/api/tasks/{created['id']}", json={"status": "done"})

    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "done"
    assert data["completed_at"] is not None


def test_update_task_from_done_to_todo_clears_completed_at(client: TestClient):
    created = create_task(client).json()
    done = client.patch(f"/api/tasks/{created['id']}", json={"status": "done"}).json()
    assert done["completed_at"] is not None

    response = client.patch(f"/api/tasks/{created['id']}", json={"status": "todo"})

    assert response.status_code == 200
    assert response.json()["completed_at"] is None


def test_delete_existing_task_success(client: TestClient):
    created = create_task(client).json()

    response = client.delete(f"/api/tasks/{created['id']}")

    assert response.status_code == 200
    assert response.json() == {"success": True}
    assert client.get(f"/api/tasks/{created['id']}").status_code == 404


def test_delete_missing_task_returns_404(client: TestClient):
    response = client.delete("/api/tasks/999")

    assert response.status_code == 404


def test_filter_tasks_by_status_priority_tag_and_keyword(client: TestClient):
    first = create_task(
        client,
        title="Prepare design review",
        description="Portfolio API work",
        priority="high",
        tags="work,portfolio",
    ).json()
    create_task(
        client,
        title="Buy notebooks",
        description="Personal errand",
        priority="low",
        tags="personal",
    )
    client.patch(f"/api/tasks/{first['id']}", json={"status": "doing"})

    response = client.get(
        "/api/tasks",
        params={
            "status": "doing",
            "priority": "high",
            "tag": "portfolio",
            "q": "api",
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 1
    assert data["items"][0]["title"] == "Prepare design review"


def test_invalid_sort_returns_422(client: TestClient):
    response = client.get("/api/tasks", params={"sort": "unknown"})

    assert response.status_code == 422
