// src/components/AudioVisualizer.jsx
import { useEffect, useRef } from 'react';

export function AudioVisualizer({ analyserRef, isPlaying }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Настраиваем внутреннее разрешение холста под размеры элемента
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const renderFrame = () => {
      // Зацикливаем анимацию
      animationRef.current = requestAnimationFrame(renderFrame);

      const analyser = analyserRef.current;
      
      // Если анализатор еще не готов или музыка на паузе, просто плавно очищаем экран
      if (!analyser) {
        ctx.fillStyle = 'rgba(24, 24, 24, 0.2)'; // Цвет задника из нашей дизайн-системы
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return;
      }

      // Создаем буфер для частот (размер равен половине fftSize, то есть 64 полосы)
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      // Заполняем буфер текущими частотами трека
      analyser.getByteFrequencyData(dataArray);

      // Рисуем полупрозрачный фон для красивого эффекта "шлейфа" затухания (Motion Blur)
      ctx.fillStyle = '#181818';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Расчет геометрии столбиков эквалайзера
      const barWidth = (canvas.width / bufferLength) * 1.4;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i];

        // Делаем градиент: чем выше столбик, тем ближе цвет к нашему акцентному зеленому
        const red = barHeight + (25 * (i / bufferLength));
        const green = 185 * (barHeight / 255);
        const blue = 84;

        ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
        
        // Рисуем столбик снизу вверх
        ctx.fillRect(
          x, 
          canvas.height - (barHeight * (canvas.height / 255) * 0.8), // Масштабируем высоту под Canvas
          barWidth - 2, // Оставляем зазор в 2 пикселя между столбиками
          barHeight
        );

        x += barWidth;
      }
    };

    // Запускаем цикл рисования
    renderFrame();

    // Чистка: останавливаем цикл при размонтировании
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [analyserRef, isPlaying]); // Реагируем на смену анализатора или паузу

  return (
    <canvas 
      ref={canvasRef} 
      style={{ 
        width: '100%', 
        height: '100%', 
        borderRadius: '12px',
        display: 'block'
      }} 
    />
  );
}
