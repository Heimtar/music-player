import { useState, useEffect, useRef } from "react";

export function useAudio(currentTrack, onTrackEnded) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5); // Стейт громкости (50% по умолчанию)
  // Cтейты для таймлайна (в секундах)
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  // Инициализируем аудио-объект один раз на все время жизни хука
  const audioRef = useRef(new Audio());
  const audioContextRef = useRef(null);
  const gainNodeRef = useRef(null);
  const sourceRef = useRef(null);
  const analyserRef = useRef(null); // НОВЫЙ РЕФ ДЛЯ АНАЛИЗАТОРА ЧАСТОТ
  // Синхронизация источника звука при смене трека
  useEffect(() => {
    const audio = audioRef.current;

    const initAudioEngine = () => {
      // Если цепь уже собрана, выходим, чтобы не плодить узлы
      if (audioContextRef.current) return;

      // 1. Создаем узлы: Источник, Анализатор и Громкость
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const context = new AudioContext();
      const source = context.createMediaElementSource(audio);
      const analyser = context.createAnalyser();
      const gainNode = context.createGain();

      // 2. Настраиваем анализатор (64 частотные полосы)
      analyser.fftSize = 128;

      // 3. Собираем новую цепь: Источник -> Анализатор -> Громкость -> Динамики
      source.connect(analyser);
      analyser.connect(gainNode);
      gainNode.connect(context.destination);

      gainNode.gain.setValueAtTime(volume, context.currentTime);

      // 4. Сохраняем все ссылки в рефы
      audioContextRef.current = context;
      analyserRef.current = analyser; // Сохраняем анализатор
      gainNodeRef.current = gainNode;
      sourceRef.current = source;
    };

    const handlePlay = () => initAudioEngine();
    audio.addEventListener("play", handlePlay);

    return () => {
      audio.removeEventListener("play", handlePlay);
    };
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;

    // Получаем чистое имя файла из URL, чтобы понять, изменился ли трек
    const currentSrc = window.location.origin + currentTrack.src;
    // Шаг 1: Если трек действительно ИЗМЕНИЛСЯ, обновляем источник
    if (audio.src !== currentSrc) {
      audio.pause();
      audio.src = currentTrack.src;
      audio.load();
      // Сбрасываем прогресс-бар в ноль при полной смене трека
      setCurrentTime(0);
      setDuration(0);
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
    audio.addEventListener("ended", handleEnded);

    // Чистка при размонтировании
    return () => {
      audio.pause();
      audio.removeEventListener("ended", handleEnded);
    };
  }, [currentTrack.src, isPlaying, onTrackEnded]);
  // Легкий изолированный эффект специально для синхронизации громкости
  useEffect(() => {
    audioRef.current.volume = volume;
  }, [volume]);

  // Эффект 3: Сглаживание громкости через GainNode
  useEffect(() => {
    if (gainNodeRef.current && audioContextRef.current) {
      const { currentTime } = audioContextRef.current;
      // Отменяем прошлые запланированные изменения громкости
      gainNodeRef.current.gain.cancelScheduledValues(currentTime);
      // За 0.05 секунды плавно переводим громкость на новое значение без хруста
      gainNodeRef.current.gain.linearRampToValueAtTime(
        volume,
        currentTime + 0.05,
      );
    } else {
      // Фолбэк на случай, если Web Audio API еще не инициализировался
      audioRef.current.volume = volume;
    }
  }, [volume]);
  // НОВЫЙ Эффект 4: Отслеживание времени воспроизведения и метаданных файла
  useEffect(() => {
    const audio = audioRef.current;

    // Обновляем текущую секунду при проигрывании
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    // Запоминаем общую длительность трека, как только браузер её прочитает
    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };
  }, []); // Пустой массив, так как подписки вешаются один раз на вечный audioRef

  // Функция ручной перемотки трека из интерфейса
  const handleSeek = (value) => {
    const newTime = parseFloat(value);
    setCurrentTime(newTime);
    audioRef.current.currentTime = newTime;
  };

  // Функция переключения состояния
  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };
  const changeVolume = (value) => {
    setVolume(parseFloat(value));
  };
  return {
    isPlaying,
    setIsPlaying,
    togglePlay,
    volume,
    changeVolume,
    currentTime, // Экспортируем текущую секунду
    duration, // Экспортируем длительность файла
    handleSeek, // Экспортируем функцию перемотки
    analyserRef, // ЭКСПОРТИРУЕМ РЕФ АНАЛИЗАТОРА
    audioRef,
  };
}
