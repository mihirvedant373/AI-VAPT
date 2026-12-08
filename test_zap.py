import urllib.request
import json

proxy = urllib.request.ProxyHandler({'http': '127.0.0.1:8082', 'https': '127.0.0.1:8082'})
opener = urllib.request.build_opener(proxy)
urllib.request.install_opener(opener)

try:
    req = urllib.request.Request("http://zap/JSON/core/view/version/")
    with urllib.request.urlopen(req) as res:
        print(res.read().decode())
        
    req = urllib.request.Request("http://zap/JSON/spider/view/domains/")
    with urllib.request.urlopen(req) as res:
        print(res.read().decode())
except Exception as e:
    print("Error:", e)
    if hasattr(e, 'read'):
        print(e.read().decode())
