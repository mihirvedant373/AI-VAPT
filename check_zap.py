import requests

try:
    res = requests.get('http://127.0.0.1:8082/JSON/', headers={'Accept': 'application/json'})
    print("Base JSON response:", res.text)
    
    # Try to list components (if ZAP provides an endpoint for this)
    res = requests.get('http://127.0.0.1:8082/JSON/core/view/version/', headers={'Accept': 'application/json'})
    print("Version:", res.text)
except Exception as e:
    print("Error:", e)
