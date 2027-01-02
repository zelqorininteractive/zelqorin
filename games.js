/* ==========================================================================
   ZELQORIN INTERACTIVE — Games & Choco Run Interactive Logic
   ========================================================================== */

(() => {
  'use strict';

  const toastEl = document.getElementById('toast');
  const cursorGlow = document.getElementById('cursor-glow');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 3000);
  }

  /* ------------------------------------------------------------------------
     1. SHARED NAVIGATION & ABOUT PLACEHOLDER HANDLER
     ------------------------------------------------------------------------ */

  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');

  function closeMobileMenu() {
    mobileMenuBtn?.classList.remove('is-open');
    mobileNavDrawer?.classList.remove('is-open');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    mobileNavDrawer?.setAttribute('aria-hidden', 'true');
  }

  mobileMenuBtn?.addEventListener('click', () => {
    const open = !mobileNavDrawer.classList.contains('is-open');
    mobileMenuBtn.classList.toggle('is-open', open);
    mobileNavDrawer.classList.toggle('is-open', open);
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    mobileNavDrawer.setAttribute('aria-hidden', String(!open));
  });

  document.querySelectorAll('[data-about-pending]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeMobileMenu();
      showToast('About page is coming next — awaiting studio visuals.');
    });
  });

  document.addEventListener('pointermove', (e) => {
    if (!document.body.classList.contains('has-pointer')) {
      document.body.classList.add('has-pointer');
    }
    if (cursorGlow) {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }
  });

  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) * 0.1;
      const dy = (e.clientY - rect.top - rect.height / 2) * 0.12;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });

  /* ------------------------------------------------------------------------
     2. AMBIENT MIST & STAR GLINTS
     ------------------------------------------------------------------------ */

  const mistCanvas = document.getElementById('mist-canvas');
  if (mistCanvas) {
    const ctx = mistCanvas.getContext('2d');
    let w = 0;
    let h = 0;
    const particles = Array.from({ length: 38 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: i < 4 ? 1.8 + Math.random() : 0.7 + Math.random(),
      vy: -0.00008 - Math.random() * 0.00012,
      twinkle: Math.random() * Math.PI * 2,
      isStar: i < 4,
    }));

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = mistCanvas.clientWidth;
      h = mistCanvas.clientHeight;
      mistCanvas.width = w * dpr;
      mistCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener('resize', resize);
    resize();

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.y += p.vy;
        p.twinkle += 0.025;
        if (p.y < -0.04) p.y = 1.04;
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.twinkle));
        const x = p.x * w;
        const y = p.y * h;
        if (p.isStar) {
          const len = p.r * 4.5;
          ctx.fillStyle = `rgba(255,255,255,${alpha * 0.85})`;
          ctx.beginPath();
          ctx.moveTo(x, y - len);
          ctx.quadraticCurveTo(x, y, x + len, y);
          ctx.quadraticCurveTo(x, y, x, y + len);
          ctx.quadraticCurveTo(x, y, x - len, y);
          ctx.quadraticCurveTo(x, y, x, y - len);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(225,232,245,${alpha * 0.4})`;
          ctx.beginPath();
          ctx.arc(x, y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     3. GAMES PAGE INTERACTIONS (games.html)
     ------------------------------------------------------------------------ */

  document.querySelectorAll('[data-tag-info]').forEach((pill) => {
    pill.addEventListener('click', () => showToast(pill.dataset.tagInfo));
  });

  const trailerModal = document.getElementById('trailer-modal');
  const trailerCanvas = document.getElementById('trailer-canvas');
  let trailerRaf = null;

  function startTrailerPreview() {
    if (!trailerCanvas) return;
    const ctx = trailerCanvas.getContext('2d');
    let t = 0;

    function frame() {
      t += 0.03;
      const W = trailerCanvas.width;
      const H = trailerCanvas.height;

      // Pastel sky gradient matching Choco Run world
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#f3a8b8');
      sky.addColorStop(0.65, '#fbd5b9');
      sky.addColorStop(1, '#e89d8b');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Parallax factory silhouettes
      ctx.fillStyle = '#8b5a4e';
      for (let i = 0; i < 6; i++) {
        const bx = ((i * 220 - t * 40) % (W + 240) + (W + 240)) % (W + 240) - 120;
        const bh = 130 + (i % 3) * 45;
        ctx.fillRect(bx, H - 120 - bh, 110, bh);
        ctx.fillRect(bx + 25, H - 170 - bh, 24, 55);
      }

      // Rooftop platform
      ctx.fillStyle = '#5e3528';
      ctx.fillRect(0, H - 120, W, 120);
      ctx.fillStyle = '#b97b56';
      ctx.fillRect(0, H - 120, W, 14);

      // Animated Choco skater
      const chocoX = 240;
      const jumpY = Math.abs(Math.sin(t * 1.4)) * 78;
      const chocoY = H - 165 - jumpY;

      // Skateboard
      ctx.fillStyle = '#ea5b8b';
      ctx.beginPath();
      ctx.roundRect(chocoX - 42, chocoY + 34, 84, 12, 6);
      ctx.fill();
      ctx.fillStyle = '#f8d44c';
      ctx.beginPath();
      ctx.arc(chocoX - 24, chocoY + 48, 6, 0, Math.PI * 2);
      ctx.arc(chocoX + 24, chocoY + 48, 6, 0, Math.PI * 2);
      ctx.fill();

      // Choco body
      ctx.fillStyle = '#d39a68';
      ctx.beginPath();
      ctx.arc(chocoX, chocoY + 12, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6c3b23';
      ctx.beginPath();
      ctx.arc(chocoX, chocoY - 18, 22, 0, Math.PI * 2);
      ctx.fill();

      // Coins streaming by
      for (let c = 0; c < 4; c++) {
        const cx = ((c * 260 - t * 140) % (W + 100) + (W + 100)) % (W + 100) - 50;
        const cy = H - 205 - (c % 2) * 55 + Math.sin(t * 2 + c) * 8;
        ctx.fillStyle = '#ffd24c';
        ctx.beginPath();
        ctx.arc(cx, cy, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c5871b';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Overlay title pill
      ctx.fillStyle = 'rgba(10, 11, 16, 0.72)';
      ctx.beginPath();
      ctx.roundRect(24, 24, 250, 42, 8);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 14px Inter, sans-serif';
      ctx.fillText('CHOCO RUN • GAMEPLAY PREVIEW', 40, 50);

      trailerRaf = requestAnimationFrame(frame);
    }
    trailerRaf = requestAnimationFrame(frame);
  }

  function openTrailerModal() {
    if (!trailerModal) return;
    trailerModal.classList.add('is-open');
    trailerModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    startTrailerPreview();
  }

  function closeTrailerModal() {
    if (!trailerModal) return;
    trailerModal.classList.remove('is-open');
    trailerModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (trailerRaf) cancelAnimationFrame(trailerRaf);
  }

  document.getElementById('watch-trailer-btn')?.addEventListener('click', openTrailerModal);
  document.getElementById('games-artwork-card')?.addEventListener('click', openTrailerModal);
  document.getElementById('trailer-modal-close')?.addEventListener('click', closeTrailerModal);
  trailerModal?.addEventListener('click', (e) => {
    if (e.target === trailerModal) closeTrailerModal();
  });

  /* ------------------------------------------------------------------------
     4. CHOCO RUN PLAY / DOWNLOAD PAGE (choco-run.html)
     ------------------------------------------------------------------------ */

  const browserGameModal = document.getElementById('browser-game-modal');
  const gameFrame = document.getElementById('choco-game-frame');
  const fullscreenBtn = document.getElementById('game-fullscreen-btn');
  let gameRunning = false;

  function openBrowserGameModal() {
    if (!browserGameModal) return;
    if (gameFrame && gameFrame.getAttribute('src') !== 'downloads/ChocoRun.html') {
      gameFrame.setAttribute('src', 'downloads/ChocoRun.html');
    }
    gameRunning = true;
    browserGameModal.classList.add('is-open');
    browserGameModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closeBrowserGameModal() {
    if (!browserGameModal) return;
    gameRunning = false;
    if (gameFrame) gameFrame.setAttribute('src', 'about:blank');
    browserGameModal.classList.remove('is-open');
    browserGameModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  document.getElementById('launch-browser-game-btn')?.addEventListener('click', openBrowserGameModal);
  document.getElementById('browser-game-close')?.addEventListener('click', closeBrowserGameModal);
  fullscreenBtn?.addEventListener('click', () => {
    if (gameFrame?.requestFullscreen) {
      gameFrame.requestFullscreen().catch(() => {});
    }
  });
  browserGameModal?.addEventListener('click', (e) => {
    if (e.target === browserGameModal) closeBrowserGameModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeTrailerModal();
      closeBrowserGameModal();
      closeDownloadModal();
      closeMobileMenu();
    }
  });

  // Thank You Modal for Downloads (Windows EXE, Android APK)
  const downloadModal = document.getElementById('download-modal');
  const DOWNLOAD_META = {
    windows: {
      kicker: 'WINDOWS BUILD • EXE',
      title: 'Thank You for Downloading Choco Run!',
      desc: 'Your download for Windows (ChocoRun.exe) has started. Thanks for playing a Zelqorin Interactive original!',
      hint: 'Double-click ChocoRun.exe once the download finishes to launch the game on Windows 10/11.',
      href: 'downloads/ChocoRun.exe',
      file: 'ChocoRun.exe',
      label: 'Windows (.exe)',
    },
    android: {
      kicker: 'ANDROID BUILD • APK',
      title: 'Thank You for Downloading Choco Run!',
      desc: 'Your download for Android (ChocoRun.apk) has started. Thanks for playing a Zelqorin Interactive original!',
      hint: 'Open ChocoRun.apk on your Android device to install. Allow installs from your browser if prompted.',
      href: 'downloads/ChocoRun.apk',
      file: 'ChocoRun.apk',
      label: 'Android (.apk)',
    },
  };

  function openDownloadModal(platform) {
    const info = DOWNLOAD_META[platform];
    if (!downloadModal || !info) return;

    document.getElementById('download-modal-kicker').textContent = info.kicker;
    document.getElementById('download-modal-title').textContent = info.title;
    document.getElementById('download-modal-desc').textContent = info.desc;
    document.getElementById('download-modal-hint').textContent = info.hint;

    const retryLink = document.getElementById('download-retry-link');
    if (retryLink) {
      retryLink.setAttribute('href', info.href);
      retryLink.setAttribute('download', info.file);
    }

    downloadModal.classList.add('is-open');
    downloadModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    showToast(`Thank you! Downloading ${info.label}...`);
  }

  function closeDownloadModal() {
    if (!downloadModal) return;
    downloadModal.classList.remove('is-open');
    downloadModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  document.querySelectorAll('[data-download]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (gameRunning) closeBrowserGameModal();
      openDownloadModal(btn.dataset.download);
    });
  });

  document.getElementById('download-modal-close')?.addEventListener('click', closeDownloadModal);
  downloadModal?.addEventListener('click', (e) => {
    if (e.target === downloadModal) closeDownloadModal();
  });

  document.getElementById('download-browser-fallback')?.addEventListener('click', () => {
    closeDownloadModal();
    openBrowserGameModal();
  });

  document.querySelectorAll('[data-highlight-platform]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.highlightPlatform === 'browser') {
        openBrowserGameModal();
      }
    });
  });
})();
