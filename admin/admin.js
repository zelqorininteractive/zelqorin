/* ==========================================================================
   ZELQORIN INTERACTIVE — /admin Auth Gate, Analytics, CMS & Management
   ========================================================================== */

(() => {
  'use strict';

  const AUTHORIZED_EMAIL = 'kohproshmir@gmail.com';
  const TELEMETRY_KEY = 'zelqorin_analytics_v1';
  const CMS_KEY = 'zelqorin_cms_v1';
  const sb = window.zelqorinSupabase?.client || null;
  const sbHelpers = window.zelqorinSupabase || null;
  let cmsLoadedFromCloud = false;

  const authGate = document.getElementById('auth-gate');
  const dashboardShell = document.getElementById('dashboard-shell');
  const emailForm = document.getElementById('email-step-form');
  const passwordForm = document.getElementById('password-step-form');
  const emailInput = document.getElementById('admin-email-input');
  const passwordInput = document.getElementById('admin-password-input');
  const emailError = document.getElementById('email-error');
  const passwordError = document.getElementById('password-error');
  const authTitle = document.getElementById('auth-title');
  const authSubtitle = document.getElementById('auth-subtitle');
  const toastEl = document.getElementById('toast');
  const cursorGlow = document.getElementById('cursor-glow');

  let toastTimer = null;
  let msgFilter = 'all';
  let appFilter = 'all';

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2800);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  document.addEventListener('pointermove', (e) => {
    if (!document.body.classList.contains('has-pointer')) {
      document.body.classList.add('has-pointer');
    }
    if (cursorGlow) {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }
  });

  /* ------------------------------------------------------------------------
     1. DEFAULT CMS & WEBSITE MANAGEMENT DATA
     ------------------------------------------------------------------------ */

  const DEFAULT_CMS = {
    games: [
      {
        id: 'choco-run',
        title: 'CHOCO RUN',
        kicker: 'ZELQORIN ORIGINAL',
        tagline: '2D sweet adventure platformer.',
        status: 'AVAILABLE NOW',
        description:
          'Guide Choco through challenging obstacles, jump across platforms, collect chocolate coins, avoid enemies, and explore colourful worlds on an exciting adventure to reach the Choco Factory!',
        platforms: 'Windows / Android / Browser',
        playUrl: 'https://zelqorin.itch.io/choco-run-browser-pc',
        trailerUrl: 'https://youtu.be/F_3J5EJWbyc?si=91DFCeRfYGeFmqxj',
        cover: 'assets/choco-run.jpg',
      },
    ],
    screenshots: [
      {
        id: 'ss-choco-1',
        gameId: 'choco-run',
        caption: 'Choco Run — Rooftop Skate Key Art',
        src: '../assets/choco-run.jpg',
        publicSrc: 'assets/choco-run.jpg',
      },
    ],
    announcements: [
      {
        id: 'ann-1',
        title: 'Choco Run v1.2.4 Now Playable on Browser, Windows & Android',
        tag: 'RELEASE',
        body: 'Our debut 2D platformer is live on itch.io! Jump in instantly from your browser or download the standalone builds.',
        published: true,
        ts: Date.now() - 86400000,
      },
    ],
    sections: {
      heroEyebrow: 'INDEPENDENT GAME STUDIO',
      heroSubtitle:
        'An independent game studio driven by imagination, creativity and the desire to build memorable experiences.',
      aboutHeading: 'WE CREATE. YOU PLAY.',
      aboutLead: 'An independent vision. Endless possibilities.',
      philosophyCopy:
        'We believe in creative freedom, original ideas, and building experiences that players can enjoy and remember.',
      visionSignature: 'ZELQORIN INTERACTIVE.',
    },
    socials: {
      email: 'xpale475@gmail.com',
      itch: 'https://zelqorin.itch.io/',
      twitter: 'https://twitter.com/ZELQORIN1',
      twitterHandle: '@Zelqorin',
      youtube: 'https://youtube.com/@zelqorininteractive?si=UeHGqtXwWJwADtBa',
    },
    messages: [
      {
        id: 'msg-1',
        name: 'Tariq Mahmood',
        email: 'tariq.plays@example.com',
        subject: 'Choco Run Speedrun Feedback',
        body: 'Loved the double-jump timing on the factory rooftop stages! Will there be a leaderboard update?',
        status: 'unread',
        ts: Date.now() - 3600000 * 3,
      },
      {
        id: 'msg-2',
        name: 'Elena Vance',
        email: 'elena@indiespotlight.io',
        subject: 'Press Kit Request',
        body: 'We are featuring upcoming indie studios this month and would love to include Zelqorin Interactive.',
        status: 'resolved',
        ts: Date.now() - 86400000 * 2,
      },
    ],
    recruitmentConfig: {
      endpointUrl: '',
      sheetUrl: '',
      lastSyncedAt: 0,
      lastError: '',
    },
    recruitment: [
      {
        id: 'app-1',
        name: 'Hamza Raza',
        email: 'hamza.dev@example.com',
        role: '2D Gameplay Programmer',
        portfolio: 'https://github.com/hamzadev',
        status: 'NEW',
        ts: Date.now() - 3600000 * 8,
        isSample: true,
      },
      {
        id: 'app-2',
        name: 'Amina Noor',
        email: 'amina.art@example.com',
        role: 'Pixel & Vector Environment Artist',
        portfolio: 'https://artstation.com/aminanoor',
        status: 'SHORTLISTED',
        ts: Date.now() - 86400000 * 3,
        isSample: true,
      },
    ],
    activityLog: [
      { action: 'Admin Console initialized (Step 1–3 active)', ts: Date.now() - 60000 },
    ],
  };

  function loadCMS() {
    try {
      const raw = localStorage.getItem(CMS_KEY);
      if (!raw) {
        localStorage.setItem(CMS_KEY, JSON.stringify(DEFAULT_CMS));
        return structuredClone(DEFAULT_CMS);
      }
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_CMS),
        ...parsed,
        sections: { ...DEFAULT_CMS.sections, ...(parsed.sections || {}) },
        socials: { ...DEFAULT_CMS.socials, ...(parsed.socials || {}) },
        recruitmentConfig: { ...DEFAULT_CMS.recruitmentConfig, ...(parsed.recruitmentConfig || {}) },
      };
    } catch {
      return structuredClone(DEFAULT_CMS);
    }
  }

  function saveCMS(cms, activityMessage) {
    if (activityMessage) {
      cms.activityLog = Array.isArray(cms.activityLog) ? cms.activityLog : [];
      cms.activityLog.unshift({ action: activityMessage, ts: Date.now() });
      cms.activityLog = cms.activityLog.slice(0, 40);
    }
    try {
      localStorage.setItem(CMS_KEY, JSON.stringify(cms));
    } catch {
      showToast('Storage quota reached — try a smaller image.');
    }
  }

  async function syncCMSFromSupabase() {
    if (!sb || !sbHelpers) return false;
    try {
      const [gamesRes, annRes, settingsRes] = await Promise.all([
        sb.from('games').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
        sb.from('announcements').select('*').order('created_at', { ascending: false }),
        sb.from('site_settings').select('key, value'),
      ]);

      if (gamesRes.error) throw gamesRes.error;
      if (annRes.error) throw annRes.error;
      if (settingsRes.error) throw settingsRes.error;

      const cms = loadCMS();
      cms.games = Array.isArray(gamesRes.data) ? gamesRes.data.map(sbHelpers.rowToGame) : cms.games;
      cms.announcements = Array.isArray(annRes.data)
        ? annRes.data.map(sbHelpers.rowToAnnouncement)
        : cms.announcements;

      if (Array.isArray(settingsRes.data)) {
        for (const row of settingsRes.data) {
          if (row.key === 'sections' && row.value) {
            cms.sections = { ...DEFAULT_CMS.sections, ...row.value };
          }
          if (row.key === 'socials' && row.value) {
            cms.socials = { ...DEFAULT_CMS.socials, ...row.value };
          }
        }
      }

      saveCMS(cms);
      cmsLoadedFromCloud = true;
      return true;
    } catch (err) {
      console.error('Supabase CMS sync failed:', err);
      showToast(`Cloud sync error: ${err.message || 'Check Supabase connection.'}`);
      return false;
    }
  }

  /* ------------------------------------------------------------------------
     2. TWO-STEP AUTHENTICATION GATE (Supabase Auth)
     ------------------------------------------------------------------------ */

  function showEmailStep() {
    passwordForm.classList.add('is-hidden');
    emailForm.classList.remove('is-hidden');
    authTitle.textContent = 'Identity Verification';
    authSubtitle.textContent = 'Enter your authorized studio email to continue.';
    passwordError.textContent = '';
    passwordInput.value = '';
    emailInput.focus();
  }

  function showPasswordStep(email) {
    emailForm.classList.add('is-hidden');
    passwordForm.classList.remove('is-hidden');
    document.getElementById('verified-email-display').textContent = email;
    authTitle.textContent = 'Security Clearance';
    authSubtitle.textContent = 'Identity confirmed. Enter your Supabase admin password to unlock.';
    emailError.textContent = '';
    setTimeout(() => passwordInput.focus(), 60);
  }

  async function unlockDashboard(toastMsg = 'Welcome back to Zelqorin Admin.') {
    authGate.classList.add('is-hidden');
    dashboardShell.classList.remove('is-hidden');
    renderAll();
    const ok = await syncCMSFromSupabase();
    if (ok) renderAll();
    showToast(ok ? toastMsg : 'Signed in (offline cache shown).');
  }

  async function lockDashboard() {
    if (sb) {
      await sb.auth.signOut().catch(() => {});
    }
    dashboardShell.classList.add('is-hidden');
    authGate.classList.remove('is-hidden');
    showEmailStep();
  }

  emailForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = (emailInput.value || '').trim().toLowerCase();
    if (entered !== AUTHORIZED_EMAIL) {
      emailError.textContent = 'Wrong ID — this email is not authorized.';
      emailInput.focus();
      return;
    }
    showPasswordStep(AUTHORIZED_EMAIL);
  });

  passwordForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const enteredPass = passwordInput.value || '';
    if (!sb) {
      passwordError.textContent = 'Supabase client failed to load. Refresh the page.';
      return;
    }
    const submitBtn = passwordForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    passwordError.textContent = '';

    try {
      const { error } = await sb.auth.signInWithPassword({
        email: AUTHORIZED_EMAIL,
        password: enteredPass,
      });
      if (error) {
        passwordError.textContent = error.message || 'Incorrect password. Please try again.';
        passwordInput.focus();
        return;
      }
      const cms = loadCMS();
      saveCMS(cms, 'Admin signed in via Supabase Auth (kohproshmir@gmail.com)');
      await unlockDashboard('Signed in — synced with Supabase.');
    } catch (err) {
      passwordError.textContent = err.message || 'Sign-in failed. Please try again.';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  document.getElementById('change-id-btn')?.addEventListener('click', showEmailStep);
  document.getElementById('sign-out-btn')?.addEventListener('click', lockDashboard);

  /* ------------------------------------------------------------------------
     3. MODULE & SUB-TAB NAVIGATION
     ------------------------------------------------------------------------ */

  const sidebarItems = document.querySelectorAll('[data-module]');
  const modules = {
    content: document.getElementById('module-content'),
    management: document.getElementById('module-management'),
  };

  sidebarItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.module;
      sidebarItems.forEach((b) => b.classList.toggle('is-active', b === btn));
      Object.entries(modules).forEach(([key, el]) => {
        el?.classList.toggle('is-hidden', key !== target);
      });
      if (target === 'content') renderCMS();
      if (target === 'management') renderManagement();
    });
  });

  document.querySelectorAll('[data-cms-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.cmsTab;
      document.querySelectorAll('[data-cms-tab]').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.querySelectorAll('.cms-pane').forEach((pane) => {
        pane.classList.toggle('is-hidden', pane.id !== `cms-pane-${tab}`);
      });
    });
  });

  document.querySelectorAll('[data-mgmt-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.mgmtTab;
      document.querySelectorAll('[data-mgmt-tab]').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.querySelectorAll('.mgmt-pane').forEach((pane) => {
        pane.classList.toggle('is-hidden', pane.id !== `mgmt-pane-${tab}`);
      });
      if (tab === 'activity') renderActivity();
    });
  });

  function readLocalTelemetry() {
    try {
      const raw = localStorage.getItem(TELEMETRY_KEY);
      if (!raw) return { recentEvents: [] };
      return JSON.parse(raw);
    } catch {
      return { recentEvents: [] };
    }
  }

  /* ------------------------------------------------------------------------
     4. STEP 2 — CONTENT MANAGEMENT (Games, Screenshots, Announcements, Sections)
     ------------------------------------------------------------------------ */

  function renderCMS() {
    const cms = loadCMS();

    // Games list
    const gamesList = document.getElementById('cms-games-list');
    if (gamesList) {
      gamesList.innerHTML = cms.games
        .map(
          (g) => `
          <div class="cms-item-card">
            <div class="cms-item-top">
              <div>
                <div class="cms-item-title">${escapeHtml(g.title)}</div>
                <div class="cms-item-meta">${escapeHtml(g.tagline)} • ${escapeHtml(g.platforms)}</div>
              </div>
              <span class="mini-pill is-live">${escapeHtml(g.status)}</span>
            </div>
            <p class="cms-item-desc">${escapeHtml(g.description)}</p>
            <div class="cms-item-actions">
              <button type="button" class="mini-btn" data-edit-game="${escapeHtml(g.id)}">EDIT DESCRIPTION</button>
              ${
                cms.games.length > 1
                  ? `<button type="button" class="mini-btn mini-btn-danger" data-delete-game="${escapeHtml(g.id)}">DELETE</button>`
                  : ''
              }
            </div>
          </div>
        `
        )
        .join('');

      gamesList.querySelectorAll('[data-edit-game]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const g = loadCMS().games.find((x) => x.id === btn.dataset.editGame);
          if (!g) return;
          document.getElementById('game-edit-id').value = g.id;
          document.getElementById('game-title-input').value = g.title;
          document.getElementById('game-kicker-input').value = g.kicker || 'ZELQORIN ORIGINAL';
          document.getElementById('game-tagline-input').value = g.tagline;
          document.getElementById('game-status-input').value = g.status;
          document.getElementById('game-desc-input').value = g.description;
          document.getElementById('game-platforms-input').value = g.platforms;
          document.getElementById('game-play-url-input').value = g.playUrl || '';
          document.getElementById('game-trailer-url-input').value = g.trailerUrl || '';
          document.getElementById('game-cover-input').value = g.cover || 'assets/choco-run.jpg';
          document.getElementById('game-form-title').textContent = `Editing: ${g.title}`;
          document.getElementById('game-submit-label').textContent = 'UPDATE GAME';
          document.getElementById('cancel-edit-game-btn').classList.remove('is-hidden');
        });
      });

      gamesList.querySelectorAll('[data-delete-game]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const gameId = btn.dataset.deleteGame;
          const next = loadCMS();
          const target = next.games.find((x) => x.id === gameId);
          if (sb) {
            const { error } = await sb.from('games').delete().eq('id', gameId);
            if (error) {
              showToast(`Delete failed: ${error.message}`);
              return;
            }
          }
          next.games = next.games.filter((x) => x.id !== gameId);
          saveCMS(next, `Removed game: ${target?.title || 'Untitled'}`);
          renderCMS();
          showToast('Game removed from Supabase.');
        });
      });
    }

    // Screenshot game selector + gallery
    const ssSelect = document.getElementById('screenshot-game-select');
    if (ssSelect) {
      ssSelect.innerHTML = cms.games.map((g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.title)}</option>`).join('');
    }

    const ssGrid = document.getElementById('cms-screenshots-grid');
    if (ssGrid) {
      ssGrid.innerHTML = cms.screenshots.length
        ? cms.screenshots
            .map((s) => {
              const previewSrc = s.src.startsWith('data:') || s.src.startsWith('http') || s.src.startsWith('../') ? s.src : `../${s.src}`;
              return `
                <div class="screenshot-card">
                  <img src="${escapeHtml(previewSrc)}" alt="${escapeHtml(s.caption)}" />
                  <div class="screenshot-card-body">
                    <strong class="cms-item-meta" style="color:#fff;">${escapeHtml(s.caption)}</strong>
                    <div class="cms-item-actions">
                      <button type="button" class="mini-btn" data-set-cover="${escapeHtml(s.id)}">SET AS COVER</button>
                      <button type="button" class="mini-btn mini-btn-danger" data-del-ss="${escapeHtml(s.id)}">DELETE</button>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')
        : '<p class="panel-sub">No screenshots uploaded yet.</p>';

      ssGrid.querySelectorAll('[data-set-cover]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const next = loadCMS();
          const ss = next.screenshots.find((x) => x.id === btn.dataset.setCover);
          const game = next.games.find((g) => g.id === ss?.gameId);
          if (ss && game) {
            const newCover = ss.publicSrc || ss.src;
            if (sb) {
              const { error } = await sb.from('games').update({ cover: newCover }).eq('id', game.id);
              if (error) {
                showToast(`Cover update failed: ${error.message}`);
                return;
              }
            }
            game.cover = newCover;
            saveCMS(next, `Updated cover image for ${game.title}`);
            renderCMS();
            showToast(`Updated cover for ${game.title} in Supabase.`);
          }
        });
      });

      ssGrid.querySelectorAll('[data-del-ss]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = loadCMS();
          next.screenshots = next.screenshots.filter((x) => x.id !== btn.dataset.delSs);
          saveCMS(next, 'Deleted a screenshot from Media Gallery');
          renderCMS();
          showToast('Screenshot deleted.');
        });
      });
    }

    // Announcements list
    const annList = document.getElementById('cms-announcements-list');
    if (annList) {
      annList.innerHTML = cms.announcements.length
        ? cms.announcements
            .map(
              (a) => `
              <div class="cms-item-card">
                <div class="cms-item-top">
                  <div class="cms-item-title">${escapeHtml(a.title)}</div>
                  <span class="mini-pill ${a.published ? 'is-live' : ''}">${escapeHtml(a.tag)} • ${a.published ? 'PUBLISHED' : 'DRAFT'}</span>
                </div>
                <p class="cms-item-desc">${escapeHtml(a.body)}</p>
                <div class="cms-item-actions">
                  <button type="button" class="mini-btn" data-toggle-ann="${escapeHtml(a.id)}">${a.published ? 'UNPUBLISH' : 'PUBLISH'}</button>
                  <button type="button" class="mini-btn mini-btn-danger" data-del-ann="${escapeHtml(a.id)}">DELETE</button>
                </div>
              </div>
            `
            )
            .join('')
        : '<p class="panel-sub">No announcements yet.</p>';

      annList.querySelectorAll('[data-toggle-ann]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const next = loadCMS();
          const ann = next.announcements.find((x) => x.id === btn.dataset.toggleAnn);
          if (ann) {
            const nextPublished = !ann.published;
            if (sb) {
              const { error } = await sb
                .from('announcements')
                .update({ published: nextPublished })
                .eq('id', ann.id);
              if (error) {
                showToast(`Update failed: ${error.message}`);
                return;
              }
            }
            ann.published = nextPublished;
            saveCMS(next, `${ann.published ? 'Published' : 'Unpublished'} announcement: ${ann.title}`);
            renderCMS();
            showToast(ann.published ? 'Announcement published.' : 'Moved to drafts.');
          }
        });
      });

      annList.querySelectorAll('[data-del-ann]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const annId = btn.dataset.delAnn;
          if (sb) {
            const { error } = await sb.from('announcements').delete().eq('id', annId);
            if (error) {
              showToast(`Delete failed: ${error.message}`);
              return;
            }
          }
          const next = loadCMS();
          next.announcements = next.announcements.filter((x) => x.id !== annId);
          saveCMS(next, 'Deleted an announcement');
          renderCMS();
          showToast('Announcement deleted.');
        });
      });
    }

    // Website Sections form values
    document.getElementById('sec-hero-eyebrow').value = cms.sections.heroEyebrow;
    document.getElementById('sec-hero-subtitle').value = cms.sections.heroSubtitle;
    document.getElementById('sec-about-heading').value = cms.sections.aboutHeading;
    document.getElementById('sec-about-lead').value = cms.sections.aboutLead;
    document.getElementById('sec-philosophy-copy').value = cms.sections.philosophyCopy;
    document.getElementById('sec-vision-sig').value = cms.sections.visionSignature;
  }

  function resetGameForm() {
    document.getElementById('cms-game-form')?.reset();
    document.getElementById('game-edit-id').value = '';
    document.getElementById('game-form-title').textContent = 'Add New Game';
    document.getElementById('game-submit-label').textContent = 'SAVE GAME';
    document.getElementById('cancel-edit-game-btn')?.classList.add('is-hidden');
  }

  document.getElementById('cancel-edit-game-btn')?.addEventListener('click', resetGameForm);

  document.getElementById('cms-game-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cms = loadCMS();
    const editId = document.getElementById('game-edit-id').value;
    const existing = editId ? cms.games.find((g) => g.id === editId) : null;
    const sortOrder =
      typeof existing?.sortOrder === 'number'
        ? existing.sortOrder
        : cms.games.reduce((max, g) => Math.max(max, g.sortOrder || 0), -1) + 1;

    const payload = {
      id: editId || 'game-' + Date.now().toString(36),
      title: document.getElementById('game-title-input').value.trim(),
      kicker: document.getElementById('game-kicker-input').value.trim() || 'ZELQORIN ORIGINAL',
      tagline: document.getElementById('game-tagline-input').value.trim(),
      status: document.getElementById('game-status-input').value,
      description: document.getElementById('game-desc-input').value.trim(),
      platforms: document.getElementById('game-platforms-input').value.trim() || 'Windows / Browser',
      playUrl: document.getElementById('game-play-url-input').value.trim(),
      trailerUrl: document.getElementById('game-trailer-url-input').value.trim(),
      cover: document.getElementById('game-cover-input').value.trim() || 'assets/choco-run.jpg',
      sortOrder,
    };

    if (sb && sbHelpers) {
      const { error } = await sb.from('games').upsert(sbHelpers.gameToRow(payload, sortOrder), {
        onConflict: 'id',
      });
      if (error) {
        showToast(`Save failed: ${error.message}`);
        return;
      }
    }

    if (editId) {
      const idx = cms.games.findIndex((g) => g.id === editId);
      if (idx !== -1) cms.games[idx] = payload;
      saveCMS(cms, `Updated game description: ${payload.title}`);
      showToast(`Updated ${payload.title} in Supabase.`);
    } else {
      cms.games.push(payload);
      saveCMS(cms, `Added new game: ${payload.title}`);
      showToast(`Added ${payload.title} to Supabase.`);
    }

    resetGameForm();
    renderCMS();
  });

  document.getElementById('cms-screenshot-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const gameId = document.getElementById('screenshot-game-select').value;
    const caption = document.getElementById('screenshot-caption-input').value.trim();
    const fileInput = document.getElementById('screenshot-file-input');
    const urlInput = document.getElementById('screenshot-url-input').value.trim();
    const file = fileInput.files?.[0];

    const finalize = (srcValue) => {
      const cms = loadCMS();
      cms.screenshots.unshift({
        id: 'ss-' + Date.now().toString(36),
        gameId,
        caption,
        src: srcValue,
        publicSrc: srcValue,
      });
      saveCMS(cms, `Uploaded screenshot: ${caption}`);
      document.getElementById('cms-screenshot-form').reset();
      renderCMS();
      showToast('Screenshot uploaded.');
    };

    if (file) {
      const reader = new FileReader();
      reader.onload = () => finalize(reader.result);
      reader.readAsDataURL(file);
    } else if (urlInput) {
      finalize(urlInput);
    } else {
      showToast('Please select an image file or enter an image URL.');
    }
  });

  document.getElementById('cms-announcement-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cms = loadCMS();
    const title = document.getElementById('ann-title-input').value.trim();
    const tag = document.getElementById('ann-tag-input').value;
    const body = document.getElementById('ann-body-input').value.trim();
    const published = document.getElementById('ann-published-input').checked;
    const id = 'ann-' + Date.now().toString(36);

    if (sb) {
      const { error } = await sb.from('announcements').insert({ id, title, tag, body, published });
      if (error) {
        showToast(`Save failed: ${error.message}`);
        return;
      }
    }

    cms.announcements.unshift({
      id,
      title,
      tag,
      body,
      published,
      ts: Date.now(),
    });
    saveCMS(cms, `${published ? 'Published' : 'Saved draft'} announcement: ${title}`);
    e.target.reset();
    document.getElementById('ann-published-input').checked = true;
    renderCMS();
    showToast('Announcement saved to Supabase.');
  });

  document.getElementById('cms-sections-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cms = loadCMS();
    const nextSections = {
      heroEyebrow: document.getElementById('sec-hero-eyebrow').value.trim(),
      heroSubtitle: document.getElementById('sec-hero-subtitle').value.trim(),
      aboutHeading: document.getElementById('sec-about-heading').value.trim(),
      aboutLead: document.getElementById('sec-about-lead').value.trim(),
      philosophyCopy: document.getElementById('sec-philosophy-copy').value.trim(),
      visionSignature: document.getElementById('sec-vision-sig').value.trim(),
    };
    if (sb) {
      const { error } = await sb
        .from('site_settings')
        .upsert({ key: 'sections', value: nextSections }, { onConflict: 'key' });
      if (error) {
        showToast(`Save failed: ${error.message}`);
        return;
      }
    }
    cms.sections = nextSections;
    saveCMS(cms, 'Updated live website sections copy');
    showToast('Website sections saved to Supabase.');
  });

  document.getElementById('reset-sections-btn')?.addEventListener('click', async () => {
    const cms = loadCMS();
    const nextSections = { ...DEFAULT_CMS.sections };
    if (sb) {
      const { error } = await sb
        .from('site_settings')
        .upsert({ key: 'sections', value: nextSections }, { onConflict: 'key' });
      if (error) {
        showToast(`Reset failed: ${error.message}`);
        return;
      }
    }
    cms.sections = nextSections;
    saveCMS(cms, 'Reset website sections to defaults');
    renderCMS();
    showToast('Website sections reset in Supabase.');
  });

  /* ------------------------------------------------------------------------
     6. STEP 3 — WEBSITE MANAGEMENT (Messages, Recruitment, Activity, Socials)
     ------------------------------------------------------------------------ */

  function renderManagement() {
    const cms = loadCMS();

    // Contact messages
    const msgs = cms.messages.filter((m) => msgFilter === 'all' || m.status === msgFilter);
    const msgList = document.getElementById('mgmt-messages-list');
    if (msgList) {
      msgList.innerHTML = msgs.length
        ? msgs
            .map(
              (m) => `
              <div class="cms-item-card">
                <div class="cms-item-top">
                  <div>
                    <div class="cms-item-title">${escapeHtml(m.subject)} — ${escapeHtml(m.name)}</div>
                    <div class="cms-item-meta">${escapeHtml(m.email)} • ${new Date(m.ts).toLocaleString()}</div>
                  </div>
                  <span class="mini-pill ${m.status === 'unread' ? 'is-unread' : 'is-live'}">${escapeHtml(m.status.toUpperCase())}</span>
                </div>
                <p class="cms-item-desc">${escapeHtml(m.body)}</p>
                <div class="cms-item-actions">
                  <button type="button" class="mini-btn" data-toggle-msg="${escapeHtml(m.id)}">${m.status === 'unread' ? 'MARK RESOLVED' : 'REOPEN'}</button>
                  <button type="button" class="mini-btn mini-btn-danger" data-del-msg="${escapeHtml(m.id)}">DELETE</button>
                </div>
              </div>
            `
            )
            .join('')
        : '<p class="panel-sub">No contact messages in this view.</p>';

      msgList.querySelectorAll('[data-toggle-msg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = loadCMS();
          const msg = next.messages.find((x) => x.id === btn.dataset.toggleMsg);
          if (msg) {
            msg.status = msg.status === 'unread' ? 'resolved' : 'unread';
            saveCMS(next, `Marked message from ${msg.name} as ${msg.status}`);
            renderManagement();
            showToast(`Message marked ${msg.status}.`);
          }
        });
      });

      msgList.querySelectorAll('[data-del-msg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = loadCMS();
          next.messages = next.messages.filter((x) => x.id !== btn.dataset.delMsg);
          saveCMS(next, 'Deleted a contact message');
          renderManagement();
          showToast('Message deleted.');
        });
      });
    }

    // Recruitment Google Forms config
    const recCfg = cms.recruitmentConfig || {};
    const endpointInput = document.getElementById('rec-endpoint-input');
    const sheetInput = document.getElementById('rec-sheet-url-input');
    const sheetLink = document.getElementById('rec-sheet-link');
    const syncBadge = document.getElementById('rec-sync-badge');
    const syncStatus = document.getElementById('rec-sync-status');

    if (endpointInput && document.activeElement !== endpointInput) {
      endpointInput.value = recCfg.endpointUrl || '';
    }
    if (sheetInput && document.activeElement !== sheetInput) {
      sheetInput.value = recCfg.sheetUrl || '';
    }
    if (sheetLink) {
      if (recCfg.sheetUrl) {
        sheetLink.href = recCfg.sheetUrl;
        sheetLink.classList.remove('is-hidden');
      } else {
        sheetLink.classList.add('is-hidden');
      }
    }
    if (syncBadge && syncStatus) {
      syncStatus.classList.remove('is-error', 'is-ok');
      syncBadge.classList.remove('is-live', 'is-unread');
      if (recCfg.lastError) {
        syncBadge.textContent = 'SYNC ERROR';
        syncBadge.classList.add('is-unread');
        syncStatus.textContent = recCfg.lastError;
        syncStatus.classList.add('is-error');
      } else if (recCfg.endpointUrl && recCfg.lastSyncedAt) {
        const liveCount = cms.recruitment.filter((a) => !a.isSample).length;
        syncBadge.textContent = 'CONNECTED';
        syncBadge.classList.add('is-live');
        syncStatus.textContent = `Synced ${liveCount} form response${liveCount === 1 ? '' : 's'} • ${new Date(recCfg.lastSyncedAt).toLocaleString()}`;
        syncStatus.classList.add('is-ok');
      } else if (recCfg.endpointUrl) {
        syncBadge.textContent = 'READY';
        syncStatus.textContent = 'URL saved. Click "Refresh Responses" to sync.';
      } else {
        syncBadge.textContent = 'NOT CONNECTED';
        syncStatus.textContent = 'Showing sample data until connected to Google Forms.';
      }
    }

    // Recruitment Applications
    const apps = cms.recruitment.filter((a) => appFilter === 'all' || a.status === appFilter);
    const recList = document.getElementById('mgmt-recruitment-list');
    if (recList) {
      recList.innerHTML = apps.length
        ? apps
            .map((a) => {
              const safePortfolio = a.portfolio && /^https?:\/\//i.test(a.portfolio) ? a.portfolio : '';
              const extrasHtml = Array.isArray(a.extras) && a.extras.length
                ? `<div class="app-extra-fields">${a.extras
                    .map(
                      (f) =>
                        `<div class="app-field-row"><span class="app-field-key">${escapeHtml(f.label)}</span><span class="app-field-val">${escapeHtml(f.value)}</span></div>`
                    )
                    .join('')}</div>`
                : '';
              const metaParts = [
                a.email ? escapeHtml(a.email) : '',
                a.ts ? escapeHtml(new Date(a.ts).toLocaleString()) : '',
                safePortfolio
                  ? `<a href="${escapeHtml(safePortfolio)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">Portfolio ↗</a>`
                  : '',
              ].filter(Boolean);

              return `
                <div class="cms-item-card">
                  <div class="cms-item-top">
                    <div>
                      <div class="cms-item-title">${escapeHtml(a.name)}${a.role ? ` — ${escapeHtml(a.role)}` : ''}${a.isSample ? ' <span class="mini-pill">SAMPLE</span>' : ''}</div>
                      <div class="cms-item-meta">${metaParts.join(' • ')}</div>
                    </div>
                    <select class="mini-select" data-app-status="${escapeHtml(a.id)}">
                      <option value="NEW" ${a.status === 'NEW' ? 'selected' : ''}>NEW</option>
                      <option value="REVIEWING" ${a.status === 'REVIEWING' ? 'selected' : ''}>REVIEWING</option>
                      <option value="SHORTLISTED" ${a.status === 'SHORTLISTED' ? 'selected' : ''}>SHORTLISTED</option>
                      <option value="ARCHIVED" ${a.status === 'ARCHIVED' ? 'selected' : ''}>ARCHIVED</option>
                    </select>
                  </div>
                  ${extrasHtml}
                  <div class="cms-item-actions">
                    <button type="button" class="mini-btn mini-btn-danger" data-del-app="${escapeHtml(a.id)}">REMOVE</button>
                  </div>
                </div>
              `;
            })
            .join('')
        : '<p class="panel-sub">No recruitment applications match this filter.</p>';

      recList.querySelectorAll('[data-app-status]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const next = loadCMS();
          const app = next.recruitment.find((x) => x.id === sel.dataset.appStatus);
          if (app) {
            app.status = sel.value;
            saveCMS(next, `Updated ${app.name} application status to ${app.status}`);
            showToast(`${app.name} → ${app.status}`);
          }
        });
      });

      recList.querySelectorAll('[data-del-app]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = loadCMS();
          next.recruitment = next.recruitment.filter((x) => x.id !== btn.dataset.delApp);
          saveCMS(next, 'Removed a recruitment application');
          renderManagement();
          showToast('Application removed.');
        });
      });
    }

    // Social Links form
    document.getElementById('soc-email').value = cms.socials.email;
    document.getElementById('soc-itch').value = cms.socials.itch;
    document.getElementById('soc-twitter').value = cms.socials.twitter;
    document.getElementById('soc-twitter-handle').value = cms.socials.twitterHandle;
    document.getElementById('soc-youtube').value = cms.socials.youtube;

    renderActivity();
  }

  function renderActivity() {
    const cms = loadCMS();
    const local = readLocalTelemetry();

    const combined = [
      ...(cms.activityLog || []).map((item) => ({ text: `[ADMIN] ${item.action}`, ts: item.ts })),
      ...(local.recentEvents || []).map((ev) => ({ text: `[VISITOR] Viewed ${ev.page} from ${ev.country}`, ts: ev.ts })),
    ].sort((a, b) => b.ts - a.ts);

    const feedEl = document.getElementById('mgmt-activity-feed');
    if (feedEl) {
      feedEl.innerHTML = combined.length
        ? combined
            .slice(0, 30)
            .map(
              (row) => `
              <div class="activity-row">
                <span>${escapeHtml(row.text)}</span>
                <span class="activity-time">${new Date(row.ts).toLocaleString()}</span>
              </div>
            `
            )
            .join('')
        : '<p class="panel-sub">No activity recorded yet.</p>';
    }
  }

  document.querySelectorAll('[data-msg-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      msgFilter = btn.dataset.msgFilter;
      document.querySelectorAll('[data-msg-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderManagement();
    });
  });

  function pickField(row, patterns) {
    const keys = Object.keys(row).filter((k) => k !== '_row');
    for (const pattern of patterns) {
      const match = keys.find((k) => pattern.test(k));
      if (match && String(row[match] || '').trim()) {
        return { key: match, value: String(row[match]).trim() };
      }
    }
    return null;
  }

  function mapFormRowToApplicant(row, idx, existingById) {
    const tsField = pickField(row, [/^timestamp$/i, /date|submitted/i]);
    const nameField = pickField(row, [/full\s*name/i, /\bname\b/i, /discord|username/i]);
    const emailField = pickField(row, [/e-?mail/i]);
    const roleField = pickField(row, [/role|position|skill|area|specialty|interest|want to do|apply/i]);
    const portfolioField = pickField(row, [/portfolio|link|url|github|artstation|website|work|sample/i]);

    const usedKeys = new Set(
      [tsField?.key, nameField?.key, emailField?.key, roleField?.key, portfolioField?.key, '_row'].filter(Boolean)
    );

    const extras = Object.keys(row)
      .filter((k) => !usedKeys.has(k) && String(row[k] || '').trim() !== '')
      .map((k) => ({ label: k, value: String(row[k]).trim() }));

    const rawId = [
      row._row || idx + 2,
      tsField?.value || '',
      emailField?.value || '',
      nameField?.value || '',
    ].join('|');
    const id = 'gf-' + rawId.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48);
    const parsedTs = tsField ? Date.parse(tsField.value) : NaN;
    const prev = existingById.get(id);

    return {
      id,
      name: nameField?.value || emailField?.value || `Applicant #${idx + 1}`,
      email: emailField?.value || '',
      role: roleField?.value || '',
      portfolio: portfolioField?.value || '',
      status: prev?.status || 'NEW',
      ts: Number.isFinite(parsedTs) ? parsedTs : Date.now(),
      extras,
      isSample: false,
    };
  }

  async function syncRecruitmentFromGoogleForm() {
    const cms = loadCMS();
    const endpoint = (cms.recruitmentConfig?.endpointUrl || '').trim();
    if (!endpoint) {
      showToast('Paste your Apps Script Web App URL first.');
      return;
    }

    const syncStatus = document.getElementById('rec-sync-status');
    const refreshBtn = document.getElementById('rec-refresh-btn');
    if (syncStatus) {
      syncStatus.classList.remove('is-error', 'is-ok');
      syncStatus.textContent = 'Syncing responses from Google Forms...';
    }
    if (refreshBtn) refreshBtn.disabled = true;

    try {
      const res = await fetch(endpoint, { method: 'GET', cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const rows = Array.isArray(data) ? data : Array.isArray(data.rows) ? data.rows : null;
      if (!rows) throw new Error('Invalid JSON response — expected { rows: [...] }.');

      const next = loadCMS();
      const existingById = new Map(next.recruitment.filter((a) => !a.isSample).map((a) => [a.id, a]));
      next.recruitment = rows
        .map((row, idx) => mapFormRowToApplicant(row, idx, existingById))
        .sort((a, b) => b.ts - a.ts);

      next.recruitmentConfig = {
        ...next.recruitmentConfig,
        lastSyncedAt: Date.now(),
        lastError: '',
      };

      saveCMS(next, `Synced ${next.recruitment.length} recruitment response(s) from Google Forms`);
      renderManagement();
      showToast(`Synced ${next.recruitment.length} response${next.recruitment.length === 1 ? '' : 's'}!`);
    } catch (err) {
      const next = loadCMS();
      next.recruitmentConfig = {
        ...next.recruitmentConfig,
        lastError: `Could not sync (${err.message}). Make sure the Apps Script is deployed as "Anyone".`,
      };
      saveCMS(next);
      renderManagement();
      showToast('Google Forms sync failed.');
    } finally {
      if (refreshBtn) refreshBtn.disabled = false;
    }
  }

  document.getElementById('rec-sync-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const cms = loadCMS();
    cms.recruitmentConfig = {
      ...cms.recruitmentConfig,
      endpointUrl: document.getElementById('rec-endpoint-input').value.trim(),
      sheetUrl: document.getElementById('rec-sheet-url-input').value.trim(),
      lastError: '',
    };
    saveCMS(cms, 'Updated Google Forms recruitment sync settings');
    if (cms.recruitmentConfig.endpointUrl) {
      syncRecruitmentFromGoogleForm();
    } else {
      renderManagement();
      showToast('Settings saved.');
    }
  });

  document.getElementById('rec-refresh-btn')?.addEventListener('click', () => {
    syncRecruitmentFromGoogleForm();
  });

  document.getElementById('copy-apps-script-btn')?.addEventListener('click', async () => {
    const snippet = document.getElementById('apps-script-snippet')?.textContent || '';
    try {
      await navigator.clipboard.writeText(snippet);
      showToast('Apps Script copied to clipboard!');
    } catch {
      showToast('Select the code box and copy it manually.');
    }
  });

  document.querySelectorAll('[data-app-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appFilter = btn.dataset.appFilter;
      document.querySelectorAll('[data-app-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderManagement();
    });
  });

  document.getElementById('clear-activity-btn')?.addEventListener('click', () => {
    const cms = loadCMS();
    cms.activityLog = [{ action: 'Activity log cleared by administrator', ts: Date.now() }];
    saveCMS(cms);
    renderActivity();
    showToast('Admin activity log cleared.');
  });

  document.getElementById('mgmt-socials-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cms = loadCMS();
    const nextSocials = {
      email: document.getElementById('soc-email').value.trim(),
      itch: document.getElementById('soc-itch').value.trim(),
      twitter: document.getElementById('soc-twitter').value.trim(),
      twitterHandle: document.getElementById('soc-twitter-handle').value.trim(),
      youtube: document.getElementById('soc-youtube').value.trim(),
    };
    if (sb) {
      const { error } = await sb
        .from('site_settings')
        .upsert({ key: 'socials', value: nextSocials }, { onConflict: 'key' });
      if (error) {
        showToast(`Save failed: ${error.message}`);
        return;
      }
    }
    cms.socials = nextSocials;
    saveCMS(cms, 'Updated studio social media & contact links');
    showToast('Social media links saved to Supabase.');
  });

  /* ------------------------------------------------------------------------
     7. INITIALIZATION
     ------------------------------------------------------------------------ */

  function renderAll() {
    renderCMS();
    renderManagement();
  }

  (async () => {
    if (sb) {
      const { data } = await sb.auth.getSession();
      const sessionEmail = (data?.session?.user?.email || '').toLowerCase();
      if (sessionEmail === AUTHORIZED_EMAIL) {
        await unlockDashboard('Welcome back to Zelqorin Admin.');
        return;
      }
    }
    emailInput?.focus();
  })();
})();
