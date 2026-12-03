"use client";
import BottomNav from "@/components/BottomNav";
import SoundToggle from "@/components/SoundToggle";
import TopBar from "@/components/TopBar";
import { useProgress } from "@/lib/progress";

export default function Pengaturan() {
  const { done, reset } = useProgress();
  return (
    <main className="interactive-page settings-page">
      <TopBar title="Pengaturan" back="/" />
      <section className="interactive-card settings-card">
        <div className="settings-intro">
          <span className="settings-intro-icon" aria-hidden>⚙️</span>
          <div>
            <h2>Pengaturan Permainan</h2>
            <p>Sesuaikan pengalaman belajar dan kelola progresmu.</p>
          </div>
        </div>
        <div className="settings-row">
          <div className="settings-row-copy">
            <span className="settings-row-icon" aria-hidden>🔊</span>
            <div>
              <h3>Suara</h3>
              <p>Narasi, efek suara, dan musik latar. Matikan bila dipakai di tempat tenang.</p>
            </div>
          </div>
          <SoundToggle />
        </div>
        <div className="settings-row settings-reset-row">
          <div className="settings-row-copy">
            <span className="settings-row-icon" aria-hidden>🌟</span>
            <div>
              <h3>Mulai dari awal</h3>
              <p>Progres disimpan di perangkat ini. Hapus untuk mengosongkan semua bintang yang terkumpul ({done.length}).</p>
            </div>
          </div>
          <button
            className="settings-reset-button"
            disabled={done.length === 0}
            onClick={() => { if (window.confirm("Hapus semua bintang dan mulai dari awal?")) reset(); }}
          >
            <span className="settings-reset-icon" aria-hidden>↺</span>
            <strong>Hapus Progres</strong>
          </button>
        </div>
      </section>
      <BottomNav />
    </main>
  );
}
