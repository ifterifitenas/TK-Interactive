'use client';

import { useEffect, useState } from 'react';

interface GameStartOverlayProps {
  icon: string;
  title: string;
  instructions: string;
  onStartRequested?: () => void;
  onStart: () => void;
}

export default function GameStartOverlay({
  icon,
  title,
  instructions,
  onStartRequested,
  onStart,
}: GameStartOverlayProps) {
  const [countdown, setCountdown] = useState<number | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (countdown === null) return;

    const timer = setTimeout(() => {
      if (countdown === 1) {
        setCountdown(null);
        setDismissed(true);
        onStart();
      } else {
        setCountdown(countdown - 1);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, onStart]);

  if (dismissed) return null;

  return (
    <>
      <style>{`
        @keyframes game-start-pop {
          0% { transform: scale(0.5); opacity: 0; }
          70% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={countdown === null ? `Cara bermain: ${title}` : `Mulai dalam ${countdown}`}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1200,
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
            maxWidth: 360,
            boxSizing: 'border-box',
            padding: '32px 28px',
            borderRadius: 28,
            background: '#fff6d6',
            boxShadow: '0 8px 48px rgba(0,0,0,0.25)',
            textAlign: 'center',
            color: '#5a3200',
          }}
        >
          {countdown === null ? (
            <>
              <div aria-hidden style={{ fontSize: '3.2rem', marginBottom: 8 }}>{icon}</div>
              <h2 style={{ margin: '0 0 12px', color: '#5a3200', fontSize: '1.6rem', fontWeight: 900 }}>
                Cara Bermain
              </h2>
              <h3 style={{ margin: '0 0 12px', color: '#5a3200', fontSize: '1.1rem', fontWeight: 800 }}>
                {title}
              </h3>
              <p style={{ margin: '0 0 20px', color: '#7a5500', lineHeight: 1.55 }}>
                {instructions}
              </p>
              <button
                onClick={() => {
                  onStartRequested?.();
                  setCountdown(3);
                }}
                style={{
                  width: '100%',
                  padding: '13px 24px',
                  border: 0,
                  borderRadius: 14,
                  background: '#ffc83d',
                  color: '#5a3200',
                  fontSize: '1.1rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(255,200,61,0.5)',
                }}
              >
                Mulai
              </button>
            </>
          ) : (
            <div
              key={countdown}
              aria-live="assertive"
              style={{
                color: '#c43b00',
                fontSize: '6rem',
                fontWeight: 900,
                lineHeight: 1,
                animation: 'game-start-pop 0.3s ease-out',
              }}
            >
              {countdown}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
