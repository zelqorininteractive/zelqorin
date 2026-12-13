/* ==========================================================================
   ZELQORIN INTERACTIVE — Home Page WebGL 3D Chrome & Interactions
   ========================================================================== */

(() => {
  'use strict';

  const siteHeader = document.getElementById('site-header');
  const cursorGlow = document.getElementById('cursor-glow');
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 3000);
  }

  /* ------------------------------------------------------------------------
     1. NAVIGATION, SCROLL SPY & ABOUT PLACEHOLDER
     ------------------------------------------------------------------------ */

  const navLinks = document.querySelectorAll('.nav-link');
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

  document.querySelectorAll('[data-tag-info]').forEach((pill) => {
    pill.addEventListener('click', () => showToast(pill.dataset.tagInfo));
  });

  document.getElementById('scroll-down-btn')?.addEventListener('click', () => {
    document.getElementById('games')?.scrollIntoView({ behavior: 'smooth' });
  });

  function updateScrollState() {
    const y = window.scrollY || window.pageYOffset;
    siteHeader?.classList.toggle('is-scrolled', y > 24);
    const gamesEl = document.getElementById('games');
    const inGames = gamesEl && y + window.innerHeight * 0.4 >= gamesEl.offsetTop;
    navLinks.forEach((el) => {
      if (el.dataset.nav === 'home') el.classList.toggle('is-active', !inGames);
      if (el.dataset.nav === 'games') el.classList.toggle('is-active', Boolean(inGames));
    });
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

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
      const dx = (e.clientX - rect.left - rect.width / 2) * 0.14;
      const dy = (e.clientY - rect.top - rect.height / 2) * 0.18;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });

  /* ------------------------------------------------------------------------
     2. AMBIENT MIST & STAR GLINT CANVAS (#mist-canvas)
     ------------------------------------------------------------------------ */

  const mistCanvas = document.getElementById('mist-canvas');
  if (mistCanvas) {
    const ctx = mistCanvas.getContext('2d');
    let w = 0;
    let h = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;

    const particles = Array.from({ length: 46 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: i < 6 ? 1.8 + Math.random() * 1.4 : 0.6 + Math.random() * 1.1,
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -0.00008 - Math.random() * 0.00014,
      twinkle: Math.random() * Math.PI * 2,
      isStar: i < 5,
    }));

    const clouds = [
      { x: 0.12, y: 0.52, rx: 0.32, ry: 0.18, alpha: 0.045 },
      { x: 0.86, y: 0.44, rx: 0.34, ry: 0.22, alpha: 0.042 },
      { x: 0.5, y: 0.72, rx: 0.42, ry: 0.2, alpha: 0.035 },
    ];

    function resizeMist() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = mistCanvas.clientWidth;
      h = mistCanvas.clientHeight;
      mistCanvas.width = w * dpr;
      mistCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener('resize', resizeMist);
    resizeMist();

    window.addEventListener(
      'pointermove',
      (e) => {
        pointerX = e.clientX / Math.max(window.innerWidth, 1);
        pointerY = e.clientY / Math.max(window.innerHeight, 1);
      },
      { passive: true }
    );

    let mistTime = 0;
    function drawMist() {
      mistTime += 0.016;
      ctx.clearRect(0, 0, w, h);

      const pxOffset = (pointerX - 0.5) * 28;
      const pyOffset = (pointerY - 0.5) * 18;

      for (const c of clouds) {
        const cx = ((c.x + Math.sin(mistTime * 0.4 + c.x * 5) * 0.025) * w) + pxOffset * 0.6;
        const cy = (c.y * h) + pyOffset * 0.6;
        const rad = Math.max(w * c.rx, 160);
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        grad.addColorStop(0, `rgba(205, 214, 232, ${c.alpha})`);
        grad.addColorStop(0.55, `rgba(140, 150, 170, ${c.alpha * 0.4})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.twinkle += 0.03;
        if (p.y < -0.05) p.y = 1.05;
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;

        const x = p.x * w + pxOffset * (p.isStar ? 1.1 : 0.45);
        const y = p.y * h + pyOffset * (p.isStar ? 1.1 : 0.45);
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.twinkle));

        if (p.isStar) {
          const len = p.r * 5.5;
          ctx.save();
          ctx.translate(x, y);
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.9})`;
          ctx.beginPath();
          ctx.moveTo(0, -len);
          ctx.quadraticCurveTo(0, 0, len, 0);
          ctx.quadraticCurveTo(0, 0, 0, len);
          ctx.quadraticCurveTo(0, 0, -len, 0);
          ctx.quadraticCurveTo(0, 0, 0, -len);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = `rgba(230, 235, 245, ${alpha * 0.45})`;
          ctx.beginPath();
          ctx.arc(x, y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      requestAnimationFrame(drawMist);
    }
    requestAnimationFrame(drawMist);
  }

  /* ------------------------------------------------------------------------
     3. INTERACTIVE 3D LIQUID CHROME SCULPTURE (#chrome-canvas)
     ------------------------------------------------------------------------ */

  const chromeCanvas = document.getElementById('chrome-canvas');
  const showcaseFrame = document.getElementById('showcase-frame');
  const modeButtons = document.querySelectorAll('[data-chrome-mode]');

  const CHROME_MODES = {
    obsidian: { keyColor: [0.96, 0.97, 1.0], rimColor: [0.68, 0.74, 0.84], shadowTint: [0.03, 0.035, 0.05], contrast: 1.0 },
    lunar: { keyColor: [0.98, 0.99, 1.0], rimColor: [0.85, 0.9, 0.98], shadowTint: [0.08, 0.09, 0.12], contrast: 1.25 },
    eclipse: { keyColor: [0.86, 0.9, 0.98], rimColor: [0.46, 0.52, 0.64], shadowTint: [0.015, 0.018, 0.025], contrast: 0.85 },
  };

  let currentChromeMode = CHROME_MODES.obsidian;
  let targetRotX = 0.22;
  let targetRotY = -0.18;
  let currentRotX = 0.22;
  let currentRotY = -0.18;
  let lightTargetX = 0.25;
  let lightTargetY = 0.75;
  let lightCurrX = 0.25;
  let lightCurrY = 0.75;
  let pulseStrength = 0;
  let isDragging = false;
  let dragLastX = 0;
  let dragLastY = 0;
  let dragMoved = false;

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      modeButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      currentChromeMode = CHROME_MODES[btn.dataset.chromeMode] || CHROME_MODES.obsidian;
      pulseStrength = 1.0;
    });
  });

  if (showcaseFrame) {
    showcaseFrame.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      isDragging = true;
      dragMoved = false;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      const rect = showcaseFrame.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        if (nx >= -0.2 && nx <= 1.2 && ny >= -0.2 && ny <= 1.2) {
          lightTargetX = (nx - 0.5) * 2.2;
          lightTargetY = 0.85 - (ny - 0.5) * 1.1;
          if (!isDragging) {
            targetRotY = -0.18 + (nx - 0.5) * 0.45;
            targetRotX = 0.22 + (ny - 0.5) * 0.28;
          }
        }
      }

      if (isDragging) {
        const dx = e.clientX - dragLastX;
        const dy = e.clientY - dragLastY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragMoved = true;
        targetRotY += dx * 0.008;
        targetRotX = Math.max(-0.8, Math.min(0.9, targetRotX + dy * 0.006));
        dragLastX = e.clientX;
        dragLastY = e.clientY;
      }
    });

    window.addEventListener('pointerup', () => {
      if (isDragging && !dragMoved) pulseStrength = 1.15;
      isDragging = false;
    });
  }

  function initWebGLChrome(canvas) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true });
    if (!gl) return false;

    const vsSource = `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      uniform mat4 uProj;
      uniform mat4 uView;
      uniform mat4 uModel;
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      void main() {
        vec4 worldPos = uModel * vec4(aPos, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNorm = normalize(mat3(uModel) * aNorm);
        gl_Position = uProj * uView * worldPos;
      }
    `;

    const fsSource = `
      precision highp float;
      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      uniform vec3 uCamPos;
      uniform vec3 uLightDir;
      uniform vec3 uKeyColor;
      uniform vec3 uRimColor;
      uniform vec3 uShadowTint;
      uniform float uContrast;
      uniform float uPulse;
      uniform float uTime;

      vec3 sampleStudioEnv(vec3 R) {
        float y = R.y;
        float x = R.x;
        float z = R.z;
        vec3 env = uShadowTint * 0.4;

        float curve1 = abs(R.y * 1.15 - R.x * 0.55 - 0.12 - uLightDir.x * 0.14);
        float strip1 = smoothstep(0.16, 0.02, curve1);
        env += uKeyColor * strip1 * 1.95;

        float curve2 = abs(R.y * 0.85 + R.x * 0.72 + 0.22);
        float strip2 = smoothstep(0.14, 0.015, curve2);
        env += uRimColor * strip2 * 1.35;

        float horizon = smoothstep(0.05, 0.0, abs(y + 0.08 - uLightDir.y * 0.08));
        env += uKeyColor * horizon * 1.15 * smoothstep(-0.4, 0.8, z);

        float darkBand = smoothstep(0.08, 0.28, abs(y - 0.28));
        env *= mix(0.18, 1.0, darkBand);

        float glint = pow(max(dot(R, normalize(vec3(uLightDir.x, uLightDir.y, 0.75))), 0.0), 80.0);
        env += vec3(1.0) * glint * 2.2;
        return env * uContrast;
      }

      void main() {
        vec3 N = normalize(vWorldNorm);
        vec3 V = normalize(uCamPos - vWorldPos);
        vec3 R = reflect(-V, N);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.4);
        vec3 envColor = sampleStudioEnv(R);

        vec3 baseDark = uShadowTint * 0.35;
        vec3 color = mix(baseDark + envColor * 0.92, envColor * 1.35 + uRimColor * 0.42, fresnel);

        vec3 L = normalize(vec3(uLightDir.x, uLightDir.y, 0.92));
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 110.0);
        color += uKeyColor * spec * 1.65;

        float ripple = sin(vWorldPos.x * 2.5 - uTime * 7.5) * 0.5 + 0.5;
        color += uKeyColor * uPulse * ripple * (0.28 + fresnel * 0.85);

        float floorFade = smoothstep(-2.4, -1.0, vWorldPos.y);
        color *= mix(0.15, 1.0, floorFade);
        color = color / (color + vec3(0.58));
        color = pow(color, vec3(0.9));
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSource));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSource));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    function createTorusMesh(majorR, minorR, uSegs, vSegs, squashY, tiltX, tiltY, tiltZ, offset) {
      const positions = [];
      const normals = [];
      const indices = [];

      const cx = Math.cos(tiltX), sx = Math.sin(tiltX);
      const cy = Math.cos(tiltY), sy = Math.sin(tiltY);
      const cz = Math.cos(tiltZ), sz = Math.sin(tiltZ);

      function rotateVec(vx, vy, vz) {
        const y1 = vy * cx - vz * sx;
        const z1 = vy * sx + vz * cx;
        const x1 = vx;
        const x2 = x1 * cy + z1 * sy;
        const z2 = -x1 * sy + z1 * cy;
        const y2 = y1;
        const x3 = x2 * cz - y2 * sz;
        const y3 = x2 * sz + y2 * cz;
        return [x3, y3, z2];
      }

      for (let i = 0; i <= uSegs; i++) {
        const u = (i / uSegs) * Math.PI * 2;
        const cosU = Math.cos(u);
        const sinU = Math.sin(u);
        const dynamicMinor = minorR * (0.82 + 0.34 * Math.sin(u * 2.0 + 0.7));

        for (let j = 0; j <= vSegs; j++) {
          const v = (j / vSegs) * Math.PI * 2;
          const cosV = Math.cos(v);
          const sinV = Math.sin(v);

          const x = (majorR + dynamicMinor * cosV) * cosU;
          const y = (majorR + dynamicMinor * cosV) * sinU;
          const z = dynamicMinor * sinV * squashY;

          const rp = rotateVec(x, y, z);
          positions.push(rp[0] + offset[0], rp[1] + offset[1], rp[2] + offset[2]);

          const nx = cosV * cosU;
          const ny = cosV * sinU;
          const nz = sinV / squashY;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          const rn = rotateVec(nx / nLen, ny / nLen, nz / nLen);
          normals.push(rn[0], rn[1], rn[2]);
        }
      }

      for (let i = 0; i < uSegs; i++) {
        for (let j = 0; j < vSegs; j++) {
          const a = i * (vSegs + 1) + j;
          const b = (i + 1) * (vSegs + 1) + j;
          const c = (i + 1) * (vSegs + 1) + (j + 1);
          const d = i * (vSegs + 1) + (j + 1);
          indices.push(a, b, d, b, c, d);
        }
      }

      return { positions, normals, indices };
    }

    const rings = [
      createTorusMesh(2.15, 0.11, 130, 36, 1.85, 0.98, 0.34, -0.42, [-0.62, -1.65, -0.25]),
      createTorusMesh(2.25, 0.125, 130, 36, 1.95, 0.86, -0.44, 0.35, [0.46, -1.72, 0.12]),
      createTorusMesh(1.62, 0.085, 110, 32, 1.65, 1.16, 0.18, 0.72, [-0.04, -1.78, 0.38]),
    ];

    const allPos = [];
    const allNorm = [];
    const allIdx = [];
    let vertexOffset = 0;

    for (const r of rings) {
      allPos.push(...r.positions);
      allNorm.push(...r.normals);
      for (const idx of r.indices) allIdx.push(idx + vertexOffset);
      vertexOffset += r.positions.length / 3;
    }

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(allPos), gl.STATIC_DRAW);
    const aPosLoc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPosLoc);
    gl.vertexAttribPointer(aPosLoc, 3, gl.FLOAT, false, 0, 0);

    const normBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(allNorm), gl.STATIC_DRAW);
    const aNormLoc = gl.getAttribLocation(prog, 'aNorm');
    gl.enableVertexAttribArray(aNormLoc);
    gl.vertexAttribPointer(aNormLoc, 3, gl.FLOAT, false, 0, 0);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(allIdx), gl.STATIC_DRAW);

    const uProj = gl.getUniformLocation(prog, 'uProj');
    const uView = gl.getUniformLocation(prog, 'uView');
    const uModel = gl.getUniformLocation(prog, 'uModel');
    const uCamPos = gl.getUniformLocation(prog, 'uCamPos');
    const uLightDir = gl.getUniformLocation(prog, 'uLightDir');
    const uKeyColor = gl.getUniformLocation(prog, 'uKeyColor');
    const uRimColor = gl.getUniformLocation(prog, 'uRimColor');
    const uShadowTint = gl.getUniformLocation(prog, 'uShadowTint');
    const uContrast = gl.getUniformLocation(prog, 'uContrast');
    const uPulse = gl.getUniformLocation(prog, 'uPulse');
    const uTime = gl.getUniformLocation(prog, 'uTime');

    function perspective(fov, aspect, near, far) {
      const f = 1.0 / Math.tan(fov / 2);
      const nf = 1 / (near - far);
      return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
    }

    function rotationXY(rx, ry) {
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const cy = Math.cos(ry), sy = Math.sin(ry);
      return new Float32Array([cy, sx * sy, -cx * sy, 0, 0, cx, sx, 0, sy, -sx * cy, cx * cy, 0, 0, 0, 0, 1]);
    }

    function resizeChrome() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (cw === 0 || ch === 0) return;
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    window.addEventListener('resize', resizeChrome);
    resizeChrome();
    gl.enable(gl.DEPTH_TEST);

    let time = 0;
    function render() {
      time += 0.016;
      currentRotX += (targetRotX - currentRotX) * 0.075;
      currentRotY += (targetRotY - currentRotY) * 0.075;
      lightCurrX += (lightTargetX - lightCurrX) * 0.09;
      lightCurrY += (lightTargetY - lightCurrY) * 0.09;
      pulseStrength *= 0.94;

      const idleBreathY = Math.sin(time * 0.55) * 0.06;
      const idleBreathX = Math.cos(time * 0.4) * 0.035;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
      const proj = perspective(0.62, aspect, 0.1, 30.0);
      const view = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0.32, -4.7, 1]);
      const model = rotationXY(currentRotX + idleBreathX, currentRotY + idleBreathY);

      gl.uniformMatrix4fv(uProj, false, proj);
      gl.uniformMatrix4fv(uView, false, view);
      gl.uniformMatrix4fv(uModel, false, model);
      gl.uniform3f(uCamPos, 0, -0.32, 4.7);
      gl.uniform3f(uLightDir, lightCurrX, lightCurrY, 0.85);
      gl.uniform3fv(uKeyColor, currentChromeMode.keyColor);
      gl.uniform3fv(uRimColor, currentChromeMode.rimColor);
      gl.uniform3fv(uShadowTint, currentChromeMode.shadowTint);
      gl.uniform1f(uContrast, currentChromeMode.contrast);
      gl.uniform1f(uPulse, pulseStrength);
      gl.uniform1f(uTime, time);

      gl.drawElements(gl.TRIANGLES, allIdx.length, gl.UNSIGNED_SHORT, 0);
      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
    return true;
  }

  if (chromeCanvas && !initWebGLChrome(chromeCanvas)) {
    chromeCanvas.style.background =
      'radial-gradient(ellipse 65% 60% at 50% 95%, rgba(210,218,232,0.28) 0%, rgba(16,18,24,0.9) 65%)';
  }
})();
