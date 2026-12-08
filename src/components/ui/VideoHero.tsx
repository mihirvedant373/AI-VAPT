import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Logo from './Logo';

export default function VideoHero() {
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
        setTimeout(() => setReveal(true), 600);
      }
    }, 70);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative z-10 pt-24 pb-12">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <video
          src="/hero.mp4"
          className="w-full h-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          poster="/logo.png"
        />
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 flex flex-col items-center text-center">
        <div className="py-28">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-6xl md:text-9xl font-['Outfit'] font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#41D1FF] to-[#BD34FE] mb-6"
          >
            {typed}
            <span className="ml-1 text-white">{typed.length < fullText.length ? '|' : ''}</span>
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, scale: 0.95, filter: 'blur(6px)' }}
            animate={reveal ? { opacity: 1, scale: 1, filter: 'blur(0px)' } : {}}
            transition={{ duration: 0.9 }}
            className="mt-6"
          >
            <div className="inline-block p-8 rounded-xl bg-black/40 backdrop-blur-lg border border-white/5">
              <Logo size="xl" variant="clean" />
            </div>
          </motion.div>

          <div className="mt-10 flex gap-4 justify-center">
            <a href="/dashboard" className="ag-btn-primary px-8 py-4">Launch App</a>
            <a href="#features" className="ag-btn-outline px-8 py-4">Learn More</a>
          </div>
        </div>
      </div>
    </section>
  );
}
