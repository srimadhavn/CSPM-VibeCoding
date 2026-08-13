import React, { useState, useEffect, useRef } from 'react';
import { Radio, Play, Pause } from 'lucide-react';

export default function WeatherRadar({ location }) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [layer, setLayer] = useState('precipitation'); // 'precipitation' | 'wind' | 'temp'
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let frameId;
    let angle = 0;

    const width = (canvas.width = canvas.parentElement.clientWidth);
    const height = (canvas.height = canvas.parentElement.clientHeight || 240);

    // Simulated storm radar blobs
    const blobs = [
      { x: width * 0.4, y: height * 0.45, r: 45 },
      { x: width * 0.55, y: height * 0.35, r: 30 },
      { x: width * 0.6, y: height * 0.6, r: 55 },
      { x: width * 0.3, y: height * 0.7, r: 35 }
    ];

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Radar Concentric Circles & Grid
      ctx.strokeStyle = 'rgba(247, 244, 238, 0.06)';
      ctx.lineWidth = 1;
      const centerX = width / 2;
      const centerY = height / 2;

      [40, 80, 120, 160].forEach((r) => {
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Axis lines
      ctx.beginPath();
      ctx.moveTo(centerX, 0); ctx.lineTo(centerX, height);
      ctx.moveTo(0, centerY); ctx.lineTo(width, centerY);
      ctx.stroke();

      // Render radar blobs
      blobs.forEach((b) => {
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        if (layer === 'precipitation') {
          grad.addColorStop(0, 'rgba(56, 189, 248, 0.5)');
          grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.2)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else if (layer === 'wind') {
          grad.addColorStop(0, 'rgba(16, 185, 129, 0.5)');
          grad.addColorStop(0.5, 'rgba(16, 185, 129, 0.2)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
          grad.addColorStop(0, 'rgba(245, 158, 11, 0.5)');
          grad.addColorStop(0.5, 'rgba(245, 158, 11, 0.2)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Rotating Radar Beam Sweep
      if (isPlaying) {
        angle += 0.02;
      }

      ctx.save();
      ctx.translate(centerX, centerY);

      // Radar sweep cone
      const sweepGrad = ctx.createConicGradient(angle, 0, 0);
      sweepGrad.addColorStop(0, 'rgba(245, 158, 11, 0.25)');
      sweepGrad.addColorStop(0.12, 'rgba(245, 158, 11, 0)');
      sweepGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');

      ctx.fillStyle = sweepGrad;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(width, height), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      frameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, layer]);

  return (
    <div className="bento-card" style={{ padding: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.85rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Radio style={{ color: 'var(--accent-gold)', width: '20px', height: '20px', animation: 'spinSlow 8s linear infinite' }} />
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Doppler Weather Radar</h3>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
              ({location?.name || 'Region'})
            </p>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {/* Play/Pause */}
          <button
            className="bento-btn-secondary"
            style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? <Pause style={{ width: '12px', height: '12px' }} /> : <Play style={{ width: '12px', height: '12px' }} />}
            <span>{isPlaying ? 'Pause' : 'Sweep'}</span>
          </button>

          {/* Layer Selector */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(247,244,238,0.1)', padding: '0.15rem', borderRadius: '8px' }}>
            <button
              onClick={() => setLayer('precipitation')}
              style={{
                background: layer === 'precipitation' ? 'rgba(56, 189, 248, 0.25)' : 'transparent',
                color: layer === 'precipitation' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                border: 'none',
                padding: '0.25rem 0.55rem',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Rain
            </button>
            <button
              onClick={() => setLayer('wind')}
              style={{
                background: layer === 'wind' ? 'rgba(16, 185, 129, 0.25)' : 'transparent',
                color: layer === 'wind' ? 'var(--accent-emerald)' : 'var(--text-secondary)',
                border: 'none',
                padding: '0.25rem 0.55rem',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Wind
            </button>
            <button
              onClick={() => setLayer('temp')}
              style={{
                background: layer === 'temp' ? 'rgba(245, 158, 11, 0.25)' : 'transparent',
                color: layer === 'temp' ? 'var(--accent-gold)' : 'var(--text-secondary)',
                border: 'none',
                padding: '0.25rem 0.55rem',
                borderRadius: '6px',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Heat
            </button>
          </div>
        </div>
      </div>

      {/* Canvas Radar Container */}
      <div style={{ position: 'relative', height: 230, borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(247,244,238,0.08)', background: '#090d14' }}>
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />

        {/* Legend Overlay */}
        <div style={{ position: 'absolute', bottom: '8px', left: '8px', background: 'rgba(12,16,23,0.85)', backdropFilter: 'blur(8px)', border: '1px solid rgba(247,244,238,0.1)', padding: '0.35rem 0.65rem', borderRadius: '6px', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-gold)', animation: 'pulseGlow 2s infinite' }} />
          <span>Live Radar Feed</span>
        </div>
      </div>
    </div>
  );
}

