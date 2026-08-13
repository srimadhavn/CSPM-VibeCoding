import React, { useState } from 'react';
import { Bookmark, Bell, Database, Trash2, Plus, ShieldAlert, CloudUpload, Clock, Server, CheckCircle, RefreshCw, X } from 'lucide-react';
import { weatherApi } from '../services/api';

export default function FavoritesManager({
  favorites = [],
  alerts = [],
  searchHistory = [],
  cloudStatus,
  onSelectFavorite,
  onRemoveFavorite,
  onAddAlert,
  onToggleAlert,
  onDeleteAlert,
  onConnectSupabase,
  onClose
}) {
  const [activeTab, setActiveTab] = useState('favorites');
  const [alertLocation, setAlertLocation] = useState('Global');
  const [alertCondition, setAlertCondition] = useState('temp_above');
  const [alertThreshold, setAlertThreshold] = useState('32');
  const [alertTitle, setAlertTitle] = useState('');
  const [supaUrl, setSupaUrl] = useState('');
  const [supaKey, setSupaKey] = useState('');
  const [supaMsg, setSupaMsg] = useState(null);
  const [supaFavs, setSupaFavs] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const handleCreateAlert = (e) => {
    e.preventDefault();
    if (!alertThreshold) return;
    const conditionText = alertCondition === 'temp_above' ? 'Temp >' :
                          alertCondition === 'temp_below' ? 'Temp <' : 'Rain >';
    const title = alertTitle || `${alertLocation}: ${conditionText} ${alertThreshold}${alertCondition.includes('temp') ? '°C' : '%'}`;
    onAddAlert({ location: alertLocation, condition: alertCondition, threshold: Number(alertThreshold), title });
    setAlertTitle('');
  };

  const handleConnectSupabaseSubmit = async (e) => {
    e.preventDefault();
    if (!supaUrl || !supaKey) return;
    try {
      const res = await onConnectSupabase(supaUrl, supaKey);
      if (res?.success) {
        setSupaMsg({ type: 'success', text: '✅ Supabase Connected! Credentials saved. Favorites will now sync to your Supabase table.' });
        // Auto-refresh from Supabase after connecting
        handleRefreshSupabase();
      } else {
        setSupaMsg({ type: 'error', text: res?.error || 'Connection failed — check your URL and Key.' });
      }
    } catch (err) {
      setSupaMsg({ type: 'error', text: err.message });
    }
  };

  const handleRefreshSupabase = async () => {
    setRefreshing(true);
    try {
      const res = await weatherApi.refreshSupabaseFavorites();
      if (res.success && res.favorites) {
        setSupaFavs(res.favorites);
        setSupaMsg({ type: 'success', text: `✅ Loaded ${res.favorites.length} item(s) directly from Supabase favorites table.` });
      } else {
        setSupaFavs([]);
        setSupaMsg({ type: 'error', text: res.message || 'Supabase not connected. Please enter credentials below.' });
      }
    } catch (err) {
      setSupaMsg({ type: 'error', text: 'Failed to reach server: ' + err.message });
    } finally {
      setRefreshing(false);
    }
  };

  const supabaseInfo = cloudStatus?.supabase || {};
  const isConnected = supabaseInfo.connected;

  const tabStyle = (id, accentColor) => ({
    background: activeTab === id ? `rgba(${accentColor},0.1)` : 'transparent',
    color: activeTab === id ? 'var(--accent-gold)' : 'var(--text-secondary)',
    border: activeTab === id ? `1px solid rgba(${accentColor},0.3)` : '1px solid transparent',
    padding: '0.35rem 0.8rem',
    borderRadius: '8px',
    fontWeight: activeTab === id ? 700 : 500,
    fontSize: '0.8rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
    transition: 'all 0.2s ease'
  });

  return (
    <div className="bento-card" style={{ padding: '1.5rem', marginBottom: '1.25rem' }}>
      {/* Header Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Database style={{ color: 'var(--accent-gold)', width: '20px', height: '20px' }} />
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Cloud Database Vault</h3>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Supabase PostgreSQL Sync & Weather Alerts</p>
          </div>
        </div>
        <button onClick={onClose} className="bento-btn-secondary" style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}>
          <X style={{ width: '14px', height: '14px' }} />
          <span>Close</span>
        </button>
      </div>

      {/* Status Banner */}
      <div style={{
        background: isConnected ? 'rgba(5,150,105,0.06)' : '#fdf8f0',
        border: isConnected ? '1px solid rgba(5,150,105,0.25)' : '1px solid rgba(217,119,6,0.2)',
        padding: '0.65rem 1rem', borderRadius: '10px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: isConnected ? 'var(--accent-emerald)' : 'var(--accent-gold)', flexShrink: 0 }} />
          <div>
            <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>{isConnected ? 'Supabase Live Connected' : 'Not Connected to Supabase'}</span>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{isConnected ? `PostgreSQL Cloud DB Active` : 'Using local JSON store — connect Supabase to persist to cloud'}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          <span><strong style={{ color: 'var(--accent-gold)' }}>{favorites.length}</strong> Saved Cities</span>
          <span><strong style={{ color: 'var(--accent-cyan)' }}>{alerts.length}</strong> Rules</span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1rem', borderBottom: '1px solid rgba(220,212,196,0.6)', paddingBottom: '0.5rem', flexWrap: 'wrap' }}>
        <button onClick={() => setActiveTab('favorites')} style={tabStyle('favorites', '217,119,6')}>
          <Bookmark style={{ width: '14px', height: '14px' }} /> Saved Places ({favorites.length})
        </button>
        <button onClick={() => setActiveTab('alerts')} style={{ ...tabStyle('alerts', '217,119,6'), color: activeTab === 'alerts' ? 'var(--accent-gold)' : 'var(--text-secondary)' }}>
          <Bell style={{ width: '14px', height: '14px' }} /> Alerts ({alerts.length})
        </button>
        <button onClick={() => setActiveTab('supabase')} style={{ ...tabStyle('supabase', '5,150,105'), color: activeTab === 'supabase' ? 'var(--accent-emerald)' : 'var(--text-secondary)' }}>
          <Server style={{ width: '14px', height: '14px' }} /> Supabase
        </button>
        <button onClick={() => setActiveTab('history')} style={{ ...tabStyle('history', '2,132,199'), color: activeTab === 'history' ? 'var(--accent-cyan)' : 'var(--text-secondary)' }}>
          <Clock style={{ width: '14px', height: '14px' }} /> History
        </button>
      </div>

      {/* Tab 1: Saved Favorites */}
      {activeTab === 'favorites' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
            {favorites.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', padding: '0.75rem', gridColumn: '1/-1' }}>
                No saved places. Search a city and click "Save to Vault"!
              </p>
            ) : (
              favorites.map((fav) => (
                <div key={fav.id} className="bento-item" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem' }}>
                  <div style={{ cursor: 'pointer', flex: 1 }} onClick={() => onSelectFavorite(fav.lat, fav.lon, fav.name)}>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{fav.name}</div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{fav.country || fav.tag}</span>
                  </div>
                  <button
                    onClick={() => onRemoveFavorite(fav.id)}
                    style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#dc2626', padding: '0.3rem', borderRadius: '6px', cursor: 'pointer' }}
                  >
                    <Trash2 style={{ width: '13px', height: '13px' }} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Alerts */}
      {activeTab === 'alerts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <form onSubmit={handleCreateAlert} style={{ background: '#faf7f0', border: '1px solid rgba(217,119,6,0.2)', borderRadius: '10px', padding: '0.85rem', display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'flex-end' }}>
            <input className="bento-input" style={{ flex: '1', minWidth: '100px' }} placeholder="Location (city or Global)" value={alertLocation} onChange={(e) => setAlertLocation(e.target.value)} />
            <select className="bento-input" style={{ flex: 'none' }} value={alertCondition} onChange={(e) => setAlertCondition(e.target.value)}>
              <option value="temp_above">Temp Above</option>
              <option value="temp_below">Temp Below</option>
              <option value="rain_above">Rain % Above</option>
            </select>
            <input className="bento-input" style={{ width: '80px' }} type="number" placeholder="Value" value={alertThreshold} onChange={(e) => setAlertThreshold(e.target.value)} />
            <input className="bento-input" style={{ flex: '2', minWidth: '140px' }} placeholder="Label (optional)" value={alertTitle} onChange={(e) => setAlertTitle(e.target.value)} />
            <button type="submit" className="bento-btn" style={{ padding: '0.45rem 0.85rem' }}>
              <Plus style={{ width: '15px', height: '15px' }} /> Add Rule
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {alerts.map((al) => (
              <div key={al.id} className="bento-item" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.65rem 0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  <ShieldAlert style={{ color: al.enabled ? 'var(--accent-gold)' : 'var(--text-muted)', width: '16px', height: '16px' }} />
                  <div>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem', color: al.enabled ? 'var(--text-primary)' : 'var(--text-muted)' }}>{al.title}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginLeft: '0.4rem' }}>({al.location})</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <button
                    onClick={() => onToggleAlert(al.id)}
                    style={{
                      background: al.enabled ? 'rgba(5,150,105,0.1)' : '#f4efe6',
                      border: `1px solid ${al.enabled ? 'rgba(5,150,105,0.3)' : 'rgba(220,212,196,0.8)'}`,
                      color: al.enabled ? 'var(--accent-emerald)' : 'var(--text-muted)',
                      padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.72rem', cursor: 'pointer'
                    }}
                  >
                    {al.enabled ? 'Active' : 'Disabled'}
                  </button>
                  <button onClick={() => onDeleteAlert(al.id)} style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#dc2626', padding: '0.3rem', borderRadius: '4px', cursor: 'pointer' }}>
                    <Trash2 style={{ width: '13px', height: '13px' }} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Supabase Config */}
      {activeTab === 'supabase' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Direct Supabase Refresh Button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={handleRefreshSupabase}
              disabled={refreshing}
              style={{
                background: '#f0fdf4', border: '1px solid rgba(5,150,105,0.3)',
                color: 'var(--accent-emerald)', padding: '0.5rem 1rem', borderRadius: '8px',
                fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '0.45rem',
                opacity: refreshing ? 0.6 : 1
              }}
            >
              <RefreshCw style={{ width: '14px', height: '14px', animation: refreshing ? 'spinSlow 1s linear infinite' : 'none' }} />
              {refreshing ? 'Fetching from Supabase...' : 'Refresh from Supabase Table'}
            </button>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              Pulls items directly from your Supabase <code style={{ background: '#f4efe6', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>favorites</code> table.
            </p>
          </div>

          {/* Supabase table results */}
          {supaFavs !== null && (
            <div style={{ background: '#f8f6f0', border: '1px solid rgba(220,212,196,0.8)', borderRadius: '10px', padding: '0.85rem' }}>
              <p style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                Supabase Table: <code>favorites</code> — {supaFavs.length} row(s) found
              </p>
              {supaFavs.length === 0 ? (
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Table is empty. Save a city from the dashboard to add rows!</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '160px', overflowY: 'auto' }}>
                  {supaFavs.map((fav, i) => (
                    <div key={i} style={{ fontSize: '0.8rem', padding: '0.35rem 0.6rem', background: '#fff', border: '1px solid rgba(220,212,196,0.6)', borderRadius: '6px', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600 }}>{fav.name}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{fav.country} • {fav.tag}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Connect form */}
          <form onSubmit={handleConnectSupabaseSubmit} style={{ background: '#f8f6f0', border: '1px solid rgba(220,212,196,0.8)', padding: '1rem', borderRadius: '12px' }}>
            <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Server style={{ width: '15px', height: '15px', color: 'var(--accent-emerald)' }} />
              Connect Supabase Project
            </h4>
            <p style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginBottom: '0.85rem' }}>
              Your Supabase URL & Anon Key. Credentials are saved to <code style={{ background: '#ede8db', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>data_store.json</code> and will auto-reconnect on server restart.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div>
                <label style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.2rem' }}>Supabase Project URL</label>
                <input type="text" className="bento-input" style={{ width: '100%' }} placeholder="https://xyzcompany.supabase.co" value={supaUrl} onChange={(e) => setSupaUrl(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.2rem' }}>Supabase Anon / Public Key</label>
                <input type="password" className="bento-input" style={{ width: '100%' }} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." value={supaKey} onChange={(e) => setSupaKey(e.target.value)} />
              </div>
              <button type="submit" className="bento-btn" style={{ alignSelf: 'flex-start' }}>
                <CheckCircle style={{ width: '15px', height: '15px' }} /> Save & Connect
              </button>
            </div>
            {supaMsg && (
              <div style={{
                marginTop: '0.85rem', padding: '0.55rem 0.85rem', borderRadius: '6px', fontSize: '0.8rem',
                background: supaMsg.type === 'success' ? 'rgba(5,150,105,0.08)' : 'rgba(239,68,68,0.08)',
                color: supaMsg.type === 'success' ? 'var(--accent-emerald)' : '#dc2626',
                border: `1px solid ${supaMsg.type === 'success' ? 'rgba(5,150,105,0.2)' : 'rgba(239,68,68,0.2)'}`
              }}>
                {supaMsg.text}
              </div>
            )}
          </form>
        </div>
      )}

      {/* Tab 4: Search History */}
      {activeTab === 'history' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          {searchHistory.length === 0 ? (
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No search history yet.</p>
          ) : (
            searchHistory.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelectFavorite(undefined, undefined, item.query)}
                style={{
                  background: '#f4efe6', border: '1px solid rgba(220,212,196,0.8)',
                  color: 'var(--text-primary)', cursor: 'pointer',
                  padding: '0.35rem 0.7rem', fontSize: '0.78rem',
                  borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '0.3rem',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = 'var(--accent-gold)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#f4efe6'; e.currentTarget.style.borderColor = 'rgba(220,212,196,0.8)'; }}
              >
                🔍 {item.query}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
