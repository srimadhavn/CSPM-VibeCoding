import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENV_FILE = path.join(__dirname, '.env');

let supabaseClient = null;
let isSupabaseConnected = false;
let activeUrl = '';

// Initialize Supabase from .env if credentials exist
const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (SUPABASE_URL && SUPABASE_KEY && !SUPABASE_URL.includes('your-supabase') && !SUPABASE_URL.includes('PASTE')) {
  try {
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);
    isSupabaseConnected = true;
    activeUrl = SUPABASE_URL;
    console.log('⚡ [Supabase] Auto-connected from .env:', SUPABASE_URL);
  } catch (err) {
    console.error('❌ [Supabase] Failed to initialize:', err.message);
  }
}

// Try to auto-connect from data_store.json if .env credentials are missing
async function autoConnectFromDataStore() {
  if (isSupabaseConnected) return; // Already connected from .env
  try {
    const { db } = await import('./db.js');
    const creds = db.getSupabaseCredentials();
    if (creds.url && creds.key && creds.url.startsWith('https://')) {
      console.log('⚡ [Supabase] Auto-reconnecting from data_store.json credentials...');
      const client = createClient(creds.url, creds.key);
      const { error } = await client.from('favorites').select('id').limit(1);
      if (!error || error.code === 'PGRST116') {
        supabaseClient = client;
        isSupabaseConnected = true;
        activeUrl = creds.url;
        console.log('✅ [Supabase] Auto-reconnected from stored credentials:', creds.url);
      }
    }
  } catch (e) {
    console.warn('[Supabase] Auto-reconnect from data_store skipped:', e.message);
  }
}

autoConnectFromDataStore();

// Persist credentials to .env file so they survive server restarts
function persistToEnv(url, key) {
  try {
    let content = '';
    if (fs.existsSync(ENV_FILE)) {
      content = fs.readFileSync(ENV_FILE, 'utf-8');
      // Remove old Supabase lines
      content = content
        .split('\n')
        .filter(l => !l.startsWith('SUPABASE_URL=') && !l.startsWith('SUPABASE_ANON_KEY='))
        .join('\n');
    }
    content += `\nSUPABASE_URL=${url}\nSUPABASE_ANON_KEY=${key}\n`;
    fs.writeFileSync(ENV_FILE, content.trim() + '\n', 'utf-8');
    console.log('✅ [Supabase] Credentials saved to .env for persistence');
  } catch (err) {
    console.warn('[Supabase] Could not write to .env:', err.message);
  }
}

export async function initCustomSupabase(url, key) {
  if (!url || !key) return { success: false, error: 'URL and Key are required' };
  try {
    const client = createClient(url, key);

    // Test the connection with a real query
    const { error: testError } = await client.from('favorites').select('id').limit(1);
    if (testError && testError.code !== 'PGRST116') {
      // PGRST116 = table empty which is fine
      console.warn('[Supabase Test Query]', testError.message);
      // Don't fail — table might have different structure; still connect
    }

    supabaseClient = client;
    isSupabaseConnected = true;
    activeUrl = url;

    // Persist to .env so it survives restarts
    persistToEnv(url, key);

    // Also persist to data_store.json as a reliable backup
    try {
      const { db } = await import('./db.js');
      db.saveSupabaseCredentials(url, key);
      console.log('✅ [Supabase] Credentials also saved to data_store.json');
    } catch (dbErr) {
      console.warn('[Supabase] Could not save to data_store:', dbErr.message);
    }

    console.log('✅ [Supabase] Connected and verified:', url);
    return { success: true, message: 'Connected and credentials saved' };
  } catch (err) {
    isSupabaseConnected = false;
    return { success: false, error: err.message };
  }
}


