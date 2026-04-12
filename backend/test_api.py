import requests
import json

BASE_URL = "http://127.0.0.1:5000/api"

def test_flow():
    print("1. Registering student...")
    reg_data = {
        "name": "Test Student",
        "email": "student@test.com",
        "password": "password123"
    }
    res = requests.post(f"{BASE_URL}/auth/register", json=reg_data)
    print(f"Register Response: {res.status_code}, {res.json()}")

    print("\n2. Attempting login before approval...")
    login_data = {"email": "student@test.com", "password": "password123"}
    res = requests.post(f"{BASE_URL}/auth/login", json=login_data)
    print(f"Login Response (Pending): {res.status_code}, {res.json()}")

    print("\n3. Logging in as Admin to approve...")
    admin_login = {"email": "admin@platform.com", "password": "Admin@1234"}
    res = requests.post(f"{BASE_URL}/auth/login", json=admin_login)
    admin_token = res.json().get("token")
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    
    print("\n4. Fetching users list...")
    res = requests.get(f"{BASE_URL}/admin/users", headers=admin_headers)
    users = res.json()
    student_id = next(u['id'] for u in users if u['email'] == 'student@test.com')
    print(f"Student ID: {student_id}")

    print(f"\n5. Approving student {student_id}...")
    res = requests.patch(f"{BASE_URL}/admin/users/{student_id}/allow", headers=admin_headers)
    print(f"Approve Response: {res.status_code}, {res.json()}")

    print("\n6. Attempting login after approval...")
    res = requests.post(f"{BASE_URL}/auth/login", json=login_data)
    print(f"Login Response (Approved): {res.status_code}, {res.json()}")
    student_token = res.json().get("token")
    
    if student_token:
        print("\nSUCCESS: API Flow verified!")
    else:
        print("\nFAILED: Student login failed after approval.")

if __name__ == "__main__":
    try:
        test_flow()
    except Exception as e:
        print(f"Error during test: {e}")
