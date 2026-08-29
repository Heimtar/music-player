function App() {
  return (
    <div className="player-layout">
      {/* Левая колонка: Плейлист */}
      <aside className="player-sidebar">
        <h2>Моя медиатека</h2>
        {/* Здесь будет список треков */}
      </aside>

      {/* Правая колонка: Экран плеера */}
      <main className="player-main">
        {/* Верхняя часть: Обложка + Будущий Визуализатор */}
        <section className="player-display">
          <div className="track-info-placeholder">
            <p>Визуализатор и Обложка</p>
          </div>
        </section>

        {/* Нижняя часть: Кнопки управления */}
        <section className="player-controls">
          <div className="controls-placeholder">
            <p>Панель управления (Play / Pause / Слайдеры)</p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
