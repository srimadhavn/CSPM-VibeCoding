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

  // Cloud DB states
  const [favorites, setFavorites] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [cloudStatus, setCloudStatus] = useState(null);

  // Initial Load (New York default)
  useEffect(() => {
    fetchWeather(40.7128, -74.0060, 'New York');
    loadDbState();
  }, []);

  const loadDbState = async () => {
    try {
      const [favRes, alertRes, cloudRes] = await Promise.all([
        weatherApi.getFavorites(),
        weatherApi.getAlerts(),
        weatherApi.getCloudStatus()
      ]);
      if (favRes.success) setFavorites(favRes.favorites);
      if (alertRes.success) setAlerts(alertRes.alerts);
      if (cloudRes.success) setCloudStatus(cloudRes.cloud);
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
    try {
      await weatherApi.addFavorite({ name, lat, lon, tag: 'Favorite' });
      loadDbState();
    } catch (err) {
      console.error('Save favorite error:', err);
    }
  };

  const handleRemoveFavorite = async (id) => {
    try {
      await weatherApi.removeFavorite(id);
      loadDbState();
    } catch (err) {
      console.error('Remove favorite error:', err);
    }
  };

  const handleAddAlert = async (alertData) => {
    try {
      await weatherApi.addAlert(alertData);
      loadDbState();
    } catch (err) {
      console.error('Add alert error:', err);
    }
  };

  const handleToggleAlert = async (id) => {
    try {
      await weatherApi.toggleAlert(id);
      loadDbState();
    } catch (err) {
      console.error('Toggle alert error:', err);
    }
  };

  const handleDeleteAlert = async (id) => {
    try {
      await weatherApi.deleteAlert(id);
      loadDbState();
    } catch (err) {
      console.error('Delete alert error:', err);
    }
  };

  const isCurrentSaved = favorites.some(
    f => weatherData?.location?.name && f.name.toLowerCase().includes(weatherData.location.name.toLowerCase())
  );

  return (
    <div className="app-container">
      {/* Header Bar */}
      <Navbar
        onSelectLocation={handleSelectLocation}
        currentCity={weatherData?.location?.name}
        unit={unit}
        onToggleUnit={toggleUnit}
        onToggleFavorites={() => setShowFavoritesManager(!showFavoritesManager)}
        cloudStatus={cloudStatus}
      />

      {/* Cloud DB & Alert Manager Overlay */}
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
          onClose={() => setShowFavoritesManager(false)}
        />
      )}

      {/* Loading Indicator */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem' }}>
          <RefreshCw style={{ width: '40px', height: '40px', color: 'var(--accent-cyan)', animation: 'spinSlow 1.5s linear infinite' }} />
          <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Fetching Real-Time Weather & Running AI Prediction Engine...</p>
        </div>
      ) : weatherData ? (
        <>
          {/* Main Weather Hero Display */}
          <WeatherHero
            data={weatherData}
            unit={unit}
            convertTemp={convertTemp}
            onSaveFavorite={handleSaveFavorite}
            isSaved={isCurrentSaved}
          />

          {/* Grid Layout for Analytics & Insights */}
          <div className="dashboard-grid">
            {/* Left Column: Visual Analytics & Charts */}
            <div className="col-span-8">
              <WeatherCharts
                hourlyData={weatherData.hourly}
                dailyData={weatherData.daily}
                predictions={weatherData.predictions}
                unit={unit}
                convertTemp={convertTemp}
              />
            </div>

            {/* Right Column: AI Smart Predictions & Interactive Radar */}
            <div className="col-span-4" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <SmartInsights predictions={weatherData.predictions} />
              <WeatherRadar location={weatherData.location} />
            </div>
          </div>
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)' }}>
          <CloudOff style={{ width: '48px', height: '48px', margin: '0 auto 1rem', color: '#ef4444' }} />
          <h3>Weather Data Unavailable</h3>
          <p>Failed to load API data. Please verify your connection.</p>
        </div>
      )}

      {/* Footer */}
      <footer style={{ marginTop: '3rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', padding: '1.5rem 0', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <p>AeroPulse Smart Weather Prediction Dashboard MVP • Express REST API + Cloud DB Abstraction + Open-Meteo Integration</p>
      </footer>
    </div>
  );
}
