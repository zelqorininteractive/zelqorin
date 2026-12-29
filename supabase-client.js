/* ==========================================================================
   ZELQORIN INTERACTIVE — Shared Supabase Client & CMS Data Helpers
   ========================================================================== */

(() => {
  'use strict';

  const SUPABASE_URL = 'https://kphizmixtclfbzxitufx.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_wdc7MkTt-tkQkWJ_oxxJ8w_PTFyCy5l';

  const client =
    window.supabase && typeof window.supabase.createClient === 'function'
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
      : null;

  function rowToGame(row) {
    return {
      id: row.id,
      title: row.title || '',
      kicker: row.kicker || 'ZELQORIN ORIGINAL',
      tagline: row.tagline || '',
      status: row.status || 'AVAILABLE NOW',
      description: row.description || '',
      platforms: row.platforms || 'Windows / Android / Browser',
      playUrl: row.play_url || '',
      trailerUrl: row.trailer_url || '',
      cover: row.cover || 'assets/choco-run.jpg',
      sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
    };
  }

  function gameToRow(game, sortOrder = 0) {
    return {
      id: game.id,
      title: game.title,
      kicker: game.kicker || 'ZELQORIN ORIGINAL',
      tagline: game.tagline || '',
      status: game.status || 'AVAILABLE NOW',
      description: game.description || '',
      platforms: game.platforms || 'Windows / Android / Browser',
      play_url: game.playUrl || '',
      trailer_url: game.trailerUrl || '',
      cover: game.cover || 'assets/choco-run.jpg',
      sort_order: typeof game.sortOrder === 'number' ? game.sortOrder : sortOrder,
    };
  }

  function rowToAnnouncement(row) {
    return {
      id: row.id,
      title: row.title || '',
      tag: row.tag || 'RELEASE',
      body: row.body || '',
      published: Boolean(row.published),
      ts: row.created_at ? Date.parse(row.created_at) : Date.now(),
    };
  }

  async function fetchPublicCMS() {
    if (!client) return null;

    const [gamesRes, annRes, settingsRes] = await Promise.all([
      client.from('games').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
      client.from('announcements').select('*').order('created_at', { ascending: false }),
      client.from('site_settings').select('key, value'),
    ]);

    const result = {};

    if (!gamesRes.error && Array.isArray(gamesRes.data)) {
      result.games = gamesRes.data.map(rowToGame);
    }

    if (!annRes.error && Array.isArray(annRes.data)) {
      result.announcements = annRes.data.map(rowToAnnouncement);
    }

    if (!settingsRes.error && Array.isArray(settingsRes.data)) {
      for (const row of settingsRes.data) {
        if (row.key === 'sections' && row.value) result.sections = row.value;
        if (row.key === 'socials' && row.value) result.socials = row.value;
      }
    }

    return {
      ...result,
      errors: [gamesRes.error, annRes.error, settingsRes.error].filter(Boolean),
    };
  }

  window.zelqorinSupabase = {
    url: SUPABASE_URL,
    client,
    rowToGame,
    gameToRow,
    rowToAnnouncement,
    fetchPublicCMS,
  };
})();
