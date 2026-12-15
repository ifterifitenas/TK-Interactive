'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { sfx } from '@/lib/sfx';
import GameStartOverlay from '@/components/GameStartOverlay';
import GameResultOverlay from '@/components/GameResultOverlay';

interface SimonGameProps {
  onComplete: () => void;
}

const BUTTONS = [
  { color: '#4A90E2', activeColor: '#2563B8', shadow: '#1E4F91' },
  { color: '#D99A4E', activeColor: '#B8752F', shadow: '#87501F' },
  { color: '#E56B91', activeColor: '#C83F6B', shadow: '#96304F' },
  { color: '#43A879', activeColor: '#287D55', shadow: '#1C5C3D' },
];

const BASE_SEQ_LEN = 1;

type GamePhase = 'idle' | 'showing' | 'waiting' | 'success' | 'fail' | 'done';

function randomInt(max: number) {
  return Math.floor(Math.random() * max);
}

export default function SimonGame({ onComplete }: SimonGameProps) {
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [sequence, setSequence] = useState<number[]>([]);
  const [sequenceStep, setSequenceStep] = useState<number | null>(null);
  const [activeBtn, setActiveBtn] = useState<number | null>(null);
  const [playerIdx, setPlayerIdx] = useState(0);
  const [flashMsg, setFlashMsg] = useState<string | null>(null);
  const [startKey, setStartKey] = useState(0);

  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearAllTimeouts = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  }, []);

  const addTimeout = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  // Show sequence animation
  const showSequence = useCallback((seq: number[]) => {
    setPhase('showing');
    setActiveBtn(null);
    setSequenceStep(null);
    setPlayerIdx(0);

    let t = 400;
    const levelSpeed = Math.max(300, 700 - (level - 1) * 35);
    seq.forEach((btnIdx, i) => {
      // highlight on
      addTimeout(() => {
        setActiveBtn(btnIdx);
        setSequenceStep(i);
        sfx.button(btnIdx);
      }, t);
      t += levelSpeed;
      // highlight off
      addTimeout(() => {
        setActiveBtn(null);
        setSequenceStep(null);
      }, t);
      t += 200;
    });

    // After showing, switch to waiting
    addTimeout(() => {
      setSequenceStep(null);
      setPhase('waiting');
    }, t + 100);
  }, [addTimeout, level]);

  // Generate new sequence for a level
  const startLevel = useCallback((lvl: number, existingSeq?: number[]) => {
    clearAllTimeouts();
    const seqLen = BASE_SEQ_LEN + (lvl - 1);
    let seq: number[];
    if (existingSeq) {
      seq = existingSeq;
    } else {
      seq = Array.from({ length: seqLen }, () => randomInt(BUTTONS.length));
    }
    setSequence(seq);
    setPlayerIdx(0);
    showSequence(seq);
  }, [clearAllTimeouts, showSequence]);

  // Start game
  const handleStart = useCallback(() => {
    setLevel(1);
    setLives(3);
    setScore(0);
    setFlashMsg(null);
    const seq = Array.from({ length: BASE_SEQ_LEN }, () => randomInt(BUTTONS.length));
    setSequence(seq);
    setPlayerIdx(0);
    showSequence(seq);
  }, [showSequence]);

  const handleRetry = () => {
    setSequenceStep(null);
    setPhase('idle');
    setStartKey((key) => key + 1);
  };

  // Player taps a button
  const handleBtnClick = useCallback((idx: number) => {
    if (phase !== 'waiting') return;

    // Brief visual feedback
    sfx.button(idx);
    setActiveBtn(idx);
    addTimeout(() => setActiveBtn(null), 300);

    const expected = sequence[playerIdx];
    const newPlayerIdx = playerIdx + 1;

    if (idx !== expected) {
      // Wrong!
      clearAllTimeouts();
      const newLives = lives - 1;
      setLives(newLives);
      setPhase('fail');
      setFlashMsg('Ups! Coba Lagi!');

      if (newLives <= 0) {
        addTimeout(() => {
          setFlashMsg(null);
          setPhase('done');
        }, 1500);
      } else {
        addTimeout(() => {
          setFlashMsg(null);
          startLevel(level, sequence);
        }, 1500);
      }
      return;
    }

    // Correct tap
    if (newPlayerIdx >= sequence.length) {
      // Completed the sequence
      clearAllTimeouts();
      const gained = level * 20;
      setScore(s => s + gained);
      setPhase('success');
      setFlashMsg(`Hebat! +${gained} poin`);

      const nextLevel = level + 1;
      addTimeout(() => {
        setFlashMsg(null);
        setLevel(nextLevel);
        startLevel(nextLevel);
      }, 1500);
    } else {
      setPlayerIdx(newPlayerIdx);
    }
  }, [phase, sequence, playerIdx, lives, level, clearAllTimeouts, addTimeout, startLevel]);

  // Cleanup on unmount
  useEffect(() => () => clearAllTimeouts(), [clearAllTimeouts]);

  useEffect(() => {
    if (phase === 'done') {
      if (lives <= 0) sfx.failure();
      else sfx.completion();
    }
  }, [phase, lives]);

  const heartsDisplay = Array.from({ length: 3 }, (_, i) => (
    <span key={i} style={{ opacity: i < lives ? 1 : 0.2, fontSize: '1.3rem' }}>❤️</span>
  ));

  if (phase === 'done') {
    return (
      <GameResultOverlay label={lives <= 0 ? 'Permainan urutan warna gagal' : 'Permainan urutan warna selesai'}>
        <div style={{ fontSize: '3.5rem', marginBottom: 8 }}>{lives <= 0 ? '💔' : '🎉'}</div>
        <h2 style={{ color: '#5a3200', fontSize: '1.6rem', margin: '0 0 8px', fontWeight: 900 }}>
          {lives <= 0 ? 'Nyawa Habis' : 'Selesai!'}
        </h2>
        <p style={{ color: '#7a5500', margin: '0 0 20px' }}>
          {lives <= 0 ? 'Jangan menyerah, coba lagi!' : 'Kamu sudah mahir bermasyarakat!'}
        </p>
        <div style={{ background: '#ffc83d', borderRadius: 16, padding: '14px 24px', marginBottom: 24 }}>
          <div style={{ fontSize: '0.85rem', color: '#5a3200', fontWeight: 600, marginBottom: 2 }}>Skor Akhir</div>
          <div style={{ fontSize: '2.8rem', fontWeight: 900, color: '#c43b00', lineHeight: 1 }}>{score}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            onClick={handleRetry}
            style={{
              width: '100%',
              background: '#fff',
              color: '#5a3200',
              border: 'none',
              borderRadius: 14,
              padding: '14px 0',
              fontSize: '1.1rem',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(140,94,60,0.25)',
            }}
          >
            Coba Lagi
          </button>
          <button
            onClick={onComplete}
            style={{
              width: '100%',
              background: '#ffc83d',
              color: '#5a3200',
              border: 'none',
              borderRadius: 14,
              padding: '14px 0',
              fontSize: '1.1rem',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(255,200,61,0.5)',
            }}
          >
            Lanjut →
          </button>
        </div>
      </GameResultOverlay>
    );
  }

  return (
    <>
      <style>{`
        .sg-game-layout {
          width: min(100%, 1060px);
          display: grid;
          grid-template-columns: minmax(260px, 0.8fr) minmax(400px, 1.2fr);
          gap: clamp(20px, 3vw, 40px);
          align-items: center;
          margin: clamp(18px, 3vw, 28px) auto 0;
        }
        .sg-game-info {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .sg-game-title {
          text-align: left;
          padding: 0;
        }
        .sg-game-flash {
          min-height: 40px;
          display: flex;
          align-items: center;
          justify-content: flex-start;
        }
        .sg-game-level {
          width: 100%;
          margin: 0;
          border: 1px solid #eadfca;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .sg-level-summary {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .sg-level-badge {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 8px 12px;
          border-radius: 12px;
          background: #a07850;
          color: #fff;
        }
        .sg-level-badge span,
        .sg-step-count span {
          font-size: .68rem;
          font-weight: 800;
          letter-spacing: .07em;
          text-transform: uppercase;
        }
        .sg-level-badge span {
          opacity: .8;
        }
        .sg-level-badge strong {
          font-size: 1.15rem;
          line-height: 1;
        }
        .sg-step-count {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 2px;
          color: #8c6b4a;
        }
        .sg-step-count strong {
          color: #6f4a2d;
          font-size: 1.1rem;
        }
        .sg-step-list {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-start;
          gap: 8px;
        }
        .sg-step-dot {
          flex: 0 0 auto;
          width: clamp(26px, 2.5vw, 32px);
          height: clamp(26px, 2.5vw, 32px);
          display: grid;
          place-items: center;
          border: 1px solid #e4d1b5;
          border-radius: 50%;
          background: #fbf5eb;
          color: #7a5a34;
          font-size: .78rem;
          font-weight: 800;
          transition: background .2s, color .2s, box-shadow .2s, transform .2s;
        }
        .sg-step-dot.is-active {
          border-color: #d29d2e;
          background: #ffc83d;
          color: #5a3200;
          box-shadow: 0 0 0 4px rgba(255,200,61,.25);
          transform: scale(1.08);
        }
        .sg-step-dot.is-complete {
          border-color: #4c9a65;
          background: #62b77a;
          color: #fff;
        }
        .sg-game-board {
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .simon-buttons-grid {
          width: min(100%, 520px);
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: clamp(16px, 2.4vw, 28px);
          padding: 0;
          margin: 0 auto 16px;
          box-sizing: border-box;
          justify-content: center;
        }
        .simon-buttons-grid .sg-btn {
          width: 100%;
          height: auto;
          aspect-ratio: 1;
        }
        .sg-showing {
          background: #fff;
          border-radius: 12px;
          padding: 10px 24px;
          color: #9b8cf0;
          font-weight: bold;
          box-shadow: 0 2px 8px rgba(155,140,240,0.2);
          animation: sg-flash 1s ease infinite;
        }
        @media (max-width: 900px) {
          .sg-game-layout {
            width: min(100%, 620px);
            grid-template-columns: minmax(0, 1fr);
            gap: 0;
            margin-top: 18px;
          }
          .sg-game-info {
            align-items: center;
            text-align: center;
          }
          .sg-game-level {
            text-align: left;
          }
          .sg-step-list {
            justify-content: center;
          }
          .sg-game-title {
            text-align: center;
          }
          .sg-game-flash {
            justify-content: center;
          }
          .sg-game-board {
            width: 100%;
            margin-top: 8px;
          }
        }
        @keyframes sg-flash {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        @keyframes sg-bounce {
          0%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
        @keyframes sg-shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-6px); }
          80% { transform: translateX(6px); }
        }
        @keyframes sg-fadein {
          from { opacity: 0; transform: translateY(-10px) scale(0.9); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .sg-btn {
          transition: transform 0.1s ease, box-shadow 0.1s ease;
        }
        .sg-btn:active {
          transform: scale(0.95) !important;
        }
        .sg-btn-active {
          transform: scale(1.08) !important;
        }
        .sg-flash-msg {
          animation: sg-fadein 0.3s ease forwards;
        }
        .sg-shake {
          animation: sg-shake 0.5s ease;
        }
        .sg-bounce {
          animation: sg-bounce 0.6s ease;
        }
      `}</style>

      <div style={{
        width: '100%',
        boxSizing: 'border-box',
        padding: 'clamp(12px, 2vw, 24px)',
        background: 'linear-gradient(180deg, #f7f1df 0%, #fffaf0 58%, #edf7e8 100%)',
        fontFamily: 'sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}>
        {/* Header */}
        <div style={{
          width: 'min(100%, 1060px)',
          background: '#a07850',
          border: '3px solid #7a5a34',
          borderRadius: '18px',
          padding: 'clamp(12px, 1.8vw, 18px) clamp(16px, 3vw, 28px)',
          color: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 5px 0 #7a5a34',
          boxSizing: 'border-box',
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', opacity: 0.85 }}>Level</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{phase === 'idle' ? '-' : level}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', opacity: 0.85 }}>Nyawa</div>
            <div style={{ display: 'flex', gap: '2px' }}>{heartsDisplay}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', opacity: 0.85 }}>Poin</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{score}</div>
          </div>
        </div>

        <div className="sg-game-layout">
          <div className="sg-game-info">
            {/* Title */}
            <div className="sg-game-title">
              <h1 style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2rem)', color: '#7a5a34', margin: 0, fontWeight: 800, lineHeight: 1.15 }}>
                Ingat Urutan Warna
              </h1>
              <p style={{ color: '#777', fontSize: 'clamp(.9rem, 1.4vw, 1.05rem)', lineHeight: 1.5, margin: '8px 0 0' }}>
                {phase === 'idle' && 'Tekan Mulai untuk bermain!'}
                {phase === 'showing' && 'Perhatikan urutannya...'}
                {phase === 'waiting' && 'Sekarang giliranmu!'}
                {phase === 'success' && ''}
                {phase === 'fail' && ''}
              </p>
            </div>

            {/* Flash Message */}
            <div className="sg-game-flash">
              {flashMsg && (
                <div
                  className={`sg-flash-msg ${phase === 'fail' ? 'sg-shake' : 'sg-bounce'}`}
                  style={{
                    background: phase === 'fail' ? '#ff5252' : '#66bb6a',
                    color: '#fff',
                    borderRadius: '20px',
                    padding: '6px 20px',
                    fontWeight: 'bold',
                    fontSize: '1rem',
                  }}
                >
                  {flashMsg}
                </div>
              )}
            </div>

            {/* Level lights */}
            {phase !== 'idle' && (
              <div className="sg-game-level" style={{ background: 'rgba(255,255,255,.82)', borderRadius: '18px', padding: 'clamp(12px, 2vw, 18px)', boxShadow: '0 4px 12px rgba(124,110,208,.16)', boxSizing: 'border-box' }}>
                <div className="sg-level-summary">
                  <div className="sg-level-badge">
                    <span>Level</span>
                    <strong>{level}</strong>
                  </div>
                  <div className="sg-step-count">
                    <span>Panjang urutan</span>
                    <strong>{sequence.length} langkah</strong>
                  </div>
                </div>
                <div className="sg-step-list" role="list" aria-label={`Urutan level ${level}, ${sequence.length} langkah`}>
                  {sequence.map((_, i) => {
                    const complete = phase === 'success' || (phase === 'waiting' && i < playerIdx);
                    const active =
                      (phase === 'showing' && sequenceStep === i) ||
                      (phase === 'waiting' && i === playerIdx);
                    const status = complete
                      ? 'selesai'
                      : active
                        ? phase === 'showing' ? 'sedang ditampilkan' : 'giliranmu'
                        : 'menunggu';
                    return (
                      <div
                        key={i}
                        className={`sg-step-dot${active ? ' is-active' : ''}${complete ? ' is-complete' : ''}`}
                        role="listitem"
                        aria-label={`Langkah ${i + 1}: ${status}`}
                      >
                        {i + 1}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="sg-game-board">
            {/* Buttons Grid */}
            <div className="simon-buttons-grid">
              {BUTTONS.map((btn, idx) => {
                const isActive = activeBtn === idx;
                return (
                  <button
                    key={idx}
                    className={`sg-btn${isActive ? ' sg-btn-active' : ''}`}
                    onClick={() => handleBtnClick(idx)}
                    disabled={phase !== 'waiting'}
                    style={{
                      width: '100%',
                      height: 'auto',
                      aspectRatio: 1,
                      borderRadius: '50%',
                      border: '8px solid rgba(255,255,255,.92)',
                      background: isActive ? btn.activeColor : btn.color,
                      boxShadow: isActive
                        ? `0 0 0 5px ${btn.shadow}, 0 0 28px ${btn.activeColor}, 0 8px 0 ${btn.shadow}`
                        : `0 8px 0 ${btn.shadow}, 0 12px 20px rgba(160,120,80,.28), inset 0 10px 18px rgba(255,255,255,.28)`,
                      borderColor: isActive ? btn.activeColor : btn.color,
                      cursor: phase === 'waiting' ? 'pointer' : 'default',
                      transition: 'background 0.15s, box-shadow 0.15s, opacity 0.15s, transform 0.15s',
                      padding: 0,
                    }}
                  />
                );
              })}
            </div>

            {/* Start / showing indicator */}
            {phase === 'idle' && (
              <GameStartOverlay
                key={startKey}
                icon="🟦🟨🟥🟩"
                title="Ingat Urutan Warna"
                instructions="Perhatikan urutan warna yang menyala, lalu tekan lingkaran dengan urutan yang sama. Setiap level menambah satu warna. Jawaban yang salah mengurangi satu nyawa; kamu punya 3 nyawa."
                onStart={handleStart}
              />
            )}

            {phase === 'showing' && <div className="sg-showing">Perhatikan!</div>}
          </div>
        </div>
      </div>
    </>
  );
}