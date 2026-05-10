"""Backend API tests for ساد العقارية (Sad Real Estate)."""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://real-estate-ksa.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@sad.sa"
ADMIN_PASSWORD = "Sad@2026"


# ---------- Fixtures ----------
@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def admin_session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=30)
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    return s


# ---------- Public: properties ----------
class TestPropertiesPublic:
    def test_list_properties_returns_seeded(self, client):
        r = client.get(f"{API}/properties", timeout=30)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 6, f"Expected >=6 seeded, got {len(data)}"
        # validate schema
        p = data[0]
        for k in ["id", "title", "city", "type", "purpose", "price", "image", "created_at"]:
            assert k in p, f"missing {k}"

    def test_filter_city(self, client):
        r = client.get(f"{API}/properties", params={"city": "الرياض"}, timeout=30)
        assert r.status_code == 200
        items = r.json()
        assert len(items) >= 1
        assert all(p["city"] == "الرياض" for p in items)

    def test_filter_type(self, client):
        r = client.get(f"{API}/properties", params={"type": "villa"}, timeout=30)
        assert r.status_code == 200
        items = r.json()
        assert all(p["type"] == "villa" for p in items)

    def test_filter_purpose(self, client):
        r = client.get(f"{API}/properties", params={"purpose": "rent"}, timeout=30)
        assert r.status_code == 200
        items = r.json()
        assert all(p["purpose"] == "rent" for p in items)

    def test_filter_price_range(self, client):
        r = client.get(f"{API}/properties", params={"min_price": 1000000, "max_price": 4000000}, timeout=30)
        assert r.status_code == 200
        items = r.json()
        assert all(1000000 <= p["price"] <= 4000000 for p in items)

    def test_filter_q_search(self, client):
        r = client.get(f"{API}/properties", params={"q": "فيلا"}, timeout=30)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_filter_featured(self, client):
        r = client.get(f"{API}/properties", params={"featured": "true"}, timeout=30)
        assert r.status_code == 200
        items = r.json()
        assert all(p.get("featured") is True for p in items)

    def test_get_property_by_id(self, client):
        listing = client.get(f"{API}/properties", timeout=30).json()
        pid = listing[0]["id"]
        r = client.get(f"{API}/properties/{pid}", timeout=30)
        assert r.status_code == 200
        assert r.json()["id"] == pid

    def test_get_property_404(self, client):
        r = client.get(f"{API}/properties/nonexistent-id-xyz", timeout=30)
        assert r.status_code == 404


# ---------- Stats ----------
class TestStats:
    def test_stats(self, client):
        r = client.get(f"{API}/stats", timeout=30)
        assert r.status_code == 200
        d = r.json()
        for k in ["total_properties", "total_cities", "for_sale", "for_rent", "happy_clients"]:
            assert k in d
        assert d["total_properties"] >= 6


# ---------- Auth ----------
class TestAuth:
    def test_login_success_sets_cookies(self, client):
        s = requests.Session()
        r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert d["email"] == ADMIN_EMAIL
        assert d["role"] == "admin"
        assert "access_token" in d
        # cookie verification
        cookies = {c.name: c for c in s.cookies}
        assert "access_token" in cookies, f"httpOnly access_token cookie not set: {dict(s.cookies)}"
        assert "refresh_token" in cookies
        # httpOnly flag
        assert cookies["access_token"]._rest.get("HttpOnly") is not None or cookies["access_token"].has_nonstandard_attr("HttpOnly")

    def test_login_bad_credentials(self, client):
        r = client.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "WrongPass!"}, timeout=30)
        assert r.status_code == 401

    def test_me_requires_auth(self, client):
        # fresh session without cookies
        r = requests.get(f"{API}/auth/me", timeout=30)
        assert r.status_code == 401

    def test_me_with_cookie(self, admin_session):
        r = admin_session.get(f"{API}/auth/me", timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert d["email"] == ADMIN_EMAIL
        assert d["role"] == "admin"

    def test_me_with_bearer(self, client):
        login = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=30)
        token = login.json()["access_token"]
        r = requests.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {token}"}, timeout=30)
        assert r.status_code == 200

    def test_logout_clears_cookies(self):
        s = requests.Session()
        s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=30)
        r = s.post(f"{API}/auth/logout", timeout=30)
        assert r.status_code == 200
        # After logout, /me should fail
        r2 = s.get(f"{API}/auth/me", timeout=30)
        assert r2.status_code == 401


