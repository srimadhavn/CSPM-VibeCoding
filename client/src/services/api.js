import axios from 'axios';

const API_BASE = '/api';

export const weatherApi = {
  // Search geocoding
  searchCities: async (query) => {
    const res = await axios.get(`${API_BASE}/weather/search?q=${encodeURIComponent(query)}`);
    return res.data;
  },

  // Main weather & prediction data
  getWeatherData: async (lat, lon, city) => {
    let url = `${API_BASE}/weather/data`;
    const params = [];
    if (lat !== undefined && lon !== undefined) {
      params.push(`lat=${lat}&lon=${lon}`);
    }
    if (city) {
      params.push(`city=${encodeURIComponent(city)}`);
    }
    if (params.length) url += `?${params.join('&')}`;

    const res = await axios.get(url);
    return res.data;
  },

  // Database Favorites
  getFavorites: async () => {
    const res = await axios.get(`${API_BASE}/favorites`);
    return res.data;
  },

  addFavorite: async (fav) => {
    const res = await axios.post(`${API_BASE}/favorites`, fav);
    return res.data;
  },

  removeFavorite: async (id) => {
    const res = await axios.delete(`${API_BASE}/favorites/${id}`);
    return res.data;
  },

  // Database Weather Alerts
  getAlerts: async () => {
    const res = await axios.get(`${API_BASE}/alerts`);
    return res.data;
  },

  addAlert: async (alertData) => {
    const res = await axios.post(`${API_BASE}/alerts`, alertData);
    return res.data;
  },

  toggleAlert: async (id) => {
    const res = await axios.patch(`${API_BASE}/alerts/${id}/toggle`);
    return res.data;
  },

  deleteAlert: async (id) => {
    const res = await axios.delete(`${API_BASE}/alerts/${id}`);
    return res.data;
  },

  // Cloud DB status & Supabase Connect
  getCloudStatus: async () => {
    const res = await axios.get(`${API_BASE}/cloud-status`);
    return res.data;
  },

  connectSupabase: async (url, key) => {
    const res = await axios.post(`${API_BASE}/supabase/connect`, { url, key });
    return res.data;
  },

  refreshSupabaseFavorites: async () => {
    const res = await axios.get(`${API_BASE}/supabase/refresh`);
    return res.data;
  }
};
