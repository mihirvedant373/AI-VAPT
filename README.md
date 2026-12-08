# ANTISCANNER — AI-VAPT Dashboard & Security Assessment Suite

**ANTISCANNER (AI-VAPT)** is a full-stack Web Application Vulnerability Assessment and Penetration Testing (WVAPT) platform combining a modern React + TypeScript cybersecurity dashboard with a Python Flask scanning backend.

![AI-VAPT Dashboard](Dashboard.png)

---

## ✨ Key Features

- **Background Scan Persistence:** Start a vulnerability scan, OSINT reconnaissance, or tool diagnostic and switch across dashboard tabs seamlessly—scans continue running in the background with live status indicators in the sidebar.
- **Enterprise VAPT Scanner (`EnterpriseScanner`):** Live target scanning with sitemap tree visualization, HTTP request/response history, vulnerability severity breakdown, and subdomain enumeration.
- **Python Core Scanner (`scanner.py`):** Supports **Headless Engine** (fast silent execution) and **Visual Browser View** (live Selenium Chrome automation).
- **OSINT & Reconnaissance (`ReconModule` & `subdomain_finder.py`):** Automated subdomain discovery, DNS/host intelligence, and perimeter mapping.
- **Interactive Methodology & 10-Tool Diagnostic Suite (`Methodology`):**
  - Click any tool to run live diagnostics and view CLI-formatted terminal output:
    1. **Nmap** — Layer 3/4 Network Discovery & Port Auditing
    2. **Burp Suite Professional** — Layer 7 Traffic & Policy Inspection
    3. **WPScan** — WordPress CMS & Plugin Auditing
    4. **Nikto v2.5.0** — Web Server Configuration & Banner Parsing
    5. **Gobuster v3.8.2** — Directory & URL Path Enumeration
    6. **Qualys SSL Labs** — Cryptographic Transport & TLS Evaluation
    7. **SecurityHeaders** — HTTP Response Header Compliance Auditing
    8. **VirusTotal** — Threat Intelligence & Domain Reputation
    9. **Wappalyzer** — Technology Stack Fingerprinting
    10. **WHOIS / MXToolbox** — Domain Governance & DNS/Mail Hygiene
  - Includes **Industry Standards & Methodological Frameworks** reference (OWASP Top 10 2021, OWASP WSTG, NIST SP 800-115, CVSS v3.1, MITRE CWE, MITRE CVE).
- **JSON & PDF Report Export:** Export detailed findings, reconnaissance data, and diagnostic terminal logs in both **JSON** and **PDF** (`jsPDF`) formats.
- **API Telemetry Node & OWASP Database:** Dedicated tabs for API testing and OWASP vulnerability reference.

---

## 🏗️ Architecture

![AI-VAPT Flowchart](Flowchart.png)

| Layer | Stack / Files | Description |
| :--- | :--- | :--- |
| **Frontend UI** | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Three.js | Dark-themed cybersecurity dashboard (`src/components/Dashboard.tsx` & `src/components/dashboard/`) |
| **Backend API** | Python 3, Flask, Flask-CORS | REST bridge (`backend.py`) running on `http://localhost:5000` |
| **Scanning Core** | Python, Requests, BeautifulSoup4, Selenium | Active web scanner (`scanner.py`) and multi-threaded subdomain finder (`subdomain_finder.py`) |
| **Reporting** | jsPDF, native JSON export | Client-side PDF and JSON report generation |

### Backend API Endpoints (`backend.py`)

- `POST /api/scan` — Execute vulnerability scan against a target URL
- `POST /api/stop_scan` — Stop an active scan
- `POST /api/subdomains` — Enumerate subdomains for a target domain
- `POST /api/recon` — Run OSINT & reconnaissance checks
- `POST /api/tools/run` — Execute individual diagnostic tools (`nmap`, `burp`, `wpscan`, `nikto`, `gobuster`, `qualys_ssl`, `securityheaders`, `virustotal`, `wappalyzer`, `whois_mxtoolbox`)

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **Python** (3.9+ recommended) and **pip**
- *(Optional)* **Google Chrome** for Visual Browser View mode (`scanner.py` via Selenium)

### 1. Clone the Repository

```bash
git clone https://github.com/mihirvedant373/AI-VAPT.git
cd AI-VAPT
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the Application

Open **two terminals** in the project root:

**Terminal 1 — Start the Python Flask Backend (port 5000):**
```bash
python backend.py
```

**Terminal 2 — Start the Vite Frontend Dev Server:**
```bash
npm run dev
```

Open the local URL displayed by Vite (typically `http://localhost:5173`) in your browser.

### 5. Production Build

```bash
npm run build
```

---

## 📁 Project Structure

```text
├── backend.py                  # Flask API server & 10-tool diagnostic runner
├── scanner.py                  # Automated web vulnerability scanner (Headless / Selenium)
├── subdomain_finder.py         # Multi-threaded subdomain enumeration module
├── requirements.txt            # Python dependencies
├── package.json                # Node.js dependencies & scripts
├── src/
│   ├── main.tsx                # Application entry point
│   ├── App.tsx                 # Router configuration
│   └── components/
│       ├── Dashboard.tsx       # Main dashboard layout & hoisted scan state
│       └── dashboard/
│           ├── EnterpriseScanner.tsx
│           ├── ReconModule.tsx
│           ├── Methodology.tsx
│           ├── ApiTester.tsx
│           ├── OwaspReference.tsx
│           ├── TargetSpecificationPanel.tsx
│           ├── ToolReportImporter.tsx
│           ├── VulnerabilityDashboard.tsx
│           └── VulnerabilityDetail.tsx
└── public/                     # Static assets & burp_definitions.json
```

---

## ⚠️ Legal & Ethical Disclaimer

This tool is intended **strictly for authorized security testing, educational research, and defensive vulnerability assessment**. Always obtain explicit written permission before scanning or probing any target system or domain you do not own.
