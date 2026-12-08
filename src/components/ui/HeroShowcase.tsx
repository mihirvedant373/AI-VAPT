import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Logo from './Logo';

export default function HeroShowcase() {
  const [typed, setTyped] = useState('');
  const [reveal, setReveal] = useState(false);
  const fullText = 'ANTISCANNER';

  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setTyped(fullText.slice(0, i));
      if (i >= fullText.length) {
        clearInterval(id);
        setTimeout(() => setReveal(true), 450);
      }
    }, 70);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#071029] via-[#0b0f1a] to-[#140a0f]" />

      {/* Ambient lights */}
      <div className="absolute -left-40 -top-40 w-96 h-96 rounded-full bg-[#3b82f6] opacity-10 blur-3xl animate-blob" />
      <div className="absolute -right-40 top-20 w-96 h-96 rounded-full bg-[#8b5cf6] opacity-8 blur-3xl animate-blob animation-delay-2000" />
      <div className="absolute left-1/2 top-10 w-80 h-80 rounded-full bg-[#06b6d4] opacity-6 blur-3xl transform -translate-x-1/2 animate-blob animation-delay-3500" />

      <div className="relative max-w-7xl mx-auto px-6 py-32 text-center">
        <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/3 text-xs font-medium text-gray-300 uppercase tracking-widest backdrop-blur-sm">
          <span className="w-2 h-2 rounded-full bg-[#4285F4] animate-pulse"></span>
          Agent-First VAPT Platform
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-6xl md:text-8xl lg:text-9xl font-['Outfit'] font-extrabold tracking-tight mb-6 text-transparent bg-clip-text bg-gradient-to-r from-[#41D1FF] to-[#BD34FE]"
        >
          {typed}
          <span className="ml-2 text-white">{typed.length < fullText.length ? '|' : ''}</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, scale: 0.95, filter: 'blur(8px)' }}
          animate={reveal ? { opacity: 1, scale: 1, filter: 'blur(0px)' } : {}}
          transition={{ duration: 0.9 }}
        >
          <div className="inline-block p-8 rounded-2xl bg-black/30 backdrop-blur-xl border border-white/5 shadow-[0_30px_80px_rgba(66,133,244,0.12)]">
            <Logo size="xl" variant="clean" />
          </div>
        </motion.div>

        <div className="mt-10 flex gap-4 justify-center">
          <a href="/dashboard" className="ag-btn-primary px-8 py-4">Launch App</a>
          <a href="#features" className="ag-btn-outline px-8 py-4">Learn More</a>
        </div>
      </div>

      <style>{`
        .animate-blob { animation: blob 8s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-3500 { animation-delay: 3.5s; }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -20px) scale(1.05); }
          66% { transform: translate(-20px, 20px) scale(0.95); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
      `}</style>
    </section>
  );
}
