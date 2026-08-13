import React, { useEffect, useRef } from 'react';

export default function WeatherCanvas({ weathercode = 0, condition = 'Clear' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = canvas.parentElement.clientWidth);
    let height = (canvas.height = canvas.parentElement.clientHeight);

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    // Particle generator based on weather code
    const isRain = weathercode >= 50 && weathercode < 70 || weathercode >= 80;
    const isSnow = weathercode >= 70 && weathercode < 80;
    const isClear = weathercode <= 2;

    const particles = [];
    const particleCount = isRain ? 60 : isSnow ? 40 : isClear ? 12 : 20;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: isSnow ? Math.random() * 3 + 1 : isClear ? Math.random() * 2 + 1 : Math.random() * 1.5 + 0.5,
        speedY: isRain ? Math.random() * 8 + 6 : isSnow ? Math.random() * 1.5 + 0.5 : Math.random() * 0.3 + 0.1,
        speedX: isRain ? Math.random() * 1 - 0.5 : isSnow ? Math.sin(Math.random() * Math.PI) * 0.8 : Math.random() * 0.4 - 0.2,
        length: isRain ? Math.random() * 18 + 10 : 0,
        opacity: Math.random() * 0.6 + 0.2
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        ctx.beginPath();
        if (isRain) {
          ctx.strokeStyle = `rgba(56, 189, 248, ${p.opacity})`;
          ctx.lineWidth = 1.2;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.speedX * 2, p.y + p.length);
          ctx.stroke();
        } else if (isSnow) {
          ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Floating atmospheric dust / glowing particles
          ctx.fillStyle = `rgba(251, 191, 36, ${p.opacity * 0.5})`;
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Update positions
        p.y += p.speedY;
        p.x += p.speedX;

        if (p.y > height) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x > width) p.x = 0;
        if (p.x < 0) p.x = width;
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [weathercode, condition]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        borderRadius: 'inherit',
        zIndex: 1
      }}
    />
  );
}
