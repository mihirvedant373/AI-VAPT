import requests
import threading
from queue import Queue
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed

class SubdomainFinder:
    def __init__(self, domain, wordlist_path=None, threads=50):
        self.domain = domain
        self.threads = threads
        self.subdomains = set()
        
        # Default common subdomains if no wordlist provided
        self.default_subdomains = [
            'www', 'mail', 'ftp', 'localhost', 'webmail', 'smtp', 'pop', 'ns1', 'webdisk',
            'ns2', 'cpanel', 'whm', 'autodiscover', 'autoconfig', 'api', 'blog', 'docs',
            'dev', 'test', 'stage', 'staging', 'admin', 'app', 'portal', 'secure', 'vpn',
            'support', 'forum', 'shop', 'store', 'download', 'news', 'video', 'images',
            'img', 'static', 'cdn', 'assets', 'remote', 'upload', 'backup', 'git', 'jenkins',
            'ci', 'config', 'dashboard', 'login', 'auth', 'signup', 'manage', 'service'
        ]
        
        # Load wordlist if provided
        if wordlist_path:
            with open(wordlist_path, 'r') as f:
                self.wordlist = [line.strip() for line in f if line.strip()]
        else:
            self.wordlist = self.default_subdomains
    
    def check_subdomain(self, subdomain):
        """Check if a subdomain exists"""
        full_domain = f"http://{subdomain}.{self.domain}"
        https_url = f"https://{subdomain}.{self.domain}"
        
        try:
            # Try HTTPS first
            response = requests.get(https_url, timeout=3, verify=False)
            if response.status_code < 400:
                self.subdomains.add(f"https://{subdomain}.{self.domain}")
                print(f"[FOUND] https://{subdomain}.{self.domain} - Status: {response.status_code}")
                return True
        except:
            pass
        
        try:
            # Try HTTP
            response = requests.get(full_domain, timeout=3, verify=False)
            if response.status_code < 400:
                self.subdomains.add(f"http://{subdomain}.{self.domain}")
                print(f"[FOUND] http://{subdomain}.{self.domain} - Status: {response.status_code}")
                return True
        except:
            pass
        
        return False
    
    def check_dns_subdomain(self, subdomain):
        """Check subdomain using DNS resolution"""
        try:
            import socket
            full_domain = f"{subdomain}.{self.domain}"
            ip = socket.gethostbyname(full_domain)
            self.subdomains.add(full_domain)
            print(f"[FOUND] {full_domain} -> {ip}")
            return True
        except:
            return False
    
    def scan_with_requests(self):
        """Scan subdomains using HTTP requests"""
        print(f"\n[*] Scanning {len(self.wordlist)} potential subdomains using HTTP requests...")
        found = 0
        
        with ThreadPoolExecutor(max_workers=self.threads) as executor:
            future_to_subdomain = {
                executor.submit(self.check_subdomain, subdomain): subdomain 
                for subdomain in self.wordlist
            }
            
            for future in as_completed(future_to_subdomain):
                if future.result():
                    found += 1
        
        print(f"\n[+] Found {found} subdomains using HTTP requests")
    
    def scan_with_dns(self):
        """Scan subdomains using DNS resolution"""
        print(f"\n[*] Scanning {len(self.wordlist)} potential subdomains using DNS...")
        found = 0
        
        with ThreadPoolExecutor(max_workers=self.threads) as executor:
            future_to_subdomain = {
                executor.submit(self.check_dns_subdomain, subdomain): subdomain 
                for subdomain in self.wordlist
            }
            
            for future in as_completed(future_to_subdomain):
                if future.result():
                    found += 1
        
        print(f"\n[+] Found {found} subdomains using DNS resolution")
    
    def use_crt_sh(self):
        """Get subdomains from certificate transparency logs"""
        print(f"\n[*] Fetching subdomains from crt.sh...")
        try:
            url = f"https://crt.sh/?q=%.{self.domain}&output=json"
            response = requests.get(url, timeout=10)
            
            if response.status_code == 200:
                import json
                data = response.json()
                
                for entry in data:
                    name = entry.get('name_value', '')
                    if name:
                        subdomains = name.split('\n')
                        for sub in subdomains:
                            if sub.endswith(self.domain) and sub != self.domain:
                                sub = sub.replace('*.', '')
                                self.subdomains.add(sub)
                                print(f"[FOUND] {sub}")
                
                print(f"[+] Found {len(set([entry.get('name_value', '') for entry in data]))} subdomains from crt.sh")
            else:
                print("[-] Failed to fetch from crt.sh")
        except Exception as e:
            print(f"[-] Error fetching from crt.sh: {e}")
    
    def use_securitytrails(self, api_key=None):
        """Get subdomains from SecurityTrails API (requires API key)"""
        if not api_key:
            return
        
        print(f"\n[*] Fetching subdomains from SecurityTrails...")
        try:
            url = f"https://api.securitytrails.com/v1/domain/{self.domain}/subdomains"
            headers = {'APIKEY': api_key}
            response = requests.get(url, headers=headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                subdomains = data.get('subdomains', [])
                
                for sub in subdomains:
                    full_sub = f"{sub}.{self.domain}"
                    self.subdomains.add(full_sub)
                    print(f"[FOUND] {full_sub}")
                
                print(f"[+] Found {len(subdomains)} subdomains from SecurityTrails")
            else:
                print("[-] Failed to fetch from SecurityTrails")
        except Exception as e:
            print(f"[-] Error fetching from SecurityTrails: {e}")
    
    def save_results(self, output_file):
        """Save found subdomains to file"""
        if self.subdomains:
            with open(output_file, 'w') as f:
                for subdomain in sorted(self.subdomains):
                    f.write(f"{subdomain}\n")
            print(f"\n[+] Results saved to {output_file}")
        else:
            print("\n[-] No subdomains found to save")
    
    def run(self, use_dns=True, use_requests=True, use_crt=True, api_key=None):
        """Run all subdomain discovery methods"""
        print(f"[*] Starting subdomain discovery for: {self.domain}")
        print(f"[*] Wordlist size: {len(self.wordlist)}")
        print(f"[*] Threads: {self.threads}")
        
        if use_requests:
            self.scan_with_requests()
        
        if use_dns:
            self.scan_with_dns()
        
        if use_crt:
            self.use_crt_sh()
        
        if api_key:
            self.use_securitytrails(api_key)
        
        print(f"\n[*] Total unique subdomains found: {len(self.subdomains)}")
        if self.subdomains:
            print("\n[*] Found subdomains:")
            for sub in sorted(self.subdomains):
                print(f"  - {sub}")


def main():
    # Disable SSL warnings
    import urllib3
    urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
    
    if len(sys.argv) < 2:
        print("Usage: python subdomain_finder.py <domain> [wordlist_file] [threads]")
        print("Example: python subdomain_finder.py example.com")
        print("Example: python subdomain_finder.py example.com subdomains.txt 100")
        sys.exit(1)
    
    domain = sys.argv[1]
    wordlist = sys.argv[2] if len(sys.argv) > 2 else None
    threads = int(sys.argv[3]) if len(sys.argv) > 3 else 50
    
    # Create finder instance
    finder = SubdomainFinder(domain, wordlist, threads)
    
    # Run discovery
    finder.run(
        use_dns=True,
        use_requests=True,
        use_crt=True,
        api_key=None
    )
    
    # Save results
    if finder.subdomains:
        output_file = f"{domain}_subdomains.txt"
        finder.save_results(output_file)

if __name__ == "__main__":
    main()
