'use client';

import { useEffect, useState } from 'react';
import { sfx } from '@/lib/sfx';
import GameStartOverlay from '@/components/GameStartOverlay';
import GameResultOverlay from '@/components/GameResultOverlay';

interface FoodSortGameProps {
  onComplete: () => void;
}

type FoodType = 'fruit' | 'veggie';
type Food = { id: number; emoji: string; label: string; type: FoodType };

const INITIAL_FOODS: Food[] = [
  { id: 1, emoji: '🍎', label: 'Apel', type: 'fruit' },
  { id: 2, emoji: '🥦', label: 'Brokoli', type: 'veggie' },
  { id: 3, emoji: '🍌', label: 'Pisang', type: 'fruit' },
  { id: 4, emoji: '🥕', label: 'Wortel', type: 'veggie' },
  { id: 5, emoji: '🍇', label: 'Anggur', type: 'fruit' },
  { id: 6, emoji: '🌽', label: 'Jagung', type: 'veggie' },
  { id: 7, emoji: '🍊', label: 'Jeruk', type: 'fruit' },
  { id: 8, emoji: '🥬', label: 'Selada', type: 'veggie' },
];

export default function FoodSortGame({ onComplete }: FoodSortGameProps) {
  const [foods, setFoods] = useState(INITIAL_FOODS);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('Pilih makanan lalu ketuk kelompoknya, atau seret langsung ke kelompok yang tepat.');
  const [finished, setFinished] = useState(false);
  const [notification, setNotification] = useState('');
  const [started, setStarted] = useState(false);
  const [startKey, setStartKey] = useState(0);
  const [dragOverType, setDragOverType] = useState<FoodType | null>(null);
  const sortedCount = INITIAL_FOODS.length - foods.length;

  const sortFood = (type: FoodType, foodId: number | null = selectedId) => {
    if (!started || foodId === null || finished) return;
    const food = foods.find((item) => item.id === foodId);
    if (!food) return;

    if (food.type !== type) {
      setScore((value) => Math.max(0, value - 5));
      setFeedback('Coba lagi, pilih kelompok yang lain.');
      setNotification('Belum tepat. Coba lagi ya!');
      setDragOverType(null);
      sfx.wrong();
      return;
    }

    const remaining = foods.filter((item) => item.id !== foodId);
    setFoods(remaining);
    setSelectedId(null);
    setDragOverType(null);
    setScore((value) => value + 10);
    setFeedback('✅ Benar! Makanan sudah dikelompokkan.');
    sfx.correct();
    if (remaining.length === 0) setFinished(true);
  };

  const reset = () => {
    sfx.tap();
    setFoods(INITIAL_FOODS);
    setSelectedId(null);
    setDragOverType(null);
    setScore(0);
    setFeedback('Pilih makanan lalu ketuk kelompoknya, atau seret langsung ke kelompok yang tepat.');
    setNotification('');
    setFinished(false);
    setStarted(false);
    setStartKey((key) => key + 1);
  };

  useEffect(() => {
    if (finished) sfx.completion();
  }, [finished]);

  useEffect(() => {
    if (!notification) return;
    const timeout = setTimeout(() => setNotification(''), 2200);
    return () => clearTimeout(timeout);
  }, [notification]);

  return (
    <div style={{ minHeight: '100%', background: 'linear-gradient(180deg, #f7f1df 0%, #fffaf0 58%, #edf7e8 100%)', padding: 'clamp(12px, 3vw, 18px)', fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", color: '#5a4630' }}>
      <div style={{ width: 'min(100%, 760px)', margin: '0 auto', minWidth: 0 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', gap: 8, background: '#a07850', color: '#fff', border: '3px solid #7a5a34', borderRadius: 18, padding: 'clamp(10px, 2.5vw, 14px) clamp(12px, 3vw, 20px)', fontWeight: 800, boxShadow: '0 5px 0 #7a5a34' }}>
          <span style={{ minWidth: 0, fontSize: 'clamp(13px, 3.8vw, 20px)', lineHeight: 1.2 }}>🥗 Sortir Makanan Sehat</span>
          <span style={{ whiteSpace: 'nowrap', fontSize: 'clamp(14px, 4vw, 18px)' }}>⭐ {score}</span>
        </div>
        <div style={{ margin: 'clamp(12px, 3vw, 16px) 0 8px', display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 'clamp(12px, 3.2vw, 13px)', fontWeight: 800 }}>
          <span>Progress sortir</span>
          <span>{sortedCount}/{INITIAL_FOODS.length}</span>
        </div>
        <div style={{ height: 12, overflow: 'hidden', borderRadius: 99, background: '#eadfca', border: '2px solid #c8a870' }}>
          <div style={{ height: '100%', width: `${(sortedCount / INITIAL_FOODS.length) * 100}%`, background: '#a07850', transition: 'width .3s ease' }} />
        </div>
        <p style={{ textAlign: 'center', minHeight: 40, margin: '12px 0', padding: '0 4px', fontSize: 'clamp(.82rem, 3.6vw, .95rem)', lineHeight: 1.35, fontWeight: 700 }}>{selectedId === null ? feedback : 'Sekarang pilih kelompok yang tepat!'}</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, clamp(100px, 28vw, 150px)), 1fr))', gap: 'clamp(8px, 2.5vw, 12px)', margin: '16px 0 20px' }}>
          {foods.map((food) => (
            <button
              key={food.id}
              onClick={() => {
                if (!started) return;
                setSelectedId(food.id);
                sfx.tap();
              }}
              draggable={started}
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', String(food.id));
                setSelectedId(food.id);
                sfx.tap();
              }}
              onDragEnd={() => setDragOverType(null)}
              disabled={!started}
              aria-pressed={selectedId === food.id}
              style={{
                width: '100%',
                minWidth: 0,
                minHeight: 'clamp(100px, 31vw, 130px)',
                boxSizing: 'border-box',
                padding: '8px 6px',
                border: selectedId === food.id ? '4px solid #a07850' : '3px solid #c8a870',
                borderRadius: 16,
                background: selectedId === food.id ? '#fff1d2' : '#fff8ec',
                color: '#5a4630',
                cursor: started ? 'pointer' : 'default',
                boxShadow: selectedId === food.id ? '0 5px 0 #7a5a34' : '0 3px 0 rgba(160,120,80,.2)',
                transform: selectedId === food.id ? 'translateY(-5px) scale(1.03)' : 'none',
                transition: 'transform .15s, box-shadow .15s, background .15s',
                fontSize: 'clamp(14px, 3.8vw, 18px)',
              }}
            >
              <span style={{ display: 'block', fontSize: 'clamp(34px, 11vw, 48px)', lineHeight: 1.1 }}>{food.emoji}</span>
              <strong>{food.label}</strong>
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'clamp(8px, 2.5vw, 14px)', marginTop: 6 }}>
          <button
            onClick={() => sortFood('fruit')}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
              setDragOverType('fruit');
            }}
            onDragLeave={() => setDragOverType(null)}
            onDrop={(event) => {
              event.preventDefault();
              const foodId = Number(event.dataTransfer.getData('text/plain'));
              if (Number.isInteger(foodId)) sortFood('fruit', foodId);
              setDragOverType(null);
            }}
            disabled={!started}
            style={{ width: '100%', minWidth: 0, minHeight: 'clamp(120px, 35vw, 150px)', boxSizing: 'border-box', padding: '10px 6px', border: dragOverType === 'fruit' ? '5px solid #e67e22' : '4px solid #e67e22', borderRadius: 'clamp(18px, 5vw, 24px)', background: 'linear-gradient(145deg, #fff8e8, #ffdca7)', color: '#9a4f0b', fontSize: 'clamp(15px, 4vw, 22px)', lineHeight: 1.2, fontWeight: 800, cursor: started ? 'pointer' : 'default', boxShadow: dragOverType === 'fruit' ? '0 8px 0 #c66d22' : '0 6px 0 #c66d22', transform: dragOverType === 'fruit' ? 'translateY(-3px)' : 'none', transition: 'transform .15s, box-shadow .15s, border .15s' }}
          >
            <span style={{ display: 'block', fontSize: 'clamp(32px, 12vw, 46px)', lineHeight: 1.15 }}>🍎🍌</span>
            Buah-buahan
          </button>
          <button
            onClick={() => sortFood('veggie')}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
              setDragOverType('veggie');
            }}
            onDragLeave={() => setDragOverType(null)}
            onDrop={(event) => {
              event.preventDefault();
              const foodId = Number(event.dataTransfer.getData('text/plain'));
              if (Number.isInteger(foodId)) sortFood('veggie', foodId);
              setDragOverType(null);
            }}
            disabled={!started}
            style={{ width: '100%', minWidth: 0, minHeight: 'clamp(120px, 35vw, 150px)', boxSizing: 'border-box', padding: '10px 6px', border: dragOverType === 'veggie' ? '5px solid #4caf50' : '4px solid #4caf50', borderRadius: 'clamp(18px, 5vw, 24px)', background: 'linear-gradient(145deg, #f4fff0, #bce8ae)', color: '#28752d', fontSize: 'clamp(15px, 4vw, 22px)', lineHeight: 1.2, fontWeight: 800, cursor: started ? 'pointer' : 'default', boxShadow: dragOverType === 'veggie' ? '0 8px 0 #36843c' : '0 6px 0 #36843c', transform: dragOverType === 'veggie' ? 'translateY(-3px)' : 'none', transition: 'transform .15s, box-shadow .15s, border .15s' }}
          >
            <span style={{ display: 'block', fontSize: 'clamp(32px, 12vw, 46px)', lineHeight: 1.15 }}>🥦🥕</span>
            Sayur-sayuran
          </button>
        </div>

        {notification && (
          <div role="alert" style={{ position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 1100, width: 'calc(100% - 32px)', maxWidth: 420, background: '#fff4c4', color: '#795a28', border: '2px solid #d6b45a', borderRadius: 12, padding: '12px 16px', textAlign: 'center', fontWeight: 700, boxShadow: '0 6px 20px rgba(108,76,38,.25)', boxSizing: 'border-box' }}>
            {notification}
          </div>
        )}

        {finished && (
          <GameResultOverlay label="Permainan sortir makanan selesai">
            <div style={{ fontSize: '3.5rem', marginBottom: 8 }}>🎉</div>
            <h2 style={{ margin: '0 0 6px', color: '#5a3200', fontSize: '1.6rem', fontWeight: 900 }}>Selesai!</h2>
            <p style={{ margin: '0 0 20px', color: '#7a5500' }}>
              Semua makanan sudah terpisah!
            </p>
            <div style={{ background: '#ffc83d', borderRadius: 16, padding: '14px 24px', marginBottom: 24 }}>
              <div style={{ fontSize: '0.85rem', color: '#5a3200', fontWeight: 600, marginBottom: 2 }}>Skor Akhir</div>
              <div style={{ fontSize: '2.8rem', fontWeight: 900, color: '#c43b00', lineHeight: 1 }}>{score}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button onClick={reset} style={{ width: '100%', padding: '14px 0', borderRadius: 14, border: 0, background: '#fff', color: '#5a3200', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 14px rgba(140,94,60,0.25)' }}>Coba Lagi</button>
              <button onClick={onComplete} style={{ width: '100%', padding: '14px 0', borderRadius: 14, border: 0, background: '#ffc83d', color: '#5a3200', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 14px rgba(255,200,61,0.5)' }}>Lanjut →</button>
            </div>
          </GameResultOverlay>
        )}
        {!started && (
          <GameStartOverlay
            key={startKey}
            icon="🥗🍎"
            title="Sortir Makanan Sehat"
            instructions="Pilih makanan lalu ketuk kelompoknya, atau seret makanan langsung ke kelompok buah-buahan atau sayur-sayuran. Jawaban benar mendapat 10 poin, sedangkan jawaban salah mengurangi 5 poin. Sortir semua makanan untuk menang."
            onStart={() => {
              setStarted(true);
              sfx.tap();
            }}
          />
        )}
      </div>
    </div>
  );
}