import React, { useState } from 'react';
import { Search, Globe, FileText, Link2, Server, FolderSearch, AlertTriangle, ArrowRight, Layers, FileJson, Download } from 'lucide-react';
import jsPDF from 'jspdf';

export default function ReconModule({ onScanStatusChange }: { onScanStatusChange?: (scanning: boolean) => void }) {
  const [target, setTarget] = useState('https://example.com');
  const [activeTab, setActiveTab] = useState<'dns' | 'whois' | 'headers' | 'extract' | 'directories' | 'subdomains' | 'all'>('all');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>({});
  const [error, setError] = useState<string | null>(null);

  const executeRecon = async () => {
    if (!target) return;
    setLoading(true);
    if (onScanStatusChange) onScanStatusChange(true);
    setError(null);
    setResults({});
    
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (activeTab === 'all') {
        const [subRes, dnsRes, whoisRes, hdrRes, extRes, dirRes] = await Promise.all([
          fetch('http://localhost:5000/api/subdomains', { method: 'POST', headers, body: JSON.stringify({ target }) }).then(r => r.json().catch(() => ({}))),
          fetch('http://localhost:5000/api/recon', { method: 'POST', headers, body: JSON.stringify({ target, type: 'dns' }) }).then(r => r.json().catch(() => ({}))),
          fetch('http://localhost:5000/api/recon', { method: 'POST', headers, body: JSON.stringify({ target, type: 'whois' }) }).then(r => r.json().catch(() => ({}))),
          fetch('http://localhost:5000/api/recon', { method: 'POST', headers, body: JSON.stringify({ target, type: 'headers' }) }).then(r => r.json().catch(() => ({}))),
          fetch('http://localhost:5000/api/recon', { method: 'POST', headers, body: JSON.stringify({ target, type: 'extract' }) }).then(r => r.json().catch(() => ({}))),
          fetch('http://localhost:5000/api/recon', { method: 'POST', headers, body: JSON.stringify({ target, type: 'directories' }) }).then(r => r.json().catch(() => ({})))
        ]);
        
        setResults({
          subdomains: subRes.subdomains || [],
          dnsRaw: dnsRes.data?.raw || 'Failed to fetch.',
          whoisRaw: whoisRes.data?.raw || 'Failed to fetch.',
          headers: hdrRes.data?.headers || null,
          links: extRes.data?.links || [],
          directories: dirRes.data?.directories || []
        });
      } else if (activeTab === 'subdomains') {
        const res = await fetch('http://localhost:5000/api/subdomains', {
          method: 'POST',
          headers,
          body: JSON.stringify({ target })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to fetch subdomains.");
        setResults({ subdomains: data.subdomains });
      } else {
        const res = await fetch('http://localhost:5000/api/recon', {
          method: 'POST',
          headers,
          body: JSON.stringify({ target, type: activeTab })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `Failed to fetch ${activeTab}.`);
        
        // Map raw explicitly so we can reuse render blocks
        if (activeTab === 'dns') setResults({ dnsRaw: data.data.raw });
        else if (activeTab === 'whois') setResults({ whoisRaw: data.data.raw });
        else setResults(data.data);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      if (onScanStatusChange) onScanStatusChange(false);
    }
  };

  const tabs = [
    { id: 'all', label: 'All-in-One Report', icon: Layers },
    { id: 'dns', label: 'DNS Records', icon: Server },
    { id: 'whois', label: 'WHOIS Data', icon: Globe },
    { id: 'headers', label: 'HTTP/S Headers', icon: FileText },
    { id: 'extract', label: 'URL Extractor', icon: Link2 },
    { id: 'directories', label: 'Admin/Pages', icon: FolderSearch },
    { id: 'subdomains', label: 'Subdomains', icon: Search }
  ];

  const exportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      target,
      scanDate: new Date().toISOString(),
      reconResults: results
    }, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    
    let hostname = "unknown";
    try { hostname = new URL(target).hostname; } catch(e) {}
    
    downloadAnchorNode.setAttribute("download", `Antiscanner_OSINT_${hostname}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(66, 133, 244);
    doc.text("ANTISCANNER OSINT & Recon Report", 14, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Target: ${target}`, 14, 30);
    doc.text(`Date: ${new Date().toLocaleString()}`, 14, 38);

    let y = 50;

    const addSection = (title: string, content: string[]) => {
      if (y > 260) { doc.addPage(); y = 20; }
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text(title, 14, y);
      y += 8;
      
      doc.setFontSize(11);
      doc.setTextColor(80, 80, 80);
      
      content.forEach(line => {
        const wrapped = doc.splitTextToSize(line, 180);
        if (y + (wrapped.length * 5) > 280) {
          doc.addPage(); y = 20;
        }
        doc.text(wrapped, 16, y);
        y += wrapped.length * 5 + 2;
      });
      y += 10;
    };

    if (results.subdomains && results.subdomains.length > 0) {
      addSection("Attack Surface Subdomains", results.subdomains);
    }
    
    if (results.directories && results.directories.length > 0) {
      addSection("Discovered Pages & Directories", results.directories);
    }
    
    if (results.links && results.links.length > 0) {
      addSection("Extracted External Links", results.links);
    }
    
    if (results.dnsRaw) {
      addSection("DNS Records", results.dnsRaw.split('\n'));
    }
    
    if (results.whoisRaw) {
      addSection("WHOIS Data", results.whoisRaw.split('\n'));
    }

    let hostname = "unknown";
    try { hostname = new URL(target).hostname; } catch(e) {}
    doc.save(`Antiscanner_OSINT_${hostname}.pdf`);
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-2">
        <div>
          <h2 className="text-3xl font-bold font-['Outfit'] flex items-center gap-3">
            <Search className="text-[#4285F4] w-8 h-8" /> OSINT & Reconnaissance
          </h2>
          <p className="text-gray-400 mt-2">Gather critical intelligence on the target before executing offensive scans.</p>
        </div>
      </div>

      <div className="ag-card p-6 bg-black/40 border-t-2 border-t-[#4285F4]">
        <div className="flex gap-4 items-end mb-6">
          <div className="flex-1">
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Target Domain / URL</label>
            <input 
              type="text" 
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="ag-input w-full"
              placeholder="https://example.com"
            />
          </div>
          <button onClick={executeRecon} disabled={loading || !target} className="ag-btn-primary min-w-[150px] py-[13px]">
            {loading ? <span className="animate-pulse">Gathering...</span> : <span className="flex items-center gap-2">Execute <ArrowRight size={16}/></span>}
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-4 mb-6 border-b border-white/10 pb-4 items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setResults({});
                  setError(null);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === tab.id 
                    ? 'bg-[#4285F4]/20 text-[#4285F4] border border-[#4285F4]/30' 
                    : 'bg-white/5 text-gray-400 border border-transparent hover:bg-white/10 hover:text-white'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>
          
          {Object.keys(results).length > 0 && !loading && !error && (
            <div className="flex items-center gap-2 border-l border-white/10 pl-4">
              <button onClick={exportJSON} className="flex items-center gap-2 bg-[#4285F4]/10 hover:bg-[#4285F4]/20 text-[#4285F4] px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-[#4285F4]/30">
                <FileJson size={16} /> JSON Export
              </button>
              <button onClick={exportPDF} className="flex items-center gap-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-purple-500/30">
                <Download size={16} /> PDF Report
              </button>
            </div>
          )}
        </div>

        {/* Results Panel */}
        <div className="bg-[#0D0D0D] border border-white/10 rounded-lg min-h-[300px] p-6 relative overflow-hidden">
          {error && (
            <div className="flex items-center gap-3 text-red-400 bg-red-500/10 border border-red-500/20 p-4 rounded-lg mb-4">
              <AlertTriangle size={20} />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center h-[200px] text-gray-500">
              <Search className="w-8 h-8 animate-pulse mb-3 text-[#4285F4]" />
              <p>Querying external APIs and probing target...</p>
            </div>
          ) : Object.keys(results).length === 0 && !error ? (
            <div className="flex flex-col items-center justify-center h-[200px] text-gray-600 text-sm">
              <Search className="w-12 h-12 mb-3 opacity-20" />
              <p>Select an OSINT module and execute to view intelligence data.</p>
            </div>
          ) : (
            <div className="animate-fade-in text-sm font-mono overflow-auto max-h-[600px] flex flex-col gap-8">
              
              {/* DNS Data */}
              {results.dnsRaw && (
                <div className="bg-black/20 p-4 rounded-lg border border-white/5">
                  <h3 className="text-[#4285F4] font-bold mb-3 border-b border-white/10 pb-2 flex items-center gap-2"><Server size={16}/> DNS Records</h3>
                  <pre className="text-gray-300 whitespace-pre-wrap leading-relaxed">{results.dnsRaw}</pre>
                </div>
              )}

              {/* WHOIS Data */}
              {results.whoisRaw && (
                <div className="bg-black/20 p-4 rounded-lg border border-white/5">
                  <h3 className="text-[#4285F4] font-bold mb-3 border-b border-white/10 pb-2 flex items-center gap-2"><Globe size={16}/> WHOIS Data</h3>
                  <pre className="text-gray-300 whitespace-pre-wrap leading-relaxed">{results.whoisRaw}</pre>
                </div>
              )}

              {/* JSON Data (Headers) */}
              {results.headers && (
                <div className="bg-black/20 p-4 rounded-lg border border-white/5">
                  <h3 className="text-[#4285F4] font-bold mb-3 border-b border-white/10 pb-2 flex items-center gap-2"><FileText size={16}/> HTTP/S Headers</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(results.headers).map(([k, v]) => (
                      <div key={k} className="bg-white/5 p-3 rounded border border-white/5 flex flex-col">
                        <span className="text-[#4285F4] font-bold mb-1">{k}</span>
                        <span className="text-gray-300 break-all">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* List Data (Extract Links) */}
              {results.links && (
                <div className="bg-black/20 p-4 rounded-lg border border-white/5">
                  <h3 className="text-[#4285F4] font-bold mb-3 border-b border-white/10 pb-2 flex items-center gap-2"><Link2 size={16}/> Extracted URLs</h3>
                  <ul className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                    {results.links.map((link: string, i: number) => (
                      <li key={i} className="flex items-center gap-2 text-gray-300 bg-white/5 p-2 rounded">
                        <Link2 size={14} className="text-[#4285F4] shrink-0" />
                        <span className="truncate">{link}</span>
                      </li>
                    ))}
                    {results.links.length === 0 && <li className="text-gray-500">No external links found on the target page.</li>}
                  </ul>
                </div>
              )}

              {/* Directories Data */}
              {results.directories && (
                <div className="bg-black/20 p-4 rounded-lg border border-white/5">
                  <h3 className="text-[#4285F4] font-bold mb-3 border-b border-white/10 pb-2 flex items-center gap-2"><FolderSearch size={16}/> Discovered Pages & Directories</h3>
                  <ul className="space-y-2">
                    {results.directories.map((dir: string, i: number) => (
                      <li key={i} className="flex items-center gap-2 text-gray-300 bg-white/5 p-2 rounded border-l-2 border-yellow-500">
                        <FolderSearch size={14} className="text-yellow-500 shrink-0" />
                        <span>{dir}</span>
                      </li>
                    ))}
                    {results.directories.length === 0 && <li className="text-gray-500">No common admin/login directories discovered.</li>}
                  </ul>
                </div>
              )}

              {/* Subdomains Data */}
              {results.subdomains && (
                <div className="bg-black/20 p-4 rounded-lg border border-white/5">
                  <h3 className="text-[#4285F4] font-bold mb-3 border-b border-white/10 pb-2 flex items-center gap-2"><Search size={16}/> Attack Surface Subdomains</h3>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2">
                    {results.subdomains.map((sub: string, i: number) => (
                      <li key={i} className="flex items-center gap-2 text-gray-300 bg-white/5 p-2 rounded">
                        <Globe size={14} className="text-[#4285F4] shrink-0" />
                        <span className="truncate">{sub}</span>
                      </li>
                    ))}
                    {results.subdomains.length === 0 && <li className="text-gray-500">No subdomains found.</li>}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
