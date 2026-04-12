import requests

BASE_URL = "http://127.0.0.1:5000/api"

def test_ai_flow():
    print("1. Logging in as Admin...")
    admin_login = {"email": "admin@platform.com", "password": "Admin@1234"}
    res = requests.post(f"{BASE_URL}/auth/login", json=admin_login)
    admin_token = res.json().get("token")
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    print("\n2. Uploading material (quantum.docx)...")
    with open("quantum.docx", "rb") as f:
        files = {"file": f}
        data = {"title": "Quantum Physics Intro"}
        res = requests.post(f"{BASE_URL}/admin/upload", headers=admin_headers, files=files, data=data)
    
    upload_res = res.json()
    print(f"Upload Response: {res.status_code}, {upload_res}")
    material_id = upload_res.get("id")

    if not material_id:
        print("Upload failed. Stopping.")
        return

    print(f"\n3. Generating Quiz for Material {material_id}...")
    res = requests.post(f"{BASE_URL}/admin/materials/{material_id}/generate-quiz", headers=admin_headers)
    
    quiz_res = res.json()
    print(f"Quiz Generation Response: {res.status_code}")
    
    if res.status_code == 201:
        print("\nSUCCESS: AI Quiz generated successfully!")
        print("Quiz Questions Preview:")
        for i, q in enumerate(quiz_res.get('questions', [])):
            print(f"{i+1}. {q.get('question')} ({q.get('type')})")
    else:
        print(f"\nFAILED: {quiz_res.get('error')}")

if __name__ == "__main__":
    try:
        test_ai_flow()
    except Exception as e:
        print(f"Error during AI test: {e}")
