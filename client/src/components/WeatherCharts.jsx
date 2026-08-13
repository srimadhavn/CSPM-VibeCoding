import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';
import { TrendingUp, Calendar, Sun, CloudRain, Snowflake, Cloud } from 'lucide-react';

export default function WeatherCharts({ hourlyData = [], dailyData = [], predictions, unit, convertTemp }) {
  const [chartMode, setChartMode] = useState('temp'); // 'temp' | 'precip'

  // Prepare chart data with unit conversion
  const formattedHourly = (hourlyData || []).map((item) => ({
    time: item.displayTime || item.time,
    temperature: convertTemp(item.temp),
    aiPredicted: convertTemp(item.aiPredictedTemp || item.temp),
    humidity: item.humidity,
    precipProb: item.precipProb || 0,
    uvIndex: item.uvIndex || 0
  }));

  const getDailyIcon = (iconName) => {
    switch (iconName) {
      case 'sun': return <Sun style={{ width: '20px', height: '20px', color: 'var(--accent-amber)' }} />;
      case 'cloud-rain':
      case 'cloud-drizzle': return <CloudRain style={{ width: '20px', height: '20px', color: 'var(--accent-cyan)' }} />;
      case 'snowflake': return <Snowflake style={{ width: '20px', height: '20px', color: '#a5f3fc' }} />;
      default: return <Cloud style={{ width: '20px', height: '20px', color: 'var(--text-secondary)' }} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* 24-Hour Analytics Chart Panel */}
      <div className="bento-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp style={{ color: 'var(--accent-gold)', width: '20px', height: '20px' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>24-Hour Temperature & Rain Curve</h3>
          </div>

          {/* Toggle buttons */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(247,244,238,0.1)', padding: '0.2rem', borderRadius: '8px' }}>
            <button
              onClick={() => setChartMode('temp')}
              style={{
                background: chartMode === 'temp' ? 'var(--accent-gold)' : 'transparent',
                color: chartMode === 'temp' ? '#0c1017' : 'var(--text-secondary)',
                border: 'none',
                padding: '0.3rem 0.75rem',
                borderRadius: '6px',
                fontWeight: 700,
                fontSize: '0.78rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              Temperature
            </button>
            <button
              onClick={() => setChartMode('precip')}
              style={{
                background: chartMode === 'precip' ? 'var(--accent-gold)' : 'transparent',
                color: chartMode === 'precip' ? '#0c1017' : 'var(--text-secondary)',
                border: 'none',
                padding: '0.3rem 0.75rem',
                borderRadius: '6px',
                fontWeight: 700,
                fontSize: '0.78rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              Precipitation %
            </button>
          </div>
        </div>

        {/* Recharts Render Container */}
        <div style={{ width: '100%', height: 240, marginTop: '0.5rem' }}>
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'temp' ? (
              <AreaChart data={formattedHourly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="aiGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(247,244,238,0.05)" />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} domain={['dataMin - 2', 'dataMax + 2']} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(12, 16, 23, 0.95)',
                    border: '1px solid rgba(247,244,238,0.15)',
                    borderRadius: '10px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                    color: '#f7f4ee',
                    fontSize: '0.82rem'
                  }}
                  formatter={(value, name) => [`${value}°${unit}`, name === 'temperature' ? 'Observed Temp' : 'AI Trend']}
                />
                <Area type="monotone" dataKey="temperature" stroke="#f59e0b" strokeWidth={2.5} fillOpacity={1} fill="url(#tempGradient)" />
                <Area type="monotone" dataKey="aiPredicted" stroke="#38bdf8" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#aiGradient)" />
              </AreaChart>
            ) : (
              <BarChart data={formattedHourly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(247,244,238,0.05)" />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(12, 16, 23, 0.95)',
                    border: '1px solid rgba(247,244,238,0.15)',
                    borderRadius: '10px',
                    color: '#f7f4ee',
                    fontSize: '0.82rem'
                  }}
                  formatter={(value) => [`${value}%`, 'Rain Probability']}
                />
                <Bar dataKey="precipProb" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', marginTop: '0.85rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '12px', height: '3px', background: '#f59e0b', borderRadius: '2px' }} />
            <span>Open-Meteo Feed</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '12px', height: '3px', background: '#38bdf8', borderRadius: '2px' }} />
            <span>AI Model Projection</span>
          </div>
        </div>
      </div>

      {/* 7-Day Extended Forecast Grid */}
      <div className="bento-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.1rem' }}>
          <Calendar style={{ color: 'var(--accent-gold)', width: '20px', height: '20px' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>7-Day Extended Outlook</h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))', gap: '0.75rem' }}>
          {(dailyData || []).map((day, idx) => {
            const maxTemp = convertTemp(day.tempMax);
            const minTemp = convertTemp(day.tempMin);
            return (
              <div
                key={idx}
                className="bento-item"
                style={{
                  padding: '0.85rem 0.65rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  background: idx === 0 ? 'rgba(245,158,11,0.06)' : 'rgba(255,255,255,0.02)',
                  borderColor: idx === 0 ? 'rgba(245,158,11,0.3)' : 'rgba(247,244,238,0.07)'
                }}
              >
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: idx === 0 ? 'var(--accent-gold)' : 'var(--text-primary)' }}>
                  {day.dayName}
                </span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                  {new Date(day.date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                </span>

                <div style={{ margin: '0.25rem 0' }}>{getDailyIcon(day.icon)}</div>

                <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', margin: '0.25rem 0', height: '1.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {day.condition}
                </p>

                {/* Temp High / Low */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.25rem' }}>
                  <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>{maxTemp}°</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-muted)' }}>{minTemp}°</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

