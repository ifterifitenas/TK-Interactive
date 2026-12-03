"use client";

import { useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/sfx";
import GameStartOverlay from "@/components/GameStartOverlay";
import GameResultOverlay from "@/components/GameResultOverlay";

interface WordGameProps {
  onComplete: () => void;
}

type FruitRound = {
  items: string[];
  answer: number;
};

const FRUIT_TYPES = ["🍎", "🍌", "🍊", "🍇", "🍓", "🥝", "🍍", "🍑"];
const GAME_TIME = 60;

const INITIAL_ROUND: FruitRound = {
  items: ["🍎", "🍎", "🍎"],
  answer: 3,
};

function createRandomRound(): FruitRound {
  const fruit = FRUIT_TYPES[Math.floor(Math.random() * FRUIT_TYPES.length)];
  const answer = 3 + Math.floor(Math.random() * 8);
  return {
    items: Array.from({ length: answer }, () => fruit),
    answer,
  };
}

export default function WordGame({ onComplete }: WordGameProps) {
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState<FruitRound>(INITIAL_ROUND);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [scores, setScores] = useState({ 1: 0, 2: 0 });
  const [answers, setAnswers] = useState({ 1: "", 2: "" });
  const [feedback, setFeedback] = useState({ 1: "", 2: "" });
  const [finished, setFinished] = useState(false);
  const finishedRef = useRef(false);
  const [startKey, setStartKey] = useState(0);

  useEffect(() => {
    setRound(createRandomRound());
  }, []);

  useEffect(() => {
    if (!started || finished) return;

    const timer = setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          finishedRef.current = true;
          setFinished(true);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [finished, started]);

  useEffect(() => {
    if (finished) sfx.completion();
  }, [finished]);

  const resetGame = () => {
    finishedRef.current = false;
    setRound(createRandomRound());
    setTimeLeft(GAME_TIME);
    setScores({ 1: 0, 2: 0 });
    setAnswers({ 1: "", 2: "" });
    setFeedback({ 1: "", 2: "" });
    setFinished(false);
    setStarted(false);
    setStartKey((key) => key + 1);
  };

  const pressNumber = (player: 1 | 2, number: number) => {
    if (finishedRef.current) return;
    setFeedback((value) => ({ ...value, [player]: "" }));
    setAnswers((value) => ({
      ...value,
      [player]: value[player].length >= 2 ? value[player] : `${value[player]}${number}`,
    }));
  };

  const clearAnswer = (player: 1 | 2) => {
    if (finishedRef.current) return;
    setAnswers((value) => ({ ...value, [player]: "" }));
    setFeedback((value) => ({ ...value, [player]: "" }));
  };

  const submitAnswer = (player: 1 | 2) => {
    if (!answers[player] || finishedRef.current) return;

    if (Number(answers[player]) === round.answer) {
      setScores((value) => ({ ...value, [player]: value[player] + 10 }));
      setFeedback((value) => ({ ...value, [player]: "Benar! +10 poin" }));
      sfx.correct();
      setAnswers({ 1: "", 2: "" });
      setFeedback({ 1: "", 2: "" });
      setRound(createRandomRound());
    } else {
      setFeedback((value) => ({ ...value, [player]: "Belum tepat, coba lagi!" }));
      sfx.wrong();
    }
  };

  const cardStyle: React.CSSProperties = {
    background: "#fff8ec",
    border: "3px solid #c8a870",
    borderRadius: 20,
    boxShadow: "0 6px 18px rgba(160,120,80,.22)",
  };

  if (finished) {
    const winner =
      scores[1] === scores[2]
        ? "Seri!"
        : scores[1] > scores[2]
          ? "Pemain 1 Menang!"
          : "Pemain 2 Menang!";

    return (
      <GameResultOverlay label="Hasil Duel Hitung Buah">
          <div style={{ fontSize: 48 }}>🏆</div>
          <h2 style={{ color: "#5a3200", margin: "12px 0 6px", fontSize: 26, fontWeight: 900 }}>{winner}</h2>
          <p style={{ color: "#7a5500", margin: "0 0 16px" }}>Waktu permainan habis!</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, margin: "18px 0 24px" }}>
            <div style={{ background: "#ffe08a", color: "#5a3200", borderRadius: 14, padding: 12 }}>
              <strong>Pemain 1</strong>
              <div style={{ color: "#c43b00", fontSize: 30, fontWeight: 900 }}>{scores[1]}</div>
            </div>
            <div style={{ background: "#ffe08a", color: "#5a3200", borderRadius: 14, padding: 12 }}>
              <strong>Pemain 2</strong>
              <div style={{ color: "#c43b00", fontSize: 30, fontWeight: 900 }}>{scores[2]}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button onClick={resetGame} style={{ padding: "13px 20px", borderRadius: 14, border: 0, background: "#fff", color: "#5a3200", fontWeight: 800, cursor: "pointer", boxShadow: "0 4px 14px rgba(140,94,60,0.25)" }}>Main Lagi</button>
            <button onClick={onComplete} style={{ padding: "13px 20px", borderRadius: 14, border: 0, background: "#ffc83d", color: "#5a3200", fontWeight: 800, cursor: "pointer", boxShadow: "0 4px 14px rgba(255,200,61,0.5)" }}>Lanjut →</button>
          </div>
      </GameResultOverlay>
    );
  }

  if (!started) {
    return (
      <GameStartOverlay
        key={startKey}
        icon="🍎🍌🍊"
        title="Duel Hitung Buah"
        instructions="Dua pemain bermain bersamaan selama 1 menit. Hitung jumlah buah yang tampil, masukkan jawaban lewat kalkulator masing-masing, lalu kumpulkan poin terbanyak."
        onStart={() => setStarted(true)}
      />
    );
  }

  const keypad = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  const renderCalculator = (player: 1 | 2) => (
    <div style={{ ...cardStyle, padding: 14, minWidth: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <strong style={{ color: player === 1 ? "#5579b8" : "#a07850" }}>Pemain {player}</strong>
        <strong style={{ color: player === 1 ? "#5579b8" : "#a07850", fontSize: 20 }}>⭐ {scores[player]}</strong>
      </div>
      <div style={{ minHeight: 54, display: "flex", alignItems: "center", justifyContent: "center", background: "#4b4b45", color: "#fff", borderRadius: 12, fontSize: 30, fontWeight: 900, letterSpacing: 4 }}>
        {answers[player] || "?"}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 7, marginTop: 8 }}>
        {keypad.map((number) => (
          <button key={number} onClick={() => pressNumber(player, number)} style={{ height: 48, border: "2px solid #c8a870", borderRadius: 10, background: "#fff", color: "#5a4630", fontSize: 18, fontWeight: 900, cursor: "pointer" }}>{number}</button>
        ))}
        <button onClick={() => clearAnswer(player)} style={{ height: 48, border: "2px solid #c8a870", borderRadius: 10, background: "#fff", color: "#a07850", fontSize: 13, fontWeight: 900, cursor: "pointer" }}>Hapus</button>
        <button onClick={() => pressNumber(player, 0)} style={{ height: 48, border: "2px solid #c8a870", borderRadius: 10, background: "#fff", color: "#5a4630", fontSize: 18, fontWeight: 900, cursor: "pointer" }}>0</button>
        <button
          onClick={() => submitAnswer(player)}
          disabled={!answers[player]}
          style={{ height: 48, border: 0, borderRadius: 10, background: answers[player] ? "#a07850" : "#d9cdb9", color: "#fff", fontSize: 13, fontWeight: 900, cursor: answers[player] ? "pointer" : "not-allowed" }}
        >
          Jawab
        </button>
      </div>
      <div style={{ minHeight: 24, marginTop: 8, color: feedback[player].startsWith("Benar") ? "#397c38" : "#795a28", fontSize: 13, fontWeight: 800 }}>
        {feedback[player]}
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100%", background: "linear-gradient(180deg, #f7f1df 0%, #fffaf0 58%, #edf7e8 100%)", padding: 16, fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", color: "#5a4630" }}>
      <div style={{ width: "min(100%, 760px)", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: timeLeft <= 5 ? "#c43b00" : "#a07850", color: "#fff", border: "3px solid #7a5a34", borderRadius: 16, padding: "12px 18px", fontWeight: 900 }}>
          <span>⏱️ Waktu</span>
          <span style={{ fontSize: 24 }}>{timeLeft} detik</span>
        </div>
        <div style={{ height: 14, marginTop: 12, overflow: "hidden", borderRadius: 99, background: "#eadfca", border: "2px solid #c8a870" }}>
          <div style={{ height: "100%", width: `${(timeLeft / GAME_TIME) * 100}%`, background: timeLeft <= 5 ? "#c43b00" : "#a07850", transition: "width 1s linear" }} />
        </div>

        <div style={{ ...cardStyle, marginTop: 12, padding: "16px", textAlign: "center" }}>
          <h3 style={{ color: "#7a5a39", margin: "0 0 10px" }}>Hitung banyak buah!</h3>
          <div style={{ minHeight: 112, display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: 8, padding: 12, borderRadius: 16, background: "#fff" }}>
            {round.items.map((fruit, index) => (
              <span key={index} style={{ fontSize: 46, lineHeight: 1 }}>{fruit}</span>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12, marginTop: 12 }}>
          {renderCalculator(1)}
          {renderCalculator(2)}
        </div>
      </div>
    </div>
  );
}