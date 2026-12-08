import React from 'react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black py-8 mt-20 relative z-10">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <Logo size="sm" variant="clean" />
          <span className="font-['Outfit'] font-bold text-sm text-gray-500">ANTISCANNER</span>
        </div>
        <div className="text-xs text-gray-600">
          &copy; {new Date().getFullYear()} Google Antigravity / Antiscanner. All rights reserved.
        </div>
        <div className="flex gap-4 text-xs text-gray-500">
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
          <a href="#" className="hover:text-white transition-colors">Security</a>
        </div>
      </div>
    </footer>
  );
}
