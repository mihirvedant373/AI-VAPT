import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import Logo from './Logo';

export default function LogoReveal() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [typed, setTyped] = useState('');
  const fullText = 'ANTISCANNER';

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      });
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setTyped(fullText.slice(0, i));
      if (i >= fullText.length) clearInterval(id);
    }, 80);
    return () => clearInterval(id);
  }, [inView]);

  return (
    <div ref={ref} className="w-full flex justify-center py-24">
      <div className="max-w-4xl text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-6xl md:text-8xl font-['Outfit'] font-extrabold tracking-tight mb-8 text-transparent bg-clip-text bg-gradient-to-r from-[#41D1FF] to-[#BD34FE]"
        >
          {typed}
          <span className="blinking-cursor">{inView && typed.length < fullText.length ? '|' : ''}</span>
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, scale: 0.85, filter: 'blur(8px)' }}
          animate={inView && typed === fullText ? { opacity: 1, scale: 1, filter: 'blur(0px)', boxShadow: '0 40px 80px rgba(66,133,244,0.12)' } : {}}
          transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
        >
          <div className="inline-block p-6 rounded-xl bg-black/40 backdrop-blur-lg">
            <Logo size="xl" variant="clean" />
          </div>
        </motion.div>

        <style>{`
          .blinking-cursor { display: inline-block; margin-left: 6px; color: rgba(255,255,255,0.85); }
          .blinking-cursor::after { content: ''; animation: blink 1s steps(2, start) infinite; }
          @keyframes blink { 50% { opacity: 0; } }
        `}</style>
      </div>
    </div>
  );
}
