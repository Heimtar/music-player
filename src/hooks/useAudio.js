import { useState, useEffect, useRef } from "react";

export function useAudio(currentTrack, onTrackEnded) {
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
// Создаем функцию-обработчик для события окончания трека
    const handleEnded = () => {
      if (onTrackEnded) {
        onTrackEnded();
      }
    };
    // Подписываемся на событие окончания трека
    audio.addEventListener('ended', handleEnded);

    // Чистка при размонтировании
    return () => {
      audio.pause();
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentTrack.src, isPlaying, onTrackEnded]);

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
