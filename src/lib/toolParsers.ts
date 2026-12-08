export type Severity = "critical" | "high" | "medium" | "low" | "info";

export interface ParsedFinding {
  id: string;
  title: string;
  severity: Severity;
  category: string;
  description: string;
  evidence: string;
  sourceTool: string;
  discoveredAt: string;
  cvss?: number;
  cve?: string;
}

const toSeverity = (raw: string): Severity => {
  const normalized = (raw || "").toLowerCase();
  if (normalized.includes("critical")) return "critical";
  if (normalized.includes("high")) return "high";
  if (normalized.includes("medium")) return "medium";
  if (normalized.includes("low") || normalized.includes("info")) return "low";
  return "medium";
};

export const parseToolReport = (tool: string, content: string): ParsedFinding[] => {
  const now = new Date().toISOString();
  const selectedTool = tool.toLowerCase();

  if (selectedTool === "nmap") {
    const parser = new DOMParser();
    const xml = parser.parseFromString(content, "application/xml");
    const ports = Array.from(xml.querySelectorAll("host port"));
    return ports
      .filter((p) => p.querySelector("state")?.getAttribute("state") === "open")
      .map((port, index) => {
        const portId = port.getAttribute("portid") || "?";
        const protocol = port.getAttribute("protocol") || "tcp";
        const service = port.querySelector("service")?.getAttribute("name") || "unknown";
        return {
          id: `NMAP-${index + 1}`,
          title: `Open ${protocol.toUpperCase()} port ${portId}`,
          severity: "medium",
          category: "network_exposure",
          description: `Service ${service} exposed on ${protocol}/${portId}.`,
          evidence: `state=open service=${service}`,
          sourceTool: "nmap",
          discoveredAt: now,
        };
      });
  }

  if (selectedTool === "nuclei") {
    return content
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, index) => {
        const item = JSON.parse(line);
        return {
          id: `NUCLEI-${index + 1}`,
          title: item?.info?.name || "Nuclei finding",
          severity: toSeverity(item?.info?.severity || "medium"),
          category: "web_vulnerability",
          description: item?.template || item?.["template-id"] || "Template-based match",
          evidence: item?.["matched-at"] || "n/a",
          sourceTool: "nuclei",
          discoveredAt: now,
          cve: item?.info?.classification?.["cve-id"],
          cvss: item?.info?.classification?.["cvss-score"],
        } as ParsedFinding;
      });
  }

  if (selectedTool === "burp") {
    const parser = new DOMParser();
    const xml = parser.parseFromString(content, "application/xml");
    const issues = Array.from(xml.querySelectorAll("issue"));
    return issues.map((issue, index) => ({
      id: `BURP-${index + 1}`,
      title: issue.querySelector("name")?.textContent || "Burp issue",
      severity: toSeverity(issue.querySelector("severity")?.textContent || "medium"),
      category: "web_assessment",
      description: issue.querySelector("issueBackground")?.textContent || "Imported Burp finding",
      evidence: `${issue.querySelector("host")?.textContent || "unknown"}${issue.querySelector("path")?.textContent || ""}`,
      sourceTool: "burp",
      discoveredAt: now,
    }));
  }

  if (selectedTool === "zap") {
    const payload = JSON.parse(content);
    const findings: ParsedFinding[] = [];
    const sites = Array.isArray(payload?.site) ? payload.site : [];
    sites.forEach((site: any) => {
      const alerts = Array.isArray(site?.alerts) ? site.alerts : [];
      alerts.forEach((alert: any, index: number) => {
        findings.push({
          id: `ZAP-${site?.["@name"] || "site"}-${index + 1}`,
          title: alert?.alert || "ZAP alert",
          severity: toSeverity(alert?.riskdesc || "medium"),
          category: "web_assessment",
          description: alert?.desc || "Imported ZAP finding",
          evidence: alert?.instances?.[0]?.uri || site?.["@name"] || "n/a",
          sourceTool: "zap",
          discoveredAt: now,
          cve: alert?.cweid ? `CWE-${alert.cweid}` : undefined,
        });
      });
    });
    return findings;
  }

  if (selectedTool === "nessus" || selectedTool === "openvas" || selectedTool === "nikto") {
    return [
      {
        id: `${selectedTool.toUpperCase()}-IMPORT-1`,
        title: `${selectedTool} report imported`,
        severity: "medium",
        category: "scanner_import",
        description: `Raw ${selectedTool} payload imported. Extend parser mappings for your exact schema.`,
        evidence: content.slice(0, 180),
        sourceTool: selectedTool,
        discoveredAt: now,
      },
    ];
  }

  return [];
};

export const supportedToolModes = [
  { name: "Nmap", mode: "native-parser", enabled: true },
  { name: "Nuclei", mode: "native-parser", enabled: true },
  { name: "Burp Suite", mode: "native-parser", enabled: true },
  { name: "OWASP ZAP", mode: "native-parser", enabled: true },
  { name: "OpenVAS", mode: "import-stub", enabled: true },
  { name: "Nessus", mode: "import-stub", enabled: true },
  { name: "Nikto", mode: "import-stub", enabled: true },
  { name: "Amass", mode: "planned-adapter", enabled: true },
  { name: "Gobuster", mode: "planned-adapter", enabled: true },
  { name: "Shodan", mode: "api-enrichment", enabled: true },
  { name: "Hydra/Hashcat/John", mode: "restricted", enabled: false },
  { name: "Metasploit/BeEF/Empire", mode: "restricted", enabled: false },
  { name: "Aircrack/Wifite/Reaver", mode: "restricted", enabled: false },
];
