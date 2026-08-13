import React from 'react';
import { Sparkles, LayoutDashboard, TrendingUp, Cpu, Radio, Database, ChevronLeft, ChevronRight, Thermometer, MapPin, RadioTower } from 'lucide-react';

export default function Sidebar({
  activeView,
  setActiveView,
  isCollapsed,
  setIsCollapsed,
  cloudStatus,
  onOpenVault
}) {
  const isSupaConnected = cloudStatus?.supabase?.connected;

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'Forecast Analytics', icon: TrendingUp },
    { id: 'insights', label: 'AI Weather Engine', icon: Cpu },
    { id: 'radar', label: 'Doppler Radar', icon: Radio },
    { id: 'vault', label: 'Supabase DB Vault', icon: Database, badge: isSupaConnected ? 'Live' : 'Ready' }
  ];

  return (
    <aside
      style={{
        width: isCollapsed ? '72px' : '240px',
        transition: 'width 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        background: 'var(--bg-card)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid var(--border-glass)',
        height: '100vh',
        position: 'sticky',
        top: 0,
        display: 'flex',
        flexDirection: 'column',
        justify: 'space-between',
        zIndex: 50,
        padding: isCollapsed ? '1.25rem 0.65rem' : '1.25rem 1rem',
        flexShrink: 0,
        overflowX: 'hidden'
      }}
    >
      <div>
        {/* Sidebar Header & Brand */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: isCollapsed ? 'center' : 'space-between', marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              background: 'linear-gradient(135deg, rgba(245,158,11,0.25), rgba(56,189,248,0.2))',
              border: '1px solid rgba(245,158,11,0.4)',
              padding: '0.5rem',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justify: 'center'
            }}>
              <Sparkles style={{ color: 'var(--accent-gold)', width: '20px', height: '20px' }} />
            </div>

            {!isCollapsed && (
              <div className="animate-fadein">
                <h1 style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1 }}>
                  Aero<span className="text-gradient-gold">Pulse</span>
                </h1>
                <span style={{ fontSize: '0.65rem', color: 'var(--accent-gold)', fontWeight: 700, letterSpacing: '0.05em' }}>PRO DASHBOARD</span>
              </div>
            )}
          </div>

          {/* Toggle Button */}
          {!isCollapsed && (
            <button
              onClick={() => setIsCollapsed(true)}
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(247,244,238,0.1)',
                color: 'var(--text-secondary)',
                borderRadius: '8px',
                padding: '0.35rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justify: 'center',
                transition: 'all 0.2s ease'
              }}
              title="Shrink Sidebar"
            >
              <ChevronLeft style={{ width: '16px', height: '16px' }} />
            </button>
          )}
        </div>

        {/* Expand button when collapsed */}
        {isCollapsed && (
          <button
            onClick={() => setIsCollapsed(false)}
            style={{
              width: '100%',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(247,244,238,0.1)',
              color: 'var(--text-secondary)',
              borderRadius: '10px',
              padding: '0.45rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justify: 'center',
              marginBottom: '1.5rem',
              transition: 'all 0.2s ease'
            }}
            title="Expand Sidebar"
          >
            <ChevronRight style={{ width: '16px', height: '16px' }} />
          </button>
        )}

        {/* Navigation Items */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'vault') {
                    onOpenVault();
                  } else {
                    setActiveView(item.id);
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: isCollapsed ? '0.7rem' : '0.65rem 0.85rem',
                  justify: isCollapsed ? 'center' : 'flex-start',
                  borderRadius: '12px',
                  border: isActive ? '1px solid rgba(245,158,11,0.35)' : '1px solid transparent',
                  background: isActive ? 'rgba(245,158,11,0.12)' : 'transparent',
                  color: isActive ? 'var(--accent-gold)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '0.85rem',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                    e.currentTarget.style.color = 'var(--text-primary)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }
                }}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon style={{ width: '18px', height: '18px', flexShrink: 0 }} />

                {!isCollapsed && (
                  <span style={{ whiteSpace: 'nowrap', flex: 1, textAlign: 'left' }}>{item.label}</span>
                )}

                {!isCollapsed && item.badge && (
                  <span style={{
                    fontSize: '0.65rem',
                    padding: '0.1rem 0.4rem',
                    borderRadius: '4px',
                    background: isSupaConnected ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.08)',
                    color: isSupaConnected ? 'var(--accent-emerald)' : 'var(--text-muted)',
                    fontWeight: 700
                  }}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer: Supabase Quick Status */}
      <div style={{
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(247,244,238,0.06)',
        borderRadius: '12px',
        padding: isCollapsed ? '0.6rem' : '0.75rem',
        textAlign: isCollapsed ? 'center' : 'left'
      }}>
        {isCollapsed ? (
          <RadioTower style={{ width: '16px', height: '16px', color: isSupaConnected ? 'var(--accent-emerald)' : 'var(--accent-gold)', margin: '0 auto' }} title="Supabase DB Sync" />
        ) : (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: isSupaConnected ? 'var(--accent-emerald)' : 'var(--accent-gold)',
                display: 'inline-block'
              }} />
              <span style={{ fontWeight: 600 }}>{isSupaConnected ? 'Supabase Live' : 'Supabase Ready'}</span>
            </div>
            <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>PostgreSQL Cloud DB</p>
          </div>
        )}
      </div>
    </aside>
  );
}
