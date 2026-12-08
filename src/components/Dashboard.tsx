import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Download, Target, Activity, ShieldAlert, Code2, Database, Network, Eye, Search, Shield, FileJson } from 'lucide-react';
import jsPDF from 'jspdf';
import { useNavigate } from 'react-router-dom';
import ApiTester from './dashboard/ApiTester';
import OwaspReference from './dashboard/OwaspReference';
import ParticleSpotlight from './dashboard/ParticleSpotlight';
import Logo from './ui/Logo';
import EnterpriseScanner from './dashboard/EnterpriseScanner';
import ReconModule from './dashboard/ReconModule';
import Methodology from './dashboard/Methodology';

export default function Dashboard() {
  const [activeView, setActiveView] = useState<'scan' | 'scanner' | 'api' | 'owasp' | 'recon' | 'methodology'>('scan');
  const navigate = useNavigate();

  const [logoLoaded, setLogoLoaded] = useState<boolean>(true);

  // Background Scanning States
  const [enterpriseScanning, setEnterpriseScanning] = useState(false);
  const [scannerScanning, setScannerScanning] = useState(false);
  const [reconScanning, setReconScanning] = useState(false);
  const [methodologyScanning, setMethodologyScanning] = useState(false);

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white font-['Inter'] flex overflow-hidden">
      
      {/* Interactive Canvas Particle Spotlight */}
      <ParticleSpotlight />

      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-white/10 bg-black/50 backdrop-blur-md relative z-20 flex flex-col">
        <div className="p-6 border-b border-white/10 flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          {logoLoaded ? (
            <Logo size="sidebar" alt="ANTISCANNER" onError={() => setLogoLoaded(false)} className="cursor-pointer" />
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 border border-white/10 overflow-hidden relative shadow-[0_0_15px_rgba(66,133,244,0.3)]">
                <ShieldAlert className="absolute text-[#4285F4] w-6 h-6" />
              </div>
              <h1 className="text-xl font-extrabold font-['Outfit'] tracking-wide">ANTISCANNER</h1>
            </div>
          )}
        </div>
        
        <nav className="flex-1 p-4 flex flex-col gap-2 mt-4 font-['Inter']">
          <button 
            onClick={() => setActiveView('scan')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all ${activeView === 'scan' ? 'bg-[#4285F4]/10 text-[#4285F4] border border-[#4285F4]/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <div className="flex items-center gap-3">
              <Activity size={20} /> <span className="font-medium text-sm">Scan</span>
            </div>
            {enterpriseScanning && (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
            )}
          </button>
          <button 
            onClick={() => setActiveView('scanner')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all ${activeView === 'scanner' ? 'bg-[#4285F4]/10 text-[#4285F4] border border-[#4285F4]/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <div className="flex items-center gap-3">
              <Target size={20} /> <span className="font-medium text-sm">Vulnerability Scanner</span>
            </div>
            {scannerScanning && (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4285F4]"></span>
              </span>
            )}
          </button>
          <button 
            onClick={() => setActiveView('api')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeView === 'api' ? 'bg-[#4285F4]/10 text-[#4285F4] border border-[#4285F4]/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <Network size={20} /> <span className="font-medium text-sm">API Telemetry Node</span>
          </button>
          <button 
            onClick={() => setActiveView('owasp')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeView === 'owasp' ? 'bg-[#4285F4]/10 text-[#4285F4] border border-[#4285F4]/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <Database size={20} /> <span className="font-medium text-sm">OWASP Database</span>
          </button>
          <button 
            onClick={() => setActiveView('recon')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all ${activeView === 'recon' ? 'bg-[#4285F4]/10 text-[#4285F4] border border-[#4285F4]/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <div className="flex items-center gap-3">
              <Search size={20} /> <span className="font-medium text-sm">OSINT & Recon</span>
            </div>
            {reconScanning && (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
              </span>
            )}
          </button>
          <button 
            onClick={() => setActiveView('methodology')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all ${activeView === 'methodology' ? 'bg-[#4285F4]/10 text-[#4285F4] border border-[#4285F4]/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <div className="flex items-center gap-3">
              <Shield size={20} /> <span className="font-medium text-sm">Methodology & Tools</span>
            </div>
            {methodologyScanning && (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
            )}
          </button>
        </nav>
        
        <div className="p-4 border-t border-white/10">
          <button onClick={() => navigate('/login')} className="w-full py-2 text-sm text-gray-500 hover:text-white transition-colors font-['Inter']">Disconnect / Sign Out</button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 flex flex-col h-screen overflow-hidden">
        <header className="px-8 py-6 flex justify-end items-center border-b border-white/5 bg-[#0D0D0D]/50 backdrop-blur-md z-30 shrink-0">
          <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 text-green-400 rounded-full text-xs font-bold tracking-widest uppercase">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div> System Online
          </div>
        </header>

        <div className="flex-1 relative overflow-hidden">
          <div className={`absolute inset-0 p-8 overflow-y-auto transition-all duration-300 ${activeView === 'scan' ? 'opacity-100 z-10 pointer-events-auto translate-y-0' : 'opacity-0 z-0 pointer-events-none translate-y-4'}`}>
            <EnterpriseScanner onScanStatusChange={setEnterpriseScanning} />
          </div>
          
          <div className={`absolute inset-0 p-8 overflow-y-auto transition-all duration-300 ${activeView === 'scanner' ? 'opacity-100 z-10 pointer-events-auto translate-y-0' : 'opacity-0 z-0 pointer-events-none translate-y-4'}`}>
            <ScannerComponent onScanStatusChange={setScannerScanning} />
          </div>
          
          <div className={`absolute inset-0 p-8 overflow-y-auto transition-all duration-300 ${activeView === 'api' ? 'opacity-100 z-10 pointer-events-auto translate-y-0' : 'opacity-0 z-0 pointer-events-none translate-y-4'}`}>
            <ApiTester />
          </div>
          
          <div className={`absolute inset-0 p-8 overflow-y-auto transition-all duration-300 ${activeView === 'owasp' ? 'opacity-100 z-10 pointer-events-auto translate-y-0' : 'opacity-0 z-0 pointer-events-none translate-y-4'}`}>
            <OwaspReference />
          </div>
          
          <div className={`absolute inset-0 p-8 overflow-y-auto transition-all duration-300 ${activeView === 'recon' ? 'opacity-100 z-10 pointer-events-auto translate-y-0' : 'opacity-0 z-0 pointer-events-none translate-y-4'}`}>
            <ReconModule onScanStatusChange={setReconScanning} />
          </div>

          <div className={`absolute inset-0 p-8 overflow-y-auto transition-all duration-300 ${activeView === 'methodology' ? 'opacity-100 z-10 pointer-events-auto translate-y-0' : 'opacity-0 z-0 pointer-events-none translate-y-4'}`}>
            <Methodology onScanStatusChange={setMethodologyScanning} />
          </div>
        </div>
      </main>
    </div>
  );
}

// Extracted Scanner UI Component with Backend Connection
function ScannerComponent({ onScanStatusChange }: { onScanStatusChange?: (scanning: boolean) => void }) {
  const [targetValue, setTargetValue] = useState<string>("");
  const [useVisualBrowser, setUseVisualBrowser] = useState<boolean>(false);
  const [scanInProgress, setScanInProgress] = useState<boolean>(false);
  const [scanResults, setScanResults] = useState<any>(null);
  const [hasPerformedScan, setHasPerformedScan] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleInitiateScan = async () => {
    if (!targetValue.trim()) return;

    setScanInProgress(true);
    if (onScanStatusChange) onScanStatusChange(true);
    setHasPerformedScan(false);
    setScanResults(null);
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          target: targetValue,
          visual: useVisualBrowser 
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to run backend scan. Is backend.py running?");
      }

      setScanResults(data.results);
      setHasPerformedScan(true);
    } catch (err: any) {
      setError(err.message);
      setHasPerformedScan(true);
      setScanResults([
        { title: "Connection Refused to Local Backend", severity: "high", category: "Network", description: "The React UI could not connect to backend.py on port 5000.", id: "ERR-00" }
      ]);
    } finally {
      setScanInProgress(false);
      if (onScanStatusChange) onScanStatusChange(false);
    }
  };

  const handleGenerateReport = () => {
    if (!scanResults) return;
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("ANTISCANNER Vulnerability Report", 14, 20);
    doc.setFontSize(12);
    doc.text(`Target: ${targetValue}`, 14, 30);
    doc.text(`Date: ${new Date().toLocaleString()}`, 14, 38);

    let y = 50;
    scanResults.forEach((item: any, index: number) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.setFontSize(14);
      doc.text(`${index + 1}. ${item.title || item.name} [${String(item.severity).toUpperCase()}]`, 14, y);
      y += 8;
      doc.setFontSize(11);
      const detail = `Category: ${item.category || 'General'} | Detail: ${item.description || item.evidence}`;
      const wrapped = doc.splitTextToSize(detail, 180);
      doc.text(wrapped, 16, y);
      y += wrapped.length * 6 + 10;
    });

    doc.save(`Antiscanner_Report_${targetValue.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`);
  };

  const handleGenerateJSONReport = () => {
    if (!scanResults) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      target: targetValue,
      scanDate: new Date().toISOString(),
      vulnerabilities: scanResults
    }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    
    let hostname = "unknown";
    try { hostname = new URL(targetValue).hostname; } catch(e) { hostname = targetValue; }
    
    downloadAnchor.setAttribute("download", `Antiscanner_Report_${hostname}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="flex flex-col gap-10 max-w-5xl mx-auto w-full">
      <div className="text-center mb-4">
        <h2 className="text-4xl md:text-5xl font-bold font-['Outfit'] mb-4">Mission Control</h2>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">Deploy agentic scans and oversee real-time vulnerability detection.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="ag-card p-6 border-t-2 border-t-[#4285F4]">
            <h3 className="font-semibold text-lg mb-4 font-['Outfit'] flex items-center gap-2"><Target size={18} className="text-[#4285F4]"/> Target Definition</h3>
            <input 
              type="text" 
              placeholder="https://example.com" 
              value={targetValue}
              onChange={(e) => setTargetValue(e.target.value)}
              className="ag-input mb-6"
            />
            
            <h3 className="font-semibold text-lg mb-4 font-['Outfit'] flex items-center gap-2"><Eye size={18} className="text-purple-400"/> Scan Execution Mode</h3>
            <div className="flex flex-col gap-3">
              <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${!useVisualBrowser ? 'bg-[#4285F4]/10 border-[#4285F4]/30' : 'bg-white/5 border-white/10'}`}>
                <input type="radio" checked={!useVisualBrowser} onChange={() => setUseVisualBrowser(false)} className="accent-[#4285F4]" />
                <div>
                  <div className="font-semibold text-sm">Headless Engine</div>
                  <div className="text-xs text-gray-400">Silent, fast background scan.</div>
                </div>
              </label>
              <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${useVisualBrowser ? 'bg-purple-500/10 border-purple-500/30' : 'bg-white/5 border-white/10'}`}>
                <input type="radio" checked={useVisualBrowser} onChange={() => setUseVisualBrowser(true)} className="accent-purple-500" />
                <div>
                  <div className="font-semibold text-sm">Visual Browser View</div>
                  <div className="text-xs text-gray-400">Opens Chrome to watch the AI test payload injections live.</div>
                </div>
              </label>
            </div>
            
            <div className="text-xs text-gray-500 bg-white/5 p-3 rounded-md border border-white/10 mt-6">
              Backend API required for execution: <code>python backend.py</code> must be running on port 5000.
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="ag-card p-10 min-h-[400px] flex flex-col justify-center items-center text-center relative overflow-hidden bg-black/40">
            <div className="relative z-10 w-full">
              {!scanInProgress && !hasPerformedScan ? (
                <>
                  <Code2 size={48} className="text-[#4285F4]/50 mb-6 mx-auto" />
                  <h3 className="text-2xl font-bold font-['Outfit'] mb-2">Ready to Deploy</h3>
                  <p className="text-gray-400 mb-8 max-w-md mx-auto">Initiate the Python scanner core via API bridge.</p>
                  <button onClick={handleInitiateScan} disabled={!targetValue} className="ag-btn-primary text-lg px-8 py-4 disabled:opacity-50 disabled:cursor-not-allowed mx-auto">
                    Execute python scanner.py <ArrowRight size={20} />
                  </button>
                </>
              ) : scanInProgress ? (
                <div className="w-full max-w-md mx-auto">
                  <Activity size={48} className="text-[#4285F4] mb-6 mx-auto animate-pulse" />
                  <h3 className="text-2xl font-bold font-['Outfit'] mb-2">Executing Python Core...</h3>
                  <p className="text-gray-400 mb-6 text-sm">Awaiting JSON response from local Flask backend...</p>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div className="h-full bg-gradient-to-r from-[#4285F4] to-transparent w-full origin-left" animate={{ scaleX: [0, 1, 0], translateX: ['-100%', '0%', '100%'] }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} />
                  </div>
                </div>
              ) : (
                <div className="w-full text-left">
                  <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-4">
                    <div>
                      <h3 className="text-2xl font-bold font-['Outfit'] flex items-center gap-2">
                        {error ? <span className="text-red-400">Connection Failed</span> : <span className="text-green-400">Scan Complete</span>}
                      </h3>
                      <p className="text-gray-400 text-sm mt-1">Found {scanResults?.length} vulnerabilities.</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={handleGenerateJSONReport} className="flex items-center gap-2 bg-[#4285F4]/10 hover:bg-[#4285F4]/20 text-[#4285F4] px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-[#4285F4]/30">
                        <FileJson size={16} /> JSON Export
                      </button>
                      <button onClick={handleGenerateReport} className="flex items-center gap-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-purple-500/30">
                        <Download size={16} /> PDF Report
                      </button>
                    </div>
                  </div>
                  
                  {error && (
                     <div className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-md text-red-400 text-sm">
                       <strong>Backend Error:</strong> {error} <br/> If you see an error here, check the python console running backend.py.
                     </div>
                  )}

                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                    {scanResults?.map((res: any, idx: number) => (
                      <div key={idx} className="p-5 border border-white/10 rounded-xl bg-white/5 hover:border-[#4285F4]/50 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-lg font-['Outfit']">{res.title || res.name}</h4>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${(res.severity || '').toLowerCase() === 'high' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'}`}>
                            {res.severity}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400 mb-2">{res.description || res.evidence}</p>
                        <div className="text-xs text-[#4285F4] font-medium tracking-wide uppercase">Category: {res.category || 'Scanner Result'}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 text-center">
                    <button onClick={() => { setHasPerformedScan(false); setTargetValue(''); }} className="ag-btn-outline">
                      Deploy New Agents
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

