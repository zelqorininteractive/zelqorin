/* ==========================================================================
   ZELQORIN INTERACTIVE — /admin Auth Gate, Analytics, CMS & Management
   ========================================================================== */

(() => {
  'use strict';

  const AUTHORIZED_EMAIL = 'kohproshmir@gmail.com';
  const AUTHORIZED_PASS_LOWER = 'hohonushkimaster61';
  const SESSION_AUTH_KEY = 'zelqorin_admin_unlocked';
  const TELEMETRY_KEY = 'zelqorin_analytics_v1';
  const CMS_KEY = 'zelqorin_cms_v1';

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
  let currentRange = 'daily';
  let currentSourceMode = 'combined';
  let activeChartPoints = [];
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
    recruitment: [
      {
        id: 'app-1',
        name: 'Hamza Raza',
        email: 'hamza.dev@example.com',
        role: '2D Gameplay Programmer',
        portfolio: 'https://github.com/hamzadev',
        status: 'NEW',
        ts: Date.now() - 3600000 * 8,
      },
      {
        id: 'app-2',
        name: 'Amina Noor',
        email: 'amina.art@example.com',
        role: 'Pixel & Vector Environment Artist',
        portfolio: 'https://artstation.com/aminanoor',
        status: 'SHORTLISTED',
        ts: Date.now() - 86400000 * 3,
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

  /* ------------------------------------------------------------------------
     2. TWO-STEP AUTHENTICATION GATE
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
    authSubtitle.textContent = 'Identity confirmed. Enter your password to unlock.';
    emailError.textContent = '';
    setTimeout(() => passwordInput.focus(), 60);
  }

  function unlockDashboard() {
    sessionStorage.setItem(SESSION_AUTH_KEY, '1');
    authGate.classList.add('is-hidden');
    dashboardShell.classList.remove('is-hidden');
    renderAll();
    showToast('Welcome back to Zelqorin Admin.');
  }

  function lockDashboard() {
    sessionStorage.removeItem(SESSION_AUTH_KEY);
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

  passwordForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const enteredPass = (passwordInput.value || '').trim().toLowerCase();
    if (enteredPass !== AUTHORIZED_PASS_LOWER) {
      passwordError.textContent = 'Incorrect password. Please try again.';
      passwordInput.focus();
      return;
    }
    passwordError.textContent = '';
    const cms = loadCMS();
    saveCMS(cms, 'Admin signed in (kohproshmir@gmail.com)');
    unlockDashboard();
  });

  document.getElementById('change-id-btn')?.addEventListener('click', showEmailStep);
  document.getElementById('sign-out-btn')?.addEventListener('click', lockDashboard);

  /* ------------------------------------------------------------------------
     3. MODULE & SUB-TAB NAVIGATION
     ------------------------------------------------------------------------ */

  const sidebarItems = document.querySelectorAll('[data-module]');
  const modules = {
    analytics: document.getElementById('module-analytics'),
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
      if (target === 'analytics') renderAnalytics();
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

  /* ------------------------------------------------------------------------
     4. STEP 1 — WEBSITE ANALYTICS
     ------------------------------------------------------------------------ */

  const BASELINE = {
    totalVisitors: 14820,
    uniqueVisitors: 9410,
    liveBase: 14,
    ranges: {
      daily: {
        label: 'DAILY TRAFFIC',
        chartTitle: 'Daily Traffic Overview (Last 7 Days)',
        delta: '+12.4% vs previous week',
        sub: 'Peak window: 18:00 – 22:00 UTC',
        points: [
          { label: 'Mon', total: 480, unique: 320 },
          { label: 'Tue', total: 560, unique: 375 },
          { label: 'Wed', total: 640, unique: 410 },
          { label: 'Thu', total: 590, unique: 390 },
          { label: 'Fri', total: 820, unique: 540 },
          { label: 'Sat', total: 1090, unique: 710 },
          { label: 'Sun', total: 960, unique: 635 },
        ],
      },
      weekly: {
        label: 'WEEKLY TRAFFIC',
        chartTitle: 'Weekly Traffic Overview (Last 6 Weeks)',
        delta: '+18.7% vs previous 6 weeks',
        sub: 'Choco Run launch spike recorded',
        points: [
          { label: 'Wk 1', total: 1620, unique: 1080 },
          { label: 'Wk 2', total: 1940, unique: 1290 },
          { label: 'Wk 3', total: 2210, unique: 1440 },
          { label: 'Wk 4', total: 2790, unique: 1810 },
          { label: 'Wk 5', total: 3120, unique: 2040 },
          { label: 'Wk 6', total: 3140, unique: 1750 },
        ],
      },
      monthly: {
        label: 'MONTHLY TRAFFIC',
        chartTitle: 'Monthly Traffic Overview (Last 6 Months)',
        delta: '+34.2% quarter over quarter',
        sub: 'Steady organic & itch.io growth',
        points: [
          { label: 'Jul', total: 1120, unique: 740 },
          { label: 'Aug', total: 1580, unique: 1010 },
          { label: 'Sep', total: 2140, unique: 1380 },
          { label: 'Oct', total: 2680, unique: 1710 },
          { label: 'Nov', total: 3390, unique: 2150 },
          { label: 'Dec', total: 3910, unique: 2420 },
        ],
      },
    },
    countries: [
      { name: 'United States', visits: 4820 },
      { name: 'Pakistan', visits: 3290 },
      { name: 'United Kingdom', visits: 2140 },
      { name: 'Germany', visits: 1680 },
      { name: 'Canada', visits: 1490 },
      { name: 'Japan', visits: 1400 },
    ],
    pages: [
      { name: 'Home (/index.html)', views: 6120, avgTime: '1m 48s' },
      { name: 'Games (/games.html)', views: 4180, avgTime: '2m 15s' },
      { name: 'Play Now (/choco-run.html)', views: 2790, avgTime: '3m 42s' },
      { name: 'About (/about.html)', views: 1160, avgTime: '1m 54s' },
      { name: 'Join Us (/join.html)', views: 570, avgTime: '2m 08s' },
    ],
  };

  function readLocalTelemetry() {
    try {
      const raw = localStorage.getItem(TELEMETRY_KEY);
      if (!raw) return { liveHits: 0, uniqueVisitors: [], pageHits: {}, countryHits: {}, recentEvents: [], lastHeartbeat: Date.now() };
      return JSON.parse(raw);
    } catch {
      return { liveHits: 0, uniqueVisitors: [], pageHits: {}, countryHits: {}, recentEvents: [], lastHeartbeat: Date.now() };
    }
  }

  function formatNumber(n) {
    return Number(n || 0).toLocaleString('en-US');
  }

  function renderAnalytics() {
    const local = readLocalTelemetry();
    const isCombined = currentSourceMode === 'combined';

    const localHits = local.liveHits || 0;
    const localUnique = Array.isArray(local.uniqueVisitors) ? local.uniqueVisitors.length : 0;
    const isActiveNow = Date.now() - (local.lastHeartbeat || 0) < 5 * 60 * 1000;

    const totalVisitors = isCombined ? BASELINE.totalVisitors + localHits : localHits;
    const uniqueVisitors = isCombined ? BASELINE.uniqueVisitors + localUnique : localUnique;
    const liveCount = isCombined ? BASELINE.liveBase + (isActiveNow ? 1 : 0) : isActiveNow ? 1 : 0;

    const rangeCfg = BASELINE.ranges[currentRange];
    const points = rangeCfg.points.map((p, idx, arr) => {
      if (!isCombined) {
        return { label: p.label, total: idx === arr.length - 1 ? localHits : 0, unique: idx === arr.length - 1 ? localUnique : 0 };
      }
      if (idx === arr.length - 1) {
        return { label: p.label, total: p.total + localHits, unique: p.unique + localUnique };
      }
      return p;
    });

    const periodTraffic = points.reduce((sum, p) => sum + p.total, 0);

    document.getElementById('kpi-total-visitors').textContent = formatNumber(totalVisitors);
    document.getElementById('kpi-unique-visitors').textContent = formatNumber(uniqueVisitors);
    document.getElementById('kpi-period-label').textContent = rangeCfg.label;
    document.getElementById('kpi-period-traffic').textContent = formatNumber(periodTraffic);
    document.getElementById('kpi-period-sub').textContent = isCombined ? rangeCfg.sub : `${localHits} local page views recorded`;
    document.getElementById('kpi-total-delta').textContent = isCombined ? rangeCfg.delta : 'Real-time local browser storage';
    document.getElementById('kpi-live-visitors').textContent = formatNumber(liveCount);
    document.getElementById('header-live-count').textContent = `${liveCount} LIVE`;
    document.getElementById('chart-title').textContent = rangeCfg.chartTitle;

    const countryMap = new Map();
    if (isCombined) BASELINE.countries.forEach((c) => countryMap.set(c.name, c.visits));
    Object.entries(local.countryHits || {}).forEach(([name, count]) => countryMap.set(name, (countryMap.get(name) || 0) + count));

    const countries = [...countryMap.entries()].map(([name, visits]) => ({ name, visits })).sort((a, b) => b.visits - a.visits);
    const totalCountryVisits = Math.max(1, countries.reduce((s, c) => s + c.visits, 0));

    document.getElementById('country-list').innerHTML = countries.length
      ? countries
          .map((c) => {
            const pct = ((c.visits / totalCountryVisits) * 100).toFixed(1);
            return `<div class="country-row"><div class="country-meta"><span>${escapeHtml(c.name)}</span><span>${formatNumber(c.visits)} (${pct}%)</span></div><div class="country-bar-track"><div class="country-bar-fill" style="width:${pct}%;"></div></div></div>`;
          })
          .join('')
      : '<p class="panel-sub">No local visits recorded yet.</p>';

    const pageMap = new Map();
    if (isCombined) BASELINE.pages.forEach((p) => pageMap.set(p.name, { views: p.views, avgTime: p.avgTime }));
    Object.entries(local.pageHits || {}).forEach(([name, count]) => {
      const prev = pageMap.get(name) || { views: 0, avgTime: '1m 30s' };
      pageMap.set(name, { views: prev.views + count, avgTime: prev.avgTime });
    });

    const pages = [...pageMap.entries()].map(([name, info]) => ({ name, views: info.views, avgTime: info.avgTime })).sort((a, b) => b.views - a.views);
    const totalPageViews = Math.max(1, pages.reduce((s, p) => s + p.views, 0));

    document.getElementById('pages-table-body').innerHTML = pages.length
      ? pages
          .map((p) => {
            const share = ((p.views / totalPageViews) * 100).toFixed(1);
            return `<tr><td class="page-name-cell">${escapeHtml(p.name)}</td><td>${formatNumber(p.views)}</td><td>${share}%</td><td>${p.avgTime}</td></tr>`;
          })
          .join('')
      : '<tr><td colspan="4">Visit pages on your site to populate local hits.</td></tr>';

    drawTrafficChart(points);
  }

  const chartCanvas = document.getElementById('traffic-chart');
  const chartTooltip = document.getElementById('chart-tooltip');

  function drawTrafficChart(points) {
    if (!chartCanvas) return;
    const ctx = chartCanvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = chartCanvas.clientWidth || 860;
    const h = chartCanvas.clientHeight || 290;
    chartCanvas.width = w * dpr;
    chartCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const pad = { top: 24, right: 24, bottom: 36, left: 54 };
    const plotW = Math.max(100, w - pad.left - pad.right);
    const plotH = Math.max(80, h - pad.top - pad.bottom);
    const maxVal = Math.max(10, ...points.map((p) => p.total)) * 1.15;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.font = '11px Inter, sans-serif';
    ctx.fillStyle = '#6e7584';

    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillText(formatNumber(Math.round(maxVal * (1 - i / 4))), pad.left - 10, y + 4);
    }

    const groupW = plotW / Math.max(1, points.length);
    const barW = Math.min(28, groupW * 0.28);
    activeChartPoints = [];

    points.forEach((p, idx) => {
      const cx = pad.left + groupW * idx + groupW / 2;
      const totalH = (p.total / maxVal) * plotH;
      const uniqueH = (p.unique / maxVal) * plotH;
      const totalY = pad.top + plotH - totalH;
      const uniqueY = pad.top + plotH - uniqueH;

      const gradTotal = ctx.createLinearGradient(0, totalY, 0, pad.top + plotH);
      gradTotal.addColorStop(0, '#f4f7fc');
      gradTotal.addColorStop(1, '#6f7787');
      ctx.fillStyle = gradTotal;
      ctx.beginPath();
      ctx.roundRect(cx - barW - 2, totalY, barW, totalH, [4, 4, 0, 0]);
      ctx.fill();

      ctx.fillStyle = 'rgba(130, 140, 158, 0.45)';
      ctx.beginPath();
      ctx.roundRect(cx + 2, uniqueY, barW, uniqueH, [4, 4, 0, 0]);
      ctx.fill();

      ctx.fillStyle = '#9aa1af';
      ctx.textAlign = 'center';
      ctx.fillText(p.label, cx, h - 12);

      activeChartPoints.push({ cx, topY: totalY, label: p.label, total: p.total, unique: p.unique });
    });
  }

  chartCanvas?.addEventListener('pointermove', (e) => {
    if (!activeChartPoints.length || !chartTooltip) return;
    const rect = chartCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    let nearest = activeChartPoints[0];
    let minDist = Infinity;
    for (const pt of activeChartPoints) {
      const d = Math.abs(mx - pt.cx);
      if (d < minDist) {
        minDist = d;
        nearest = pt;
      }
    }
    if (minDist < 70) {
      chartTooltip.classList.remove('is-hidden');
      chartTooltip.style.left = `${nearest.cx}px`;
      chartTooltip.style.top = `${Math.max(46, nearest.topY)}px`;
      chartTooltip.innerHTML = `<strong>${escapeHtml(nearest.label)}</strong> • Total: ${formatNumber(nearest.total)} | Unique: ${formatNumber(nearest.unique)}`;
    } else {
      chartTooltip.classList.add('is-hidden');
    }
  });

  chartCanvas?.addEventListener('pointerleave', () => chartTooltip?.classList.add('is-hidden'));

  /* ------------------------------------------------------------------------
     5. STEP 2 — CONTENT MANAGEMENT (Games, Screenshots, Announcements, Sections)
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
        btn.addEventListener('click', () => {
          const next = loadCMS();
          const target = next.games.find((x) => x.id === btn.dataset.deleteGame);
          next.games = next.games.filter((x) => x.id !== btn.dataset.deleteGame);
          saveCMS(next, `Removed game: ${target?.title || 'Untitled'}`);
          renderCMS();
          showToast('Game removed.');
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
        btn.addEventListener('click', () => {
          const next = loadCMS();
          const ss = next.screenshots.find((x) => x.id === btn.dataset.setCover);
          const game = next.games.find((g) => g.id === ss?.gameId);
          if (ss && game) {
            game.cover = ss.publicSrc || ss.src;
            saveCMS(next, `Updated cover image for ${game.title}`);
            renderCMS();
            showToast(`Updated cover for ${game.title}.`);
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
        btn.addEventListener('click', () => {
          const next = loadCMS();
          const ann = next.announcements.find((x) => x.id === btn.dataset.toggleAnn);
          if (ann) {
            ann.published = !ann.published;
            saveCMS(next, `${ann.published ? 'Published' : 'Unpublished'} announcement: ${ann.title}`);
            renderCMS();
            showToast(ann.published ? 'Announcement published.' : 'Moved to drafts.');
          }
        });
      });

      annList.querySelectorAll('[data-del-ann]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = loadCMS();
          next.announcements = next.announcements.filter((x) => x.id !== btn.dataset.delAnn);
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

  document.getElementById('cms-game-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const cms = loadCMS();
    const editId = document.getElementById('game-edit-id').value;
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
    };

    if (editId) {
      const idx = cms.games.findIndex((g) => g.id === editId);
      if (idx !== -1) cms.games[idx] = payload;
      saveCMS(cms, `Updated game description: ${payload.title}`);
      showToast(`Updated ${payload.title}.`);
    } else {
      cms.games.push(payload);
      saveCMS(cms, `Added new game: ${payload.title}`);
      showToast(`Added ${payload.title} to catalog.`);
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

  document.getElementById('cms-announcement-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const cms = loadCMS();
    const title = document.getElementById('ann-title-input').value.trim();
    const tag = document.getElementById('ann-tag-input').value;
    const body = document.getElementById('ann-body-input').value.trim();
    const published = document.getElementById('ann-published-input').checked;

    cms.announcements.unshift({
      id: 'ann-' + Date.now().toString(36),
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
    showToast('Announcement saved.');
  });

  document.getElementById('cms-sections-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const cms = loadCMS();
    cms.sections = {
      heroEyebrow: document.getElementById('sec-hero-eyebrow').value.trim(),
      heroSubtitle: document.getElementById('sec-hero-subtitle').value.trim(),
      aboutHeading: document.getElementById('sec-about-heading').value.trim(),
      aboutLead: document.getElementById('sec-about-lead').value.trim(),
      philosophyCopy: document.getElementById('sec-philosophy-copy').value.trim(),
      visionSignature: document.getElementById('sec-vision-sig').value.trim(),
    };
    saveCMS(cms, 'Updated live website sections copy');
    showToast('Website sections updated.');
  });

  document.getElementById('reset-sections-btn')?.addEventListener('click', () => {
    const cms = loadCMS();
    cms.sections = { ...DEFAULT_CMS.sections };
    saveCMS(cms, 'Reset website sections to defaults');
    renderCMS();
    showToast('Website sections reset.');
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

    // Recruitment Applications
    const apps = cms.recruitment.filter((a) => appFilter === 'all' || a.status === appFilter);
    const recList = document.getElementById('mgmt-recruitment-list');
    if (recList) {
      recList.innerHTML = apps.length
        ? apps
            .map(
              (a) => `
              <div class="cms-item-card">
                <div class="cms-item-top">
                  <div>
                    <div class="cms-item-title">${escapeHtml(a.name)} — ${escapeHtml(a.role)}</div>
                    <div class="cms-item-meta">${escapeHtml(a.email)} • <a href="${escapeHtml(a.portfolio)}" target="_blank" rel="noopener" style="text-decoration:underline;">Portfolio</a></div>
                  </div>
                  <select class="mini-select" data-app-status="${escapeHtml(a.id)}">
                    <option value="NEW" ${a.status === 'NEW' ? 'selected' : ''}>NEW</option>
                    <option value="REVIEWING" ${a.status === 'REVIEWING' ? 'selected' : ''}>REVIEWING</option>
                    <option value="SHORTLISTED" ${a.status === 'SHORTLISTED' ? 'selected' : ''}>SHORTLISTED</option>
                    <option value="ARCHIVED" ${a.status === 'ARCHIVED' ? 'selected' : ''}>ARCHIVED</option>
                  </select>
                </div>
                <div class="cms-item-actions">
                  <button type="button" class="mini-btn mini-btn-danger" data-del-app="${escapeHtml(a.id)}">REMOVE</button>
                </div>
              </div>
            `
            )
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

  document.getElementById('mgmt-socials-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const cms = loadCMS();
    cms.socials = {
      email: document.getElementById('soc-email').value.trim(),
      itch: document.getElementById('soc-itch').value.trim(),
      twitter: document.getElementById('soc-twitter').value.trim(),
      twitterHandle: document.getElementById('soc-twitter-handle').value.trim(),
      youtube: document.getElementById('soc-youtube').value.trim(),
    };
    saveCMS(cms, 'Updated studio social media & contact links');
    showToast('Social media links saved.');
  });

  /* ------------------------------------------------------------------------
     7. ANALYTICS CONTROLS & INITIALIZATION
     ------------------------------------------------------------------------ */

  document.querySelectorAll('[data-range]').forEach((tab) => {
    tab.addEventListener('click', () => {
      currentRange = tab.dataset.range;
      document.querySelectorAll('[data-range]').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderAnalytics();
    });
  });

  document.querySelectorAll('[data-source-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentSourceMode = btn.dataset.sourceMode;
      document.querySelectorAll('[data-source-mode]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderAnalytics();
    });
  });

  document.getElementById('refresh-analytics-btn')?.addEventListener('click', () => {
    renderAnalytics();
    showToast('Analytics telemetry refreshed.');
  });

  window.addEventListener('resize', () => {
    if (!dashboardShell.classList.contains('is-hidden')) renderAnalytics();
  });

  function renderAll() {
    renderAnalytics();
    renderCMS();
    renderManagement();
  }

  if (sessionStorage.getItem(SESSION_AUTH_KEY) === '1') {
    unlockDashboard();
  } else {
    emailInput?.focus();
  }
})();
