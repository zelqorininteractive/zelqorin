/* ==========================================================================
   ZELQORIN INTERACTIVE — About 4-Page Controller, Clipboard & 3D Gyroscope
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
     1. MOBILE MENU & CURSOR GLOW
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
     2. AMBIENT STAR & MIST CANVAS
     ------------------------------------------------------------------------ */

  const mistCanvas = document.getElementById('mist-canvas');
  if (mistCanvas) {
    const ctx = mistCanvas.getContext('2d');
    let w = 0;
    let h = 0;
    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: i < 5 ? 1.9 + Math.random() : 0.65 + Math.random() * 0.9,
      vy: -0.00007 - Math.random() * 0.00012,
      twinkle: Math.random() * Math.PI * 2,
      isStar: i < 5,
    }));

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

    let mistTime = 0;
    function drawMist() {
      mistTime += 0.014;
      ctx.clearRect(0, 0, w, h);

      // Left & right subtle volumetric mist clouds
      const lobes = [
        { x: 0.08 * w, y: 0.68 * h, rad: Math.max(w * 0.25, 180), a: 0.06 },
        { x: 0.92 * w, y: 0.58 * h, rad: Math.max(w * 0.26, 180), a: 0.055 },
      ];
      for (const l of lobes) {
        const g = ctx.createRadialGradient(
          l.x + Math.sin(mistTime) * 14,
          l.y,
          0,
          l.x,
          l.y,
          l.rad
        );
        g.addColorStop(0, `rgba(215, 222, 235, ${l.a})`);
        g.addColorStop(0.55, `rgba(140, 150, 170, ${l.a * 0.35})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.rad, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of particles) {
        p.y += p.vy;
        p.twinkle += 0.025;
        if (p.y < -0.04) p.y = 1.04;
        const alpha = 0.28 + 0.6 * (0.5 + 0.5 * Math.sin(p.twinkle));
        const x = p.x * w;
        const y = p.y * h;
        if (p.isStar) {
          const len = p.r * 5;
          ctx.fillStyle = `rgba(255,255,255,${alpha * 0.9})`;
          ctx.beginPath();
          ctx.moveTo(x, y - len);
          ctx.quadraticCurveTo(x, y, x + len, y);
          ctx.quadraticCurveTo(x, y, x, y + len);
          ctx.quadraticCurveTo(x, y, x - len, y);
          ctx.quadraticCurveTo(x, y, x, y - len);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(225,232,245,${alpha * 0.42})`;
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
     3. 4-PAGE SCROLL / STEPPER & INTERACTIVE CARDS
     ------------------------------------------------------------------------ */

  const aboutPages = document.querySelectorAll('[data-about-page]');
  const pagerDots = document.querySelectorAll('.pager-dot');
  let activePageIdx = 0;

  const PAGE_POSES = [
    { rx: 0.25, ry: -0.35 },
    { rx: 0.55, ry: 0.45 },
    { rx: -0.22, ry: 1.05 },
    { rx: 0.32, ry: 1.75 },
  ];

  let targetPagePose = PAGE_POSES[0];

  function setActivePage(idx) {
    activePageIdx = idx;
    pagerDots.forEach((dot) => {
      dot.classList.toggle('is-active', Number(dot.dataset.gotoPage) === idx);
    });
    targetPagePose = PAGE_POSES[idx] || PAGE_POSES[0];
  }

  document.querySelectorAll('[data-goto-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.gotoPage);
      const target = document.querySelector(`[data-about-page="${idx}"]`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActivePage(idx);
      }
    });
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActivePage(Number(entry.target.dataset.aboutPage));
          }
        }
      },
      { threshold: 0.52 }
    );
    aboutPages.forEach((page) => observer.observe(page));
  }

  // Philosophy interactive cards
  document.querySelectorAll('.philosophy-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.philosophy-card').forEach((c) => c.classList.remove('is-selected'));
      card.classList.add('is-selected');
      if (card.dataset.valueNote) showToast(card.dataset.valueNote);
    });
  });

  // Email Copy Interaction
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const emailStatus = document.getElementById('email-copy-status');
  let copyResetTimer = null;

  async function copyEmailAddress(email) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }

    copyEmailBtn?.classList.add('is-copied');
    if (emailStatus) emailStatus.textContent = 'COPIED ✓';
    showToast(`Copied ${email} to clipboard.`);

    clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => {
      copyEmailBtn?.classList.remove('is-copied');
      if (emailStatus) emailStatus.textContent = 'CLICK TO COPY';
    }, 2400);
  }

  copyEmailBtn?.addEventListener('click', () => {
    const email = copyEmailBtn.dataset.copyEmail || 'xpale475@gmail.com';
    copyEmailAddress(email);
  });

  /* ------------------------------------------------------------------------
     4. INTERACTIVE 3D WEBGL GYROSCOPIC OBSIDIAN-CHROME SCULPTURE
     ------------------------------------------------------------------------ */

  const gyroCanvas = document.getElementById('gyro-canvas');
  const gyroWrap = document.getElementById('gyro-wrap');

  let dragRotX = 0;
  let dragRotY = 0;
  let currRotX = 0.25;
  let currRotY = -0.35;
  let lightX = 0.4;
  let lightY = 0.7;
  let pulse = 0;
  let isDragging = false;
  let dragMoved = false;
  let lastX = 0;
  let lastY = 0;

  if (gyroWrap) {
    gyroWrap.addEventListener('pointerdown', (e) => {
      isDragging = true;
      dragMoved = false;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      const rect = gyroWrap.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        lightX = (nx - 0.5) * 1.8;
        lightY = 0.7 - (ny - 0.5) * 1.2;
      }
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragMoved = true;
        dragRotY += dx * 0.008;
        dragRotX += dy * 0.006;
        lastX = e.clientX;
        lastY = e.clientY;
      }
    });

    window.addEventListener('pointerup', () => {
      if (isDragging && !dragMoved) pulse = 1.0;
      isDragging = false;
    });
  }

  function initGyroWebGL(canvas) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true });
    if (!gl) return false;

    const vs = `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      uniform mat4 uProj;
      uniform mat4 uView;
      uniform mat4 uModel;
      varying vec3 vPos;
      varying vec3 vNorm;
      void main() {
        vec4 wp = uModel * vec4(aPos, 1.0);
        vPos = wp.xyz;
        vNorm = normalize(mat3(uModel) * aNorm);
        gl_Position = uProj * uView * wp;
      }
    `;

    const fs = `
      precision highp float;
      varying vec3 vPos;
      varying vec3 vNorm;
      uniform vec3 uCamPos;
      uniform vec3 uLightDir;
      uniform float uPulse;
      uniform float uTime;

      vec3 studioEnv(vec3 R) {
        vec3 env = vec3(0.025, 0.028, 0.036);
        float c1 = abs(R.y * 1.15 - R.x * 0.6 - 0.14 - uLightDir.x * 0.12);
        env += vec3(0.96, 0.98, 1.0) * smoothstep(0.18, 0.02, c1) * 1.55;

        float c2 = abs(R.y * 0.8 + R.x * 0.75 + 0.25);
        env += vec3(0.7, 0.76, 0.86) * smoothstep(0.16, 0.02, c2) * 1.05;

        float rim = smoothstep(0.06, 0.0, abs(R.y + 0.1));
        env += vec3(0.85, 0.9, 0.98) * rim * 0.85;
        return env;
      }

      void main() {
        vec3 N = normalize(vNorm);
        vec3 V = normalize(uCamPos - vPos);
        vec3 R = reflect(-V, N);
        float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.3);

        vec3 env = studioEnv(R);
        vec3 base = vec3(0.03, 0.035, 0.045);
        vec3 col = mix(base + env * 0.78, env * 1.32 + vec3(0.28, 0.32, 0.4), fresnel);

        vec3 L = normalize(vec3(uLightDir.x, uLightDir.y, 0.9));
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 92.0);
        col += vec3(1.0) * spec * 1.45;

        float wave = sin(length(vPos) * 4.5 - uTime * 8.0) * 0.5 + 0.5;
        col += vec3(0.9, 0.94, 1.0) * uPulse * wave * 0.75;

        col = col / (col + vec3(0.62));
        col = pow(col, vec3(0.92));
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    // Helper: Bevelled architectural gyroscopic ring (hex/square cross-section)
    function createGyroRing(radius, width, depth, uSegs) {
      const pos = [];
      const norm = [];
      const idx = [];
      const profile = [
        [-width, -depth * 0.65],
        [-width * 0.72, -depth],
        [width * 0.72, -depth],
        [width, -depth * 0.65],
        [width, depth * 0.65],
        [width * 0.72, depth],
        [-width * 0.72, depth],
        [-width, depth * 0.65],
      ];

      for (let i = 0; i <= uSegs; i++) {
        const u = (i / uSegs) * Math.PI * 2;
        const cu = Math.cos(u);
        const su = Math.sin(u);
        // Subtle mechanical notch modulation
        const notch = 1.0 + 0.045 * Math.cos(u * 4.0);

        for (let j = 0; j < profile.length; j++) {
          const p0 = profile[j];
          const p1 = profile[(j + 1) % profile.length];
          const rOff = p0[0] * notch;
          const zOff = p0[1];
          pos.push((radius + rOff) * cu, (radius + rOff) * su, zOff);

          // Outward bevel normal
          const mx = p1[0] - p0[0];
          const my = p1[1] - p0[1];
          const nx2d = my;
          const ny2d = -mx;
          const nl = Math.hypot(nx2d, ny2d) || 1;
          norm.push((nx2d / nl) * cu, (nx2d / nl) * su, ny2d / nl);
        }
      }

      const vCount = profile.length;
      for (let i = 0; i < uSegs; i++) {
        for (let j = 0; j < vCount; j++) {
          const nj = (j + 1) % vCount;
          const a = i * vCount + j;
          const b = (i + 1) * vCount + j;
          const c = (i + 1) * vCount + nj;
          const d = i * vCount + nj;
          idx.push(a, b, d, b, c, d);
        }
      }
      return { pos, norm, idx };
    }

    // Faceted Octahedron crystal core (flat-shaded)
    function createOctahedron(scale) {
      const verts = [
        [0, scale, 0],
        [scale, 0, 0],
        [0, 0, scale],
        [-scale, 0, 0],
        [0, 0, -scale],
        [0, -scale, 0],
      ];
      const faces = [
        [0, 2, 1], [0, 1, 4], [0, 4, 3], [0, 3, 2],
        [5, 1, 2], [5, 4, 1], [5, 3, 4], [5, 2, 3],
      ];
      const pos = [];
      const norm = [];
      const idx = [];
      let k = 0;
      for (const f of faces) {
        const a = verts[f[0]], b = verts[f[1]], c = verts[f[2]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        const nx = uy * vz - uz * vy;
        const ny = uz * vx - ux * vz;
        const nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1;
        for (const p of [a, b, c]) {
          pos.push(p[0], p[1], p[2]);
          norm.push(nx / nl, ny / nl, nz / nl);
          idx.push(k++);
        }
      }
      return { pos, norm, idx };
    }

    function createPartBuffers(geom) {
      const pb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, pb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(geom.pos), gl.STATIC_DRAW);

      const nb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, nb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(geom.norm), gl.STATIC_DRAW);

      const ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(geom.idx), gl.STATIC_DRAW);

      return { pb, nb, ib, count: geom.idx.length };
    }

    const parts = [
      { buf: createPartBuffers(createGyroRing(1.52, 0.11, 0.12, 88)), speed: [0.22, 0.35, 0.12], base: [0.4, 0.3, 0.2] },
      { buf: createPartBuffers(createGyroRing(1.22, 0.095, 0.1, 80)), speed: [-0.32, 0.25, -0.2], base: [1.1, -0.5, 0.6] },
      { buf: createPartBuffers(createGyroRing(0.92, 0.08, 0.085, 72)), speed: [0.28, -0.4, 0.15], base: [-0.7, 0.9, -0.3] },
      { buf: createPartBuffers(createGyroRing(0.64, 0.065, 0.065, 64)), speed: [-0.42, -0.22, 0.32], base: [0.5, 0.8, 1.1] },
      { buf: createPartBuffers(createOctahedron(0.38)), speed: [0.35, 0.55, 0.1], base: [0.3, 0.4, 0.2] },
    ];

    const aPos = gl.getAttribLocation(prog, 'aPos');
    const aNorm = gl.getAttribLocation(prog, 'aNorm');
    const uProj = gl.getUniformLocation(prog, 'uProj');
    const uView = gl.getUniformLocation(prog, 'uView');
    const uModel = gl.getUniformLocation(prog, 'uModel');
    const uCamPos = gl.getUniformLocation(prog, 'uCamPos');
    const uLightDir = gl.getUniformLocation(prog, 'uLightDir');
    const uPulse = gl.getUniformLocation(prog, 'uPulse');
    const uTime = gl.getUniformLocation(prog, 'uTime');

    function matMul(a, b) {
      const out = new Float32Array(16);
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          out[j * 4 + i] =
            a[i] * b[j * 4] +
            a[4 + i] * b[j * 4 + 1] +
            a[8 + i] * b[j * 4 + 2] +
            a[12 + i] * b[j * 4 + 3];
        }
      }
      return out;
    }

    function rotMat(rx, ry, rz) {
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const cz = Math.cos(rz), sz = Math.sin(rz);
      const mx = new Float32Array([1,0,0,0, 0,cx,sx,0, 0,-sx,cx,0, 0,0,0,1]);
      const my = new Float32Array([cy,0,-sy,0, 0,1,0,0, sy,0,cy,0, 0,0,0,1]);
      const mz = new Float32Array([cz,sz,0,0, -sz,cz,0,0, 0,0,1,0, 0,0,0,1]);
      return matMul(mz, matMul(my, mx));
    }

    function perspective(fov, aspect, near, far) {
      const f = 1 / Math.tan(fov / 2);
      const nf = 1 / (near - far);
      return new Float32Array([f / aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0]);
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (!cw || !ch) return;
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    window.addEventListener('resize', resize);
    resize();
    gl.enable(gl.DEPTH_TEST);

    let time = 0;
    function render() {
      time += 0.012;
      currRotX += (targetPagePose.rx + dragRotX - currRotX) * 0.06;
      currRotY += (targetPagePose.ry + dragRotY - currRotY) * 0.06;
      pulse *= 0.94;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
      const proj = perspective(0.65, aspect, 0.1, 30);
      const view = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,-5.3,1]);
      const parentRot = rotMat(currRotX, currRotY, 0);

      gl.uniformMatrix4fv(uProj, false, proj);
      gl.uniformMatrix4fv(uView, false, view);
      gl.uniform3f(uCamPos, 0, 0, 5.3);
      gl.uniform3f(uLightDir, lightX, lightY, 0.85);
      gl.uniform1f(uPulse, pulse);
      gl.uniform1f(uTime, time);

      for (const part of parts) {
        const local = rotMat(
          part.base[0] + time * part.speed[0],
          part.base[1] + time * part.speed[1],
          part.base[2] + time * part.speed[2]
        );
        const model = matMul(parentRot, local);
        gl.uniformMatrix4fv(uModel, false, model);

        gl.bindBuffer(gl.ARRAY_BUFFER, part.buf.pb);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, part.buf.nb);
        gl.enableVertexAttribArray(aNorm);
        gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, part.buf.ib);
        gl.drawElements(gl.TRIANGLES, part.buf.count, gl.UNSIGNED_SHORT, 0);
      }

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
    return true;
  }

  if (gyroCanvas) {
    initGyroWebGL(gyroCanvas);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileMenu();
  });
})();
