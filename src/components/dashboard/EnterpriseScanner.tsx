import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Globe, Server, AlertTriangle, Terminal, Code2, Network, FileJson, Search, Play, Square, Download, Activity, Settings, X, CheckCircle2 } from 'lucide-react';
import jsPDF from 'jspdf';

interface Vuln {
  id: string;
  url: string;
  name: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
  description: string;
  request: string;
  response: string;
}

interface HttpHistoryItem {
  id: string;
  method: string;
  url: string;
  status_code: string;
  status_reason: string;
  rtt: string;
  size: number;
  request: string;
  response: string;
}

const SiteMapNode = ({ node }: { node: any }) => {
  const [expanded, setExpanded] = useState(true);
  
  if (!node) return null;
  
  const hasChildren = node.children && node.children.length > 0;
  
  return (
    <div className="py-0.5 flex flex-col">
      <div 
        className="flex items-center gap-2 text-gray-300 hover:text-white cursor-pointer select-none"
        onClick={() => hasChildren && setExpanded(!expanded)}
      >
        {node.type === 'domain' ? <Globe size={14} className="text-[#4285F4] shrink-0" /> :
         node.type === 'dir' ? <Server size={14} className="text-yellow-500 shrink-0" /> :
         <FileJson size={14} className="text-gray-500 shrink-0" />}
        <span className="truncate">{node.name}</span>
        {hasChildren && (
          <span className="text-gray-600 text-[10px] ml-1">{expanded ? '▼' : '▶'}</span>
        )}
      </div>
      {expanded && hasChildren && (
        <div className="ml-2 border-l border-white/10 pl-3 mt-0.5">
          {node.children.map((child: any, i: number) => (
            <SiteMapNode key={i} node={child} />
          ))}
        </div>
      )}
    </div>
  );
};

