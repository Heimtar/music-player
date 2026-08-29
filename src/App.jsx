import { useState } from "react";
import { TRACKS_DATA } from "./constants/tracks";
import { useAudio } from "./hooks/useAudio";

function App() {
  const [tracks] = useState(TRACKS_DATA);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const currentTrack = tracks[currentTrackIndex];
  const handleNext = () => {
    setCurrentTrackIndex((prevIndex) => (prevIndex + 1) % tracks.length);
  };
  const { isPlaying, togglePlay, volume, changeVolume, currentTime, duration, handleSeek } =
    useAudio(currentTrack, handleNext);

  const handlePrev = () => {
    setCurrentTrackIndex(
      (prevIndex) => (prevIndex - 1 + tracks.length) % tracks.length,
    );
  };
  
// Функция перевода секунд в красивый формат 00:00
  const formatTime = (timeInSeconds) => {
    if (isNaN(timeInSeconds)) return "00:00";
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };
  return (
    <div className="player-layout">
      {/* Левая колонка: Плейлист */}
      <aside className="player-sidebar">
        <h2>Моя медиатека</h2>
        <div
          className="tracks-list"
          style={{
            marginTop: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          {tracks.map((track, index) => (
            <button
              key={track.id}
              onClick={() => setCurrentTrackIndex(index)}
              style={{
                width: "100%",
                padding: "10px",
                textAlign: "left",
                background:
                  index === currentTrackIndex
                    ? "var(--accent-color)"
                    : "var(--bg-surface-hover)",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              <strong>{track.title}</strong> — {track.artist}
            </button>
          ))}
        </div>
      </aside>

      {/* Правая колонка: Экран плеера */}
      <main className="player-main">
        {/* Верхняя часть: Обложка + Будущий Визуализатор */}
        <section className="player-display">
          <div className="track-info" style={{ textAlign: "center" }}>
            <h2>Сейчас играет:</h2>
            <h1 style={{ color: "var(--accent-color)", margin: "10px 0" }}>
              {currentTrack.title}
            </h1>
            <p>Исполнитель: {currentTrack.artist}</p>
            <p style={{ color: "var(--text-muted)" }}>
              Жанр: {currentTrack.genre}
            </p>
          </div>
        </section>

        {/* Нижняя часть: Кнопки управления */}
        <section className="player-controls">
          {/* НОВЫЙ БЛОК: Слайдер прогресса трека */}
          <div className="progress-container" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', minWidth: '35px' }}>
              {formatTime(currentTime)}
            </span>
            
            <input 
              type="range"
              min="0"
              max={duration || 100} // Фолбэк на 100, пока метаданные не загрузились
              value={currentTime}
              onChange={(e) => handleSeek(e.target.value)}
              style={{ flex: 1, cursor: 'pointer', accentColor: 'var(--accent-color)' }}
            />
            
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', minWidth: '35px' }}>
              {formatTime(duration)}
            </span>
          </div>
          
          <div
            className="controls"
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "24px",
            }}
          >
            <button
              onClick={handlePrev}
              style={{
                padding: "8px 16px",
                background: "var(--bg-surface-hover)",
                border: "none",
                borderRadius: "6px",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              ⏮ Назад
            </button>

            <button
              onClick={togglePlay}
              style={{
                padding: "12px 24px",
                background: "var(--accent-color)",
                border: "none",
                borderRadius: "20px",
                color: "#fff",
                fontWeight: "bold",
                cursor: "pointer",
                minWidth: "100px",
              }}
            >
              {isPlaying ? "PAUSE" : "PLAY"}
            </button>

            <button
              onClick={handleNext}
              style={{
                padding: "8px 16px",
                background: "var(--bg-surface-hover)",
                border: "none",
                borderRadius: "6px",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              Вперед ⏭
            </button>
          </div>
          {/* Новый блок регулятора громкости */}
          <div
            className="volume-control"
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "12px",
              marginTop: "20px",
            }}
          >
            <span style={{ fontSize: "14px", color: "var(--text-muted)" }}>
              🔈
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => changeVolume(e.target.value)}
              style={{ cursor: "pointer", accentColor: "var(--accent-color)" }}
            />
            <span style={{ fontSize: "14px", color: "var(--text-muted)" }}>
              🔊 ({Math.round(volume * 100)}%)
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
