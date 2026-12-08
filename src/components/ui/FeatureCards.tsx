import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Cpu, Code2, Network, Eye, Zap } from 'lucide-react';

const features = [
  {
    icon: <Cpu size={32} />,
    title: 'Autonomous AI Agents',
    desc: 'Deploy swarms of intelligent agents that independently map attack surfaces, find zero-days, and adapt to evasive defenses in real-time.',
    color: 'from-[#4285F4] to-[#06b6d4]'
  },
  {
    icon: <Code2 size={32} />,
    title: 'Multi-Model Inference',
    desc: 'Leverage the combined power of Gemini 3 and Claude 4.5. Cross-reference heuristics to eliminate false positives entirely.',
    color: 'from-[#f97316] to-[#ef4444]'
  },
  {
    icon: <Network size={32} />,
    title: 'Massive OSINT Integration',
    desc: 'Instantly query global databases, historical archives, and dark web indexes to build a comprehensive profile before sending a single packet.',
    color: 'from-[#a855f7] to-[#ec4899]'
  },
  {
    icon: <Shield size={32} />,
    title: 'Verifiable Exploits',
    desc: 'We do not just guess. The AI generates and safely executes verifiable Proof-of-Concept scripts to prove the vulnerability exists.',
    color: 'from-[#10b981] to-[#3b82f6]'
  },
  {
    icon: <Eye size={32} />,
    title: 'Visual Browser Mode',
    desc: 'Watch the AI work live. Enable visual mode to see the agent open a headless browser, inject payloads, and bypass CAPTCHAs natively.',
    color: 'from-[#eab308] to-[#f97316]'
  },
  {
    icon: <Zap size={32} />,
    title: 'Millisecond Execution',
    desc: 'Written in heavily optimized Python, wrapped in React. Get live NDJSON streaming logs of the scan directly to your dashboard instantly.',
    color: 'from-[#06b6d4] to-[#3b82f6]'
  }
];

export default function FeatureCards() {
  return (
    <section className="py-32 relative z-10 bg-[#0D0D0D]">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="text-center mb-20">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-['Outfit'] font-bold mb-6"
          >
            Intelligence at Scale
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 text-lg max-w-2xl mx-auto"
          >
            Engineered for the next generation of security professionals. A complete paradigm shift in offensive cybersecurity.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.6 }}
              whileHover={{ y: -10 }}
              className="relative group p-8 rounded-2xl bg-white/[0.02] border border-white/10 hover:bg-white/[0.04] transition-all duration-500 overflow-hidden"
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${feat.color} opacity-0 group-hover:opacity-10 blur-3xl rounded-full transition-opacity duration-500`}></div>
              
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-br ${feat.color} bg-opacity-10 text-white mb-6 shadow-lg shadow-black/50 group-hover:scale-110 transition-transform duration-500`}>
                {feat.icon}
              </div>
              
              <h3 className="text-xl font-bold font-['Outfit'] mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-400 transition-all duration-300">
                {feat.title}
              </h3>
              
              <p className="text-gray-400 leading-relaxed text-sm">
                {feat.desc}
              </p>
              
              {/* Neon border effect */}
              <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-transparent via-white/50 to-transparent group-hover:w-full transition-all duration-700"></div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
