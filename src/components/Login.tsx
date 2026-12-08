import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, ArrowRight, User, ShieldAlert } from 'lucide-react';
import Logo from './ui/Logo';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [logoLoaded, setLogoLoaded] = useState(true);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username && password) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center relative overflow-hidden bg-[#0D0D0D] text-white font-['Inter']">
      
      {/* Subtle background glow */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-[#4285F4] rounded-full blur-[150px] opacity-20 mix-blend-screen"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-[#8AB4F8] rounded-full blur-[150px] opacity-20 mix-blend-screen"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="z-10 w-full max-w-md p-10 ag-card"
      >
        <div className="flex flex-col items-center mb-10 text-center">
          {logoLoaded ? (
            <Logo size="lg" alt="ANTISCANNER" onError={() => setLogoLoaded(false)} className="mb-6" />
          ) : (
            <>
              <div className="w-12 h-12 mb-4 rounded-full flex items-center justify-center bg-white/5 border border-white/10 overflow-hidden relative">
                 <ShieldAlert className="absolute text-[#4285F4] w-6 h-6" />
              </div>
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-3xl font-extrabold tracking-wide font-['Outfit']">
                  ANTISCANNER
                </h1>
              </div>
            </>
          )}
          <p className="text-gray-400 font-medium text-sm max-w-sm">
            Access the agent-first mission control.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-1">Username</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500">
                <User size={18} />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-[#4285F4] focus:ring-1 focus:ring-[#4285F4] transition-all text-white placeholder-gray-600"
                placeholder="admin"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-1">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500">
                <Lock size={18} />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-[#4285F4] focus:ring-1 focus:ring-[#4285F4] transition-all text-white placeholder-gray-600"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full ag-btn-primary py-3 flex justify-center items-center gap-2 mt-8"
          >
            Authenticate <ArrowRight size={16} />
          </button>
        </form>

        <div className="mt-8 text-center">
          <a href="#" className="text-xs font-medium text-gray-500 hover:text-white transition-colors">
            Forgot your password?
          </a>
        </div>
      </motion.div>
    </div>
  );
}
