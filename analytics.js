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

  // Sync CMS updates (sections, game copy, social links) onto public pages
  try {
    const rawCms = localStorage.getItem(CMS_KEY);
    if (!rawCms || pathLower.includes('/admin')) return;
    const cms = JSON.parse(rawCms);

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
      if (kicker && g.kicker) kicker.textContent = g.kicker;
      if (title && g.title) title.textContent = g.title;
      if (tagline && g.tagline) tagline.textContent = g.tagline;
      if (desc && g.description) desc.textContent = g.description;
      if (img && g.cover && (g.cover.startsWith('data:') || g.cover.startsWith('http') || g.cover.startsWith('assets/'))) {
        img.src = g.cover;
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
  } catch {
    /* ignore */
  }
})();
