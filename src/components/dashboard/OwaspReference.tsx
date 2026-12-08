import React, { useState } from 'react';
import { Shield, BookOpen, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

const owaspData: Record<string, any[]> = {
  "2021": [
    { id: "A01", title: "Broken Access Control", desc: "Moves up from the fifth position; 94% of applications were tested for some form of broken access control." },
    { id: "A02", title: "Cryptographic Failures", desc: "Shifts up one position, previously known as Sensitive Data Exposure, which was a broad symptom rather than a root cause." },
    { id: "A03", title: "Injection", desc: "Slides down to the third position. 94% of the applications were tested for some form of injection. Cross-Site Scripting is now part of this category." },
    { id: "A04", title: "Insecure Design", desc: "A new category focusing on risks related to design flaws. If we genuinely want to 'move left', we need threat modeling, secure design patterns, and reference architectures." },
    { id: "A05", title: "Security Misconfiguration", desc: "Moves up from number six. With highly configurable software, it's not surprising to see this shift." },
    { id: "A06", title: "Vulnerable and Outdated Components", desc: "Moves up from number nine. It is a known issue that we struggle to test and assess risk." },
    { id: "A07", title: "Identification and Authentication Failures", desc: "Previously known as Broken Authentication, sliding down from the second position, and now includes CWEs that are more related to identification failures." },
    { id: "A08", title: "Software and Data Integrity Failures", desc: "A new category focusing on making assumptions related to software updates, critical data, and CI/CD pipelines without verifying integrity." },
    { id: "A09", title: "Security Logging and Monitoring Failures", desc: "Moves up from number ten. This category is expanded to include more types of failures, but is still challenging to test." },
    { id: "A10", title: "Server-Side Request Forgery (SSRF)", desc: "Added from the Top 10 community survey. Shows that while incidence rates are low, the impact can be severe." }
  ],
  "2017": [
    { id: "A1", title: "Injection", desc: "Injection flaws, such as SQL, NoSQL, OS, and LDAP injection, occur when untrusted data is sent to an interpreter as part of a command or query." },
    { id: "A2", title: "Broken Authentication", desc: "Application functions related to authentication and session management are often implemented incorrectly, allowing attackers to compromise passwords, keys, or session tokens." },
    { id: "A3", title: "Sensitive Data Exposure", desc: "Many web applications and APIs do not properly protect sensitive data, such as financial, healthcare, and PII." },
    { id: "A4", title: "XML External Entities (XXE)", desc: "Many older or poorly configured XML processors evaluate external entity references within XML documents." },
    { id: "A5", title: "Broken Access Control", desc: "Restrictions on what authenticated users are allowed to do are often not properly enforced." },
    { id: "A6", title: "Security Misconfiguration", desc: "Security misconfiguration is the most commonly seen issue. This is commonly a result of insecure default configurations." },
    { id: "A7", title: "Cross-Site Scripting (XSS)", desc: "XSS flaws occur whenever an application includes untrusted data in a new web page without proper validation or escaping." },
    { id: "A8", title: "Insecure Deserialization", desc: "Insecure deserialization often leads to remote code execution." },
    { id: "A9", title: "Using Components with Known Vulnerabilities", desc: "Components, such as libraries, frameworks, and other software modules, run with the same privileges as the application." },
    { id: "A10", title: "Insufficient Logging & Monitoring", desc: "Insufficient logging and monitoring, coupled with missing or ineffective integration with incident response, allows attackers to further attack systems." }
  ]
};

export default function OwaspReference() {
  const [year, setYear] = useState<"2021" | "2017">("2021");
  const [selectedVuln, setSelectedVuln] = useState<any>(owaspData["2021"][0]);

  return (
    <div className="flex flex-col h-full gap-6 max-w-6xl mx-auto w-full font-['Inter']">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <BookOpen className="text-[#4285F4]" size={24} />
          <h2 className="text-2xl font-bold font-['Outfit']">OWASP Top 10 Database</h2>
        </div>
        <div className="flex bg-white/5 rounded-full p-1 border border-white/10">
          {(["2021", "2017"] as const).map(y => (
            <button
              key={y}
              onClick={() => { setYear(y); setSelectedVuln(owaspData[y][0]); }}
              className={`px-4 py-1 text-sm font-bold rounded-full transition-colors ${year === y ? 'bg-[#4285F4] text-white' : 'text-gray-400 hover:text-white'}`}
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-6 h-[600px]">
        {/* List */}
        <div className="w-1/3 ag-card overflow-y-auto p-4 flex flex-col gap-2">
          {owaspData[year].map((item: any, idx: number) => (
            <button
              key={idx}
              onClick={() => setSelectedVuln(item)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${selectedVuln.id === item.id ? 'bg-[#4285F4]/10 border-[#4285F4]' : 'bg-white/5 border-white/10 hover:border-white/30'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-[#8AB4F8]">{item.id}</span>
                <h4 className="font-semibold text-sm truncate">{item.title}</h4>
              </div>
            </button>
          ))}
        </div>

        {/* Details */}
        <div className="flex-1 ag-card p-10 flex flex-col relative overflow-hidden">
          <Shield className="absolute -right-10 -bottom-10 w-64 h-64 text-white/5" />
          
          <motion.div
            key={selectedVuln.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="relative z-10"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold mb-6">
              <AlertTriangle size={14} /> OWASP {year}
            </div>
            
            <h1 className="text-4xl font-extrabold font-['Outfit'] mb-2">{selectedVuln.id}: {selectedVuln.title}</h1>
            
            <div className="h-px w-full bg-gradient-to-r from-[#4285F4] to-transparent my-8 opacity-50"></div>
            
            <h3 className="text-lg font-bold text-gray-300 mb-4">Description</h3>
            <p className="text-gray-400 text-lg leading-relaxed mb-8">
              {selectedVuln.desc}
            </p>

            <div className="bg-[#111] border border-white/10 rounded-xl p-6">
              <h4 className="text-[#4285F4] font-semibold mb-2">Remediation Strategies</h4>
              <ul className="list-disc list-inside text-gray-400 space-y-2 text-sm">
                <li>Implement security by design principles.</li>
                <li>Ensure strict input validation and parameterized queries.</li>
                <li>Utilize automated scanning and SAST/DAST tools in the CI/CD pipeline.</li>
                <li>Keep all components, libraries, and frameworks aggressively updated.</li>
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
