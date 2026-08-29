import { useState } from "react";
import { TRACKS_DATA } from "./constants/tracks";
import { useAudio } from "./hooks/useAudio";
import { AudioVisualizer } from "./components/AudioVisualizer";

function App() {
  const [tracks] = useState(TRACKS_DATA);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);

  const currentTrack = tracks[currentTrackIndex];

  const handleNext = () => {
    setCurrentTrackIndex((prevIndex) => (prevIndex + 1) % tracks.length);
  };

  const handlePrev = () => {
    setCurrentTrackIndex(
      (prevIndex) => (prevIndex - 1 + tracks.length) % tracks.length,
    );
  };

  const {
    isPlaying,
    togglePlay,
    volume,
    changeVolume,
    currentTime,
    duration,
    handleSeek,
    analyserRef,
    isMuted,
    toggleMute,
  } = useAudio(currentTrack, handleNext);

  // 3. Эффект автозапуска при ЛЮБОМ изменении активного трека (кликом или кнопкой)

  // Функция перевода секунд в красивый формат 00:00
  const formatTime = (timeInSeconds) => {
    if (isNaN(timeInSeconds)) return "00:00";
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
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
        <section
          className="player-display"
          style={{ position: "relative", overflow: "hidden" }}
        >
          {/* Интегрируем Canvas, передавая ему реф анализатора и стейт воспроизведения */}
          <AudioVisualizer analyserRef={analyserRef} isPlaying={isPlaying} />

          {/* Накладываем метаданные поверх графика аккуратным оверлеем */}
          <div
            className="track-info"
            style={{
              position: "absolute",
              bottom: "20px",
              left: "20px",
              background: "rgba(0, 0, 0, 0.6)",
              padding: "12px 20px",
              borderRadius: "8px",
              backdropFilter: "blur(4px)",
              pointerEvents: "none", // Чтобы клики не перехватывались оверлеем
              alignItems: "center", // ИСПРАВЛЕНО: CamelCase вместо дефиса
              gap: "16px",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              maxWidth: "calc(100% - 40px)", // Защита от вылезания на узких экранах
            }}
          >
            <img 
              src={currentTrack.cover} 
              alt={currentTrack.title}
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '6px',
                objectFit: 'cover',
                boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
              }}
              onError={(e) => {
                // Фолбэк-заглушка на случай, если картинка не найдена в папке public
                e.target.src = 'https://placehold.co🎵';
              }}
            />
            <h2 style={{ fontSize: "18px", color: "var(--accent-color)" }}>
              {currentTrack.title}
            </h2>
            <p style={{ fontSize: "14px", color: "var(--text-muted)" }}>
              {currentTrack.artist}
            </p>
          </div>
        </section>

        {/* Нижняя часть: Кнопки управления */}
        <section className="player-controls">
          {/* 1. Блок: Слайдер прогресса трека */}
          <div
            className="progress-container"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "16px",
            }}
          >
            <span
              style={{
                fontSize: "12px",
                color: "var(--text-muted)",
                minWidth: "35px",
              }}
            >
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={(e) => handleSeek(e.target.value)}
              style={{
                flex: 1,
                cursor: "pointer",
                accentColor: "var(--accent-color)",
              }}
            />
            <span
              style={{
                fontSize: "12px",
                color: "var(--text-muted)",
                minWidth: "35px",
              }}
            >
              {formatTime(duration)}
            </span>
          </div>

          {/* 2. Блок: Кнопки навигации */}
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

          {/* 3. Блок: Единственный и рабочий регулятор громкости с Mute */}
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
            <button
              onClick={toggleMute}
              style={{
                background: "none",
                border: "none",
                fontSize: "18px",
                cursor: "pointer",
                padding: "4px",
                color: "#fff",
              }}
              title={isMuted ? "Включить звук" : "Выключить звук"}
            >
              {isMuted || volume === 0 ? "🔇" : volume < 0.4 ? "🔉" : "🔊"}
            </button>

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => changeVolume(e.target.value)}
              style={{ cursor: "pointer", accentColor: "var(--accent-color)" }}
            />
            <span
              style={{
                fontSize: "14px",
                color: "var(--text-muted)",
                minWidth: "45px",
              }}
            >
              {isMuted ? "0%" : `${Math.round(volume * 100)}%`}
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