export default function EnterpriseScanner({ onScanStatusChange }: { onScanStatusChange?: (scanning: boolean) => void }) {
  const [target, setTarget] = useState('https://example.com');
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [vulns, setVulns] = useState<Vuln[]>([]);
  const [selectedVuln, setSelectedVuln] = useState<Vuln | null>(null);
  const [showConfig, setShowConfig] = useState(false);
  const [burpDefs, setBurpDefs] = useState<any[]>([]);
  const [httpHistory, setHttpHistory] = useState<HttpHistoryItem[]>([]);
  const [subdomains, setSubdomains] = useState<string[]>([]);
  const [loadingSubdomains, setLoadingSubdomains] = useState(false);
  const [configActiveTab, setConfigActiveTab] = useState<'policies' | 'subdomains'>('policies');

  useEffect(() => {
    fetch('/burp_definitions.json')
      .then(res => res.json())
      .then(data => setBurpDefs(data))
      .catch(err => console.error("Failed to load burp defs", err));
  }, []);
  
  const [sitemap, setSitemap] = useState<any[]>([]);
  const [spiderUrls, setSpiderUrls] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'issues' | 'urls' | 'history'>('issues');
  const [currentScanId, setCurrentScanId] = useState<string | null>(null);

  const loadSubdomains = async () => {
    if (subdomains.length > 0 || loadingSubdomains) return;
    setLoadingSubdomains(true);
    try {
      const res = await fetch('http://localhost:5000/api/subdomains', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target })
      });
      const data = await res.json();
      if (data.subdomains) {
        setSubdomains(data.subdomains);
      }
    } catch (e) {
      console.error("Failed to load subdomains", e);
    } finally {
      setLoadingSubdomains(false);
    }
  };

  const generateRealisticVulns = (domain: string) => {
    return [
      {
        id: 'VULN-001',
        url: `${domain}/api/v1/users?id=1' OR '1'='1`,
        name: 'SQL Injection (Blind)',
        severity: 'Critical' as const,
        description: 'The id parameter appears to be vulnerable to SQL injection. A boolean-based blind technique was successful.',
        request: `GET /api/v1/users?id=1' OR '1'='1 HTTP/1.1\nHost: ${domain.replace('https://', '')}\nUser-Agent: Antiscanner-Agent/1.0\nAccept: */*`,
        response: `HTTP/1.1 200 OK\nContent-Type: application/json\n\n{"users": [{"id": 1, "role": "admin"}, {"id": 2, "role": "user"}]}`
      },
      {
        id: 'VULN-002',
        url: `${domain}/admin/login.php`,
        name: 'Broken Authentication',
        severity: 'High' as const,
        description: 'No rate limiting is applied to the login endpoint, allowing for rapid brute-force attacks against user accounts.',
        request: `POST /admin/login.php HTTP/1.1\nHost: ${domain.replace('https://', '')}\nContent-Type: application/x-www-form-urlencoded\n\nusername=admin&password=admin123`,
        response: `HTTP/1.1 401 Unauthorized\nContent-Type: text/html\n\nInvalid credentials.`
      },
      {
        id: 'VULN-003',
        url: `${domain}/public/robots.txt`,
        name: 'Sensitive Information Disclosure',
        severity: 'Medium' as const,
        description: 'The robots.txt file reveals the location of administrative panels and internal API structures.',
        request: `GET /public/robots.txt HTTP/1.1\nHost: ${domain.replace('https://', '')}`,
        response: `HTTP/1.1 200 OK\nContent-Type: text/plain\n\nUser-agent: *\nDisallow: /admin/\nDisallow: /api/v1/internal/`
      },
      {
        id: 'VULN-004',
        url: domain,
        name: 'Missing Security Headers',
        severity: 'Low' as const,
        description: 'Strict-Transport-Security and Content-Security-Policy headers are missing from the server response.',
        request: `GET / HTTP/1.1\nHost: ${domain.replace('https://', '')}`,
        response: `HTTP/1.1 200 OK\nServer: nginx/1.18.0\nX-Powered-By: PHP/7.4.3\n\n<html>...</html>`
      }
    ];
  };

  const handleScan = async () => {
    if (!target) return;
    setIsScanning(true);
    if (onScanStatusChange) onScanStatusChange(true);
    setProgress(0);
    setLogs([]);
    setVulns([]);
    setSelectedVuln(null);
    setHttpHistory([]);

    const scanId = Date.now().toString();
    setCurrentScanId(scanId);

    const addLog = (msg: string) => setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    
    addLog(`Initializing backend engine for ${target}...`);
    addLog(`Establishing connection to Python core on port 5000...`);
    
    // Start fake progress bar just for visual effect while waiting for backend
    let currentProgress = 0;
    const progressInterval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 10) + 1;
      if (currentProgress > 90) currentProgress = 90; // Hold at 90 until fetch returns
      setProgress(currentProgress);
    }, 1500);

    try {
      // Fetch subdomains automatically during scan
      addLog(`Querying Certificate Transparency Logs for subdomains...`);
      let fetchedSubdomains: string[] = [];
      try {
        const subRes = await fetch('http://localhost:5000/api/subdomains', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ target })
        });
        const subData = await subRes.json();
        if (subData.subdomains) {
            fetchedSubdomains = subData.subdomains;
            setSubdomains(fetchedSubdomains);
            addLog(`Discovered ${fetchedSubdomains.length} subdomains.`);
        }
      } catch(e) {
         addLog(`Failed to discover subdomains.`);
      }
      
      const response = await fetch(`http://localhost:5000/api/scan?scan_id=${scanId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          target: target,
          visual: false 
        })
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const data = JSON.parse(line);
            if (data.type === 'log') {
              let cleanLog = data.message.replace(/\x1b\[[0-9;]*m/g, '');
              addLog(cleanLog);
            } else if (data.type === 'result') {
              clearInterval(progressInterval);
              setProgress(100);
              
              const resData = data.data;
              if (resData.error) throw new Error(resData.error);
              
              // Map backend results to Enterprise Vuln format
              const mappedVulns: Vuln[] = (resData.results || []).map((res: any, idx: number) => {
                const severityRaw = String(res.severity || 'low').toLowerCase();
                let sev: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info' = 'Low';
                if (severityRaw === 'high') sev = 'High';
                if (severityRaw === 'medium') sev = 'Medium';
                if (severityRaw === 'critical') sev = 'Critical';
        
                return {
                  id: `VULN-${idx + 1}`,
                  url: res.url || target,
                  name: res.title || res.name || 'Discovered Vulnerability',
                  severity: sev,
                  description: res.description || res.evidence || 'No description provided.',
                  request: `GET ${res.url ? new URL(res.url).pathname : '/'} HTTP/1.1\nHost: ${target.replace('https://', '').replace('http://', '')}\nUser-Agent: Antiscanner-Backend/1.0\n\n# Evidence / Details:\n${res.evidence || res.description}`,
                  response: `HTTP/1.1 200 OK\n\n# AI Analyzer identified this as a ${sev} severity issue in category: ${res.category || 'General'}.`
                };
              });
              
              setVulns(mappedVulns);
              const discoveredUrls = resData.spider_urls || [];
              setSpiderUrls(discoveredUrls);
              const historyItems = resData.http_history || [];
              setHttpHistory(historyItems);
              
              // Build unified dynamic sitemap tree
              const domainMap = new Map<string, any>();
              try {
                const targetHost = new URL(target).hostname;
                domainMap.set(targetHost, { name: targetHost, type: 'domain', children: [] });
              } catch(e) {}
              
              fetchedSubdomains.forEach(sub => {
                if (!domainMap.has(sub)) {
                   domainMap.set(sub, { name: sub, type: 'domain', children: [] });
                }
              });
        
              if (discoveredUrls.length > 0) {
                discoveredUrls.forEach((u: string) => {
                  try {
                    const parsed = new URL(u);
                    const host = parsed.hostname;
                    if (!domainMap.has(host)) {
                      domainMap.set(host, { name: host, type: 'domain', children: [] });
                    }
                    const hostNode = domainMap.get(host);
                    
                    const parts = parsed.pathname.split('/').filter(Boolean);
                    let current = hostNode;
                    
                    parts.forEach((part, i) => {
                      const isFile = i === parts.length - 1 && part.includes('.');
                      let existing = current.children.find((c: any) => c.name === part);
                      
                      if (!existing) {
                        existing = { name: part, type: isFile ? 'file' : 'dir', children: [] };
                        current.children.push(existing);
                      }
                      current = existing;
                    });
                  } catch(e) {}
                });
              }
              
              setSitemap(Array.from(domainMap.values()));
              addLog(`Scan complete. Real engine found ${mappedVulns.length} issues and ${discoveredUrls.length} endpoints.`);
            } else if (data.type === 'error') {
              throw new Error(data.message);
            }
          } catch(e) {
            console.error("Error parsing stream:", line, e);
          }
        }
      }

    } catch (err: any) {
      clearInterval(progressInterval);
      setProgress(100);
      addLog(`ERROR: ${err.message}`);
      setVulns([{
        id: 'ERR',
        url: target,
        name: 'Backend Connection Failed',
        severity: 'Critical',
        description: err.message,
        request: `POST /api/scan`,
        response: `Check if python backend.py is running in your terminal.`
      }]);
    } finally {
      setIsScanning(false);
      setCurrentScanId(null);
      if (onScanStatusChange) onScanStatusChange(false);
    }
  };

  const stopScan = async () => {
    setIsScanning(false);
    if (onScanStatusChange) onScanStatusChange(false);
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] Scan manually aborted by user.`]);
    
    if (currentScanId) {
       try {
          await fetch('http://localhost:5000/api/stop_scan', {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ scan_id: currentScanId })
          });
       } catch(e) {
          console.error("Failed to abort scan", e);
       }
    }
    setCurrentScanId(null);
  };

  const getSeverityColor = (sev: string) => {
    switch(sev) {
      case 'Critical': return 'text-red-500 bg-red-500/10 border-red-500/30';
      case 'High': return 'text-orange-500 bg-orange-500/10 border-orange-500/30';
      case 'Medium': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30';
      case 'Low': return 'text-blue-500 bg-blue-500/10 border-blue-500/30';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/30';
    }
  };

  const exportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      target,
      scanDate: new Date().toISOString(),
      vulnerabilities: vulns,
      endpoints: spiderUrls,
      http_history: httpHistory
    }, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    
    let hostname = "unknown";
    try { hostname = new URL(target).hostname; } catch(e) {}
    
    downloadAnchorNode.setAttribute("download", `Antiscanner_Report_${hostname}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(66, 133, 244);
    doc.text("ANTISCANNER Vulnerability Report", 14, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Target: ${target}`, 14, 30);
    doc.text(`Date: ${new Date().toLocaleString()}`, 14, 38);
    doc.text(`Total Vulnerabilities: ${vulns.length}`, 14, 46);

    let y = 60;
    vulns.forEach((item, index) => {
      if (y > 260) { doc.addPage(); y = 20; }
      
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text(`${index + 1}. ${item.name} [${String(item.severity).toUpperCase()}]`, 14, y);
      y += 8;
      
      doc.setFontSize(11);
      doc.setTextColor(80, 80, 80);
      const detail = `URL: ${item.url}\nDetail: ${item.description}`;
      const wrapped = doc.splitTextToSize(detail, 180);
      doc.text(wrapped, 16, y);
      y += wrapped.length * 6 + 10;
    });

    let hostname = "unknown";
    try { hostname = new URL(target).hostname; } catch(e) {}
    doc.save(`Antiscanner_Report_${hostname}.pdf`);
  };

  return (
    <div className="flex flex-col h-[85vh] w-full font-['Inter'] text-gray-300 gap-4 relative">
      
      {/* Scan Configuration Modal */}
      {showConfig && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-8">
          <div className="bg-[#111] border border-white/10 rounded-xl w-full max-w-5xl h-full flex flex-col shadow-2xl">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5 rounded-t-xl shrink-0">
              <h2 className="text-xl font-bold flex items-center gap-2"><Settings className="text-[#4285F4]"/> System Configuration</h2>
              <button onClick={() => setShowConfig(false)} className="text-gray-400 hover:text-white p-1 rounded hover:bg-white/10"><X size={20}/></button>
            </div>
            
            <div className="flex flex-1 min-h-0">
               {/* Left Sidebar Menu */}
               <div className="w-64 border-r border-white/10 bg-black/40 flex flex-col shrink-0">
                 <button 
                   onClick={() => setConfigActiveTab('policies')}
                   className={`px-4 py-4 text-left text-sm font-medium transition-colors border-b border-white/5 ${configActiveTab === 'policies' ? 'bg-[#4285F4]/10 text-[#4285F4] border-l-2 border-l-[#4285F4]' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                 >
                   <ShieldAlert size={16} className="inline-block mr-2" /> Scanner Policies
                 </button>
                 <button 
                   onClick={() => { setConfigActiveTab('subdomains'); loadSubdomains(); }}
                   className={`px-4 py-4 text-left text-sm font-medium transition-colors border-b border-white/5 ${configActiveTab === 'subdomains' ? 'bg-[#4285F4]/10 text-[#4285F4] border-l-2 border-l-[#4285F4]' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                 >
                   <Globe size={16} className="inline-block mr-2" /> Target Subdomains
                 </button>
               </div>
               
               {/* Content */}
               <div className="flex-1 flex flex-col min-w-0 bg-[#111]">
                 {configActiveTab === 'policies' && (
                   <>
                     <div className="p-4 border-b border-white/10 bg-black/40 flex justify-between text-sm shrink-0">
                       <div className="text-gray-400">Total Policies Loaded: <strong className="text-white">{burpDefs.length}</strong></div>
                       <div className="text-[#4285F4] flex items-center gap-2"><CheckCircle2 size={16}/> Engine Synced</div>
                     </div>
                     <div className="flex-1 overflow-auto p-4">
                       <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-white/20 text-gray-400">
                    <th className="py-2 font-medium">Status</th>
                    <th className="py-2 font-medium">Vulnerability Name</th>
                    <th className="py-2 font-medium">Severity</th>
                    <th className="py-2 font-medium">Type</th>
                    <th className="py-2 font-medium font-mono text-xs">ID Hex</th>
                  </tr>
                </thead>
                <tbody>
                  {burpDefs.map((def, idx) => (
                    <tr key={idx} className="border-b border-white/5 hover:bg-white/5">
                      <td className="py-2">
                         {def.enabled ? (
                           <span className="text-green-500 font-bold text-xs uppercase bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">Enabled</span>
                         ) : (
                           <span className="text-gray-500 font-bold text-xs uppercase bg-gray-500/10 px-2 py-0.5 rounded border border-gray-500/20">Disabled</span>
                         )}
                      </td>
                      <td className="py-2 font-medium text-gray-200">{def.name}</td>
                      <td className="py-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold border ${getSeverityColor(def.severity)}`}>
                          {def.severity}
                        </span>
                      </td>
                      <td className="py-2 text-gray-400 text-xs uppercase">{def.type || 'Active'}</td>
                      <td className="py-2 font-mono text-xs text-gray-500">{def.id}</td>
                    </tr>
                  ))}
                      </tbody>
                       </table>
                     </div>
                   </>
                 )}
                 {configActiveTab === 'subdomains' && (
                   <>
                     <div className="p-4 border-b border-white/10 bg-black/40 flex justify-between text-sm shrink-0">
                       <div className="text-gray-400">Targeting: <strong className="text-white">{target}</strong></div>
                       <div className="text-[#4285F4] flex items-center gap-2"><Globe size={16}/> {subdomains.length} Discovered</div>
                     </div>
                     <div className="flex-1 overflow-auto p-4">
                       {loadingSubdomains ? (
                         <div className="flex flex-col items-center justify-center h-full text-[#4285F4] gap-3">
                           <Activity className="animate-pulse" size={32} />
                           <span>Querying Certificate Transparency Logs...</span>
                         </div>
                       ) : subdomains.length > 0 ? (
                         <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                           {subdomains.map((sub, i) => (
                             <div key={i} className="bg-white/5 border border-white/10 p-3 rounded flex items-center gap-3 hover:bg-white/10 transition-colors">
                               <Server size={14} className="text-gray-500 shrink-0" />
                               <span className="text-sm font-mono text-gray-300 truncate">{sub}</span>
                             </div>
                           ))}
                         </div>
                       ) : (
                         <div className="flex flex-col items-center justify-center h-full text-gray-500">
                           <ShieldAlert size={48} className="mb-4 opacity-20" />
                           <p>No subdomains found or error occurred.</p>
                           <button onClick={loadSubdomains} className="mt-4 text-[#4285F4] hover:underline text-sm font-medium">Retry Query</button>
                         </div>
                       )}
                     </div>
                   </>
                 )}
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Toolbar */}
      <div className="flex items-center gap-4 bg-[#111] border border-white/10 rounded-lg p-3 shrink-0">
        <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-md border border-white/10">
          <Globe size={16} className="text-[#4285F4]" />
          <input 
            type="text" 
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="https://target.com"
            className="bg-transparent border-none outline-none text-white text-sm w-80 font-mono"
            disabled={isScanning}
          />
        </div>
        
        {!isScanning ? (
          <button onClick={handleScan} className="flex items-center gap-2 bg-[#4285F4] hover:bg-[#3367d6] text-white px-6 py-1.5 rounded-md text-sm font-semibold transition-colors">
            <Play size={16} /> Start Scan
          </button>
        ) : (
          <button onClick={stopScan} className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-6 py-1.5 rounded-md text-sm font-semibold transition-colors">
            <Square size={16} /> Stop Scan
          </button>
        )}

        <button onClick={() => setShowConfig(true)} className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-1.5 rounded-md text-sm font-medium transition-colors">
          <Settings size={16} /> Configuration
        </button>

        {vulns.length > 0 && !isScanning && (
          <div className="flex items-center gap-2 ml-2 border-l border-white/10 pl-4">
            <button onClick={exportJSON} className="flex items-center gap-2 bg-[#4285F4]/10 hover:bg-[#4285F4]/20 border border-[#4285F4]/30 text-[#4285F4] px-4 py-1.5 rounded-md text-sm font-medium transition-colors">
              <FileJson size={16} /> JSON Export
            </button>
            <button onClick={exportPDF} className="flex items-center gap-2 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-400 px-4 py-1.5 rounded-md text-sm font-medium transition-colors">
              <Download size={16} /> PDF Report
            </button>
          </div>
        )}
        
        <div className="flex-1"></div>
        
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1"><span className="text-red-500">■</span> Crit: {vulns.filter(v => v.severity === 'Critical').length}</div>
          <div className="flex items-center gap-1"><span className="text-orange-500">■</span> High: {vulns.filter(v => v.severity === 'High').length}</div>
          <div className="flex items-center gap-1"><span className="text-yellow-500">■</span> Med: {vulns.filter(v => v.severity === 'Medium').length}</div>
          <div className="flex items-center gap-1"><span className="text-blue-500">■</span> Low: {vulns.filter(v => v.severity === 'Low').length}</div>
        </div>
      </div>

      {/* Main Grid Workspace */}
      <div className="flex-1 flex gap-4 min-h-0">
        
        {/* Left Pane: Site Map */}
        <div className="w-64 bg-[#111] border border-white/10 rounded-lg flex flex-col shrink-0">
          <div className="p-2 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-2">
            <Network size={14} /> Target Site Map
          </div>
          <div className="p-4 overflow-y-auto flex-1 text-sm font-mono whitespace-nowrap">
            {sitemap.length > 0 ? (
              sitemap.map((node, i) => <SiteMapNode key={i} node={node} />)
            ) : (
              <div className="text-gray-500 text-center mt-4 whitespace-normal">
                Start a scan to discover subdomains and pages.
              </div>
            )}
          </div>
        </div>

        {/* Center/Right Content */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          
          {/* Top Pane: Scan Queue / Issues Table */}
          <div className="h-1/2 bg-[#111] border border-white/10 rounded-lg flex flex-col">
            <div className="p-2 border-b border-white/10 flex justify-between items-center">
              <div className="flex gap-4">
                <button 
                  onClick={() => setActiveTab('issues')} 
                  className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 pb-1 ${activeTab === 'issues' ? 'text-white border-b-2 border-[#4285F4]' : 'text-gray-500'}`}
                >
                  <AlertTriangle size={14} /> Issue Tracker
                </button>
                <button 
                  onClick={() => setActiveTab('urls')} 
                  className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 pb-1 ${activeTab === 'urls' ? 'text-white border-b-2 border-[#4285F4]' : 'text-gray-500'}`}
                >
                  <Network size={14} /> Spider URLs ({spiderUrls.length})
                </button>
                <button 
                  onClick={() => setActiveTab('history')} 
                  className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 pb-1 ${activeTab === 'history' ? 'text-white border-b-2 border-[#4285F4]' : 'text-gray-500'}`}
                >
                  <Activity size={14} /> HTTP History ({httpHistory.length})
                </button>
              </div>
              {isScanning && (
                <div className="flex items-center gap-2 text-xs">
                  <Activity size={14} className="text-[#4285F4] animate-pulse" />
                  <span>Scanning... {progress}%</span>
                </div>
              )}
            </div>
            <div className="flex-1 overflow-auto">
              {activeTab === 'issues' && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-white/5 border-b border-white/10">
                      <th className="p-2 font-semibold">Severity</th>
                      <th className="p-2 font-semibold">Vulnerability</th>
                      <th className="p-2 font-semibold">URL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vulns.map((vuln, idx) => (
                      <tr 
                        key={idx} 
                        onClick={() => setSelectedVuln(vuln)}
                        className={`border-b border-white/5 cursor-pointer transition-colors ${selectedVuln?.id === vuln.id ? 'bg-[#4285F4]/20' : 'hover:bg-white/5'}`}
                      >
                        <td className="p-2">
                          <span className={`px-2 py-0.5 rounded text-xs font-bold border ${getSeverityColor(vuln.severity)}`}>
                            {vuln.severity}
                          </span>
                        </td>
                        <td className="p-2 font-medium text-gray-200">{vuln.name}</td>
                        <td className="p-2 font-mono text-gray-500 truncate max-w-xs">{vuln.url}</td>
                      </tr>
                    ))}
                    {vulns.length === 0 && !isScanning && (
                      <tr>
                        <td colSpan={3} className="p-8 text-center text-gray-600">
                          No vulnerabilities found. Start a scan to populate issues.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
              {activeTab === 'urls' && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-white/5 border-b border-white/10">
                      <th className="p-2 font-semibold text-gray-400">Processed</th>
                      <th className="p-2 font-semibold text-gray-400">Method</th>
                      <th className="p-2 font-semibold text-gray-400">URI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {spiderUrls.map((u, idx) => (
                      <tr key={idx} className="border-b border-white/5 hover:bg-white/5">
                        <td className="p-2"><div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div></td>
                        <td className="p-2 font-mono text-xs text-gray-400">GET</td>
                        <td className="p-2 font-mono text-gray-300">{u}</td>
                      </tr>
                    ))}
                    {spiderUrls.length === 0 && !isScanning && (
                      <tr>
                        <td colSpan={3} className="p-8 text-center text-gray-600">
                          No URLs discovered.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
              {activeTab === 'history' && (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-white/5 border-b border-white/10">
                      <th className="p-2 font-semibold text-gray-400 w-16">ID</th>
                      <th className="p-2 font-semibold text-gray-400 w-20">Method</th>
                      <th className="p-2 font-semibold text-gray-400">URL</th>
                      <th className="p-2 font-semibold text-gray-400 w-20">Status</th>
                      <th className="p-2 font-semibold text-gray-400 w-20">Time</th>
                      <th className="p-2 font-semibold text-gray-400 w-24">Size</th>
                    </tr>
                  </thead>
                  <tbody>
                    {httpHistory.map((item, idx) => (
                      <tr 
                        key={idx} 
                        onClick={() => setSelectedVuln({
                          id: `HTTP-${item.id}`,
                          url: item.url,
                          name: `HTTP ${item.method}`,
                          severity: 'Info',
                          description: `Status: ${item.status_code} ${item.status_reason} | Time: ${item.rtt}ms | Size: ${item.size} bytes`,
                          request: item.request,
                          response: item.response
                        })}
                        className="border-b border-white/5 hover:bg-white/5 cursor-pointer"
                      >
                        <td className="p-2 text-xs font-mono text-gray-500">{item.id}</td>
                        <td className="p-2 text-xs font-mono text-blue-400">{item.method}</td>
                        <td className="p-2 text-xs font-mono text-gray-300 truncate max-w-[200px]">{item.url}</td>
                        <td className="p-2 text-xs font-mono">
                          <span className={`${item.status_code.startsWith('2') || item.status_code.startsWith('3') ? 'text-green-400' : 'text-red-400'}`}>
                            {item.status_code}
                          </span>
                        </td>
                        <td className="p-2 text-xs font-mono text-gray-400">{item.rtt}ms</td>
                        <td className="p-2 text-xs font-mono text-gray-400">{item.size}b</td>
                      </tr>
                    ))}
                    {httpHistory.length === 0 && !isScanning && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-gray-600">
                          No HTTP history available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Bottom Pane: Request/Response & Logs */}
          <div className="flex-1 flex gap-4 min-h-0">
            {/* Request/Response Inspector */}
            <div className="flex-1 bg-[#111] border border-white/10 rounded-lg flex flex-col min-w-0">
               <div className="p-2 border-b border-white/10 flex gap-4">
                 <span className="text-xs font-bold uppercase tracking-wider text-[#4285F4] flex items-center gap-2 border-b-2 border-[#4285F4] pb-1">
                   <Code2 size={14} /> Inspector
                 </span>
               </div>
               <div className="flex-1 overflow-auto p-4 font-mono text-xs flex flex-col gap-4">
                 {selectedVuln ? (
                   <>
                     <div>
                       <div className="text-gray-500 mb-1">Advisory:</div>
                       <div className="text-gray-300 p-3 bg-white/5 rounded border border-white/10 leading-relaxed font-sans">{selectedVuln.description}</div>
                     </div>
                     <div className="flex-1 flex gap-4">
                       <div className="flex-1 flex flex-col">
                         <div className="text-gray-500 mb-1 flex justify-between"><span>HTTP Request</span></div>
                         <pre className="flex-1 bg-[#0a0a0a] p-3 rounded border border-white/10 text-blue-400 overflow-auto whitespace-pre-wrap break-all">
                           {selectedVuln.request}
                         </pre>
                       </div>
                       <div className="flex-1 flex flex-col">
                         <div className="text-gray-500 mb-1">HTTP Response</div>
                         <pre className="flex-1 bg-[#0a0a0a] p-3 rounded border border-white/10 text-green-400 overflow-auto whitespace-pre-wrap break-all">
                           {selectedVuln.response}
                         </pre>
                       </div>
                     </div>
                   </>
                 ) : (
                   <div className="flex-1 flex items-center justify-center text-gray-600">
                     Select an issue from the tracker to view the raw HTTP payloads.
                   </div>
                 )}
               </div>
            </div>

            {/* Event Log */}
            <div className="w-1/3 bg-[#111] border border-white/10 rounded-lg flex flex-col shrink-0">
              <div className="p-2 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                <Terminal size={14} /> Event Log
              </div>
              <div className="flex-1 overflow-auto p-3 font-mono text-[10px] text-gray-400 space-y-1">
                {logs.map((log, i) => (
                  <div key={i}>{log}</div>
                ))}
                {!isScanning && logs.length === 0 && (
                  <div className="text-center text-gray-600 mt-4">System Idle.</div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
