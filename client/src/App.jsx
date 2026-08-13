import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import WeatherHero from './components/WeatherHero';
import SmartInsights from './components/SmartInsights';
import WeatherCharts from './components/WeatherCharts';
import WeatherRadar from './components/WeatherRadar';
import FavoritesManager from './components/FavoritesManager';
import { weatherApi } from './services/api';
import { RefreshCw, CloudOff } from 'lucide-react';

export default function App() {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unit, setUnit] = useState('C'); // 'C' | 'F'
  const [showFavoritesManager, setShowFavoritesManager] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  // Dashboard Shell States
  const [activeView, setActiveView] = useState('dashboard'); // 'dashboard' | 'analytics' | 'insights' | 'radar' | 'vault'
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Cloud DB states
  const [favorites, setFavorites] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [cloudStatus, setCloudStatus] = useState(null);

  // Initial Load with Automatic Geolocation Detection
  useEffect(() => {
    initDefaultLocation();
    loadDbState();
  }, []);

  const initDefaultLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          console.log('⚡ Geolocation granted:', pos.coords.latitude, pos.coords.longitude);
          fetchWeather(pos.coords.latitude, pos.coords.longitude, 'My Current Location');
        },
        (err) => {
          console.warn('Geolocation denied or unavailable, fallback to default New York:', err.message);
          fetchWeather(40.7128, -74.0060, 'New York');
        },
        { timeout: 7000 }
      );
    } else {
      fetchWeather(40.7128, -74.0060, 'New York');
    }
  };

  const loadDbState = async () => {
    try {
      const [favRes, alertRes, cloudRes, histRes] = await Promise.all([
        weatherApi.getFavorites(),
        weatherApi.getAlerts(),
        weatherApi.getCloudStatus(),
        fetch('/api/history').then(r => r.json()).catch(() => ({ history: [] }))
      ]);
      if (favRes.success) setFavorites(favRes.favorites);
      if (alertRes.success) setAlerts(alertRes.alerts);
      if (cloudRes.success) setCloudStatus(cloudRes.cloud);
      if (histRes.history) setSearchHistory(histRes.history);
    } catch (err) {
      console.warn('DB load error (fallback active):', err.message);
    }
  };

  const fetchWeather = async (lat, lon, city) => {
    setLoading(true);
    try {
      const data = await weatherApi.getWeatherData(lat, lon, city);
      setWeatherData(data);
      loadDbState();
    } catch (err) {
      console.error('Error fetching weather:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectLocation = (lat, lon, name) => {
    if (!lat && !lon && name) {
      weatherApi.searchCities(name).then(res => {
        const first = res.results?.[0];
        if (first) fetchWeather(first.lat, first.lon, `${first.name}, ${first.country}`);
      });
      return;
    }
    fetchWeather(lat, lon, name);
  };

  const toggleUnit = () => {
    setUnit(prev => (prev === 'C' ? 'F' : 'C'));
  };

  const convertTemp = (tempC) => {
    if (tempC === undefined || tempC === null) return 0;
    if (unit === 'F') {
      return Math.round((tempC * 9) / 5 + 32);
    }
    return Math.round(tempC);
  };

  const handleSaveFavorite = async () => {
    if (!weatherData || !weatherData.location) return;
    const { name, lat, lon } = weatherData.location;
    // Optimistic local update first
    const tempFav = { id: Date.now().toString(), name, lat, lon, country: '', tag: 'Favorite', addedAt: new Date().toISOString() };
    setFavorites(prev => {
      if (prev.some(f => f.name.toLowerCase() === name.toLowerCase())) return prev;
      return [...prev, tempFav];
    });
    setSaveMsg('✓ Saved to Supabase Vault!');
    setTimeout(() => setSaveMsg(''), 2500);
    try {
      await weatherApi.addFavorite({ name, lat, lon, tag: 'Favorite' });
      loadDbState(); // Sync with actual DB state
    } catch (err) {
      console.error('Save favorite error:', err);
    }
  };

  const handleRemoveFavorite = async (id) => {
    setFavorites(prev => prev.filter(f => f.id !== id));
    try {
      await weatherApi.removeFavorite(id);
      loadDbState();
    } catch (err) {
      console.error('Remove favorite error:', err);
    }
  };

  const handleAddAlert = async (alertData) => {
    try {
      const res = await weatherApi.addAlert(alertData);
      if (res.success) {
        setAlerts(prev => [...prev, res.alert]);
      }
      loadDbState();
    } catch (err) {
      console.error('Add alert error:', err);
    }
  };

  const handleToggleAlert = async (id) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
    try {
      await weatherApi.toggleAlert(id);
      loadDbState();
    } catch (err) {
      console.error('Toggle alert error:', err);
    }
  };

  const handleDeleteAlert = async (id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
    try {
      await weatherApi.deleteAlert(id);
      loadDbState();
    } catch (err) {
      console.error('Delete alert error:', err);
    }
  };

  const handleConnectSupabase = async (url, key) => {
    try {
      const res = await weatherApi.connectSupabase(url, key);
      loadDbState();
      return res;
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const isCurrentSaved = favorites.some(f => {
    if (!weatherData?.location?.name) return false;
    const currentName = weatherData.location.name.toLowerCase().split(',')[0].trim();
    const favName = f.name.toLowerCase().split(',')[0].trim();
    return favName === currentName;
  });

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <div className="app-container">
        {/* Top Collapsible Navbar — now the primary navigation shell */}
        <Navbar
          onSelectLocation={handleSelectLocation}
          currentCity={weatherData?.location?.name}
          unit={unit}
          onToggleUnit={toggleUnit}
          onToggleFavorites={() => setShowFavoritesManager(!showFavoritesManager)}
          cloudStatus={cloudStatus}
          isRealData={weatherData?.isRealData}
          activeView={activeView}
          setActiveView={setActiveView}
        />

        {/* Cloud DB & Alert Manager Drawer Overlay */}
        {showFavoritesManager && (
          <FavoritesManager
            favorites={favorites}
            alerts={alerts}
            searchHistory={searchHistory}
            cloudStatus={cloudStatus}
            onSelectFavorite={handleSelectLocation}
            onRemoveFavorite={handleRemoveFavorite}
            onAddAlert={handleAddAlert}
            onToggleAlert={handleToggleAlert}
            onDeleteAlert={handleDeleteAlert}
            onConnectSupabase={handleConnectSupabase}
            onClose={() => setShowFavoritesManager(false)}
          />
        )}

        {/* Loading Spinner */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '55vh', gap: '1rem' }}>
            <RefreshCw style={{ width: '38px', height: '38px', color: 'var(--accent-gold)', animation: 'spinSlow 1.2s linear infinite' }} />
            <p style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.9rem' }}>Locating Position & Streaming Live Open-Meteo Weather...</p>
          </div>
        ) : weatherData ? (
          <main style={{ flex: 1 }}>
            {/* Save Toast Message */}
            {saveMsg && (
              <div style={{
                position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 999,
                background: 'rgba(16,185,129,0.92)', color: 'white',
                padding: '0.65rem 1.25rem', borderRadius: '10px',
                fontWeight: 700, fontSize: '0.88rem',
                boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
                border: '1px solid rgba(255,255,255,0.2)'
              }}>
                {saveMsg}
              </div>
            )}

            {/* View Switcher Routing */}
            {activeView === 'dashboard' && (
              <>
                <WeatherHero
                  data={weatherData}
                  unit={unit}
                  convertTemp={convertTemp}
                  onSaveFavorite={handleSaveFavorite}
                  isSaved={isCurrentSaved}
                />
                <div className="dashboard-grid">
                  <div className="col-span-8">
                    <WeatherCharts
                      hourlyData={weatherData.hourly}
                      dailyData={weatherData.daily}
                      predictions={weatherData.predictions}
                      unit={unit}
                      convertTemp={convertTemp}
                    />
                  </div>
                  <div className="col-span-4" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <SmartInsights predictions={weatherData.predictions} />
                    <WeatherRadar location={weatherData.location} />
                  </div>
                </div>
              </>
            )}

            {activeView === 'analytics' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <WeatherHero
                  data={weatherData}
                  unit={unit}
                  convertTemp={convertTemp}
                  onSaveFavorite={handleSaveFavorite}
                  isSaved={isCurrentSaved}
                />
                <WeatherCharts
                  hourlyData={weatherData.hourly}
                  dailyData={weatherData.daily}
                  predictions={weatherData.predictions}
                  unit={unit}
                  convertTemp={convertTemp}
                />
              </div>
            )}

            {activeView === 'insights' && (
              <div className="dashboard-grid">
                <div className="col-span-6">
                  <SmartInsights predictions={weatherData.predictions} />
                </div>
                <div className="col-span-6">
                  <WeatherRadar location={weatherData.location} />
                </div>
              </div>
            )}

            {activeView === 'radar' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <WeatherRadar location={weatherData.location} />
                <WeatherHero
                  data={weatherData}
                  unit={unit}
                  convertTemp={convertTemp}
                  onSaveFavorite={handleSaveFavorite}
                  isSaved={isCurrentSaved}
                />
              </div>
            )}
          </main>
        ) : (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)' }}>
            <CloudOff style={{ width: '44px', height: '44px', margin: '0 auto 1rem', color: '#ef4444' }} />
            <h3>Weather Data Unavailable</h3>
            <p style={{ fontSize: '0.85rem' }}>Failed to load API data. Please verify your connection.</p>
          </div>
        )}

        {/* Footer */}
        <footer style={{ marginTop: '2.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.78rem', padding: '1.25rem 0', borderTop: '1px solid rgba(30,41,59,0.1)' }}>
          <p>AeroPulse PRO • Smart Weather Engine • Open-Meteo API + Supabase PostgreSQL Cloud</p>
        </footer>
      </div>
    </div>
  );
}
