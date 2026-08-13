import React from 'react';
import { Activity, Utensils, Bike, Moon, Shirt, Droplet, Umbrella, Zap, Sparkles, Cpu } from 'lucide-react';

export default function SmartInsights({ predictions }) {
  if (!predictions) return null;

  const { activities = [], recommendations = [], energyForecast = {} } = predictions;

  const getActivityIcon = (iconName) => {
    switch (iconName) {
      case 'activity': return <Activity style={{ width: '16px', height: '16px', color: 'var(--accent-gold)' }} />;
      case 'utensils': return <Utensils style={{ width: '16px', height: '16px', color: 'var(--accent-amber)' }} />;
      case 'bike': return <Bike style={{ width: '16px', height: '16px', color: 'var(--accent-emerald)' }} />;
      case 'moon': return <Moon style={{ width: '16px', height: '16px', color: 'var(--accent-cyan)' }} />;
      default: return <Activity style={{ width: '16px', height: '16px', color: 'var(--accent-gold)' }} />;
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'var(--accent-emerald)';
    if (score >= 50) return 'var(--accent-cyan)';
    if (score >= 30) return 'var(--accent-gold)';
    return '#ef4444';
  };

  return (
    <div className="bento-card" style={{ padding: '1.5rem', height: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Cpu style={{ color: 'var(--accent-gold)', width: '20px', height: '20px' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Smart AI Weather Engine</h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', padding: '0.2rem 0.55rem', borderRadius: '6px', fontSize: '0.72rem', color: 'var(--accent-gold)' }}>
          <Sparkles style={{ width: '11px', height: '11px' }} />
          <span>Predictive</span>
        </div>
      </div>

      {/* Outdoor Activity Suitability Grid */}
      <div style={{ marginBottom: '1.25rem' }}>
        <h4 style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.75rem' }}>
          Outdoor Activity Suitability
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem' }}>
          {activities.map((act, idx) => (
            <div key={idx} className="bento-item" style={{ padding: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  {getActivityIcon(act.icon)}
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)' }}>{act.name}</span>
                </div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: getScoreColor(act.score) }}>
                  {act.score}%
                </span>
              </div>

              {/* Progress Bar */}
              <div style={{ background: 'rgba(255,255,255,0.06)', height: '4px', borderRadius: '2px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${act.score}%`,
                    height: '100%',
                    background: getScoreColor(act.score),
                    borderRadius: '2px',
                    transition: 'width 0.6s ease'
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Smart Recommendations List */}
      <div style={{ marginBottom: '1.1rem' }}>
        <h4 style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.75rem' }}>
          Daily AI Recommendations
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {recommendations.map((rec, idx) => (
            <div key={idx} className="bento-item" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', padding: '0.75rem' }}>
              <div style={{ background: 'rgba(245,158,11,0.1)', padding: '0.45rem', borderRadius: '8px', marginTop: '0.05rem' }}>
                {rec.type === 'outfit' ? <Shirt style={{ width: '16px', height: '16px', color: 'var(--accent-gold)' }} /> :
                 rec.type === 'health' ? <Droplet style={{ width: '16px', height: '16px', color: 'var(--accent-cyan)' }} /> :
                 <Umbrella style={{ width: '16px', height: '16px', color: 'var(--accent-emerald)' }} />}
              </div>
              <div>
                <h5 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{rec.title}</h5>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>{rec.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* HVAC Power Forecast */}
      {energyForecast.demand && (
        <div style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', padding: '0.75rem 0.85rem', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <Zap style={{ width: '18px', height: '18px', color: 'var(--accent-gold)', flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--accent-gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              HVAC Power Demand: {energyForecast.demand}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
              {energyForecast.tip}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

