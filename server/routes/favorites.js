import express from 'express';
import { db } from '../db.js';
import { getSupabaseStatus, initCustomSupabase, syncFavoriteToSupabase, syncAlertToSupabase, fetchFavoritesFromSupabase, syncAllLocalToSupabase } from '../supabase.js';

const router = express.Router();

// Favorites API
router.get('/favorites', async (req, res) => {
  let supaFavs = await fetchFavoritesFromSupabase();
  if (supaFavs && supaFavs.length > 0) {
    return res.json({ success: true, favorites: supaFavs, source: 'supabase' });
  }
  res.json({ success: true, favorites: db.getFavorites(), source: 'local' });
});

router.post('/favorites', async (req, res) => {
  const { name, country, lat, lon, tag } = req.body;
  if (!name || lat === undefined || lon === undefined) {
    return res.status(400).json({ success: false, error: 'Missing name or coordinates' });
  }
  const fav = db.addFavorite({ name, country, lat, lon, tag });
  await syncFavoriteToSupabase(fav);
  res.json({ success: true, favorite: fav });
});

router.delete('/favorites/:id', (req, res) => {
  const { id } = req.params;
  db.removeFavorite(id);
  res.json({ success: true });
});

// Weather Alerts API
router.get('/alerts', (req, res) => {
  res.json({ success: true, alerts: db.getAlerts() });
});

router.post('/alerts', async (req, res) => {
  const { location, condition, threshold, title } = req.body;
  const alert = db.addAlert({ location, condition, threshold, title });
  await syncAlertToSupabase(alert);
  res.json({ success: true, alert });
});

router.patch('/alerts/:id/toggle', (req, res) => {
  const { id } = req.params;
  const alert = db.toggleAlert(id);
  res.json({ success: true, alert });
});

router.delete('/alerts/:id', (req, res) => {
  const { id } = req.params;
  db.deleteAlert(id);
  res.json({ success: true });
});

// Search History API
router.get('/history', (req, res) => {
  res.json({ success: true, history: db.getHistory() });
});

// Cloud Sync & Supabase Status API
router.get('/cloud-status', (req, res) => {
  const localCloud = db.getCloudStatus();
  const supabaseInfo = getSupabaseStatus();
  res.json({
    success: true,
    cloud: {
      ...localCloud,
      supabase: supabaseInfo
    }
  });
});

// Connect custom Supabase URL & Key from UI
router.post('/supabase/connect', async (req, res) => {
  const { url, key } = req.body;
  if (!url || !key) {
    return res.status(400).json({ success: false, error: 'URL and Key are required' });
  }
  const result = await initCustomSupabase(url, key);
  if (result.success) {
    // Automatically push all existing local favorites into Supabase
    const localFavs = db.getFavorites();
    await syncAllLocalToSupabase(localFavs);
    res.json({ success: true, status: getSupabaseStatus(), message: result.message });
  } else {
    res.status(400).json({ success: false, error: result.error });
  }
});

// Direct Supabase fetch — returns raw favorites from Supabase table
router.get('/supabase/refresh', async (req, res) => {
  const supaFavs = await fetchFavoritesFromSupabase();
  const status = getSupabaseStatus();
  if (supaFavs !== null) {
    res.json({ success: true, favorites: supaFavs, connected: status.connected, count: supaFavs.length });
  } else {
    res.json({ success: false, favorites: [], connected: status.connected, message: 'Supabase not connected or table empty' });
  }
});

export default router;
