import React from 'react';

// Subtle static architectural hairline motif replacing animated neon particles.
export function NetworkParticles({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(32, 36, 33, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(32, 36, 33, 0.04) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    />
  );
}
