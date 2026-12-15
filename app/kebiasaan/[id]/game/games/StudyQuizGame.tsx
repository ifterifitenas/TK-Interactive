'use client';

import { useState, useEffect } from 'react';
import { sfx } from '@/lib/sfx';

interface StudyQuizGameProps {
  onComplete: () => void;
}

interface SchoolItem {
  id: number;
  emoji: string;
  name: string;
  isSchool: boolean;
  collected: boolean;
}

const SCHOOL_ITEMS: Omit<SchoolItem, 'collected'>[] = [
  { id: 1, emoji: '📚', name: 'Buku Pelajaran', isSchool: true },
  { id: 2, emoji: '✏️', name: 'Pensil Tulis', isSchool: true },
  { id: 3, emoji: '📏', name: 'Penggaris', isSchool: true },
  { id: 4, emoji: '🎒', name: 'Tas Sekolah', isSchool: true },
  { id: 5, emoji: '🖍️', name: 'Krayon Warna', isSchool: true },
  { id: 6, emoji: '✂️', name: 'Gunting Kertas', isSchool: true },
  { id: 7, emoji: '🍬', name: 'Permen Manis', isSchool: false },
  { id: 8, emoji: '⚽', name: 'Bola Sepak', isSchool: false },
  { id: 9, emoji: '🧸', name: 'Boneka Beruang', isSchool: false },
];

export default function StudyQuizGame({ onComplete }: StudyQuizGameProps) {
  const [items, setItems] = useState<SchoolItem[]>(() =>
    SCHOOL_ITEMS.map((item) => ({ ...item, collected: false }))
  );
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('Pilih semua perlengkapan belajar untuk ke sekolah!');
  const [finished, setFinished] = useState(false);

  const totalSchool = items.filter((it) => it.isSchool).length;
  const collectedCount = items.filter((it) => it.isSchool && it.collected).length;

  useEffect(() => {
    if (collectedCount === totalSchool && !finished) {
      setFinished(true);
      sfx.completion();
      setFeedback('🎉 Hebat! Semua perlengkapan sekolah sudah lengkap!');
    }
  }, [collectedCount, totalSchool, finished]);

  const tapItem = (item: SchoolItem) => {
    if (finished || item.collected) return;

    if (item.isSchool) {
      sfx.correct();
      setScore((s) => s + 20);
      setFeedback(`✅ Bagus! ${item.name} dimasukkan ke tas!`);
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, collected: true } : it))
      );
    } else {
      sfx.wrong();
      setScore((s) => Math.max(0, s - 10));
      setFeedback(`❌ ${item.name} bukan untuk belajar di kelas ya.`);
    }
  };

  return (
    <div className="bonus-mini-game">
      <div
        className="bonus-mini-card"
        style={{
          background: '#fff',
          border: '3px solid #4c8df6',
          boxShadow: '0 8px 24px rgba(76, 141, 246, 0.18)',
        }}
      >
        <div className="bonus-mini-header">
          <h2 className="bonus-mini-title" style={{ color: '#1f3a5f' }}>
            🎒 Siapkan Alat Belajar
          </h2>
          <div
            className="bonus-mini-progress"
            style={{
              background: '#e3eeff',
              border: '2px solid #4c8df6',
              color: '#1a5bc2',
            }}
          >
            Terkumpul: {collectedCount} / {totalSchool}
          </div>
        </div>

        <p className="bonus-mini-feedback" style={{ color: '#314e74' }}>
          {feedback}
        </p>

        <div className="bonus-mini-grid bonus-mini-grid-3">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => tapItem(item)}
              disabled={item.collected || finished}
              className="bonus-mini-option"
              style={{
                border: item.collected
                  ? '3px solid #5cc26a'
                  : '3px solid #d3e3f5',
                background: item.collected
                  ? '#e8f7ea'
                  : item.isSchool
                  ? '#f4f9ff'
                  : '#fff8f7',
                cursor: item.collected || finished ? 'default' : 'pointer',
                opacity: item.collected ? 0.65 : 1,
                transform: item.collected ? 'scale(0.96)' : 'none',
              }}
            >
              <span className="bonus-mini-option-emoji">{item.emoji}</span>
              <span
                className="bonus-mini-option-title"
                style={{
                  color: item.collected ? '#23883a' : '#2b405a',
                }}
              >
                {item.name}
              </span>
              {item.collected && (
                <span className="bonus-mini-option-done" style={{ color: '#23883a' }}>
                  ✓ DI TAS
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
            <div style={{ fontSize: 44 }}>🏆</div>
            <h3 style={{ color: '#23883a', margin: '4px 0 8px' }}>
              Pintar Sekali! Tas Belajar Sudah Lengkap!
            </h3>
            <p style={{ margin: '0 0 14px', color: '#2b405a' }}>
              Skor Belajar: <strong>{score}</strong>
            </p>
            <button
              onClick={onComplete}
              className="bonus-mini-next"
              style={{
                background: '#4c8df6',
                color: '#fff',
                boxShadow: '0 4px 12px rgba(76, 141, 246, 0.4)',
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

