import React from 'react';
import { Sun, Cloud, CloudRain, CloudLightning, Snowflake, Droplets, Wind, Gauge, AlertTriangle, BookmarkPlus, Check, Globe, CheckCircle } from 'lucide-react';
import WeatherCanvas from './WeatherCanvas';

export default function WeatherHero({ data, unit, convertTemp, onSaveFavorite, isSaved }) {
  if (!data || !data.current) return null;

  const { current, predictions, location, isRealData, apiProvider } = data;
  const temp = convertTemp(current.temperature);
  const feelsLike = convertTemp(current.feelsLike);
  const risk = predictions?.riskAnalysis || { score: 0, category: 'Low Risk', color: '#10b981', factors: [] };

  const getIcon = (iconName) => {
    switch (iconName) {
      case 'sun': return <Sun style={{ width: '48px', height: '48px', color: 'var(--accent-amber)' }} />;
      case 'cloud-rain':
      case 'cloud-rain-heavy':
      case 'cloud-drizzle': return <CloudRain style={{ width: '48px', height: '48px', color: 'var(--accent-cyan)' }} />;
      case 'cloud-lightning':
      case 'zap': return <CloudLightning style={{ width: '48px', height: '48px', color: 'var(--accent-gold)' }} />;
      case 'snowflake': return <Snowflake style={{ width: '48px', height: '48px', color: '#a5f3fc' }} />;
      default: return <Cloud style={{ width: '48px', height: '48px', color: 'var(--text-secondary)' }} />;
    }
  };

  return (
    <div className="bento-card" style={{ position: 'relative', overflow: 'hidden', padding: '1.75rem', marginBottom: '1.25rem' }}>
      {/* Dynamic Background Canvas Animation */}
      <WeatherCanvas weathercode={current.weathercode} condition={current.condition} />

      {/* Hero Content Container */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        {/* Top Header Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '2.1rem', fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>{location.name || current.city}</h2>
              <button
                onClick={onSaveFavorite}
                style={{
                  background: isSaved ? 'rgba(5,150,105,0.1)' : 'rgba(30,41,59,0.05)',
                  border: isSaved ? '1px solid rgba(5,150,105,0.3)' : '1px solid rgba(30,41,59,0.15)',
                  color: isSaved ? 'var(--accent-emerald)' : 'var(--text-primary)',
                  borderRadius: '8px',
                  padding: '0.3rem 0.65rem',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  transition: 'all 0.2s ease'
                }}
              >
                {isSaved ? <Check style={{ width: '13px', height: '13px' }} /> : <BookmarkPlus style={{ width: '13px', height: '13px' }} />}
                <span>{isSaved ? 'Saved in Vault' : 'Save to Vault'}</span>
              </button>
            </div>

            {/* Coordinates & Source Badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--accent-gold)' }}>
                <Globe style={{ width: '13px', height: '13px' }} />
                <span>Lat: {location.lat?.toFixed(2)}°, Lon: {location.lon?.toFixed(2)}°</span>
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--accent-emerald)', background: 'rgba(16,185,129,0.08)', padding: '0.15rem 0.55rem', borderRadius: '6px', border: '1px solid rgba(16,185,129,0.2)' }}>
                <CheckCircle style={{ width: '12px', height: '12px' }} />
                <span>{apiProvider || 'Open-Meteo API'}</span>
              </span>
            </div>
          </div>

          {/* Minimal Risk Assessment Pill */}
          <div style={{
            background: '#fbf9f4',
            border: `1px solid ${risk.color}50`,
            padding: '0.55rem 0.95rem',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem'
          }}>
            <AlertTriangle style={{ color: risk.color, width: '18px', height: '18px' }} />
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Risk Status</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: risk.color }}>{risk.category} ({risk.score}/100)</div>
            </div>
          </div>
        </div>

        {/* Main Temperature & Metric Bento Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', margin: '1.5rem 0', alignItems: 'center' }}>
          {/* Main Temperature Block */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ background: '#f4efe6', border: '1px solid rgba(220,212,196,0.8)', padding: '0.85rem', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {getIcon(current.icon)}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '4.2rem', fontWeight: 800, lineHeight: 1, letterSpacing: '-0.04em' }} className="text-gradient-cream">
                  {temp}
                </span>
                <span style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--accent-gold)', marginTop: '0.4rem', marginLeft: '0.2rem' }}>°{unit}</span>
              </div>
              <p style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.2rem' }}>{current.condition}</p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Feels like {feelsLike}°{unit}</p>
            </div>
          </div>

          {/* 4-Item Quick Bento Metric Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.85rem' }}>
            {/* Humidity */}
            <div className="bento-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ background: 'rgba(56,189,248,0.1)', padding: '0.55rem', borderRadius: '10px' }}>
                <Droplets style={{ color: 'var(--accent-cyan)', width: '18px', height: '18px' }} />
              </div>
              <div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Humidity</p>
                <p style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>{current.humidity}%</p>
              </div>
            </div>

            {/* Wind */}
            <div className="bento-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ background: 'rgba(245,158,11,0.1)', padding: '0.55rem', borderRadius: '10px' }}>
                <Wind style={{ color: 'var(--accent-gold)', width: '18px', height: '18px' }} />
              </div>
              <div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Wind Speed</p>
                <p style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>{current.windspeed} <span style={{ fontSize: '0.7rem', fontWeight: 400 }}>km/h</span></p>
              </div>
            </div>

            {/* UV Index */}
            <div className="bento-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ background: 'rgba(251,191,36,0.1)', padding: '0.55rem', borderRadius: '10px' }}>
                <Sun style={{ color: 'var(--accent-amber)', width: '18px', height: '18px' }} />
              </div>
              <div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>UV Index</p>
                <p style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>{current.uvIndex} <span style={{ fontSize: '0.7rem', fontWeight: 400, color: current.uvIndex > 6 ? '#ef4444' : 'var(--accent-emerald)' }}>{current.uvIndex > 6 ? '(High)' : '(Mod)'}</span></p>
              </div>
            </div>

            {/* Pressure */}
            <div className="bento-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ background: 'rgba(16,185,129,0.1)', padding: '0.55rem', borderRadius: '10px' }}>
                <Gauge style={{ color: 'var(--accent-emerald)', width: '18px', height: '18px' }} />
              </div>
              <div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Pressure</p>
                <p style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>{current.pressure} <span style={{ fontSize: '0.7rem', fontWeight: 400 }}>hPa</span></p>
              </div>
            </div>
          </div>
        </div>

        {/* Observation Note */}
        {risk.factors && risk.factors.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#faf7f0', border: '1px solid rgba(217,119,6,0.15)', padding: '0.45rem 0.85rem', borderRadius: '8px', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            <span style={{ fontWeight: 600, color: 'var(--accent-gold)' }}>Live Weather Note:</span>
            <span>{risk.factors.join(' • ')}</span>
          </div>
        )}
      </div>
    </div>
  );
}