# ---------- Contact ----------
class TestContact:
    contact_id = None

    def test_create_contact_public(self, client):
        r = client.post(f"{API}/contact", json={
            "name": "TEST_عميل",
            "email": "test_user@example.com",
            "phone": "0555000111",
            "message": "TEST_message - أريد الاستفسار"
        }, timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert "id" in d
        assert d["read"] is False
        TestContact.contact_id = d["id"]

    def test_list_contacts_requires_admin(self, client):
        r = requests.get(f"{API}/contact", timeout=30)
        assert r.status_code == 401

    def test_list_contacts_admin(self, admin_session):
        r = admin_session.get(f"{API}/contact", timeout=30)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        assert any(c["id"] == TestContact.contact_id for c in items)

    def test_delete_contact_admin(self, admin_session):
        if not TestContact.contact_id:
            pytest.skip("no contact created")
        r = admin_session.delete(f"{API}/contact/{TestContact.contact_id}", timeout=30)
        assert r.status_code == 200


# ---------- Admin Property CRUD ----------
class TestPropertyAdmin:
    new_id = None

    def test_create_requires_auth(self, client):
        payload = {"title": "TEST_t", "city": "الرياض", "type": "villa", "purpose": "sale",
                   "price": 100000, "image": "https://x/y.jpg"}
        r = requests.post(f"{API}/properties", json=payload, timeout=30)
        assert r.status_code == 401

    def test_create_property_admin(self, admin_session):
        payload = {
            "title": "TEST_فيلا اختبار",
            "description": "TEST desc",
            "city": "الرياض",
            "district": "TEST",
            "type": "villa",
            "purpose": "sale",
            "price": 1234567,
            "area": 400,
            "bedrooms": 5,
            "bathrooms": 4,
            "image": "https://images.unsplash.com/test.jpg",
            "images": [],
            "featured": False,
        }
        r = admin_session.post(f"{API}/properties", json=payload, timeout=30)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["title"] == payload["title"]
        assert d["price"] == payload["price"]
        assert "id" in d
        TestPropertyAdmin.new_id = d["id"]

        # verify GET
        g = requests.get(f"{API}/properties/{d['id']}", timeout=30)
        assert g.status_code == 200
        assert g.json()["title"] == payload["title"]

    def test_update_property(self, admin_session):
        pid = TestPropertyAdmin.new_id
        assert pid
        payload = {
            "title": "TEST_فيلا محدثة",
            "description": "updated",
            "city": "جدة",
            "district": "TEST",
            "type": "villa",
            "purpose": "rent",
            "price": 555555,
            "area": 410,
            "bedrooms": 5,
            "bathrooms": 4,
            "image": "https://images.unsplash.com/test.jpg",
            "images": [],
            "featured": True,
        }
        r = admin_session.put(f"{API}/properties/{pid}", json=payload, timeout=30)
        assert r.status_code == 200
        assert r.json()["title"] == "TEST_فيلا محدثة"
        # verify
        g = requests.get(f"{API}/properties/{pid}", timeout=30).json()
        assert g["price"] == 555555
        assert g["city"] == "جدة"
        assert g["purpose"] == "rent"

    def test_update_404(self, admin_session):
        payload = {"title": "x", "city": "x", "type": "villa", "purpose": "sale", "price": 1, "image": "x"}
        r = admin_session.put(f"{API}/properties/nope-xyz", json=payload, timeout=30)
        assert r.status_code == 404

    def test_delete_property(self, admin_session):
        pid = TestPropertyAdmin.new_id
        r = admin_session.delete(f"{API}/properties/{pid}", timeout=30)
        assert r.status_code == 200
        # verify gone
        g = requests.get(f"{API}/properties/{pid}", timeout=30)
        assert g.status_code == 404

    def test_delete_404(self, admin_session):
        r = admin_session.delete(f"{API}/properties/nope-xyz", timeout=30)
        assert r.status_code == 404
