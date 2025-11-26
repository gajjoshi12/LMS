import requests
import json

BASE_URL = 'http://127.0.0.1:8000/api'

def test_api():
    print("🚀 Starting API Verification...")
    
    # 1. Test Registration
    print("\n1. Testing Registration...")
    student_data = {
        "username": "test_student_2",
        "email": "test2@waffle.com",
        "password": "password123",
        "password2": "password123",
        "first_name": "Test",
        "last_name": "Student"
    }
    try:
        response = requests.post(f"{BASE_URL}/auth/register/", json=student_data)
        if response.status_code == 201:
            print("✅ Registration successful")
            tokens = response.json()['tokens']
            access_token = tokens['access']
        else:
            print(f"⚠️ Registration skipped/failed (might already exist): {response.status_code}")
            # Try login
            response = requests.post(f"{BASE_URL}/auth/login/", json={
                "username": "test_student_2",
                "password": "password123"
            })
            if response.status_code == 200:
                print("✅ Login successful")
                access_token = response.json()['tokens']['access']
            else:
                print("❌ Login failed")
                return
    except Exception as e:
        print(f"❌ Connection error: {e}")
        return

    headers = {'Authorization': f'Bearer {access_token}'}

    # 2. Test Profile
    print("\n2. Testing Profile...")
    response = requests.get(f"{BASE_URL}/profile/", headers=headers)
    if response.status_code == 200:
        print(f"✅ Profile retrieved: {response.json()['username']}")
    else:
        print(f"❌ Profile retrieval failed: {response.status_code}")

    # 3. Test Courses List
    print("\n3. Testing Courses List...")
    response = requests.get(f"{BASE_URL}/courses/", headers=headers)
    if response.status_code == 200:
        courses = response.json()['results'] if 'results' in response.json() else response.json()
        print(f"✅ Courses retrieved: {len(courses)} courses found")
        
        if len(courses) > 0:
            course_id = courses[0]['id']
            
            # 4. Test Course Detail
            print(f"\n4. Testing Course Detail (ID: {course_id})...")
            response = requests.get(f"{BASE_URL}/courses/{course_id}/", headers=headers)
            if response.status_code == 200:
                print("✅ Course detail retrieved")
            else:
                print(f"❌ Course detail failed: {response.status_code}")
                
            # 5. Test Enrollment
            print(f"\n5. Testing Enrollment (ID: {course_id})...")
            response = requests.post(f"{BASE_URL}/courses/{course_id}/enroll/", headers=headers)
            if response.status_code in [201, 400]: # 400 if already enrolled
                print(f"✅ Enrollment request processed (Status: {response.status_code})")
            else:
                print(f"❌ Enrollment failed: {response.status_code}")
                
    else:
        print(f"❌ Courses list failed: {response.status_code}")

    print("\n✨ Verification Complete!")

if __name__ == "__main__":
    test_api()
