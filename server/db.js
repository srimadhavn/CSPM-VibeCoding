import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'data_store.json');

// Default initial state
const defaultData = {
  favorites: [
    { id: '1', name: 'New York', country: 'United States', lat: 40.7128, lon: -74.0060, tag: 'Work', addedAt: new Date().toISOString() },
    { id: '2', name: 'London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278, tag: 'Vacation', addedAt: new Date().toISOString() },
    { id: '3', name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, tag: 'Family', addedAt: new Date().toISOString() }
  ],
  alerts: [
    { id: 'a1', location: 'New York', condition: 'temp_above', threshold: 30, enabled: true, title: 'Heat Warning > 30°C' },
    { id: 'a2', location: 'Global', condition: 'rain_above', threshold: 75, enabled: true, title: 'High Precipitation Risk > 75%' }
  ],
  searchHistory: [
    { id: 'h1', query: 'Paris', timestamp: new Date(Date.now() - 3600000).toISOString() },
    { id: 'h2', query: 'Sydney', timestamp: new Date(Date.now() - 7200000).toISOString() }
  ],
  cloudSync: {
    status: 'connected',
    provider: 'Supabase / Cloud DB (Simulated)',
    lastSynced: new Date().toISOString(),
    recordCount: 5
  },
  supabase_credentials: {
    url: '',
    key: ''
  }
};

class Database {
  constructor() {
    this.init();
  }

  init() {
    if (!fs.existsSync(DB_FILE)) {
      this.write(defaultData);
    }
  }

  read() {
    try {
      if (!fs.existsSync(DB_FILE)) return defaultData;
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      console.error('Error reading database file:', err);
      return defaultData;
    }
  }

  write(data) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
      return true;
    } catch (err) {
      console.error('Error writing to database file:', err);
      return false;
    }
  }

  // Favorites CRUD
  getFavorites() {
    return this.read().favorites || [];
  }

  addFavorite(fav) {
    const data = this.read();
    const existing = data.favorites.find(f => f.name.toLowerCase() === fav.name.toLowerCase());
    if (existing) return existing;

    const newFav = {
      id: Date.now().toString(),
      name: fav.name,
      country: fav.country || '',
      lat: fav.lat,
      lon: fav.lon,
      tag: fav.tag || 'General',
      addedAt: new Date().toISOString()
    };
    data.favorites.push(newFav);
    data.cloudSync.lastSynced = new Date().toISOString();
    data.cloudSync.recordCount = data.favorites.length + data.alerts.length;
    this.write(data);
    return newFav;
  }

  removeFavorite(id) {
    const data = this.read();
    data.favorites = data.favorites.filter(f => f.id !== id);
    data.cloudSync.lastSynced = new Date().toISOString();
    this.write(data);
    return true;
  }

  // Alerts CRUD
  getAlerts() {
    return this.read().alerts || [];
  }

  addAlert(alert) {
    const data = this.read();
    const newAlert = {
      id: 'a_' + Date.now(),
      location: alert.location || 'Global',
      condition: alert.condition || 'temp_above',
      threshold: Number(alert.threshold) || 30,
      enabled: true,
      title: alert.title || `Alert when ${alert.condition} ${alert.threshold}`
    };
    data.alerts.push(newAlert);
    this.write(data);
    return newAlert;
  }

  toggleAlert(id) {
    const data = this.read();
    const alert = data.alerts.find(a => a.id === id);
    if (alert) {
      alert.enabled = !alert.enabled;
      this.write(data);
    }
    return alert;
  }

  deleteAlert(id) {
    const data = this.read();
    data.alerts = data.alerts.filter(a => a.id !== id);
    this.write(data);
    return true;
  }

  // History Log
  addHistory(query) {
    if (!query) return;
    const data = this.read();
    data.searchHistory.unshift({
      id: 'h_' + Date.now(),
      query,
      timestamp: new Date().toISOString()
    });
    // Keep max 15
    data.searchHistory = data.searchHistory.slice(0, 15);
    this.write(data);
  }

  getHistory() {
    return this.read().searchHistory || [];
  }

  // Cloud Sync Info
  getCloudStatus() {
    const data = this.read();
    return {
      ...data.cloudSync,
      totalFavorites: data.favorites.length,
      totalAlerts: data.alerts.length
    };
  }

  // Supabase Credential Persistence (backup in addition to .env)
  saveSupabaseCredentials(url, key) {
    const data = this.read();
    data.supabase_credentials = { url, key };
    this.write(data);
  }

  getSupabaseCredentials() {
    const data = this.read();
    return data.supabase_credentials || { url: '', key: '' };
  }
}

export const db = new Database();
