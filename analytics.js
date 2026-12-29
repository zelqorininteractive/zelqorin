/* ==========================================================================
   ZELQORIN INTERACTIVE — Client-Side Page Telemetry & Live CMS Sync
   1) Tracks page views, unique visitors, country, and recent activity.
   2) Syncs Website Sections, Game Descriptions, and Social Links from /admin.
   ========================================================================== */

(() => {
  'use strict';

  const TELEMETRY_KEY = 'zelqorin_analytics_v1';
  const VISITOR_ID_KEY = 'zelqorin_visitor_id';
  const CMS_KEY = 'zelqorin_cms_v1';

  function getVisitorId() {
    let id = localStorage.getItem(VISITOR_ID_KEY);
    if (!id) {
      id = 'zv_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      localStorage.setItem(VISITOR_ID_KEY, id);
    }
    return id;
  }

  function inferCountryFromLocale() {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz.includes('Karachi')) return 'Pakistan';
      if (tz.includes('America/')) return 'United States';
      if (tz.includes('London')) return 'United Kingdom';
      if (tz.includes('Berlin') || tz.includes('Paris') || tz.includes('Europe/')) return 'Germany';
      if (tz.includes('Tokyo')) return 'Japan';
      if (tz.includes('Toronto') || tz.includes('Vancouver')) return 'Canada';
      const lang = (navigator.language || 'en-US').split('-')[1];
      const map = { US: 'United States', PK: 'Pakistan', GB: 'United Kingdom', CA: 'Canada', DE: 'Germany', JP: 'Japan', IN: 'India', AU: 'Australia' };
      return map[lang] || 'United States';
    } catch {
      return 'United States';
    }
  }

  function normalizePageName() {
    const path = window.location.pathname.toLowerCase();
    if (path.includes('/admin')) return 'Admin (/admin)';
    if (path.includes('games')) return 'Games (/games.html)';
    if (path.includes('choco-run')) return 'Play Now (/choco-run.html)';
    if (path.includes('about')) return 'About (/about.html)';
    if (path.includes('join')) return 'Join Us (/join.html)';
    return 'Home (/index.html)';
  }

  // Record analytics only on public pages (exclude /admin self-hits)
  const pathLower = window.location.pathname.toLowerCase();
  if (!pathLower.includes('/admin')) {
    try {
      const raw = localStorage.getItem(TELEMETRY_KEY);
      const data = raw
        ? JSON.parse(raw)
        : { liveHits: 0, uniqueVisitors: [], pageHits: {}, countryHits: {}, recentEvents: [], lastHeartbeat: Date.now() };

      const visitorId = getVisitorId();
      const page = normalizePageName();
      const country = inferCountryFromLocale();

      data.liveHits = (data.liveHits || 0) + 1;
      if (!Array.isArray(data.uniqueVisitors)) data.uniqueVisitors = [];
      if (!data.uniqueVisitors.includes(visitorId)) data.uniqueVisitors.push(visitorId);

      data.pageHits = data.pageHits || {};
      data.pageHits[page] = (data.pageHits[page] || 0) + 1;

      data.countryHits = data.countryHits || {};
      data.countryHits[country] = (data.countryHits[country] || 0) + 1;
      data.lastHeartbeat = Date.now();

      data.recentEvents = Array.isArray(data.recentEvents) ? data.recentEvents : [];
      data.recentEvents.unshift({ page, country, ts: Date.now() });
      data.recentEvents = data.recentEvents.slice(0, 30);

      localStorage.setItem(TELEMETRY_KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function safeUrl(url, fallback = '') {
    const val = String(url || '').trim();
    if (!val) return fallback;
    if (val.startsWith('data:image/') || val.startsWith('assets/') || /^https?:\/\//i.test(val)) {
      return val;
    }
    return fallback;
  }

  function applyCMS(cms) {
    if (!cms || pathLower.includes('/admin')) return;

    if (cms.sections) {
      const heroEye = document.querySelector('.hero-eyebrow');
      const heroSub = document.querySelector('.hero-subtitle');
      if (heroEye && cms.sections.heroEyebrow) heroEye.textContent = cms.sections.heroEyebrow;
      if (heroSub && cms.sections.heroSubtitle) heroSub.textContent = cms.sections.heroSubtitle;

      const aboutHeading = document.querySelector('#about-us .about-hero-heading');
      const aboutLead = document.querySelector('#about-us .about-lead');
      const philCopy = document.querySelector('#our-philosophy .about-subcopy');
      const visSig = document.querySelector('.vision-signature');
      if (aboutHeading && cms.sections.aboutHeading) aboutHeading.textContent = cms.sections.aboutHeading;
      if (aboutLead && cms.sections.aboutLead) aboutLead.textContent = cms.sections.aboutLead;
      if (philCopy && cms.sections.philosophyCopy) philCopy.textContent = cms.sections.philosophyCopy;
      if (visSig && cms.sections.visionSignature) visSig.textContent = cms.sections.visionSignature;
    }

    if (Array.isArray(cms.games) && cms.games[0] && pathLower.includes('games.html')) {
      const g = cms.games[0];
      const kicker = document.querySelector('.debut-kicker');
      const title = document.querySelector('.debut-title');
      const tagline = document.querySelector('.debut-tagline');
      const desc = document.querySelector('.debut-desc');
      const img = document.querySelector('.artwork-inner img');
      const statusPill = document.querySelector('.tag-pills .tag-pill');
      const playBtn = document.getElementById('play-now-btn');
      const trailerBtn = document.getElementById('watch-trailer-btn');

      if (kicker && g.kicker) kicker.textContent = g.kicker;
      if (title && g.title) title.textContent = g.title;
      if (tagline && g.tagline) tagline.textContent = g.tagline;
      if (desc && g.description) desc.textContent = g.description;
      if (statusPill && g.status) statusPill.textContent = g.status;
      if (playBtn && g.playUrl && /^https?:\/\//i.test(g.playUrl)) {
        playBtn.href = g.playUrl;
      }
      if (trailerBtn && g.trailerUrl && /^https?:\/\//i.test(g.trailerUrl)) {
        trailerBtn.href = g.trailerUrl;
      }
      const coverSrc = safeUrl(g.cover);
      if (img && coverSrc) img.src = coverSrc;

      // Render any additional games added from /admin below the debut title
      const sectionContainer = document.querySelector('#our-games .container');
      if (sectionContainer) {
        let extraWrap = document.getElementById('extra-games-list');
        const extras = cms.games.slice(1);
        if (extras.length > 0) {
          if (!extraWrap) {
            extraWrap = document.createElement('div');
            extraWrap.id = 'extra-games-list';
            sectionContainer.appendChild(extraWrap);
          }
          extraWrap.innerHTML = extras
            .map((game) => {
              const safeCover = safeUrl(game.cover, 'assets/choco-run.jpg');
              const playHref = safeUrl(game.playUrl);
              const trailerHref = safeUrl(game.trailerUrl);
              return `
                <div class="debut-grid" style="margin-top: 84px;">
                  <div class="debut-info">
                    <p class="debut-kicker">${escapeHtml(game.kicker || 'ZELQORIN ORIGINAL')}</p>
                    <h2 class="debut-title">${escapeHtml(game.title)}</h2>
                    <p class="debut-tagline">${escapeHtml(game.tagline)}</p>
                    <p class="debut-desc">${escapeHtml(game.description)}</p>
                    <div class="tag-pills">
                      <span class="tag-pill">${escapeHtml(game.status || 'AVAILABLE NOW')}</span>
                      <span class="tag-pill">${escapeHtml(game.platforms || 'Windows / Android / Browser')}</span>
                    </div>
                    <div class="debut-actions">
                      ${
                        playHref
                          ? `<a href="${escapeHtml(playHref)}" target="_blank" rel="noopener noreferrer" class="btn-chrome magnetic-btn">
                               <span class="btn-chrome-sheen" aria-hidden="true"></span>
                               <span class="btn-label">PLAY NOW</span>
                             </a>`
                          : ''
                      }
                      ${
                        trailerHref
                          ? `<a href="${escapeHtml(trailerHref)}" target="_blank" rel="noopener noreferrer" class="btn-glass magnetic-btn">
                               <span class="btn-label">WATCH TRAILER</span>
                               <span class="btn-arrow" aria-hidden="true">→</span>
                             </a>`
                          : ''
                      }
                    </div>
                  </div>
                  <div class="artwork-frame">
                    <div class="artwork-inner">
                      <img src="${escapeHtml(safeCover)}" alt="${escapeHtml(game.title)} artwork" loading="lazy" />
                    </div>
                  </div>
                </div>
              `;
            })
            .join('');
        } else if (extraWrap) {
          extraWrap.remove();
        }
      }
    }

    if (cms.socials && pathLower.includes('about.html')) {
      const emailBtn = document.getElementById('copy-email-btn');
      if (emailBtn && cms.socials.email) {
        emailBtn.dataset.copyEmail = cms.socials.email;
        const val = emailBtn.querySelector('.connect-value');
        if (val) val.textContent = cms.socials.email;
      }
      const links = document.querySelectorAll('.connect-grid a.connect-card');
      if (links[0] && cms.socials.itch) links[0].href = cms.socials.itch;
      if (links[1] && cms.socials.twitter) {
        links[1].href = cms.socials.twitter;
        const handle = links[1].querySelector('.connect-value');
        if (handle && cms.socials.twitterHandle) handle.textContent = cms.socials.twitterHandle;
      }
      if (links[2] && cms.socials.youtube) links[2].href = cms.socials.youtube;
    }
  }

  // 1) Apply cached CMS immediately for instant render
  try {
    const rawCms = localStorage.getItem(CMS_KEY);
    if (rawCms && !pathLower.includes('/admin')) {
      applyCMS(JSON.parse(rawCms));
    }
  } catch {
    /* ignore */
  }

  // 2) Pull latest central CMS from Supabase so every browser sees live updates
  if (!pathLower.includes('/admin') && window.zelqorinSupabase?.fetchPublicCMS) {
    window.zelqorinSupabase
      .fetchPublicCMS()
      .then((cloud) => {
        if (!cloud) return;
        let cached = {};
        try {
          cached = JSON.parse(localStorage.getItem(CMS_KEY) || '{}') || {};
        } catch {
          cached = {};
        }
        const merged = {
          ...cached,
          ...(Array.isArray(cloud.games) && cloud.games.length ? { games: cloud.games } : {}),
          ...(Array.isArray(cloud.announcements) ? { announcements: cloud.announcements } : {}),
          ...(cloud.sections ? { sections: cloud.sections } : {}),
          ...(cloud.socials ? { socials: cloud.socials } : {}),
        };
        try {
          localStorage.setItem(CMS_KEY, JSON.stringify(merged));
        } catch {
          /* ignore */
        }
        applyCMS(merged);
      })
      .catch(() => {
        /* fallback to cached/static HTML silently */
      });
  }
})();
