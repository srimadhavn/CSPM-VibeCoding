import express from 'express';
import axios from 'axios';
import { generateSmartPredictions } from '../services/predictionEngine.js';
import { db } from '../db.js';

const router = express.Router();

// WMO Weather Code Mapping
function getWmoDescription(code) {
  const map = {
    0: { label: 'Clear Sky', icon: 'sun' },
    1: { label: 'Mainly Clear', icon: 'sun' },
    2: { label: 'Partly Cloudy', icon: 'cloud-sun' },
    3: { label: 'Overcast', icon: 'cloud' },
    45: { label: 'Foggy', icon: 'cloud-fog' },
    48: { label: 'Depositing Rime Fog', icon: 'cloud-fog' },
    51: { label: 'Light Drizzle', icon: 'cloud-drizzle' },
    53: { label: 'Moderate Drizzle', icon: 'cloud-drizzle' },
    55: { label: 'Dense Drizzle', icon: 'cloud-drizzle' },
    61: { label: 'Slight Rain', icon: 'cloud-rain' },
    63: { label: 'Moderate Rain', icon: 'cloud-rain' },
    65: { label: 'Heavy Rain', icon: 'cloud-rain-heavy' },
    71: { label: 'Slight Snow Fall', icon: 'snowflake' },
    73: { label: 'Moderate Snow Fall', icon: 'snowflake' },
    75: { label: 'Heavy Snow Fall', icon: 'snowflake' },
    80: { label: 'Slight Rain Showers', icon: 'cloud-rain' },
    81: { label: 'Moderate Rain Showers', icon: 'cloud-rain' },
    82: { label: 'Violent Rain Showers', icon: 'cloud-lightning' },
    95: { label: 'Thunderstorm', icon: 'zap' },
    96: { label: 'Thunderstorm with Hail', icon: 'zap' }
  };
  return map[code] || { label: 'Variable Conditions', icon: 'cloud' };
}

// 1. Search Geocoding API Endpoint (Real Open-Meteo Geocoding)
router.get('/search', async (req, res) => {
  const query = req.query.q;
  if (!query || query.trim().length === 0) {
    return res.json({ results: [] });
  }

  try {
    db.addHistory(query);
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
    const response = await axios.get(geoUrl, { timeout: 6000 });

    if (response.data && response.data.results) {
      const formatted = response.data.results.map(item => ({
        name: item.name,
        country: item.country || '',
        admin1: item.admin1 || '',
        lat: item.latitude,
        lon: item.longitude,
        countryCode: item.country_code || '',
        timezone: item.timezone || 'UTC'
      }));
      return res.json({
        success: true,
        apiSource: 'Real Open-Meteo Geocoding Service',
        results: formatted
      });
    }
    return res.json({ results: [] });
  } catch (err) {
    console.error('Geocoding search error:', err.message);
    return res.json({
      results: [
        { name: query, country: 'Search Match', lat: 40.7128, lon: -74.006 }
      ]
    });
  }
});

