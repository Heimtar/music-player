import { useState, useEffect, useRef } from "react";

export function useAudio(currentTrack) {
  const [isPlaying, setIsPlaying] = useState(false);

  // Инициализируем аудио-объект один раз на все время жизни хука
  const audioRef = useRef(new Audio());

  // Эффект 1: Синхронизация источника звука при смене трека
  useEffect(() => {
    const audio = audioRef.current;
    // Получаем чистое имя файла из URL, чтобы понять, изменился ли трек
    const currentSrc = window.location.origin + currentTrack.src;
    // Шаг 1: Если трек действительно ИЗМЕНИЛСЯ, обновляем источник
    if (audio.src !== currentSrc) {
      audio.pause();
      audio.src = currentTrack.src;
      audio.load();
    }

    // Шаг 2: Синхронизируем состояние воспроизведения
    if (isPlaying) {
      audio.play().catch((err) => {
        console.log("Ошибка воспроизведения:", err);
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }

    // Чистка при размонтировании
    return () => {
      audio.pause();
    };
  }, [currentTrack.src, isPlaying]);

  // Эффект 2: Реагирование на нажатие кнопки Play/Pause
  useEffect(() => {
    const audio = audioRef.current;
    if (isPlaying) {
      audio.play().catch((err) => {
        console.log("Автовоспроизведение заблокировано браузером:", err);
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  // Функция переключения состояния
  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  return {
    isPlaying,
    setIsPlaying,
    togglePlay,
    audioRef,
  };
}
