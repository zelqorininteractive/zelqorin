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
  const gameCanvas = document.getElementById('choco-game-canvas');
  const coinsLabel = document.getElementById('game-coins-label');
  const scoreLabel = document.getElementById('game-score-label');
  let gameRaf = null;
  let gameRunning = false;

  // Interactive 2D Platformer Mini-Game
  let gameState = null;

  function resetChocoGame() {
    gameState = {
      playerY: 360,
      vy: 0,
      jumpsLeft: 2,
      score: 0,
      coins: 0,
      speed: 5.4,
      over: false,
      obstacles: [
        { x: 640, w: 36, h: 48 },
        { x: 1020, w: 42, h: 64 },
      ],
      coinItems: [
        { x: 500, y: 310, collected: false },
        { x: 760, y: 260, collected: false },
        { x: 920, y: 315, collected: false },
      ],
    };
    if (coinsLabel) coinsLabel.textContent = 'COINS: 0';
    if (scoreLabel) scoreLabel.textContent = 'SCORE: 0';
  }

  function jumpChoco() {
    if (!gameState) return;
    if (gameState.over) {
      resetChocoGame();
      return;
    }
    if (gameState.jumpsLeft > 0) {
      gameState.vy = -13.2;
      gameState.jumpsLeft -= 1;
    }
  }

  function runChocoLoop() {
    if (!gameRunning || !gameCanvas || !gameState) return;
    const ctx = gameCanvas.getContext('2d');
    const W = gameCanvas.width;
    const H = gameCanvas.height;
    const groundY = 420;

    if (!gameState.over) {
      gameState.vy += 0.65;
      gameState.playerY += gameState.vy;
      if (gameState.playerY >= groundY - 48) {
        gameState.playerY = groundY - 48;
        gameState.vy = 0;
        gameState.jumpsLeft = 2;
      }

      gameState.score += 1;
      gameState.speed = Math.min(9.5, 5.4 + gameState.score * 0.0018);
      if (scoreLabel) scoreLabel.textContent = `SCORE: ${Math.floor(gameState.score / 5)}`;

      for (const ob of gameState.obstacles) {
        ob.x -= gameState.speed;
        if (ob.x + ob.w < 0) {
          ob.x = W + 160 + Math.random() * 240;
          ob.h = 42 + Math.floor(Math.random() * 34);
        }
        // Collision
        const px = 160;
        const py = gameState.playerY;
        if (px + 26 > ob.x && px - 26 < ob.x + ob.w && py + 46 > groundY - ob.h) {
          gameState.over = true;
        }
      }

      for (const c of gameState.coinItems) {
        c.x -= gameState.speed;
        if (c.x < -30) {
          c.x = W + 100 + Math.random() * 260;
          c.y = 240 + Math.random() * 120;
          c.collected = false;
        }
        if (!c.collected && Math.hypot(160 - c.x, (gameState.playerY + 20) - c.y) < 38) {
          c.collected = true;
          gameState.coins += 1;
          gameState.score += 50;
          if (coinsLabel) coinsLabel.textContent = `COINS: ${gameState.coins}`;
        }
      }
    }

    // Draw Background
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#f3a8b8');
    sky.addColorStop(0.7, '#fbd5b9');
    sky.addColorStop(1, '#e89d8b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Distant Choco Factory
    ctx.fillStyle = '#8b5a4e';
    ctx.fillRect(680, 175, 160, 245);
    ctx.fillRect(710, 115, 28, 60);
    ctx.fillRect(780, 125, 28, 50);

    // Rooftop ground
    ctx.fillStyle = '#532d21';
    ctx.fillRect(0, groundY, W, H - groundY);
    ctx.fillStyle = '#be7e56';
    ctx.fillRect(0, groundY, W, 14);

    // Coins
    for (const c of gameState.coinItems) {
      if (c.collected) continue;
      ctx.fillStyle = '#ffd24c';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b97814';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Obstacles
    for (const ob of gameState.obstacles) {
      ctx.fillStyle = '#2d1814';
      ctx.beginPath();
      ctx.roundRect(ob.x, groundY - ob.h, ob.w, ob.h, 6);
      ctx.fill();
      ctx.strokeStyle = '#ea5b8b';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Player Choco + Skateboard
    const px = 160;
    const py = gameState.playerY;
    ctx.fillStyle = '#ea5b8b';
    ctx.beginPath();
    ctx.roundRect(px - 34, py + 36, 68, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#d39a68';
    ctx.beginPath();
    ctx.arc(px, py + 16, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6c3b23';
    ctx.beginPath();
    ctx.arc(px, py - 10, 18, 0, Math.PI * 2);
    ctx.fill();

    if (gameState.over) {
      ctx.fillStyle = 'rgba(8, 9, 13, 0.76)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '700 34px Space Grotesk, sans-serif';
      ctx.fillText('RUN COMPLETE!', W / 2, H / 2 - 20);
      ctx.font = '500 18px Inter, sans-serif';
      ctx.fillStyle = '#d5dbe6';
      ctx.fillText(
        `Coins Collected: ${gameState.coins}  •  Score: ${Math.floor(gameState.score / 5)}`,
        W / 2,
        H / 2 + 18
      );
      ctx.fillText('Press SPACE or Click to Play Again', W / 2, H / 2 + 54);
      ctx.textAlign = 'left';
    }

    gameRaf = requestAnimationFrame(runChocoLoop);
  }

  function openBrowserGameModal() {
    if (!browserGameModal) return;
    resetChocoGame();
    gameRunning = true;
    browserGameModal.classList.add('is-open');
    browserGameModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    gameRaf = requestAnimationFrame(runChocoLoop);
  }

  function closeBrowserGameModal() {
    if (!browserGameModal) return;
    gameRunning = false;
    browserGameModal.classList.remove('is-open');
    browserGameModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (gameRaf) cancelAnimationFrame(gameRaf);
  }

  document.getElementById('launch-browser-game-btn')?.addEventListener('click', openBrowserGameModal);
  document.getElementById('browser-game-close')?.addEventListener('click', closeBrowserGameModal);
  document.getElementById('game-restart-btn')?.addEventListener('click', resetChocoGame);
  gameCanvas?.addEventListener('pointerdown', jumpChoco);
  browserGameModal?.addEventListener('click', (e) => {
    if (e.target === browserGameModal) closeBrowserGameModal();
  });

  document.addEventListener('keydown', (e) => {
    if (gameRunning && (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW')) {
      e.preventDefault();
      jumpChoco();
    }
    if (e.key === 'Escape') {
      closeTrailerModal();
      closeBrowserGameModal();
      closeDownloadModal();
      closeMobileMenu();
    }
  });

  // Download Modals (Windows & Android)
  const downloadModal = document.getElementById('download-modal');
  let downloadTimer = null;

  function openDownloadModal(platform) {
    if (!downloadModal) return;
    const isWin = platform === 'windows';
    document.getElementById('download-modal-kicker').textContent = isWin ? 'WINDOWS PACKAGE' : 'ANDROID PACKAGE';
    document.getElementById('download-modal-title').textContent = isWin
      ? 'Choco Run — Windows (v1.2.4)'
      : 'Choco Run — Android APK';
    document.getElementById('download-modal-desc').textContent = isWin
      ? 'Installer package (13 MB) for Windows 10/11 (64-bit). Standalone build with controller support.'
      : 'Signed APK package (318 KB) for Android 8.0+. Enable install from trusted browser source if prompted.';

    const bar = document.getElementById('download-bar-fill');
    const pct = document.getElementById('download-pct-text');
    const status = document.getElementById('download-status-text');
    let progress = 0;
    bar.style.width = '0%';
    pct.textContent = '0%';
    status.textContent = 'INITIALIZING DOWNLOAD...';

    downloadModal.classList.add('is-open');
    downloadModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    clearInterval(downloadTimer);
    downloadTimer = setInterval(() => {
      progress = Math.min(100, progress + 20);
      bar.style.width = `${progress}%`;
      pct.textContent = `${progress}%`;
      if (progress >= 100) {
        clearInterval(downloadTimer);
        status.textContent = isWin
          ? 'READY — ChocoRun-Setup-1.2.4.exe (Local Build Placeholder)'
          : 'READY — ChocoRun-v1.2.4.apk (Local Build Placeholder)';
        showToast(`${isWin ? 'Windows' : 'Android'} package prepared.`);
      }
    }, 180);
  }

  function closeDownloadModal() {
    if (!downloadModal) return;
    clearInterval(downloadTimer);
    downloadModal.classList.remove('is-open');
    downloadModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  document.querySelectorAll('[data-download]').forEach((btn) => {
    btn.addEventListener('click', () => openDownloadModal(btn.dataset.download));
  });

  document.getElementById('download-modal-close')?.addEventListener('click', closeDownloadModal);
  downloadModal?.addEventListener('click', (e) => {
    if (e.target === downloadModal) closeDownloadModal();
  });

  document.getElementById('download-browser-fallback')?.addEventListener('click', () => {
    closeDownloadModal();
    openBrowserGameModal();
  });

  // Artwork platform icons highlight corresponding option
  document.querySelectorAll('[data-highlight-platform]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.highlightPlatform;
      if (target === 'browser') {
        openBrowserGameModal();
        return;
      }
      const card = document.getElementById(target === 'windows' ? 'card-windows' : 'card-android');
      document.querySelectorAll('.download-card').forEach((c) => c.classList.remove('is-highlighted'));
      card?.classList.add('is-highlighted');
      card?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      showToast(`Selected ${target === 'windows' ? 'Windows' : 'Android'} download option.`);
    });
  });
})();
