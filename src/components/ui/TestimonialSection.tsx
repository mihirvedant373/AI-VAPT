import React from 'react';
import { motion } from 'framer-motion';

const testimonials = [
  {
    quote: "ANTISCANNER identified three zero-days in our infrastructure that our traditional pentesting firm missed completely. The autonomous agents are terrifyingly effective.",
    author: "Sarah Jenkins",
    role: "CISO, GlobalTech Corp",
    image: "https://i.pravatar.cc/150?img=47"
  },
  {
    quote: "The visual browser mode is incredible. Watching the AI bypass captchas and inject SQL payloads natively in real-time feels like looking into the future of cyber warfare.",
    author: "David Chen",
    role: "Lead Red Team Engineer",
    image: "https://i.pravatar.cc/150?img=11"
  },
  {
    quote: "We've reduced our vulnerability assessment time from 3 weeks to 4 hours. The NDJSON streaming architecture means we get actionable intelligence instantly.",
    author: "Elena Rodriguez",
    role: "VP of Security Operations",
    image: "https://i.pravatar.cc/150?img=32"
  }
];

export default function TestimonialSection() {
  return (
    <section className="py-32 relative z-10 bg-[#0D0D0D] overflow-hidden">
      {/* Background glowing orbs */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#4285F4]/10 rounded-full blur-[100px] -translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>
      <div className="absolute top-1/2 right-0 w-96 h-96 bg-[#f97316]/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        <div className="text-center mb-20">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-['Outfit'] font-bold mb-6 text-white"
          >
            Trusted by the Elite
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 text-lg max-w-2xl mx-auto"
          >
            Join the organizations that are already weaponizing AI to secure their perimeters.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((test, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.2, duration: 0.6 }}
              whileHover={{ y: -5 }}
              className="p-8 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/20 transition-all flex flex-col justify-between"
            >
              <div className="mb-8">
                {/* SVG Quote Icon */}
                <svg className="w-8 h-8 text-[#4285F4]/50 mb-4" fill="currentColor" viewBox="0 0 32 32" aria-hidden="true">
                  <path d="M9.352 4C4.456 7.456 1 13.12 1 19.36c0 5.088 3.072 8.064 6.624 8.064 3.36 0 5.856-2.688 5.856-5.856 0-3.168-2.208-5.472-5.088-5.472-.576 0-1.344.096-1.536.192.48-3.264 3.552-7.104 6.624-9.024L9.352 4zm16.512 0c-4.8 3.456-8.256 9.12-8.256 15.36 0 5.088 3.072 8.064 6.624 8.064 3.264 0 5.856-2.688 5.856-5.856 0-3.168-2.304-5.472-5.184-5.472-.576 0-1.248.096-1.44.192.48-3.264 3.456-7.104 6.528-9.024L25.864 4z" />
                </svg>
                <p className="text-gray-300 text-lg leading-relaxed font-light italic">"{test.quote}"</p>
              </div>
              
              <div className="flex items-center gap-4">
                <img src={test.image} alt={test.author} className="w-12 h-12 rounded-full border-2 border-white/10" />
                <div>
                  <h4 className="text-white font-bold font-['Outfit']">{test.author}</h4>
                  <p className="text-gray-500 text-sm">{test.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
      </div>
    </section>
  );
}
