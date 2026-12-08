import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface StatProps {
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  delay?: number;
}

function AnimatedNumber({ value, delay = 0 }: { value: number, delay?: number }) {
  const [displayValue, setDisplayValue] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const end = value;
      const duration = 2000;
      const incrementTime = (duration / end) * 5;
      
      const timer = setTimeout(() => {
        const counter = setInterval(() => {
          start += Math.ceil(end / 50);
          if (start >= end) {
            setDisplayValue(end);
            clearInterval(counter);
          } else {
            setDisplayValue(start);
          }
        }, 40);
        return () => clearInterval(counter);
      }, delay * 1000);
      
      return () => clearTimeout(timer);
    }
  }, [isInView, value, delay]);

  return <span ref={ref}>{displayValue.toLocaleString()}</span>;
}

export default function StatTracker() {
  const stats: StatProps[] = [
    { label: "Vulnerabilities Prevented", value: 48920, prefix: "+", delay: 0.1 },
    { label: "Active Autonomous Agents", value: 1250, delay: 0.3 },
    { label: "Zero-Day Threats Detected", value: 342, delay: 0.5 },
    { label: "Average Response Time", value: 12, suffix: "ms", delay: 0.7 }
  ];

  return (
    <section className="relative py-24 z-10 border-y border-white/5 bg-gradient-to-b from-[#0D0D0D] to-black">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02]"></div>
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4">
          {stats.map((stat, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: stat.delay, duration: 0.8 }}
              className="flex flex-col items-center justify-center text-center p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-[#4285F4]/30 hover:bg-[#4285F4]/5 transition-colors group"
            >
              <div className="text-4xl md:text-5xl font-extrabold font-['Outfit'] text-white mb-2 tracking-tight group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-[#4285F4] transition-all">
                {stat.prefix}<AnimatedNumber value={stat.value} delay={stat.delay} />{stat.suffix}
              </div>
              <div className="text-sm text-gray-500 font-medium tracking-wide uppercase">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
