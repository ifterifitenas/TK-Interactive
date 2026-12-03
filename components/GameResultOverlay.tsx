'use client';

import type { ReactNode } from 'react';

interface GameResultOverlayProps {
  label: string;
  children: ReactNode;
}

export default function GameResultOverlay({ label, children }: GameResultOverlayProps) {
  return (
    <>
      <style>{`
        @keyframes game-result-pop {
          0% { transform: scale(0.5); opacity: 0; }
          70% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
          background: 'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(3px)',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 320,
            maxHeight: 'calc(100svh - 40px)',
            overflowY: 'auto',
            boxSizing: 'border-box',
            padding: '40px 36px',
            borderRadius: 28,
            background: '#fff6d6',
            boxShadow: '0 8px 48px rgba(0,0,0,0.25)',
            textAlign: 'center',
            color: '#5a3200',
            animation: 'game-result-pop 0.3s ease-out',
          }}
        >
          {children}
        </div>
      </div>
    </>
  );
}
