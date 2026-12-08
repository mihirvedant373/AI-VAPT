import React, { useState, useEffect } from 'react';
import { Shield, Hammer, ClipboardList, Play, X, Terminal, Loader, FileJson, Download } from 'lucide-react';
import jsPDF from 'jspdf';

interface ScanMode {
  id: string;
  name: string;
  description: string;
}

interface Tool {
  slug: string;
  name: string;
  purpose: string;
  target: string;
  category: string;
  instructions?: string;
  modes: ScanMode[];
}

const tools: Tool[] = [
  { 
    slug: 'nmap', 
    name: 'Nmap (Network Mapper)', 
    purpose: 'Actively probes target networks to identify alive hosts, open communication ports, active services, and specific operating system signatures.', 
    target: 'Layer 3/4 (Network & Transport Layers)', 
    category: 'Network', 
    instructions: 'Maps out active perimeter endpoints and scans open ports.',
    modes: [
      { id: 'quick', name: 'Quick Discovery Scan', description: 'Checks top 15 critical service ports.' },
      { id: 'full', name: 'Full 65k Port Scan', description: 'Scans all 65,535 TCP ports on the target host.' },
      { id: 'os_service', name: 'OS & Service Version Detection', description: 'Fingerprints host system OS and service versions.' }
    ]
  },
  { 
    slug: 'burp', 
    name: 'Burp Suite Professional', 
    purpose: 'Intercepts and manipulates live web traffic flowing between the client\'s browser and the backend server. It runs an automated active scanner to discover complex flaws.', 
    target: 'Layer 7 (Application Layer)', 
    category: 'Application', 
    instructions: 'Intercepts, manipulates, and scans layer 7 transactions.',
    modes: [
      { id: 'csp_audit', name: 'Content Security Policy (CSP) Audit', description: 'Checks CSP header isolation policies.' },
      { id: 'session_hygiene', name: 'Cookie Session Metrics Analysis', description: 'Audits cookie security attributes (Secure, HttpOnly, SameSite).' },
      { id: 'active_scan', name: 'Automated Active Vulnerability Scan', description: 'Emulates active Burp Scanner payloads for injection/BAC.' }
    ]
  },
  { 
    slug: 'wpscan', 
    name: 'WPScan (WordPress Security Scanner)', 
    purpose: 'Scans WordPress-based Content Management Systems to enumerate installed third-party plugins, themes, database user handles, and core framework version strings.', 
    target: 'CMS Architecture & Application Layer', 
    category: 'CMS', 
    instructions: 'Scans WordPress files, plugins, and enumerates database users.',
    modes: [
      { id: 'passive', name: 'Passive RSS Feed & Meta Scan', description: 'Identifies core version and themes via passive parser.' },
      { id: 'plugins', name: 'Active Plugin & Theme Enumeration', description: 'Brute-forces common plugin and theme directories.' },
      { id: 'users', name: 'Database User Handle Enumeration', description: 'Enumerates usernames via REST API endpoint.' }
    ]
  },
  { 
    slug: 'nikto', 
    name: 'Nikto v2.5.0', 
    purpose: 'Evaluates web server deployments for software misconfigurations, dangerous leftover files, verbose tracking banners, and cross-framework software signature bleed.', 
    target: 'Web Server Configuration & Banner Parsing', 
    category: 'Web Server', 
    instructions: 'Audits server software versions, configs, and banners.',
    modes: [
      { id: 'banner_parse', name: 'Banner Parsing & Misconfiguration Check', description: 'Analyzes public banners for configuration disclosures.' },
      { id: 'disclosure_scan', name: 'Information Disclosure & Environment Scan', description: 'Probes web root for leftover staging configs and .env files.' },
      { id: 'http_methods', name: 'HTTP Server Methods Auditing', description: 'Scans for dangerous methods (TRACE, PUT, DELETE).' }
    ]
  },
  { 
    slug: 'gobuster', 
    name: 'Gobuster v3.8.2', 
    purpose: 'Executes rapid directory and file brute-forcing by hammering a web server with a massive dictionary list to expose hidden paths, admin portals, staging files, or orphaned backup archives.', 
    target: 'Directory & URL Path Enumeration', 
    category: 'Enumeration', 
    instructions: 'Performs dictionary path attacks against the target web root.',
    modes: [
      { id: 'dir_brute', name: 'Rapid Directory Brute-Force', description: 'Fuzzes 20+ common directories and files.' },
      { id: 'file_probe', name: 'Orphaned Backups & Config Scan', description: 'Fuzzes files with extensions like .zip, .bak, .env, .sql.' },
      { id: 'subdomain', name: 'DNS Subdomain Discovery', description: 'Enumerates active subdomains via zone fuzzer.' }
    ]
  },
  { 
    slug: 'qualys_ssl', 
    name: 'Qualys SSL Labs', 
    purpose: 'Evaluates the cryptographic posture of HTTPS configurations by stress-testing protocol support (e.g., TLS versions), testing cipher suite negotiation strength, and checking certificate lifecycle validation.', 
    target: 'Cryptographic Transport Security', 
    category: 'SSL/TLS', 
    instructions: 'Queries Qualys SSL Labs framework for TLS evaluations.',
    modes: [
      { id: 'cached', name: 'Cached Grade Check', description: 'Retrieves instant scorecard ratings from TLS cache.' },
      { id: 'live', name: 'Live Cryptographic Cipher Scan', description: 'Dispatches active probes for TLS protocol/cipher compatibility.' }
    ]
  },
  { 
    slug: 'securityheaders', 
    name: 'SecurityHeaders', 
    purpose: 'Performs automated forensic analysis on raw HTTP response headers to verify the deployment of security instruction profiles that protect browsers from client-side attacks.', 
    target: 'Browser Isolation and Client Containment Compliance', 
    category: 'Headers', 
    instructions: 'Analyzes HTTP security headers and scores overall compliance.',
    modes: [
      { id: 'scorecard', name: 'Forensic Response Header Scorecard', description: 'Audits missing client protection policies (HSTS, CSP).' },
      { id: 'csp_isolation', name: 'Client Browser Hardening Audit', description: 'Detailed isolation audit of framing, scripts, and media headers.' }
    ]
  },
  { 
    slug: 'virustotal', 
    name: 'VirusTotal', 
    purpose: 'Aggregates multi-engine threat intelligence and domain blocklist reputation indices to evaluate if an ecosystem\'s assets or IPs are flagged for malicious distributions or spam history.', 
    target: 'Domain Reputation & Threat Intelligence', 
    category: 'Threat Intel', 
    instructions: 'Performs reputation checks against intelligence lists.',
    modes: [
      { id: 'reputation', name: 'Domain Reputation Registry Check', description: 'Queries blocklists and spam monitors.' },
      { id: 'threat_intel', name: 'Malware Feeds Block Search', description: 'Checks Abuse.ch registries for malware associations.' }
    ]
  },
  { 
    slug: 'wappalyzer', 
    name: 'Wappalyzer', 
    purpose: 'Fingerprints the functional software stack powering a target application by analyzing passive data elements, script footprints, and response traits.', 
    target: 'Application Infrastructure Stack Mapping', 
    category: 'Fingerprint', 
    instructions: 'Extracts framework and library versions from responses.',
    modes: [
      { id: 'passive_stack', name: 'Passive Software Stack Mapping', description: 'Probes index pages and headers for servers and builders.' },
      { id: 'script_footprint', name: 'Script & Cookie Signature Discovery', description: 'Discovers JS versions and cookie-based backend languages.' }
    ]
  },
  { 
    slug: 'whois_mxtoolbox', 
    name: 'WHOIS / MXToolbox', 
    purpose: 'Inspects public domain governance details, administrative registrar registries, DNS Zone records, and electronic Mail Exchange (MX) security properties.', 
    target: 'DNS Zone Hygiene & Domain Governance', 
    category: 'DNS/Mail', 
    instructions: 'Queries domain name records and audits electronic mail routing.',
    modes: [
      { id: 'whois_gov', name: 'Domain Expiration & Governance Audit', description: 'Checks registration validity, locks, and registrars.' },
      { id: 'mx_hygiene', name: 'Mail Exchange (MX) Routing Probing', description: 'Maps out active mail relays and SMTP hygiene policies.' }
    ]
  }
];

