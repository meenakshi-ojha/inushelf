import pytest
from django.core.management import call_command
from rest_framework.test import APIClient

pytestmark = pytest.mark.django_db
VIEWER = {"HTTP_X_VIEWER_ID": "11111111-1111-4111-8111-111111111111"}


@pytest.fixture
def client():
    call_command("seed")
    return APIClient()


def test_series_list_and_detail(client):
    listing = client.get("/api/series/").json()
    assert len(listing["results"]) == listing["count"] > 8
    detail = client.get("/api/series/black-torch/").json()
    numbers = [e["number"] for e in detail["episodes"]]
    assert numbers == sorted(numbers) and numbers[0] == 1


def test_watchlist_add_and_remove(client):
    assert client.put("/api/watchlist/black-torch/", **VIEWER).status_code == 204
    assert [s["slug"] for s in client.get("/api/watchlist/", **VIEWER).json()] == ["black-torch"]
    client.delete("/api/watchlist/black-torch/", **VIEWER)
    assert client.get("/api/watchlist/", **VIEWER).json() == []


def test_progress_is_saved_and_validated(client):
    episode = client.get("/api/series/black-torch/").json()["episodes"][0]["id"]
    url = f"/api/progress/{episode}/"
    assert client.put(url, {"position_sec": 90}, format="json", **VIEWER).status_code == 200
    assert client.get(url, **VIEWER).json()["position_sec"] == 90
    assert client.put(url, {"position_sec": -1}, format="json", **VIEWER).status_code == 400


def test_viewer_header_is_required(client):
    assert client.get("/api/watchlist/").status_code == 400
