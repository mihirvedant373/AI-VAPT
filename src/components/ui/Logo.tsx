import React from 'react';

type LogoSize = 'sm' | 'md' | 'lg' | 'xl' | 'sidebar';

interface Props {
  alt?: string;
  className?: string;
  size?: LogoSize;
  onError?: () => void;
  variant?: 'default' | 'clean';
}

const sizeMap: Record<LogoSize, string> = {
  sm: 'h-6',
  md: 'h-10',
  lg: 'h-14',
  xl: 'h-20',
  sidebar: 'h-12',
};

export default function Logo({ alt = 'ANTISCANNER', className = '', size = 'md', onError, variant = 'default' }: Props) {
  const sizeClass = sizeMap[size] || sizeMap.md;
  const wrapperClass = variant === 'clean' ? 'inline-flex items-center' : 'inline-flex items-center p-1 rounded-md bg-gradient-to-r from-[#0ea5e9]/6 to-[#8b5cf6]/6';
  const imgClass = variant === 'clean' ? `${sizeClass} object-contain` : `${sizeClass} object-contain rounded-md shadow-[0_12px_30px_rgba(139,92,246,0.18)]`;

  return (
    <div className={`${wrapperClass} ${className}`}>
      <img
        src="/logo.png"
        alt={alt}
        onError={onError}
        className={imgClass}
        style={{ display: 'block' }}
      />
    </div>
  );
}
