import React, { useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, Terminal, Lock } from 'lucide-react';
import GlobalParticleNetwork from './ui/GlobalParticleNetwork';
import HeroScene from './ui/HeroScene';
import CyberButton from './ui/CyberButton';
import StatTracker from './ui/StatTracker';
import FeatureCards from './ui/FeatureCards';
import PricingCards from './ui/PricingCards';
import TestimonialSection from './ui/TestimonialSection';
import Logo from './ui/Logo';
import Footer from './ui/Footer';

export default function Landing() {
  const [logoLoaded, setLogoLoaded] = useState(true);
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  return (
    <div className="min-h-screen bg-transparent text-white overflow-hidden font-['Inter'] relative selection:bg-[#4285F4]/30 selection:text-white">
      
      {/* Global Interactive Particle Spotlight (Behind all content, Z: 0) */}
      <GlobalParticleNetwork />

      {/* Sticky Glassmorphism Header */}
      <header className="fixed top-0 left-0 right-0 z-50 px-6 py-4 bg-[#0D0D0D]/60 backdrop-blur-xl border-b border-white/5 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            {logoLoaded ? (
              <Logo size="md" alt="ANTISCANNER" onError={() => setLogoLoaded(false)} />
            ) : (
              <div className="flex items-center gap-3 group">
                <div className="relative w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-white/5 border border-white/10 group-hover:border-[#4285F4]/50 transition-colors">
                  <ShieldAlert className="absolute text-[#4285F4] w-5 h-5 group-hover:scale-110 transition-transform" />
                </div>
                <span className="font-['Outfit'] font-bold text-xl tracking-widest uppercase">ANTISCANNER</span>
              </div>
            )}
          </div>
          
          <nav className="hidden md:flex items-center gap-10 text-xs font-bold tracking-widest uppercase text-gray-400">
            <a href="#features" className="hover:text-white hover:text-shadow-glow transition-all">Architecture</a>
            <a href="#preview" className="hover:text-white hover:text-shadow-glow transition-all">Dashboard</a>
            <a href="#pricing" className="hover:text-white hover:text-shadow-glow transition-all">Pricing</a>
          </nav>
          
          <div className="flex items-center gap-6">
            <Link to="/login" className="text-xs font-bold tracking-widest uppercase text-gray-400 hover:text-white transition-colors flex items-center gap-2">
              <Lock size={14} /> Sign In
            </Link>
            <CyberButton onClick={() => navigate('/dashboard')} variant="primary" className="py-2.5 px-6 text-xs">
              Console
            </CyberButton>
          </div>
        </div>
      </header>

      {/* 1. Cinematic Hero Section with 3D Scene */}
      <section className="relative w-full h-screen flex items-center justify-center overflow-hidden">
        {/* 3D Scene (Z: 1) */}
        <div className="absolute inset-0 z-[1]">
          <HeroScene />
        </div>

        {/* Overlay Gradients for Depth */}
        <div className="absolute inset-0 z-[2] bg-gradient-to-b from-[#0D0D0D]/40 via-transparent to-[#0D0D0D]"></div>
        
        {/* Hero Content (Z: 10) */}
        <motion.div 
          style={{ y, opacity }}
          className="relative z-10 flex flex-col items-center text-center max-w-5xl px-6 mt-16 pointer-events-none"
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-md pointer-events-auto"
          >
            <div className="w-2 h-2 rounded-full bg-[#f97316] animate-pulse"></div>
            <span className="text-xs font-bold tracking-widest uppercase text-gray-300">AI Engine Core v3.0 Online</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl md:text-8xl lg:text-9xl font-extrabold font-['Outfit'] tracking-tighter text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.2)] mb-6"
          >
            ANTI<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4285F4] to-[#06b6d4]">SCANNER</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-2xl text-gray-400 font-light max-w-3xl mb-12 drop-shadow-lg"
          >
            The next generation of offensive cybersecurity. Deploy autonomous swarms of AI agents to map, exploit, and secure your perimeter in real-time.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center gap-6 pointer-events-auto"
          >
            <CyberButton onClick={() => navigate('/dashboard')} variant="primary" icon={<Terminal size={18} />}>
              Launch Scan
            </CyberButton>
            <CyberButton to="#features" variant="outline">
              Explore System
            </CyberButton>
          </motion.div>
        </motion.div>
      </section>

      {/* 2. Threat Detection Stats */}
      <StatTracker />

      {/* 3. AI Security Features */}
      <div id="features">
        <FeatureCards />
      </div>

      {/* 4. Live Scanning Dashboard Preview */}
      <section id="preview" className="py-32 relative z-10 bg-black overflow-hidden border-y border-white/5">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#4285F4]/10 rounded-full blur-[150px] pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-['Outfit'] font-bold mb-6"
          >
            Tactical Command Center
          </motion.h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            A beautiful, low-latency React interface piping live NDJSON streams directly from the Python core. Watch the AI execute in real-time.
          </p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-6xl mx-auto px-6 relative"
        >
          {/* Abstract Dashboard Mockup */}
          <div className="rounded-2xl border border-white/10 bg-[#0D0D0D]/80 backdrop-blur-xl overflow-hidden shadow-[0_0_50px_rgba(66,133,244,0.1)] group">
            {/* Window Header */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-black/50">
              <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
              <div className="ml-4 text-xs font-mono text-gray-500">antiscanner-core-v3 ~ target: mission-critical</div>
            </div>
            {/* Window Body */}
            <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60 group-hover:opacity-100 transition-opacity duration-700">
              <div className="col-span-2 space-y-4 font-mono text-sm">
                <div className="flex gap-4 items-start text-gray-400"><span className="text-[#4285F4]">[SYS]</span> <span>Initializing LLM heuristic engine...</span></div>
                <div className="flex gap-4 items-start text-gray-400"><span className="text-[#4285F4]">[SYS]</span> <span>Spawning 50 concurrent OSINT threads...</span></div>
                <div className="flex gap-4 items-start text-yellow-400"><span className="text-yellow-500">[WRN]</span> <span>Detected WAF (Cloudflare). Engaging evasion routing...</span></div>
                <div className="flex gap-4 items-start text-green-400"><span className="text-green-500">[INF]</span> <span>Evasion successful. Extracting DOM...</span></div>
                <div className="flex gap-4 items-start text-red-400"><span className="text-red-500">[VULN]</span> <span>CRITICAL: Unauthenticated SQL Injection found in /api/v1/auth</span></div>
                <div className="w-1/2 h-2 bg-white/10 rounded overflow-hidden mt-6">
                  <div className="w-3/4 h-full bg-[#4285F4] animate-pulse"></div>
                </div>
              </div>
              <div className="col-span-1 border-l border-white/5 pl-6 flex flex-col gap-4">
                <div className="h-16 rounded bg-white/5 border border-white/5"></div>
                <div className="h-16 rounded bg-white/5 border border-white/5"></div>
                <div className="h-16 rounded bg-white/5 border border-white/5"></div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 5. Pricing Cards */}
      <div id="pricing">
        <PricingCards />
      </div>

      {/* 6. Testimonials */}
      <TestimonialSection />

      {/* 7. Footer */}
      <Footer />

    </div>
  );
}
