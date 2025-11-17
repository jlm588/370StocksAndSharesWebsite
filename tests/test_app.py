from datetime import datetime

from werkzeug.security import generate_password_hash

from app.app import (
    Account,
    Users,
    db,
)

def register(client, email="user@example.com", password="Password123!"):
    return client.post(
        "/register",
        data={"email": email, "password": password},
        follow_redirects=False,
    )


def login(client, email, password):
    return client.post(
        "/login",
        data={"email": email, "password": password},
        follow_redirects=False,
    )


def create_user(username="member@example.com", password="Password123!"):
    hashed = generate_password_hash(password, method="pbkdf2:sha256")
    user = Users(username=username, password=hashed)
    db.session.add(user)
    db.session.commit()
    default_account = Account(userID=user.id, accountName="Primary Account", balance=0)
    db.session.add(default_account)
    db.session.commit()
    return user, password

# Login/Auth test cases

def test_user_registration_persists_user(client, app):
    response = register(client, "reg@example.com", "Secret123!")
    assert response.status_code == 302

    with app.app_context():
        user = Users.query.filter_by(username="reg@example.com").first()
        assert user is not None


def test_duplicate_usernames_rejected(client):
    register(client, "dup@example.com", "Secret123!")
    response = register(client, "dup@example.com", "Another123!")
    assert response.status_code == 200
    assert b"Username already taken" in response.data


def test_login_requires_correct_credentials(client):
    user, password = create_user("login@example.com")

    bad_login = login(client, user.username, "badpass")
    assert b"Invalid username or password" in bad_login.data

    good_login = login(client, user.username, password)
    assert good_login.status_code == 302


def test_logout_clears_session(client, app):
    user, password = create_user("logout@example.com")
    login(client, user.username, password)

    authed_response = client.get("/api/accounts")
    assert authed_response.status_code == 200

    logout_response = client.get("/logout", follow_redirects=False)
    assert logout_response.status_code == 302

    post_logout = client.get("/api/accounts", follow_redirects=False)
    assert post_logout.status_code == 302
    assert "/login" in post_logout.headers["Location"]


def test_login_required_redirect_without_session(client):
    response = client.get("/api/accounts", follow_redirects=False)
    assert response.status_code == 302
    assert "/login" in response.headers["Location"]

# Budget API tests

def test_cross_user_account_access_denied(client, app):
    register(client, "owner@example.com", "Secret123!")

    with app.app_context():
        owner = Users.query.filter_by(username="owner@example.com").first()
        account = Account(userID=owner.id, accountName="Owner Account", balance=0)
        db.session.add(account)
        db.session.commit()
        account_id = account.id

    client.get("/logout")
    register(client, "intruder@example.com", "Secret123!")

    response = client.patch(
        f"/api/accounts/{account_id}", json={"accountName": "Hacked"}
    )
    assert response.status_code == 404


def test_expense_patch_only_updates_specified_fields(client, app):
    register(client, "editor@example.com", "Secret123!")

    accounts = client.get("/api/accounts").get_json()
    account_id = accounts[0]["id"]

    create_resp = client.post(
        "/api/expenses",
        json={
            "accountID": account_id,
            "description": "Groceries",
            "amount": -50,
            "dateProcessed": datetime.now().isoformat(),
            "category": "Food",
        },
    )
    assert create_resp.status_code == 201

    expenses = client.get("/api/expenses").get_json()
    expense_record = expenses[0]

    patch_resp = client.patch(
        f"/api/expenses/{expense_record['id']}",
        json={"description": "Groceries updated"},
    )
    assert patch_resp.status_code == 200

    updated_expense = client.get("/api/expenses").get_json()[0]
    assert updated_expense["description"] == "Groceries updated"
    assert updated_expense["amount"] == -50


def test_month_summary_splits_income_and_expenses(client):
    register(client, "summary@example.com", "Secret123!")

    accounts = client.get("/api/accounts").get_json()
    account_id = accounts[0]["id"]

    current_month = datetime.now().replace(day=15)

    client.post(
        "/api/expenses",
        json={
            "accountID": account_id,
            "description": "Salary",
            "amount": 1000,
            "dateProcessed": current_month.isoformat(),
            "category": "Income",
        },
    )

    client.post(
        "/api/expenses",
        json={
            "accountID": account_id,
            "description": "Rent",
            "amount": -400,
            "dateProcessed": current_month.isoformat(),
            "category": "Housing",
        },
    )

    summary_resp = client.get("/api/expenses/summary/monthly?months=1")
    assert summary_resp.status_code == 200
    data = summary_resp.get_json()
    assert len(data) == 1
    entry = data[0]
    assert entry["income"] == 1000
    assert entry["expenses"] == 400

# CSV import validation tests

def test_bulk_import_rejects_invalid_data(client):
    register(client, "csv@example.com", "Secret123!")

    payload = {
        "transactions": [
            {
                "Date": "2024-99-99",
                "Amount": "10",
                "Type": "expense",
                "Name": "Bad Record",
            }
        ]
    }
    response = client.post("/api/expenses/bulk", json=payload)
    assert response.status_code == 400
    assert b"Invalid date" in response.data


def test_bulk_import_handles_sql_injection_strings(client):
    register(client, "safe@example.com", "Secret123!")

    malicious_text = "Lunch'); DROP TABLE expenses; --"
    payload = {
        "transactions": [
            {
                "Date": "2024-01-15",
                "Amount": "25.50",
                "Type": "expense",
                "Name": malicious_text,
            }
        ]
    }
    response = client.post("/api/expenses/bulk", json=payload)
    assert response.status_code == 201
    expenses = client.get("/api/expenses").get_json()
    assert len(expenses) == 1
    assert expenses[0]["description"] == malicious_text