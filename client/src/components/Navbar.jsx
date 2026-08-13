import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Sparkles, Database, Thermometer, RefreshCw, Radio, ChevronDown, ChevronUp, LayoutDashboard, TrendingUp, Cpu } from 'lucide-react';
import { weatherApi } from '../services/api';

export default function Navbar({
  onSelectLocation,
  currentCity,
  unit,
  onToggleUnit,
  onToggleFavorites,
  cloudStatus,
  isRealData,
  activeView,
  setActiveView
}) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isNavExpanded, setIsNavExpanded] = useState(true);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced geocoding search
  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const data = await weatherApi.searchCities(query);
        setSuggestions(data.results || []);
        setShowDropdown(true);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (item) => {
    onSelectLocation(item.lat, item.lon, `${item.name}${item.country ? `, ${item.country}` : ''}`);
    setQuery('');
    setSuggestions([]);
    setShowDropdown(false);
  };

  const handleGeolocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          onSelectLocation(pos.coords.latitude, pos.coords.longitude, 'My Current Location');
        },
        () => {
          alert('Geolocation access denied or unavailable.');
        }
      );
    }
  };

  const navTabs = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'Forecast Analytics', icon: TrendingUp },
    { id: 'insights', label: 'AI Weather Engine', icon: Cpu },
    { id: 'radar', label: 'Doppler Radar', icon: Radio }
  ];

  return (
    <nav className="bento-nav" style={{ marginBottom: '1.25rem' }}>
      {/* Primary Top Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        {/* Brand & Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            padding: '0.45rem',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justify: 'center',
            boxShadow: '0 2px 8px rgba(217, 119, 6, 0.25)'
          }}>
            <Sparkles style={{ color: '#ffffff', width: '18px', height: '18px' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              Aero<span className="text-gradient-gold">Pulse</span>
              <span style={{
                fontSize: '0.62rem',
                background: 'rgba(217,119,6,0.1)',
                color: 'var(--accent-gold)',
                padding: '0.1rem 0.4rem',
                borderRadius: '4px',
                border: '1px solid rgba(217,119,6,0.25)',
                fontWeight: 700
              }}>PRO</span>
            </h1>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>Smart Weather Engine</p>
          </div>
        </div>

        {/* Search Bar - Overflow Visible Container with Zero Dropdown Clipping! */}
        <div ref={dropdownRef} style={{ position: 'relative', flex: '1', maxWidth: '380px', minWidth: '220px', zIndex: 500 }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search style={{ position: 'absolute', left: '12px', width: '16px', height: '16px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="bento-input"
              style={{ width: '100%', paddingLeft: '2.3rem', paddingRight: '2.3rem' }}
              placeholder="Search city (e.g. London, Tokyo, Paris)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
            />
            {isLoading && (
              <RefreshCw style={{ position: 'absolute', right: '12px', width: '15px', height: '15px', color: 'var(--accent-gold)', animation: 'spinSlow 1s linear infinite' }} />
            )}
          </div>

          {/* Search Suggestions Dropdown — High z-index popover */}
          {showDropdown && suggestions.length > 0 && (
            <div style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              left: 0,
              right: 0,
              background: '#ffffff',
              border: '1px solid rgba(220, 212, 196, 0.9)',
              borderRadius: '12px',
              overflow: 'hidden',
              zIndex: 9999,
              boxShadow: '0 16px 36px rgba(30, 41, 59, 0.16)',
              maxHeight: '260px',
              overflowY: 'auto'
            }}>
              {suggestions.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelect(item)}
                  style={{
                    padding: '0.65rem 1rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.85rem',
                    color: 'var(--text-primary)',
                    borderBottom: '1px solid rgba(240, 235, 222, 0.8)',
                    transition: 'background 0.15s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#f7f4ec'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <MapPin style={{ width: '14px', height: '14px', color: 'var(--accent-gold)' }} />
                  <span><strong>{item.name}</strong>, {item.country || 'Region'}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {/* Near Me Geolocation */}
          <button
            onClick={handleGeolocation}
            className="bento-btn-secondary"
            title="Use Current Geolocation"
          >
            <MapPin style={{ width: '14px', height: '14px', color: 'var(--accent-gold)' }} />
            <span>Near Me</span>
          </button>

          {/* Unit Switcher */}
          <button
            onClick={onToggleUnit}
            className="bento-btn-secondary"
            style={{ fontWeight: 700 }}
          >
            <Thermometer style={{ width: '14px', height: '14px', color: 'var(--accent-cyan)' }} />
            <span>°{unit}</span>
          </button>

          {/* DB Vault Drawer Toggle */}
          <button
            onClick={onToggleFavorites}
            className="bento-btn"
          >
            <Database style={{ width: '14px', height: '14px' }} />
            <span>DB Vault</span>
          </button>

          {/* Collapse/Expand Top Navigation Menu Toggle */}
          <button
            onClick={() => setIsNavExpanded(!isNavExpanded)}
            className="bento-btn-secondary"
            style={{ padding: '0.5rem 0.6rem' }}
            title={isNavExpanded ? 'Collapse Top Navbar Menu' : 'Expand Top Navbar Menu'}
          >
            {isNavExpanded ? <ChevronUp style={{ width: '15px', height: '15px' }} /> : <ChevronDown style={{ width: '15px', height: '15px' }} />}
          </button>
        </div>
      </div>

      {/* Secondary Row: Collapsible View Navigation Tabs */}
      {isNavExpanded && (
        <div className="animate-fadein" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(220, 212, 196, 0.6)', flexWrap: 'wrap' }}>
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveView(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.45rem 0.85rem',
                  borderRadius: '8px',
                  border: isActive ? '1px solid var(--accent-gold)' : '1px solid transparent',
                  background: isActive ? 'rgba(217, 119, 6, 0.12)' : 'transparent',
                  color: isActive ? 'var(--accent-gold)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '0.82rem',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = '#f2ede4';
                    e.currentTarget.style.color = 'var(--text-primary)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }
                }}
              >
                <Icon style={{ width: '15px', height: '15px' }} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </nav>
  );
}
