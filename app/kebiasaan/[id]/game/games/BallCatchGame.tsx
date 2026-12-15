'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { sfx } from '@/lib/sfx';
import GameStartOverlay from '@/components/GameStartOverlay';
import GameResultOverlay from '@/components/GameResultOverlay';

interface BallCatchGameProps {
  onComplete: () => void;
}

type FallingItem = {
  id: number;
  x: number;
  y: number;
  speed: number;
  good: boolean;
};

const GAME_TIME = 30;
const MAX_LIVES = 3;
const BASKET_EDGE_PX = 56;

export default function BallCatchGame({ onComplete }: BallCatchGameProps) {
  const [started, setStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [basketX, setBasketX] = useState(50);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [lives, setLives] = useState(MAX_LIVES);
  const [startKey, setStartKey] = useState(0);
  const arenaRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<FallingItem[]>([]);
  const basketXRef = useRef(50);
  const scoreRef = useRef(0);
  const timeRef = useRef(GAME_TIME);
  const idRef = useRef(0);
  const finishedRef = useRef(false);
  const livesRef = useRef(MAX_LIVES);

  const updateBasket = useCallback((x: number) => {
    const arenaWidth = arenaRef.current?.getBoundingClientRect().width;
    const edge = arenaWidth
      ? Math.min(24, Math.max(8, (BASKET_EDGE_PX / arenaWidth) * 100))
      : 8;
    const nextX = Math.max(edge, Math.min(100 - edge, x));
    basketXRef.current = nextX;
    setBasketX(nextX);
  }, []);

  const moveBasket = useCallback((delta: number) => {
    updateBasket(basketXRef.current + delta);
  }, [updateBasket]);

  const endGame = useCallback(() => {
    finishedRef.current = true;
    setFinished(true);
    if (livesRef.current <= 0) sfx.failure();
    else sfx.completion();
  }, []);

  useEffect(() => {
    if (!started || finished) return;
    const spawnTimer = setInterval(() => {
      if (finishedRef.current) return;
      const item: FallingItem = {
        id: idRef.current++,
        x: 10 + Math.random() * 80,
        y: -8,
        speed: 0.7 + Math.random() * 0.6,
        good: Math.random() > 0.2,
      };
      itemsRef.current = [...itemsRef.current, item];
      setItems(itemsRef.current);
    }, 850);
    return () => clearInterval(spawnTimer);
  }, [finished, started]);

  useEffect(() => {
    if (!started || finished) return;
    const loop = setInterval(() => {
      const nextItems: FallingItem[] = [];
      let caughtGood = 0;
      let caughtBad = 0;

      for (const item of itemsRef.current) {
        const nextY = item.y + item.speed;
        if (nextY < 86) {
          nextItems.push({ ...item, y: nextY });
          continue;
        }

        const caught = Math.abs(item.x - basketXRef.current) <= 11;
        if (caught) {
          if (item.good) caughtGood += 1;
          else caughtBad += 1;
        }
      }

      if (caughtGood) {
        scoreRef.current += caughtGood * 10;
        setScore(scoreRef.current);
        setFeedback('🎯 Mantap! +10');
        sfx.correct();
      }
      if (caughtBad) {
        scoreRef.current = Math.max(0, scoreRef.current - caughtBad * 10);
        setScore(scoreRef.current);
        livesRef.current = Math.max(0, livesRef.current - caughtBad);
        setLives(livesRef.current);
        setFeedback(`❌ Bola merah! -${caughtBad} nyawa`);
        sfx.wrong();
        if (livesRef.current <= 0) endGame();
      }

      itemsRef.current = nextItems;
      setItems(nextItems);
    }, 30);
    return () => clearInterval(loop);
  }, [endGame, finished, started]);

  useEffect(() => {
    if (!started || finished) return;
    const timer = setInterval(() => {
      timeRef.current -= 1;
      setTimeLeft(timeRef.current);
      if (timeRef.current <= 0) endGame();
    }, 1000);
    return () => clearInterval(timer);
  }, [endGame, finished, started]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (!started || finished) return;
      if (event.key === 'ArrowLeft') moveBasket(-7);
      if (event.key === 'ArrowRight') moveBasket(7);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [finished, moveBasket, started]);

  const handleArenaPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const arena = arenaRef.current;
    if (!arena) return;
    const rect = arena.getBoundingClientRect();
    updateBasket(((event.clientX - rect.left) / rect.width) * 100);
  };

  const reset = () => {
    itemsRef.current = [];
    basketXRef.current = 50;
    scoreRef.current = 0;
    timeRef.current = GAME_TIME;
    finishedRef.current = false;
    livesRef.current = MAX_LIVES;
    setItems([]);
    setBasketX(50);
    setScore(0);
    setTimeLeft(GAME_TIME);
    setFeedback('');
    setLives(MAX_LIVES);
    setFinished(false);
    setStarted(false);
    setStartKey((key) => key + 1);
  };

  return (
    <div style={{ minHeight: '100%', background: 'linear-gradient(180deg, #f7f1df 0%, #fffaf0 58%, #edf7e8 100%)', padding: 'clamp(12px, 3vw, 16px)', fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", color: '#5a4630' }}>
      <div style={{ width: 'min(100%, 760px)', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', alignItems: 'center', gap: 8, background: '#a07850', color: '#fff', border: '3px solid #7a5a34', borderRadius: 18, padding: 'clamp(10px, 2.5vw, 14px) clamp(10px, 3vw, 20px)', fontSize: 'clamp(14px, 4vw, 18px)', fontWeight: 800, boxShadow: '0 5px 0 #7a5a34' }}>
          <span style={{ whiteSpace: 'nowrap' }}>🏆 Poin: {score}</span>
          <span style={{ display: 'flex', gap: 2, whiteSpace: 'nowrap' }}>
            {Array.from({ length: MAX_LIVES }, (_, i) => (
              <span key={i} style={{ opacity: i < lives ? 1 : 0.2 }}>❤️</span>
            ))}
          </span>
          <span style={{ justifySelf: 'end', whiteSpace: 'nowrap' }}>⏱️ {timeLeft}s</span>
        </div>

        {!started ? (
          <GameStartOverlay
            key={startKey}
            icon="🏀🧺"
            title="Tangkap Bola"
            instructions="Gerakkan keranjang dengan mouse, sentuhan, atau tombol kiri-kanan untuk menangkap bola basket. Hindari bola merah agar nyawa tidak berkurang. Kumpulkan poin sebanyak mungkin dalam 30 detik."
            onStart={() => {
              finishedRef.current = false;
              livesRef.current = MAX_LIVES;
              setLives(MAX_LIVES);
              setStarted(true);
              sfx.tap();
            }}
          />
        ) : (
          <>
            <div
              ref={arenaRef}
              onPointerMove={handleArenaPointer}
              onPointerDown={handleArenaPointer}
              style={{ position: 'relative', width: '100%', height: 'clamp(320px, 58svh, 520px)', boxSizing: 'border-box', marginTop: 14, overflow: 'hidden', border: '4px solid #c8a870', borderRadius: 20, background: 'linear-gradient(#e8f3cf 0 78%, #b9d48d 78%)', boxShadow: '0 5px 16px rgba(160,120,80,.28)', touchAction: 'none' }}
            >
              <div style={{ position: 'absolute', top: 22, right: 24, fontSize: 'clamp(32px, 10vw, 46px)' }}>☀️</div>
              <div style={{ position: 'absolute', top: 32, left: 28, fontSize: 'clamp(24px, 8vw, 34px)', opacity: .55 }}>☁️</div>
              {items.map((item) => (
                <div key={item.id} style={{ position: 'absolute', left: `${item.x}%`, top: `${item.y}%`, transform: 'translate(-50%, -50%)', fontSize: 'clamp(36px, 12vw, 46px)' }}>
                  {item.good ? '🏀' : '🔴'}
                </div>
              ))}
              <div style={{ position: 'absolute', left: `${basketX}%`, bottom: 12, transform: 'translateX(-50%)', fontSize: 'clamp(56px, 18vw, 78px)' }}>🧺</div>
            </div>
            <p style={{ minHeight: 40, margin: '10px 0 0', textAlign: 'center', color: '#7a5a34', fontSize: 'clamp(.85rem, 3.8vw, 1rem)', lineHeight: 1.35, fontWeight: 800 }}>
              {feedback || 'Geser keranjang untuk menangkap bola.'}
            </p>
          </>
        )}

        {finished && (
          <GameResultOverlay label={lives <= 0 ? 'Permainan gagal' : 'Permainan selesai'}>
              <div style={{ fontSize: '3.5rem', marginBottom: 8 }}>{lives <= 0 ? '💔' : score >= 50 ? '🏆' : '⭐'}</div>
              <h2 style={{ margin: '0 0 6px', color: '#5a3200', fontSize: '1.6rem', fontWeight: 900 }}>{lives <= 0 ? 'Nyawa Habis' : 'Selesai!'}</h2>
              <p style={{ margin: '0 0 20px', color: '#7a5500' }}>
                {lives <= 0 ? 'Nyawa habis!' : 'Waktu habis!'}<br />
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
      </div>
    </div>
  );
}