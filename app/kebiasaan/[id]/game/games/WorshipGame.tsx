'use client';

import { useState, useEffect } from 'react';
import { sfx } from '@/lib/sfx';

interface WorshipGameProps {
  onComplete: () => void;
}

interface GoodDeed {
  id: number;
  emoji: string;
  title: string;
  isGood: boolean;
  done: boolean;
}

const DEEDS: Omit<GoodDeed, 'done'>[] = [
  { id: 1, emoji: '💧', title: 'Berwudu / Bersuci', isGood: true },
  { id: 2, emoji: '👕', title: 'Pakaian Bersih & Rapi', isGood: true },
  { id: 3, emoji: '🤲', title: 'Berdoa Bersyukur', isGood: true },
  { id: 4, emoji: '🪙', title: 'Bersedekah / Berbagi', isGood: true },
  { id: 5, emoji: '😊', title: 'Senyum Ramah', isGood: true },
  { id: 6, emoji: '📖', title: 'Membaca Kitab Suci', isGood: true },
  { id: 7, emoji: '😠', title: 'Marah-marah', isGood: false },
  { id: 8, emoji: '🛋️', title: 'Malas Beribadah', isGood: false },
];

export default function WorshipGame({ onComplete }: WorshipGameProps) {
  const [deeds, setDeeds] = useState<GoodDeed[]>(() =>
    DEEDS.map((d) => ({ ...d, done: false }))
  );
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('Pilih semua amalan baik dan bersuci!');
  const [finished, setFinished] = useState(false);

  const totalGood = deeds.filter((d) => d.isGood).length;
  const goodDone = deeds.filter((d) => d.isGood && d.done).length;

  useEffect(() => {
    if (goodDone === totalGood && !finished) {
      setFinished(true);
      sfx.completion();
      setFeedback('🎉 MasyaAllah! Semua amalan baik terkumpul!');
    }
  }, [goodDone, totalGood, finished]);

  const tapDeed = (deed: GoodDeed) => {
    if (finished || deed.done) return;

    if (deed.isGood) {
      sfx.correct();
      setScore((s) => s + 20);
      setFeedback(`✅ Bagus sekali! ${deed.title}`);
      setDeeds((prev) =>
        prev.map((d) => (d.id === deed.id ? { ...d, done: true } : d))
      );
    } else {
      sfx.wrong();
      setScore((s) => Math.max(0, s - 10));
      setFeedback(`❌ ${deed.title} adalah perbuatan yang harus dihindari.`);
    }
  };

  return (
    <div className="bonus-mini-game">
      <div
        className="bonus-mini-card"
        style={{
          background: '#fff',
          border: '3px solid #a07850',
          boxShadow: '0 8px 24px rgba(160, 120, 80, 0.18)',
        }}
      >
        <div className="bonus-mini-header">
          <h2 className="bonus-mini-title" style={{ color: '#1f3a5f' }}>
            🕌 Kumpulkan Amalan Ibadah
          </h2>
          <div
            className="bonus-mini-progress"
            style={{
              background: '#f5edd6',
              border: '2px solid #a07850',
              color: '#704f2c',
            }}
          >
            Terkumpul: {goodDone} / {totalGood}
          </div>
        </div>

        <p className="bonus-mini-feedback" style={{ color: '#314e74' }}>
          {feedback}
        </p>

        <div className="bonus-mini-grid bonus-mini-grid-2">
          {deeds.map((deed) => (
            <button
              key={deed.id}
              onClick={() => tapDeed(deed)}
              disabled={deed.done || finished}
              className="bonus-mini-option bonus-mini-option-horizontal"
              style={{
                border: deed.done
                  ? '3px solid #5cc26a'
                  : '3px solid #d3e3f5',
                background: deed.done
                  ? '#e8f7ea'
                  : deed.isGood
                  ? '#fffef9'
                  : '#fff8f7',
                cursor: deed.done || finished ? 'default' : 'pointer',
                opacity: deed.done ? 0.7 : 1,
                textAlign: 'left',
              }}
            >
              <span className="bonus-mini-option-emoji">{deed.emoji}</span>
              <div className="bonus-mini-option-copy">
                <strong className="bonus-mini-option-title" style={{ color: '#2b405a' }}>
                  {deed.title}
                </strong>
                {deed.done && (
                  <span className="bonus-mini-option-done" style={{ color: '#23883a' }}>
                    ✓ Selesai
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>

        {finished && (
          <div
            className="bonus-mini-complete"
            style={{
              background: '#e8f7ea',
              border: '3px solid #5cc26a',
            }}
          >
            <div style={{ fontSize: 44 }}>✨</div>
            <h3 style={{ color: '#23883a', margin: '4px 0 8px' }}>
              Hati Tenang & Amalan Terkumpul!
            </h3>
            <p style={{ margin: '0 0 14px', color: '#2b405a' }}>
              Skor Kebaikan: <strong>{score}</strong>
            </p>
            <button
              onClick={onComplete}
              className="bonus-mini-next"
              style={{
                background: '#a07850',
                color: '#fff',
                boxShadow: '0 4px 12px rgba(160, 120, 80, 0.4)',
              }}
            >
              Lanjut ke Materi Baru ▶
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

