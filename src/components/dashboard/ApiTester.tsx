import React, { useState } from 'react';
import { Play, Activity, AlertCircle, CheckCircle2, Clock, Database, Braces } from 'lucide-react';

export default function ApiTester() {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('');
  const [activeTab, setActiveTab] = useState('params');
  
  // State for dynamic key-value pairs
  const [params, setParams] = useState([{ key: '', value: '' }]);
  const [headers, setHeaders] = useState([{ key: 'Content-Type', value: 'application/json' }]);
  const [body, setBody] = useState('');

  // Response state
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddPair = (setter: any, state: any) => {
    setter([...state, { key: '', value: '' }]);
  };

  const handleUpdatePair = (setter: any, state: any, index: number, field: string, newValue: string) => {
    const newState = [...state];
    newState[index][field] = newValue;
    setter(newState);
  };

  const handleRemovePair = (setter: any, state: any, index: number) => {
    const newState = state.filter((_: any, i: number) => i !== index);
    setter(newState);
  };

  const constructUrl = () => {
    if (!url) return '';
    try {
      const urlObj = new URL(url.startsWith('http') ? url : `http://${url}`);
      params.forEach(p => {
        if (p.key.trim()) urlObj.searchParams.append(p.key, p.value);
      });
      return urlObj.toString();
    } catch {
      return url;
    }
  };

  const executeRequest = async () => {
    if (!url) return;
    setLoading(true);
    setError(null);
    setResponse(null);

    const finalUrl = constructUrl();
    const startTime = performance.now();

    const headersObj: Record<string, string> = {};
    headers.forEach(h => {
      if (h.key.trim()) headersObj[h.key] = h.value;
    });

    try {
      const options: RequestInit = {
        method,
        headers: headersObj,
      };

      if (method !== 'GET' && body) {
        options.body = body;
      }

      const res = await fetch(finalUrl, options);
      const endTime = performance.now();
      
      const responseText = await res.text();
      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch {
        responseData = responseText;
      }

      setResponse({
        status: res.status,
        statusText: res.statusText,
        time: Math.round(endTime - startTime),
        size: new Blob([responseText]).size,
        data: responseData,
        headers: Object.fromEntries(res.headers.entries())
      });

    } catch (err: any) {
      setError(err.message || "Network Error or CORS Restriction. Please check the console.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return 'text-green-400 bg-green-400/10 border-green-400/20';
    if (status >= 300 && status < 400) return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    return 'text-red-400 bg-red-400/10 border-red-400/20';
  };

  const renderKeyValueEditor = (state: any, setter: any) => (
    <div className="space-y-3">
      {state.map((pair: any, idx: number) => (
        <div key={idx} className="flex gap-3">
          <input 
            type="text" 
            placeholder="Key" 
            value={pair.key} 
            onChange={(e) => handleUpdatePair(setter, state, idx, 'key', e.target.value)}
            className="ag-input flex-1 font-mono text-sm"
          />
          <input 
            type="text" 
            placeholder="Value" 
            value={pair.value} 
            onChange={(e) => handleUpdatePair(setter, state, idx, 'value', e.target.value)}
            className="ag-input flex-1 font-mono text-sm"
          />
          <button 
            onClick={() => handleRemovePair(setter, state, idx)}
            className="px-3 py-2 text-gray-500 hover:text-red-400 bg-white/5 rounded-md border border-white/10"
          >
            ×
          </button>
        </div>
      ))}
      <button 
        onClick={() => handleAddPair(setter, state)}
        className="text-xs text-[#4285F4] hover:underline font-medium"
      >
        + Add Row
      </button>
    </div>
  );

  return (
    <div className="flex flex-col h-full gap-6 max-w-5xl mx-auto w-full font-['Inter']">
      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
        <Activity className="text-[#4285F4]" size={24} />
        <h2 className="text-2xl font-bold font-['Outfit']">API Telemetry Node</h2>
      </div>

      {/* URL Config */}
      <div className="flex gap-4 items-center ag-card p-4">
        <select 
          value={method} 
          onChange={(e) => setMethod(e.target.value)}
          className="bg-white/10 border border-white/20 text-white font-bold px-4 py-3 rounded-md outline-none focus:border-[#4285F4]"
        >
          {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map(m => (
            <option key={m} value={m} className="bg-[#111]">{m}</option>
          ))}
        </select>
        <input 
          type="text" 
          value={url} 
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://api.example.com/v1/users"
          className="ag-input flex-1 font-mono"
          onKeyDown={(e) => e.key === 'Enter' && executeRequest()}
        />
        <button 
          onClick={executeRequest}
          disabled={loading || !url}
          className="ag-btn-primary px-8"
        >
          {loading ? 'Sending...' : 'Send'} <Play size={16} className="ml-2" />
        </button>
      </div>

      {/* Request Details */}
      <div className="ag-card p-4 min-h-[250px]">
        <div className="flex gap-6 border-b border-white/10 mb-6">
          {['params', 'headers', 'body'].map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              disabled={tab === 'body' && method === 'GET'}
              className={`pb-3 px-2 text-sm font-semibold uppercase tracking-wider transition-colors border-b-2 ${activeTab === tab ? 'border-[#4285F4] text-[#4285F4]' : 'border-transparent text-gray-500 hover:text-gray-300'} disabled:opacity-30 disabled:cursor-not-allowed`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="px-2">
          {activeTab === 'params' && renderKeyValueEditor(params, setParams)}
          {activeTab === 'headers' && renderKeyValueEditor(headers, setHeaders)}
          {activeTab === 'body' && (
            <textarea 
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full h-40 bg-[#0a0a0a] border border-white/10 rounded-md p-4 font-mono text-sm text-green-400 focus:outline-none focus:border-[#4285F4] resize-y"
              placeholder="{\n  &quot;key&quot;: &quot;value&quot;\n}"
            />
          )}
        </div>
      </div>

      {/* Response Panel */}
      <div className="ag-card p-4 flex-1 flex flex-col min-h-[300px]">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 border-b border-white/10 pb-4">Response</h3>
        
        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
            <div className="w-8 h-8 border-2 border-[#4285F4] border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="animate-pulse">Awaiting telemetry...</p>
          </div>
        )}

        {error && !loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-red-400 p-8 text-center">
            <AlertCircle size={48} className="mb-4 opacity-50" />
            <h4 className="text-lg font-bold mb-2">Request Failed</h4>
            <p className="text-sm bg-red-400/10 p-4 rounded-md border border-red-400/20 font-mono">{error}</p>
          </div>
        )}

        {response && !loading && (
          <div className="flex flex-col h-full">
            <div className="flex gap-4 mb-4 text-xs font-medium font-mono">
              <span className={`px-3 py-1 rounded-full border flex items-center gap-1 ${getStatusColor(response.status)}`}>
                <CheckCircle2 size={12} /> {response.status} {response.statusText}
              </span>
              <span className="px-3 py-1 rounded-full border border-white/10 bg-white/5 text-gray-300 flex items-center gap-1">
                <Clock size={12} /> {response.time} ms
              </span>
              <span className="px-3 py-1 rounded-full border border-white/10 bg-white/5 text-gray-300 flex items-center gap-1">
                <Database size={12} /> {response.size} B
              </span>
            </div>

            <div className="flex-1 bg-[#0a0a0a] border border-white/10 rounded-md overflow-hidden flex flex-col">
              <div className="bg-white/5 border-b border-white/10 px-4 py-2 flex justify-between items-center text-xs text-gray-400">
                <span className="flex items-center gap-2"><Braces size={14}/> Payload</span>
              </div>
              <div className="p-4 overflow-auto flex-1 font-mono text-sm text-green-400">
                <pre>{typeof response.data === 'object' ? JSON.stringify(response.data, null, 2) : response.data}</pre>
              </div>
            </div>
          </div>
        )}

        {!response && !loading && !error && (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-600">
            <Activity size={48} className="mb-4 opacity-20" />
            <p>Send a request to view the response payload.</p>
          </div>
        )}
      </div>
    </div>
  );
}
