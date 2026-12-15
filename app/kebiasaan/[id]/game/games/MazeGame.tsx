'use client';

import { useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import Image from 'next/image';
import { sfx } from '@/lib/sfx';
import GameStartOverlay from '@/components/GameStartOverlay';
import GameResultOverlay from '@/components/GameResultOverlay';

interface MazeGameProps {
  onComplete: () => void;
}

// 0=jalan, 1=dinding, 2=power-up, 3=rintangan, 9-14=tujuan agama
const INITIAL_MAZE: number[][] = [
  [0, 0, 0, 0, 11, 0, 1],
  [1, 0, 1, 0, 1, 0, 1],
  [1, 0, 0, 2, 1, 0, 12],
  [0, 0, 1, 0, 13, 1, 0],
  [10, 2, 0, 0, 1, 3, 0],
  [1, 0, 1, 14, 0, 0, 1],
  [0, 0, 9, 3, 1, 0, 0],
];

const ROWS = 7;
const COLS = 7;

type Position = { row: number; col: number };

type Religion = {
  id: 'islam' | 'kristen-protestan' | 'katolik' | 'hindu' | 'buddha' | 'konghucu';
  label: string;
  characterImage: string;
  destinationImage: string;
  destinationLabel: string;
  color: string;
  goalCell: number;
};

type Player = {
  religion: Religion;
  position: Position;
  history: Position[];
  finished: boolean;
};

const RELIGIONS: Religion[] = [
  { id: 'islam', label: 'Islam', characterImage: '/religion-islam.png', destinationImage: '/worship-masjid.png', destinationLabel: 'Masjid', color: '#a07850', goalCell: 9 },
  { id: 'kristen-protestan', label: 'Kristen Protestan', characterImage: '/religion-protestan.png', destinationImage: '/worship-protestan.png', destinationLabel: 'Gereja Protestan', color: '#5579b8', goalCell: 10 },
  { id: 'katolik', label: 'Katolik', characterImage: '/religion-katolik.png', destinationImage: '/worship-katolik.png', destinationLabel: 'Gereja Katolik', color: '#7b61a8', goalCell: 11 },
  { id: 'hindu', label: 'Hindu', characterImage: '/religion-hindu.png', destinationImage: '/worship-pura.png', destinationLabel: 'Pura', color: '#b45d75', goalCell: 12 },
  { id: 'buddha', label: 'Buddha', characterImage: '/religion-buddha.png', destinationImage: '/worship-vihara.png', destinationLabel: 'Vihara', color: '#4c8b63', goalCell: 13 },
  { id: 'konghucu', label: 'Konghucu', characterImage: '/religion-konghucu.png', destinationImage: '/worship-klenteng.png', destinationLabel: 'Klenteng', color: '#c77b32', goalCell: 14 },
];

const START_POSITIONS: Position[] = [
  { row: 0, col: 0 },
  { row: 0, col: 3 },
  { row: 6, col: 0 },
  { row: 0, col: 5 },
  { row: 3, col: 0 },
  { row: 6, col: 6 },
];

function getGoalReligion(cell: number) {
  return RELIGIONS.find((religion) => religion.goalCell === cell);
}

function createPlayers(): Player[] {
  return RELIGIONS.map((religion, index) => ({
    religion,
    position: START_POSITIONS[index],
    history: [START_POSITIONS[index]],
    finished: false,
  }));
}

function clampPos(pos: Position): Position {
  return {
    row: Math.max(0, Math.min(ROWS - 1, pos.row)),
    col: Math.max(0, Math.min(COLS - 1, pos.col)),
  };
}

export default function MazeGame({ onComplete }: MazeGameProps) {
  const [players, setPlayers] = useState<Player[]>(createPlayers);
  const [selectedReligionId, setSelectedReligionId] = useState<Religion['id']>('islam');
  const [started, setStarted] = useState(false);
  const [maze, setMaze] = useState<number[][]>(() => INITIAL_MAZE.map((row) => [...row]));
  const [points, setPoints] = useState(0);
  const [finished, setFinished] = useState(false);
  const [shake, setShake] = useState(false);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [notification, setNotification] = useState('');
  const [startKey, setStartKey] = useState(0);

  const selectedIndex = RELIGIONS.findIndex((religion) => religion.id === selectedReligionId);
  const selectedPlayer = players[selectedIndex];

  const loseLife = useCallback(() => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
    sfx.wrong();
    setLives((current) => {
      const next = Math.max(0, current - 1);
      if (next === 0) setGameOver(true);
      return next;
    });
  }, []);

  const showWrongGoalNotification = useCallback((goalLabel: string) => {
    setNotification(`Ini bukan tempat ibadah ${goalLabel}. Pilih tujuan yang sesuai.`);
    sfx.wrong();
  }, []);

  const move = useCallback(
    (dr: number, dc: number) => {
      if (!started || finished || gameOver || !selectedPlayer || selectedPlayer.finished) return;

      const current = selectedPlayer.position;
      const nr = current.row + dr;
      const nc = current.col + dc;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) {
        loseLife();
        return;
      }

      const cell = maze[nr][nc];
      if (cell === 1) {
        loseLife();
        return;
      }

      const nextPosition: Position = { row: nr, col: nc };
      let updatedPlayer = selectedPlayer;

      if (cell === 3) {
        loseLife();
        const steps = [...selectedPlayer.history];
        const back = steps.length >= 3 ? steps[steps.length - 3] : steps[0];
        const backedPosition = clampPos(back);
        updatedPlayer = {
          ...selectedPlayer,
          position: backedPosition,
          history: [...steps.slice(-10), backedPosition],
        };
      } else {
        const reachedOwnGoal = cell === selectedPlayer.religion.goalCell;
        if (getGoalReligion(cell) && !reachedOwnGoal) {
          showWrongGoalNotification(selectedPlayer.religion.destinationLabel);
          return;
        }
        updatedPlayer = {
          ...selectedPlayer,
          position: nextPosition,
          history: [...selectedPlayer.history.slice(-10), nextPosition],
          finished: reachedOwnGoal || selectedPlayer.finished,
        };

        if (cell === 2) {
          setPoints((value) => value + 20);
          setMaze((currentMaze) => {
            const copy = currentMaze.map((row) => [...row]);
            copy[nr][nc] = 0;
            return copy;
          });
        }
        if (reachedOwnGoal) setPoints((value) => value + 50);
      }

      const nextPlayers = players.map((player, index) =>
        index === selectedIndex ? updatedPlayer : player
      );
      setPlayers(nextPlayers);
      if (nextPlayers.every((player) => player.finished)) {
        setFinished(true);
      } else if (cell === 2 || cell === selectedPlayer.religion.goalCell) {
        sfx.correct();
      } else if (cell !== 3) {
        sfx.tap();
      }
    },
    [finished, gameOver, loseLife, maze, players, selectedIndex, selectedPlayer, showWrongGoalNotification, started]
  );

  const handleMazeCellClick = (row: number, col: number) => {
    if (!started || finished || gameOver || !selectedPlayer || selectedPlayer.finished) return;

    const target = { row, col };
    const cell = maze[row][col];
    const distance =
      Math.abs(selectedPlayer.position.row - row) +
      Math.abs(selectedPlayer.position.col - col);

    if (distance === 0) return;
    if (distance !== 1) {
      return;
    }

    if (cell === 1) {
      loseLife();
      return;
    }
    if (cell === 3) {
      loseLife();
      return;
    }
    if (getGoalReligion(cell) && cell !== selectedPlayer.religion.goalCell) {
      showWrongGoalNotification(selectedPlayer.religion.destinationLabel);
      return;
    }

    const reachedOwnGoal = cell === selectedPlayer.religion.goalCell;
    const updatedPlayer: Player = {
      ...selectedPlayer,
      position: target,
      history: [...selectedPlayer.history.slice(-10), target],
      finished: reachedOwnGoal,
    };

    if (cell === 2) {
      setPoints((value) => value + 20);
      setMaze((currentMaze) => {
        const copy = currentMaze.map((item) => [...item]);
        copy[row][col] = 0;
        return copy;
      });
    }
    if (reachedOwnGoal) setPoints((value) => value + 50);

    const nextPlayers = players.map((player, index) =>
      index === selectedIndex ? updatedPlayer : player
    );
    setPlayers(nextPlayers);
    if (nextPlayers.every((player) => player.finished)) {
      setFinished(true);
    } else if (cell === 2 || cell === selectedPlayer.religion.goalCell) {
      sfx.correct();
    } else {
      sfx.tap();
    }
  };

  const resetGame = () => {
    setPlayers(createPlayers());
    setSelectedReligionId('islam');
    setStarted(false);
    setMaze(INITIAL_MAZE.map((row) => [...row]));
    setPoints(0);
    setFinished(false);
    setGameOver(false);
    setLives(3);
    setShake(false);
    setNotification('');
    setStartKey((key) => key + 1);
  };

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'ArrowUp') move(-1, 0);
      else if (event.key === 'ArrowDown') move(1, 0);
      else if (event.key === 'ArrowLeft') move(0, -1);
      else if (event.key === 'ArrowRight') move(0, 1);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [move]);

  useEffect(() => {
    if (!notification) return;
    const timeout = setTimeout(() => setNotification(''), 2600);
    return () => clearTimeout(timeout);
  }, [notification]);

  useEffect(() => {
    if (gameOver) sfx.failure();
  }, [gameOver]);

  useEffect(() => {
    if (finished) sfx.completion();
  }, [finished]);

  const renderCell = (cell: number, row: number, col: number) => {
    const player = players.find((item) => item.position.row === row && item.position.col === col);
    let content: ReactNode = '';
    let bg = '#f5edd6';
    let border = '1px solid #c8a870';
    const goalReligion = getGoalReligion(cell);

    if (cell === 1) {
      bg = '#a07850';
      border = '1px solid #7a5a34';
    } else if (cell === 2 && !player) {
      content = '✨';
    } else if (cell === 3 && !player) {
      content = '🚧';
    } else if (goalReligion && !player) {
      content = (
        <Image
          src={goalReligion.destinationImage}
          alt=""
          width={50}
          height={50}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      );
      border = `2px solid ${goalReligion.color}`;
    }

    if (player) {
      content = player.finished ? '✅' : (
        <Image
          src={player.religion.characterImage}
          alt=""
          width={48}
          height={52}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      );
      bg = player.religion.id === selectedReligionId ? '#fce9b0' : '#fff8ec';
      border = `2px solid ${player.religion.color}`;
    }

    return (
      <div
        className="maze-cell"
        key={`${row}-${col}`}
        onClick={() => handleMazeCellClick(row, col)}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleMazeCellClick(row, col);
          }
        }}
        aria-label={
          player
            ? `${player.religion.label}${player.finished ? ' sudah sampai tujuan' : ''}`
            : goalReligion
            ? `Tujuan ${goalReligion.destinationLabel}`
            : `Kotak baris ${row + 1}, kolom ${col + 1}`
        }
        style={{
          width: 56,
          height: 56,
          background: bg,
          border,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 26,
          borderRadius: cell === 1 ? 4 : 6,
          boxSizing: 'border-box',
          cursor: started && !finished && !gameOver ? 'pointer' : 'default',
          transition: 'background 0.15s',
        }}
      >
        {content}
      </div>
    );
  };

  return (
    <div
      style={{
        background: '#f5edd6',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        padding: '16px 8px',
      }}
    >
      <div style={{ width: '100%', maxWidth: 440, background: '#fff8ec', borderRadius: 16, padding: 14, marginBottom: 14, boxSizing: 'border-box', boxShadow: '0 3px 10px rgba(160,120,80,0.18)' }}>
        <div style={{ color: '#7a5a34', fontSize: 14, fontWeight: 700, textAlign: 'center', marginBottom: 10 }}>
          Antarkan keenam karakter ke tempat ibadah masing-masing
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          {players.map((player) => (
            <button
              key={player.religion.id}
              onClick={() => {
                setSelectedReligionId(player.religion.id);
                sfx.tap();
              }}
              style={{
                border: selectedReligionId === player.religion.id ? `3px solid ${player.religion.color}` : '2px solid #e4d7c3',
                background: player.finished ? '#eaf7ed' : selectedReligionId === player.religion.id ? '#fff1d2' : '#fff',
                borderRadius: 12,
                padding: '8px 4px',
                cursor: 'pointer',
                fontWeight: 700,
                color: '#6d5336',
              }}
              aria-pressed={selectedReligionId === player.religion.id}
            >
              <span style={{ display: 'flex', height: 44, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                <Image src={player.religion.characterImage} alt="" width={34} height={42} style={{ objectFit: 'contain' }} />
                <span aria-hidden>→</span>
                <Image src={player.religion.destinationImage} alt="" width={42} height={38} style={{ objectFit: 'contain' }} />
              </span>
              <span style={{ fontSize: 12 }}>{player.religion.label}{player.finished ? ' ✓' : ''}</span>
            </button>
          ))}
        </div>
      </div>

      {!started && (
        <GameStartOverlay
          key={startKey}
          icon="🧘"
          title="Maze Kebiasaan Baik"
          instructions="Pilih salah satu dari enam karakter, lalu gerakkan satu kotak per langkah dengan mengetuk kotak yang bersebelahan atau memakai tombol panah. Antarkan setiap karakter ke tempat ibadah yang sesuai. Hindari dinding dan rintangan agar nyawa tidak cepat habis."
          onStart={() => {
            setStarted(true);
            sfx.tap();
          }}
        />
      )}

      <div style={{ width: '100%', maxWidth: 440, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#a07850', borderRadius: 14, padding: '10px 20px', marginBottom: 20, color: '#fff', boxShadow: '0 3px 10px rgba(160,120,80,0.4)', boxSizing: 'border-box' }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>
          {selectedPlayer && (
            <Image
              src={selectedPlayer.religion.characterImage}
              alt=""
              width={32}
              height={36}
              style={{ objectFit: 'contain', verticalAlign: 'middle', marginRight: 6 }}
            />
          )}
          {selectedPlayer?.religion.destinationLabel}
        </span>
        <span style={{ fontSize: 16, fontWeight: 700 }}>
          ❤️ {lives} &nbsp; ⭐ {points}
        </span>
      </div>

      <div
        style={{
          position: 'relative',
          width: 'min(100%, 416px)',
          aspectRatio: '1 / 1',
          flex: 'none',
        }}
      >
        <div
          className="maze-board"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            display: 'grid',
            gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
            gap: 2,
            background: '#c8a870',
            borderRadius: 12,
            padding: 6,
            boxSizing: 'border-box',
            boxShadow: '0 4px 16px rgba(160,120,80,0.35)',
            animation: shake ? 'shake 0.4s ease' : 'none',
          }}
        >
          {maze.map((row, rowIndex) => row.map((cell, colIndex) => renderCell(cell, rowIndex, colIndex)))}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, maxWidth: 440, marginTop: 14, fontSize: 12, color: '#7a5a34' }}>
        {RELIGIONS.map((religion) => (
          <span key={religion.id} style={{ display: 'flex', alignItems: 'center' }}>
            <Image src={religion.characterImage} alt="" width={24} height={28} style={{ objectFit: 'contain' }} />
            <span aria-hidden>→</span>
            <Image src={religion.destinationImage} alt="" width={30} height={26} style={{ objectFit: 'contain' }} />
          </span>
        ))}
        <span>✨ +20</span>
        <span>🚧 mundur 2</span>
      </div>

      {notification && (
        <div
          role="alert"
          style={{
            position: 'fixed',
            top: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1100,
            width: 'calc(100% - 32px)',
            maxWidth: 420,
            background: '#fff4c4',
            color: '#795a28',
            border: '2px solid #d6b45a',
            borderRadius: 12,
            padding: '12px 16px',
            textAlign: 'center',
            fontWeight: 700,
            boxShadow: '0 6px 20px rgba(108,76,38,0.25)',
            boxSizing: 'border-box',
          }}
        >
          {notification}
        </div>
      )}

      {gameOver && (
        <GameResultOverlay label="Permainan maze gagal">
            <div style={{ fontSize: '3.5rem', marginBottom: 8 }}>💔</div>
            <h2 style={{ margin: '0 0 6px', color: '#5a3200', fontSize: '1.6rem', fontWeight: 900 }}>Nyawa Habis</h2>
            <p style={{ margin: '0 0 20px', color: '#7a5500' }}>
              Coba lagi dan pilih jalan yang benar.
            </p>
            <div style={{ background: '#ffc83d', borderRadius: 16, padding: '14px 24px', marginBottom: 24 }}>
              <div style={{ fontSize: '0.85rem', color: '#5a3200', fontWeight: 600, marginBottom: 2 }}>Skor Saat Ini</div>
              <div style={{ fontSize: '2.8rem', fontWeight: 900, color: '#c43b00', lineHeight: 1 }}>{points}</div>
            </div>
            <button
              onClick={resetGame}
              style={{ width: '100%', padding: '14px 0', background: '#ffc83d', color: '#5a3200', border: 'none', borderRadius: 14, fontSize: '1.1rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 14px rgba(255,200,61,0.5)' }}
            >
              Ulangi
            </button>
        </GameResultOverlay>
      )}

      {finished && (
        <GameResultOverlay label="Permainan maze berhasil">
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2 }}>
              {RELIGIONS.map((religion) => (
                <Image
                  key={religion.id}
                  src={religion.destinationImage}
                  alt=""
                  width={48}
                  height={40}
                  style={{ objectFit: 'contain' }}
                />
              ))}
            </div>
            <h2 style={{ margin: '12px 0 6px', color: '#5a3200', fontSize: '1.6rem', fontWeight: 900 }}>Berhasil!</h2>
            <p style={{ margin: '0 0 20px', color: '#7a5500' }}>
              Keenam karakter sudah sampai ke tempat ibadahnya masing-masing!<br />
            </p>
            <div style={{ background: '#ffc83d', borderRadius: 16, padding: '14px 24px', marginBottom: 24 }}>
              <div style={{ fontSize: '0.85rem', color: '#5a3200', fontWeight: 600, marginBottom: 2 }}>Skor Akhir</div>
              <div style={{ fontSize: '2.8rem', fontWeight: 900, color: '#c43b00', lineHeight: 1 }}>{points}</div>
            </div>
            <button
              onClick={onComplete}
              style={{ width: '100%', padding: '14px 0', background: '#ffc83d', color: '#5a3200', border: 'none', borderRadius: 14, fontSize: '1.1rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 14px rgba(255,200,61,0.5)' }}
            >
              Lanjut →
            </button>
        </GameResultOverlay>
      )}

      <style>{`
        @keyframes shake {
          0% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
          100% { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
