import requests
import json

# Test login endpoint
url = "http://localhost:5001/api/login"
data = {
    "username": "admin",
    "password": "admin123"
}

try:
    response = requests.post(url, json=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    if response.status_code == 200:
        print("\n✅ Admin login successful!")
    
    # Test customer login
    data2 = {
        "username": "john_doe",
        "password": "password123"
    }
    response2 = requests.post(url, json=data2)
    print(f"\nCustomer Status Code: {response2.status_code}")
    print(f"Customer Response: {json.dumps(response2.json(), indent=2)}")
    
    if response2.status_code == 200:
        print("\n✅ Customer login successful!")
        
except Exception as e:
    print(f"❌ Error: {e}")
