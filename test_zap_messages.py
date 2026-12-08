import urllib.request
import urllib.parse
import json

apikey = 'b092epfd03tdnu5hb8uttnlqg'
proxy = urllib.request.ProxyHandler({'http': '127.0.0.1:8082', 'https': '127.0.0.1:8082'})
opener = urllib.request.build_opener(proxy)
urllib.request.install_opener(opener)

zap_base = 'http://zap'

def zap_api(endpoint, params):
    params['apikey'] = apikey
    query = urllib.parse.urlencode(params)
    url = f"{zap_base}{endpoint}?{query}"
    
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=10) as response:
            return json.loads(response.read().decode('utf-8'))
    except Exception as e:
        print(f"Failed: {e}")
        return {}

r_messages = zap_api('/JSON/core/view/messages/', {'start': 0, 'count': 5})
print(json.dumps(r_messages, indent=2))
