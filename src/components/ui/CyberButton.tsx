import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

interface CyberButtonProps {
  children: React.ReactNode;
  to?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  className?: string;
  icon?: React.ReactNode;
}

export default function CyberButton({ children, to, onClick, variant = 'primary', className = '', icon }: CyberButtonProps) {
  const baseClasses = "relative group flex items-center justify-center gap-3 px-8 py-4 overflow-hidden rounded-md font-['Outfit'] font-bold tracking-widest uppercase transition-all duration-300";
  
  let variantClasses = "";
  if (variant === 'primary') {
    variantClasses = "bg-white/5 text-white border border-white/10 hover:border-[#4285F4]/50 hover:bg-[#4285F4]/10 shadow-[0_0_20px_rgba(66,133,244,0.1)] hover:shadow-[0_0_30px_rgba(66,133,244,0.4)]";
  } else if (variant === 'secondary') {
    variantClasses = "bg-orange-500/10 text-orange-400 border border-orange-500/30 hover:bg-orange-500/20 hover:border-orange-500/70 shadow-[0_0_20px_rgba(249,115,22,0.1)] hover:shadow-[0_0_30px_rgba(249,115,22,0.4)]";
  } else if (variant === 'outline') {
    variantClasses = "bg-transparent text-gray-300 border border-white/10 hover:text-white hover:border-white/30";
  }

  const content = (
    <>
      <div className="absolute inset-0 w-0 bg-gradient-to-r from-transparent via-white/5 to-transparent group-hover:w-full transition-all duration-700 ease-in-out -skew-x-12 z-0"></div>
      <span className="relative z-10 flex items-center gap-2">
        {children}
        {icon && <span className="group-hover:translate-x-1 transition-transform">{icon}</span>}
      </span>
      {/* Neon corner accents */}
      {variant !== 'outline' && (
        <>
          <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-current opacity-50 group-hover:opacity-100 transition-opacity"></div>
          <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-current opacity-50 group-hover:opacity-100 transition-opacity"></div>
        </>
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to}>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className={`${baseClasses} ${variantClasses} ${className}`}>
          {content}
        </motion.div>
      </Link>
    );
  }

  return (
    <motion.button onClick={onClick} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className={`${baseClasses} ${variantClasses} ${className}`}>
      {content}
    </motion.button>
  );
}
