import React from 'react';
import { motion } from 'framer-motion';
import { Check, Zap } from 'lucide-react';
import CyberButton from './CyberButton';

const plans = [
  {
    name: "Starter",
    price: "Free",
    desc: "For independent security researchers.",
    features: ["10 Scans per day", "Basic OSINT Recon", "Community Support", "Standard Heuristics"],
    buttonText: "Start Free",
    popular: false,
    color: "from-gray-500 to-gray-600"
  },
  {
    name: "Enterprise",
    price: "$499",
    period: "/mo",
    desc: "For red teams and security consultancies.",
    features: ["Unlimited Scans", "Deep Autonomous Agents", "Zero-Day Prediction", "API Access", "Visual Browser Mode", "24/7 Priority Support"],
    buttonText: "Get Protection",
    popular: true,
    color: "from-[#4285F4] to-[#06b6d4]"
  },
  {
    name: "Military Grade",
    price: "Custom",
    desc: "For government and critical infrastructure.",
    features: ["Dedicated GPU Cluster", "Custom Exploit Generation", "On-Premise Deployment", "Source Code Auditing", "Legal Compliance Reports"],
    buttonText: "Contact Sales",
    popular: false,
    color: "from-[#f97316] to-[#ef4444]"
  }
];

export default function PricingCards() {
  return (
    <section className="py-32 relative z-10 bg-gradient-to-b from-black to-[#0D0D0D]">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="text-center mb-20">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-['Outfit'] font-bold mb-6"
          >
            Deploy The Arsenal
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 text-lg max-w-2xl mx-auto"
          >
            Choose the tier that matches your operational requirements. No hidden limits.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {plans.map((plan, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.2, duration: 0.6 }}
              className={`relative p-8 rounded-3xl bg-white/[0.02] border transition-all duration-500 overflow-hidden flex flex-col h-full ${
                plan.popular 
                  ? 'border-[#4285F4]/50 shadow-[0_0_30px_rgba(66,133,244,0.15)] md:-mt-8 md:mb-8 bg-white/[0.04]' 
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-0 right-0 py-1 bg-gradient-to-r from-[#4285F4] to-[#06b6d4] text-center text-[10px] font-bold uppercase tracking-widest text-white">
                  Most Deployed
                </div>
              )}
              
              <div className="mt-4 mb-8">
                <h3 className="text-xl font-bold font-['Outfit'] text-white mb-2">{plan.name}</h3>
                <p className="text-gray-400 text-sm h-10">{plan.desc}</p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-5xl font-extrabold text-white tracking-tight">{plan.price}</span>
                  {plan.period && <span className="text-gray-500">{plan.period}</span>}
                </div>
              </div>

              <div className="flex-1 space-y-4 mb-8">
                {plan.features.map((feat, fIdx) => (
                  <div key={fIdx} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                      <Check size={12} className={plan.popular ? "text-[#06b6d4]" : "text-gray-400"} />
                    </div>
                    <span className="text-gray-300 text-sm">{feat}</span>
                  </div>
                ))}
              </div>

              <CyberButton 
                variant={plan.popular ? 'primary' : 'outline'} 
                className="w-full"
                icon={plan.popular ? <Zap size={16} /> : undefined}
              >
                {plan.buttonText}
              </CyberButton>
              
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