const frameworks = [
  { name: 'OWASP Top 10 (2021)', desc: 'Standardized baseline framework used to categorize and rank critical application-layer vulnerabilities.' },
  { name: 'OWASP Web Security Testing Guide (WSTG)', desc: 'Authoritative technical pipeline manual providing verification commands for active perimeter probing.' },
  { name: 'NIST SP 800-115', desc: 'Technical Guide to Information Security Testing and Assessment used to govern auditing boundaries and data handling.' },
  { name: 'CVSS v3.1 Specification Matrix', desc: 'Quantitative equations used to score exploit vectors and assign severity scores.' },
  { name: 'MITRE CWE', desc: 'Common Weakness Enumeration database tracking code flaws and security anomalies.' },
  { name: 'MITRE CVE', desc: 'Common Vulnerabilities and Exposures master index tracking verified public vendor security flaws.' }
];

export default function Methodology({ onScanStatusChange }: { onScanStatusChange?: (scanning: boolean) => void }) {
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [selectedMode, setSelectedMode] = useState<string>('');
  const [target, setTarget] = useState('https://tutechsolutions.com');
  const [isRunning, setIsRunning] = useState(false);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);

  // Automatically pre-fill mode when tool changes
  useEffect(() => {
    if (selectedTool && selectedTool.modes.length > 0) {
      setSelectedMode(selectedTool.modes[0].id);
    }
  }, [selectedTool]);

  const handleRunDiagnostic = async () => {
    if (!selectedTool || !target) return;
    setIsRunning(true);
    if (onScanStatusChange) onScanStatusChange(true);
    setConsoleLogs([
      `[*] Connecting to local telemetry daemon...`, 
      `[*] Executing diagnostic node: ${selectedTool.name}`,
      `[*] Scan Mode Selected: ${selectedTool.modes.find(m => m.id === selectedMode)?.name}`
    ]);
    
    try {
      const response = await fetch('http://localhost:5000/api/tools/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tool: selectedTool.slug,
          mode: selectedMode,
          target: target
        })
      });
      
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Server returned an error');
      }
      
      if (data.logs) {
        setConsoleLogs(prev => [...prev, ...data.logs]);
      } else {
        setConsoleLogs(prev => [...prev, '[+] Finished with no logs returned.']);
      }
    } catch (e: any) {
      setConsoleLogs(prev => [...prev, `[!] Diagnostic Failure: ${e.message}`]);
    } finally {
      setIsRunning(false);
      if (onScanStatusChange) onScanStatusChange(false);
    }
  };

  const exportDiagnosticJSON = () => {
    if (consoleLogs.length === 0) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      tool: selectedTool?.name,
      mode: selectedTool?.modes.find(m => m.id === selectedMode)?.name,
      target,
      timestamp: new Date().toISOString(),
      logs: consoleLogs
    }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    
    let hostname = "unknown";
    try { hostname = new URL(target).hostname; } catch(e) { hostname = target; }
    
    downloadAnchor.setAttribute("download", `Antiscanner_Diagnostic_${selectedTool?.slug}_${hostname}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const exportDiagnosticPDF = () => {
    if (consoleLogs.length === 0) return;
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.setTextColor(66, 133, 244);
    doc.text("ANTISCANNER Diagnostic Logs", 14, 20);
    
    doc.setFontSize(11);
    doc.setTextColor(120, 120, 120);
    doc.text(`Tool: ${selectedTool?.name}`, 14, 28);
    doc.text(`Mode: ${selectedTool?.modes.find(m => m.id === selectedMode)?.name}`, 14, 34);
    doc.text(`Target: ${target}`, 14, 40);
    doc.text(`Timestamp: ${new Date().toLocaleString()}`, 14, 46);

    let y = 55;
    doc.setFont("courier", "normal");
    doc.setFontSize(8);
    doc.setTextColor(40, 40, 40);
    
    consoleLogs.forEach(line => {
      const wrapped = doc.splitTextToSize(line, 180);
      if (y + (wrapped.length * 4.5) > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(wrapped, 14, y);
      y += wrapped.length * 4.5 + 1;
    });

    let hostname = "unknown";
    try { hostname = new URL(target).hostname; } catch(e) { hostname = target; }
    doc.save(`Antiscanner_Diagnostic_${selectedTool?.slug}_${hostname}.pdf`);
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto font-['Inter'] text-gray-300 relative">
      <div className="flex justify-between items-center mb-2">
        <div>
          <h2 className="text-3xl font-bold font-['Outfit'] flex items-center gap-3 text-white">
            <Shield className="text-[#4285F4] w-8 h-8" /> Audit Methodology & Toolset
          </h2>
          <p className="text-gray-400 mt-2">Baseline frameworks and scanning technologies deployed during this security assessment. Click any tool to configure and execute a diagnostic run.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left/Center Column: Tools Table */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="ag-card p-6 bg-black/40 border border-white/10 rounded-xl relative overflow-hidden">
            <div className="flex items-center gap-2 mb-4">
              <Hammer className="text-[#4285F4] w-5 h-5" />
              <h3 className="text-lg font-bold font-['Outfit'] text-white">Auditing Toolset</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400">
                    <th className="py-3 px-4 font-semibold">Tool</th>
                    <th className="py-3 px-4 font-semibold">Analytical Purpose</th>
                    <th className="py-3 px-4 font-semibold">Layer / Target</th>
                    <th className="py-3 px-4 font-semibold">Category</th>
                  </tr>
                </thead>
                <tbody>
                  {tools.map((tool, idx) => (
                    <tr 
                      key={idx} 
                      onClick={() => {
                        setSelectedTool(tool);
                        setConsoleLogs([]);
                      }}
                      className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors duration-150 group"
                    >
                      <td className="py-3 px-4 font-semibold text-white font-mono group-hover:text-[#4285F4] transition-colors">{tool.name}</td>
                      <td className="py-3 px-4 text-gray-300">{tool.purpose}</td>
                      <td className="py-3 px-4 text-gray-400 text-xs font-mono">{tool.target}</td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#4285F4]/10 text-[#4285F4] border border-[#4285F4]/20 group-hover:bg-[#4285F4]/20 transition-all">
                          {tool.category}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Industry Standards */}
        <div className="flex flex-col gap-4">
          <div className="ag-card p-6 bg-black/40 border border-white/10 rounded-xl flex-1">
            <div className="flex items-center gap-2 mb-6">
              <ClipboardList className="text-[#4285F4] w-5 h-5" />
              <h3 className="text-lg font-bold font-['Outfit'] text-white">Methodological Frameworks</h3>
            </div>

            <div className="space-y-4">
              {frameworks.map((fw, idx) => (
                <div 
                  key={idx}
                  className="p-4 border border-white/5 rounded-xl bg-white/5 hover:border-[#4285F4]/40 transition-all duration-200 group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#4285F4] group-hover:shadow-[0_0_8px_#4285F4] transition-all" />
                    <h4 className="font-semibold text-sm text-white group-hover:text-[#4285F4] transition-colors">{fw.name}</h4>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed pl-3">{fw.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Diagnostic Modal */}
      {selectedTool && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0D0D0D] border border-white/15 rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl animate-fade-in flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-black/40">
              <div className="flex items-center gap-2">
                <Terminal className="text-[#4285F4] w-5 h-5" />
                <h3 className="text-lg font-bold font-['Outfit'] text-white">Live Diagnostics: {selectedTool.name}</h3>
              </div>
              <button 
                onClick={() => {
                  setSelectedTool(null);
                  setConsoleLogs([]);
                }}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-4">
              <div>
                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#4285F4]/10 text-[#4285F4] border border-[#4285F4]/20 mb-2">
                  {selectedTool.category}
                </span>
                <p className="text-sm text-gray-400">{selectedTool.purpose}</p>
                <p className="text-xs text-gray-500 mt-1 italic font-semibold">{selectedTool.instructions}</p>
              </div>

              {/* Scan Mode Selection */}
              <div className="bg-white/5 p-4 rounded-lg border border-white/5 flex flex-col gap-3">
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400">Select Audit Method / Scan Mode</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {selectedTool.modes.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMode(m.id)}
                      className={`p-3 rounded-lg border text-left flex flex-col gap-1 transition-all ${selectedMode === m.id ? 'bg-[#4285F4]/20 border-[#4285F4] text-white shadow-[0_0_8px_rgba(66,133,244,0.2)]' : 'bg-black/40 border-white/5 text-gray-400 hover:bg-white/5'}`}
                    >
                      <span className="font-bold text-xs">{m.name}</span>
                      <span className="text-[10px] text-gray-500 leading-tight">{m.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Input section */}
              <div className="flex gap-4 items-end bg-white/5 p-4 rounded-lg border border-white/5">
                <div className="flex-1">
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Diagnostic Target</label>
                  <input 
                    type="text" 
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    className="ag-input w-full py-2 bg-black/60 border border-white/10 text-white rounded px-3 text-sm focus:border-[#4285F4] focus:outline-none"
                    placeholder="example.com"
                  />
                </div>
                <button 
                  onClick={handleRunDiagnostic} 
                  disabled={isRunning || !target} 
                  className="bg-[#4285F4] hover:bg-[#4285F4]/90 disabled:opacity-50 text-white font-semibold text-sm px-5 py-2.5 rounded transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(66,133,244,0.3)]"
                >
                  {isRunning ? (
                    <>
                      <Loader className="animate-spin" size={16} />
                      Running...
                    </>
                  ) : (
                    <>
                      <Play size={16} />
                      Launch
                    </>
                  )}
                </button>
              </div>

              {/* Terminal Logs */}
              <div className="flex-1 bg-black border border-white/10 rounded-lg p-4 font-mono text-xs flex flex-col min-h-[220px] max-h-[300px]">
                <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2">
                  <div className="flex items-center gap-4">
                    <span className="text-gray-500 font-bold uppercase tracking-wider">Diagnostic Terminal</span>
                    {consoleLogs.length > 0 && !isRunning && (
                      <div className="flex items-center gap-1.5">
                        <button 
                          onClick={exportDiagnosticJSON} 
                          title="Export JSON"
                          className="text-[10px] text-blue-400 hover:text-blue-300 font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 flex items-center gap-1"
                        >
                          <FileJson size={10} /> JSON
                        </button>
                        <button 
                          onClick={exportDiagnosticPDF} 
                          title="Export PDF"
                          className="text-[10px] text-purple-400 hover:text-purple-300 font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 flex items-center gap-1"
                        >
                          <Download size={10} /> PDF
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/80"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500/80"></span>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto space-y-1.5 pr-2 custom-scrollbar">
                  {consoleLogs.length === 0 ? (
                    <span className="text-gray-600 italic">Terminal idle. Set mode/target and click Launch to execute.</span>
                  ) : (
                    consoleLogs.map((log, idx) => {
                      let colorClass = 'text-gray-300';
                      if (log.startsWith('┌──') || log.startsWith('└─')) {
                        colorClass = 'text-sky-400 font-bold';
                      } else if (log.startsWith('[+]')) {
                        colorClass = 'text-emerald-400';
                      } else if (log.startsWith('[!]')) {
                        colorClass = 'text-amber-400 font-semibold';
                      } else if (log.startsWith('[*]')) {
                        colorClass = 'text-blue-400';
                      } else if (log.startsWith('[-]')) {
                        colorClass = 'text-rose-400';
                      } else if (log.startsWith('[i]')) {
                        colorClass = 'text-purple-400 font-semibold';
                      }

                      return (
                        <div key={idx} className={`${colorClass} whitespace-pre-wrap leading-relaxed`}>
                          {log}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