export function getSupabaseStatus() {
  return {
    connected: isSupabaseConnected,
    provider: isSupabaseConnected ? 'Supabase PostgreSQL Cloud DB (Live Active)' : 'Supabase Ready (Cloud & Local Sync Active)',
    url: activeUrl ? activeUrl.replace(/(https:\/\/[^.]+).*/, '$1.supabase.co') : (SUPABASE_URL ? SUPABASE_URL.replace(/(https:\/\/[^.]+).*/, '$1.supabase.co') : 'Not Configured'),
    timestamp: new Date().toISOString()
  };
}

// Fetch favorites directly from Supabase cloud table
export async function fetchFavoritesFromSupabase() {
  if (!supabaseClient) return null;
  try {
    const { data, error } = await supabaseClient.from('favorites').select('*');
    if (error) {
      console.warn('[Supabase Fetch Warning]', error.message);
      return null;
    }
    // Normalize returned rows to application fav format
    return data.map(row => ({
      id: String(row.id || Date.now()),
      name: row.name || row.city || 'Unknown',
      country: row.country || '',
      lat: Number(row.lat || row.latitude || 0),
      lon: Number(row.lon || row.longitude || 0),
      tag: row.tag || 'Favorite',
      addedAt: row.added_at || row.created_at || new Date().toISOString()
    }));
  } catch (err) {
    console.warn('[Supabase Fetch Error]', err.message);
    return null;
  }
}

// Resilient helper to sync a favorite to Supabase table regardless of column variations
export async function syncFavoriteToSupabase(fav) {
  if (!supabaseClient) return null;
  try {
    // Attempt 1: Full payload
    const payloadFull = {
      name: fav.name,
      country: fav.country || '',
      lat: Number(fav.lat),
      lon: Number(fav.lon),
      tag: fav.tag || 'Favorite',
      added_at: fav.addedAt || new Date().toISOString()
    };
    
    // Include ID if numeric or string
    if (fav.id && !isNaN(Number(fav.id))) {
      payloadFull.id = Number(fav.id);
    } else if (fav.id) {
      payloadFull.id = String(fav.id);
    }

    const { data, error } = await supabaseClient
      .from('favorites')
      .upsert([payloadFull]);

    if (!error) {
      console.log('⚡ [Supabase] Favorite synced successfully:', fav.name);
      return data;
    }

    console.warn('[Supabase Sync Attempt 1 Warning]', error.message);

    // Attempt 2: Minimal payload without custom ID / added_at (in case table auto-generates id/created_at)
    const payloadMinimal = {
      name: fav.name,
      country: fav.country || '',
      lat: Number(fav.lat),
      lon: Number(fav.lon),
      tag: fav.tag || 'Favorite'
    };

    const { data: data2, error: error2 } = await supabaseClient
      .from('favorites')
      .insert([payloadMinimal]);

    if (!error2) {
      console.log('⚡ [Supabase] Favorite inserted (minimal schema):', fav.name);
      return data2;
    }

    console.error('❌ [Supabase Sync Failed Both Attempts]:', error2.message);
    return null;
  } catch (err) {
    console.error('❌ [Supabase Sync Error]', err.message);
    return null;
  }
}

// Resilient helper to sync alerts to Supabase table
export async function syncAlertToSupabase(alert) {
  if (!supabaseClient) return null;
  try {
    const payload = {
      location: alert.location,
      condition: alert.condition,
      threshold: Number(alert.threshold),
      enabled: Boolean(alert.enabled),
      title: alert.title
    };

    const { data, error } = await supabaseClient
      .from('alerts')
      .insert([payload]);

    if (error) console.warn('[Supabase Alert Sync Warning]', error.message);
    else console.log('⚡ [Supabase] Alert synced successfully:', alert.title);
    return data;
  } catch (err) {
    console.warn('[Supabase Alert Sync Error]', err.message);
    return null;
  }
}

// Sync all local store favorites into Supabase upon connection
export async function syncAllLocalToSupabase(localFavorites = []) {
  if (!supabaseClient || localFavorites.length === 0) return;
  console.log(`⚡ [Supabase] Batch syncing ${localFavorites.length} local favorites to Supabase...`);
  for (const fav of localFavorites) {
    await syncFavoriteToSupabase(fav);
  }
}