// 2. Real Weather & Prediction Data Endpoint (Real Open-Meteo Live API)
router.get('/data', async (req, res) => {
  let { lat, lon, city } = req.query;

  // Defaults to New York if no coordinates provided
  if (!lat || !lon) {
    lat = 40.7128;
    lon = -74.0060;
    city = city || 'New York';
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation_probability,surface_pressure,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_sum,wind_speed_10m_max&timezone=auto`;
    const response = await axios.get(url, { timeout: 8000 });
    const raw = response.data;

    const currentRaw = raw.current_weather || {};
    const wmoInfo = getWmoDescription(currentRaw.weathercode || 0);

    const hourlyTimes = raw.hourly?.time || [];
    const hourlyTemps = raw.hourly?.temperature_2m || [];
    const hourlyHumidities = raw.hourly?.relative_humidity_2m || [];
    const hourlyPrecipProb = raw.hourly?.precipitation_probability || [];
    const hourlyPressure = raw.hourly?.surface_pressure || [];
    const hourlyUV = raw.hourly?.uv_index || [];

    const currentHumidity = hourlyHumidities[0] || 60;
    const currentPressure = hourlyPressure[0] ? Math.round(hourlyPressure[0]) : 1013;
    const currentUV = hourlyUV[0] ? Number(hourlyUV[0].toFixed(1)) : 4.2;

    const formattedCurrent = {
      city: city || 'Selected Location',
      temperature: Math.round(currentRaw.temperature),
      feelsLike: Math.round(currentRaw.temperature + (currentHumidity > 70 ? 2 : -1)),
      windspeed: Math.round(currentRaw.windspeed),
      winddirection: currentRaw.winddirection || 0,
      weathercode: currentRaw.weathercode || 0,
      condition: wmoInfo.label,
      icon: wmoInfo.icon,
      humidity: currentHumidity,
      pressure: currentPressure,
      uvIndex: currentUV,
      timestamp: currentRaw.time || new Date().toISOString()
    };

    // Formatted 24-hour forecast
    const hourlyForecast = [];
    const limit = Math.min(24, hourlyTimes.length);
    for (let i = 0; i < limit; i++) {
      const dateObj = new Date(hourlyTimes[i]);
      const hourStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      hourlyForecast.push({
        time: hourlyTimes[i],
        displayTime: hourStr,
        temp: Math.round(hourlyTemps[i]),
        humidity: hourlyHumidities[i] || 50,
        precipProb: hourlyPrecipProb[i] || 0,
        uvIndex: hourlyUV[i] || 0
      });
    }

    // Formatted 7-day forecast
    const dailyTimes = raw.daily?.time || [];
    const dailyMax = raw.daily?.temperature_2m_max || [];
    const dailyMin = raw.daily?.temperature_2m_min || [];
    const dailyCode = raw.daily?.weather_code || [];
    const dailyPrecip = raw.daily?.precipitation_sum || [];
    const dailyUV = raw.daily?.uv_index_max || [];

    const dailyForecast = [];
    for (let i = 0; i < dailyTimes.length; i++) {
      const dDate = new Date(dailyTimes[i]);
      const dayName = i === 0 ? 'Today' : dDate.toLocaleDateString([], { weekday: 'short' });
      const wInfo = getWmoDescription(dailyCode[i] || 0);

      dailyForecast.push({
        date: dailyTimes[i],
        dayName,
        tempMax: Math.round(dailyMax[i]),
        tempMin: Math.round(dailyMin[i]),
        weathercode: dailyCode[i] || 0,
        condition: wInfo.label,
        icon: wInfo.icon,
        precipSum: dailyPrecip[i] || 0,
        uvMax: dailyUV[i] || 0
      });
    }

    // Run Smart Prediction Engine
    const predictions = generateSmartPredictions(formattedCurrent, hourlyForecast, dailyForecast);

    return res.json({
      success: true,
      isRealData: true,
      apiProvider: 'Real Open-Meteo Global Weather API (ECMWF & GFS Live Feeds)',
      dataSourceUrl: 'https://open-meteo.com/',
      location: {
        name: city || 'Selected Location',
        lat: Number(lat),
        lon: Number(lon),
        elevation: raw.elevation || 0,
        timezone: raw.timezone || 'Auto'
      },
      current: formattedCurrent,
      hourly: hourlyForecast,
      daily: dailyForecast,
      predictions
    });
  } catch (err) {
    console.error('Error fetching weather data from Open-Meteo API:', err.message);
    const mockCurrent = {
      city: city || 'New York',
      temperature: 22,
      feelsLike: 23,
      windspeed: 12,
      winddirection: 180,
      weathercode: 1,
      condition: 'Partly Cloudy',
      icon: 'sun',
      humidity: 55,
      pressure: 1015,
      uvIndex: 5.4,
      timestamp: new Date().toISOString()
    };
    const mockHourly = Array.from({ length: 24 }).map((_, i) => ({
      time: new Date(Date.now() + i * 3600000).toISOString(),
      displayTime: `${(i % 12 || 12)} ${i >= 12 ? 'PM' : 'AM'}`,
      temp: Math.round(20 + Math.sin(i / 3) * 5),
      humidity: Math.round(50 + Math.cos(i / 2) * 15),
      precipProb: Math.round(Math.max(0, Math.sin(i / 4) * 40)),
      uvIndex: i >= 8 && i <= 17 ? Math.round(Math.sin((i - 8) / 9 * Math.PI) * 7) : 0
    }));
    const mockDaily = ['Today', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => ({
      date: new Date(Date.now() + i * 86400000).toISOString(),
      dayName: d,
      tempMax: 24 + i % 3,
      tempMin: 15 + i % 2,
      weathercode: i % 2 === 0 ? 0 : 2,
      condition: i % 2 === 0 ? 'Clear Sky' : 'Partly Cloudy',
      icon: i % 2 === 0 ? 'sun' : 'cloud-sun',
      precipSum: i % 3 === 0 ? 1.2 : 0,
      uvMax: 6.5
    }));
    const predictions = generateSmartPredictions(mockCurrent, mockHourly, mockDaily);

    return res.json({
      success: true,
      isRealData: false,
      apiProvider: 'Fallback Engine (Offline Mode)',
      location: { name: city || 'New York', lat: Number(lat), lon: Number(lon) },
      current: mockCurrent,
      hourly: mockHourly,
      daily: mockDaily,
      predictions
    });
  }
});

export default router;
