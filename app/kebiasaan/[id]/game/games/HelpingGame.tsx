'use client';

import { useState, useEffect } from 'react';
import { sfx } from '@/lib/sfx';

interface HelpingGameProps {
  onComplete: () => void;
}

interface KindnessAct {
  id: number;
  emoji: string;
  title: string;
  desc: string;
  isGood: boolean;
  helped: boolean;
}

const ACTS: Omit<KindnessAct, 'helped'>[] = [
  { id: 1, emoji: '🤝', title: 'Tolong Teman Terjatuh', desc: 'Bantu teman berdiri saat tersandung', isGood: true },
  { id: 2, emoji: '🎨', title: 'Berbagi Krayon Warna', desc: 'Pinjamkan warna saat teman membutuhkan', isGood: true },
  { id: 3, emoji: '👋', title: 'Menyapa Teman Baru', desc: 'Tersenyum ramah kepada teman di kelas', isGood: true },
  { id: 4, emoji: '🍪', title: 'Berbagi Bekal Sehat', desc: 'Berbagi makanan lezat bersama sahabat', isGood: true },
  { id: 5, emoji: '🧹', title: 'Bantu Bersihkan Kelas', desc: 'Bekerja sama merapikan mainan bersama', isGood: true },
  { id: 6, emoji: '😠', title: 'Rebut Mainan Teman', desc: 'Mengambil mainan tanpa izin', isGood: false },
  { id: 7, emoji: '😂', title: 'Ejek Teman yang Kalah', desc: 'Menertawakan teman yang kesulitan', isGood: false },
];

export default function HelpingGame({ onComplete }: HelpingGameProps) {
  const [acts, setActs] = useState<KindnessAct[]>(() =>
    ACTS.map((a) => ({ ...a, helped: false }))
  );
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('Pilih semua sikap baik untuk saling menolong!');
  const [finished, setFinished] = useState(false);

  const totalGood = acts.filter((a) => a.isGood).length;
  const goodHelped = acts.filter((a) => a.isGood && a.helped).length;

  useEffect(() => {
    if (goodHelped === totalGood && !finished) {
      setFinished(true);
      sfx.completion();
      setFeedback('🎉 Luar biasa! Kamu sahabat kecil yang sangat baik hati!');
    }
  }, [goodHelped, totalGood, finished]);

  const tapAct = (act: KindnessAct) => {
    if (finished || act.helped) return;

    if (act.isGood) {
      sfx.correct();
      setScore((s) => s + 20);
      setFeedback(`💖 Hebat! ${act.title}!`);
      setActs((prev) =>
        prev.map((a) => (a.id === act.id ? { ...a, helped: true } : a))
      );
    } else {
      sfx.wrong();
      setScore((s) => Math.max(0, s - 10));
      setFeedback(`❌ ${act.title} membuat teman sedih.`);
    }
  };

  return (
    <div className="bonus-mini-game">
      <div
        className="bonus-mini-card"
        style={{
          background: '#fff',
          border: '3px solid #9b8cf0',
          boxShadow: '0 8px 24px rgba(155, 140, 240, 0.18)',
        }}
      >
        <div className="bonus-mini-header">
          <h2 className="bonus-mini-title" style={{ color: '#1f3a5f' }}>
            🤗 Sahabat yang Baik Hati
          </h2>
          <div
            className="bonus-mini-progress"
            style={{
              background: '#eeeaff',
              border: '2px solid #9b8cf0',
              color: '#6552cc',
            }}
          >
            Kebaikan: {goodHelped} / {totalGood}
          </div>
        </div>

        <p className="bonus-mini-feedback" style={{ color: '#314e74' }}>
          {feedback}
        </p>

        <div className="bonus-mini-grid bonus-mini-list">
          {acts.map((act) => (
            <button
              key={act.id}
              onClick={() => tapAct(act)}
              disabled={act.helped || finished}
              className="bonus-mini-option bonus-mini-option-horizontal"
              style={{
                border: act.helped
                  ? '3px solid #5cc26a'
                  : '3px solid #d3e3f5',
                background: act.helped
                  ? '#e8f7ea'
                  : act.isGood
                  ? '#ffffff'
                  : '#fff7f7',
                cursor: act.helped || finished ? 'default' : 'pointer',
                opacity: act.helped ? 0.7 : 1,
                textAlign: 'left',
              }}
            >
              <span className="bonus-mini-option-emoji">{act.emoji}</span>
              <div className="bonus-mini-option-copy">
                <strong className="bonus-mini-option-title" style={{ color: '#2b405a' }}>
                  {act.title}
                </strong>
                <span className="bonus-mini-option-description" style={{ color: '#6882a1' }}>
                  {act.desc}
                </span>
              </div>
              {act.helped && (
                <span className="bonus-mini-option-done" style={{ color: '#23883a' }}>
                  ✓
                </span>
              )}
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
            <div style={{ fontSize: 44 }}>🌟</div>
            <h3 style={{ color: '#23883a', margin: '4px 0 8px' }}>
              Kamu Bintang Sahabat Sejati!
            </h3>
            <p style={{ margin: '0 0 14px', color: '#2b405a' }}>
              Skor Kebaikan: <strong>{score}</strong>
            </p>
            <button
              onClick={onComplete}
              className="bonus-mini-next"
              style={{
                background: '#9b8cf0',
                color: '#fff',
                boxShadow: '0 4px 12px rgba(155, 140, 240, 0.4)',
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

