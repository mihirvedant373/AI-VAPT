import React, { useState } from "react";
import { parseToolReport, supportedToolModes, ParsedFinding } from "@/lib/toolParsers";

interface ToolReportImporterProps {
  onImported: (findings: ParsedFinding[]) => void;
}

const ToolReportImporter: React.FC<ToolReportImporterProps> = ({ onImported }) => {
  const [tool, setTool] = useState("nmap");
  const [payload, setPayload] = useState("");
  const [status, setStatus] = useState("");

  const handleImport = () => {
    try {
      const findings = parseToolReport(tool, payload);
      if (!findings.length) {
        setStatus("No findings parsed. Verify report format.");
        return;
      }
      onImported(findings);
      setStatus(`Imported ${findings.length} findings from ${tool}.`);
    } catch (error) {
      setStatus(`Import failed: ${(error as Error).message}`);
    }
  };

  return (
    <div className="cinematic-card p-4" style={{ borderRadius: "12px" }}>
      <h3 style={{ color: "#ff3366", fontWeight: 700, marginBottom: 12 }}>Tool Report Importer</h3>
      <p style={{ fontSize: 12, color: "#bbb", marginBottom: 12 }}>
        Import authorized scan outputs (Nmap XML, Nuclei JSONL, Burp XML, ZAP JSON).
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
        <select
          value={tool}
          onChange={(e) => setTool(e.target.value)}
          style={{ background: "rgba(0,0,0,0.35)", color: "white", border: "1px solid rgba(255,0,68,0.2)", borderRadius: 10, padding: 10 }}
        >
          <option value="nmap">Nmap</option>
          <option value="nuclei">Nuclei</option>
          <option value="burp">Burp</option>
          <option value="zap">ZAP</option>
          <option value="openvas">OpenVAS</option>
          <option value="nessus">Nessus</option>
          <option value="nikto">Nikto</option>
        </select>
        <textarea
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          placeholder="Paste raw report content here..."
          style={{ minHeight: 110, background: "rgba(0,0,0,0.35)", color: "white", border: "1px solid rgba(255,0,68,0.2)", borderRadius: 10, padding: 10, fontFamily: "JetBrains Mono, monospace", fontSize: 12 }}
        />
        <button
          onClick={handleImport}
          style={{ background: "white", color: "#ff0044", border: "none", borderRadius: 999, padding: "10px 16px", fontWeight: 700, cursor: "pointer" }}
        >
          Import Findings
        </button>
      </div>
      {status ? <p style={{ marginTop: 10, fontSize: 12, color: "#ff9977" }}>{status}</p> : null}
      <div style={{ marginTop: 12, fontSize: 11, color: "#999" }}>
        {supportedToolModes.map((item) => (
          <div key={item.name}>
            {item.name}: {item.enabled ? item.mode : "disabled"}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ToolReportImporter;
