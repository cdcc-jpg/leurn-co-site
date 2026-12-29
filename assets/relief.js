/* ==========================================================================
   Leurn — Exact leurn-mark.png SDF Bas-Relief + Seamless Limestone WebGL
   + Demand-Driven Sleep (0% Idle CPU/GPU) + Accessible Menu + Quiet Cursor
   ========================================================================== */
(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a, b, k) => a + (b - a) * k;
  const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));

  requestAnimationFrame(() => document.body.classList.add('is-ready'));

  // -------------------------------------------------------------------------
  // 1. Accessible Full-Screen Menu Overlay (inert + scroll lock + backdrop close)
  // -------------------------------------------------------------------------
  const menuToggle = document.getElementById('menuToggle');
  const menuLabel = document.getElementById('menuLabel');
  const menuOverlay = document.getElementById('menuOverlay');
  const motionToggle = document.getElementById('motionToggle');
  const motionStatus = document.getElementById('motionStatus');

  let reliefAlive = !reducedMotion;

  const setMenuOpen = (open, restoreFocus = false) => {
    document.body.classList.toggle('menu-open', open);
    document.documentElement.classList.toggle('menu-locked', open);
    if (menuToggle) menuToggle.setAttribute('aria-expanded', String(open));
    if (menuLabel) menuLabel.textContent = open ? 'Close' : 'Menu';
    if (menuOverlay) {
      menuOverlay.setAttribute('aria-hidden', String(!open));
      menuOverlay.inert = !open;
    }
    window.dispatchEvent(new CustomEvent('leurn:menu', { detail: { open } }));

    if (open) {
      const firstLink = menuOverlay && menuOverlay.querySelector('.menu-item');
      if (firstLink) firstLink.focus({ preventScroll: true });
    } else if (restoreFocus && menuToggle) {
      menuToggle.focus({ preventScroll: true });
    }
  };

  if (menuToggle) {
    menuToggle.addEventListener('click', (e) => {
      const next = !document.body.classList.contains('menu-open');
      setMenuOpen(next, e.detail === 0);
      if (e.detail > 0) menuToggle.blur();
    });
  }

  if (menuOverlay) {
    menuOverlay.addEventListener('click', (e) => {
      if (e.target === menuOverlay) setMenuOpen(false, false);
    });
  }

  document.querySelectorAll('[data-menu-close]').forEach((el) => {
    el.addEventListener('click', () => setMenuOpen(false, false));
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
      setMenuOpen(false, true);
    }
  });

  // -------------------------------------------------------------------------
  // 2. Scroll Reveals (Zero Flash — Impact Figures Stay Crisp & Static)
  // -------------------------------------------------------------------------
  const revealObs = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObs.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal-scroll').forEach((el) => revealObs.observe(el));

  // -------------------------------------------------------------------------
  // 3. Exact 2D Euclidean Distance Transform (Felzenszwalb-Huttenlocher O(N^2))
  //    Turns ./leurn-mark.png directly into a smooth chiseled stone normal map!
  // -------------------------------------------------------------------------
  function edt1d(f, n, d, v, z) {
    let k = 0;
    v[0] = 0;
    z[0] = -1e20;
    z[1] = 1e20;
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) {
        k--;
        s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      }
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      const dx = q - v[k];
      d[q] = dx * dx + f[v[k]];
    }
  }

  function edt2d(grid, n) {
    const f = new Float32Array(n);
    const d = new Float32Array(n);
    const v = new Int32Array(n);
    const z = new Float32Array(n + 1);
    const out = new Float32Array(n * n);

    for (let x = 0; x < n; x++) {
      for (let y = 0; y < n; y++) f[y] = grid[y * n + x];
      edt1d(f, n, d, v, z);
      for (let y = 0; y < n; y++) out[y * n + x] = d[y];
    }
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) f[x] = out[y * n + x];
      edt1d(f, n, d, v, z);
      for (let x = 0; x < n; x++) out[y * n + x] = d[x];
    }
    return out;
  }

  function bakeMarkNormalTexture(ctxGl, img) {
    const N = 384;
    const pad = 42;
    const off = document.createElement('canvas');
    off.width = N;
    off.height = N;
    const c = off.getContext('2d');
    c.clearRect(0, 0, N, N);
    c.drawImage(img, pad, pad, N - pad * 2, N - pad * 2);
    const px = c.getImageData(0, 0, N, N).data;

    const INF = 1e12;
    const outsideSeed = new Float32Array(N * N);
    const insideSeed = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) {
      const a = px[i * 4 + 3];
      const solid = a >= 120;
      outsideSeed[i] = solid ? 0 : INF;
      insideSeed[i] = solid ? INF : 0;
    }

    const dOut = edt2d(outsideSeed, N);
    const dIn = edt2d(insideSeed, N);

    // Soft blind-embossed cotton-paper bevel (wide, pillowed shoulder — never hard or plastic)
    let hA = new Float32Array(N * N);
    let hB = new Float32Array(N * N);
    const bevelPx = 11.5;
    for (let i = 0; i < N * N; i++) {
      const sdf = Math.sqrt(dOut[i]) - Math.sqrt(dIn[i]);
      const t = clamp01(0.5 - sdf / bevelPx);
      hA[i] = t * t * (3 - 2 * t);
    }

    // Five fast separable 5-tap Gaussian passes for ultra-soft blind-embossed paper contours
    for (let pass = 0; pass < 5; pass++) {
      for (let y = 0; y < N; y++) {
        const row = y * N;
        for (let x = 2; x < N - 2; x++) {
          hB[row + x] = (
            hA[row + x - 2] + hA[row + x - 1] * 4 + hA[row + x] * 6 + hA[row + x + 1] * 4 + hA[row + x + 2]
          ) / 16;
        }
      }
      for (let y = 2; y < N - 2; y++) {
        for (let x = 0; x < N; x++) {
          hA[y * N + x] = (
            hB[(y - 2) * N + x] + hB[(y - 1) * N + x] * 4 + hB[y * N + x] * 6 + hB[(y + 1) * N + x] * 4 + hB[(y + 2) * N + x]
          ) / 16;
        }
      }
    }
    const hMap = hA;

    // Pack R=height, G=dH/du, B=dH/dv (accounting for UNPACK_FLIP_Y_WEBGL so +v is UP!)
    const data = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) {
      const yUp = Math.max(0, y - 1);
      const yDn = Math.min(N - 1, y + 1);
      for (let x = 0; x < N; x++) {
        const xL = Math.max(0, x - 1);
        const xR = Math.min(N - 1, x + 1);
        const du = (hMap[y * N + xR] - hMap[y * N + xL]) * 0.5;
        const dv = (hMap[yUp * N + x] - hMap[yDn * N + x]) * 0.5;
        const o = (y * N + x) * 4;
        data[o] = Math.round(clamp01(hMap[y * N + x]) * 255);
        data[o + 1] = Math.round(clamp01(0.5 + du * 2.2) * 255);
        data[o + 2] = Math.round(clamp01(0.5 + dv * 2.2) * 255);
        data[o + 3] = 255;
      }
    }

    const tex = ctxGl.createTexture();
    ctxGl.activeTexture(ctxGl.TEXTURE1);
    ctxGl.bindTexture(ctxGl.TEXTURE_2D, tex);
    ctxGl.pixelStorei(ctxGl.UNPACK_FLIP_Y_WEBGL, true);
    ctxGl.texImage2D(ctxGl.TEXTURE_2D, 0, ctxGl.RGBA, N, N, 0, ctxGl.RGBA, ctxGl.UNSIGNED_BYTE, data);
    ctxGl.pixelStorei(ctxGl.UNPACK_FLIP_Y_WEBGL, false);
    ctxGl.texParameteri(ctxGl.TEXTURE_2D, ctxGl.TEXTURE_WRAP_S, ctxGl.CLAMP_TO_EDGE);
    ctxGl.texParameteri(ctxGl.TEXTURE_2D, ctxGl.TEXTURE_WRAP_T, ctxGl.CLAMP_TO_EDGE);
    ctxGl.texParameteri(ctxGl.TEXTURE_2D, ctxGl.TEXTURE_MIN_FILTER, ctxGl.LINEAR);
    ctxGl.texParameteri(ctxGl.TEXTURE_2D, ctxGl.TEXTURE_MAG_FILTER, ctxGl.LINEAR);
    return tex;
  }

  function buildPlasterTexture(ctxGl) {
    const N = 256;
    const data = new Uint8Array(N * N * 4);
    let seed = 17063690;
    const makeGrid = (P) => {
      const g = new Float32Array(P * P);
      for (let i = 0; i < g.length; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        g[i] = (seed & 0xffff) / 65535;
      }
      return g;
    };
    const g4 = makeGrid(4), g8 = makeGrid(8), g16 = makeGrid(16), g32 = makeGrid(32);

    const samplePeriodic = (u, v, P, g) => {
      const gx = u * P, gy = v * P;
      const x0 = Math.floor(gx) % P, y0 = Math.floor(gy) % P;
      const x1 = (x0 + 1) % P, y1 = (y0 + 1) % P;
      const fx = gx - Math.floor(gx), fy = gy - Math.floor(gy);
      const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      return lerp(lerp(g[y0 * P + x0], g[y0 * P + x1], ux), lerp(g[y1 * P + x0], g[y1 * P + x1], ux), uy);
    };

    const hMap = new Float32Array(N * N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const u = x / N, v = y / N;
        hMap[y * N + x] =
          samplePeriodic(u, v, 4, g4) * 0.46 +
          samplePeriodic(u, v, 8, g8) * 0.28 +
          samplePeriodic(u, v, 16, g16) * 0.16 +
          samplePeriodic(u, v, 32, g32) * 0.10;
      }
    }

    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const hL = hMap[y * N + ((x - 1 + N) % N)];
        const hR = hMap[y * N + ((x + 1) % N)];
        const hD = hMap[((y - 1 + N) % N) * N + x];
        const hU = hMap[((y + 1) % N) * N + x];
        const o = (y * N + x) * 4;
        data[o] = Math.round(clamp01(hMap[y * N + x]) * 255);
        data[o + 1] = Math.round(clamp01(0.5 + (hR - hL) * 4.0) * 255);
        data[o + 2] = Math.round(clamp01(0.5 + (hU - hD) * 4.0) * 255);
        data[o + 3] = 255;
      }
    }

    const tex = ctxGl.createTexture();
    ctxGl.activeTexture(ctxGl.TEXTURE0);
    ctxGl.bindTexture(ctxGl.TEXTURE_2D, tex);
    ctxGl.texImage2D(ctxGl.TEXTURE_2D, 0, ctxGl.RGBA, N, N, 0, ctxGl.RGBA, ctxGl.UNSIGNED_BYTE, data);
    ctxGl.texParameteri(ctxGl.TEXTURE_2D, ctxGl.TEXTURE_WRAP_S, ctxGl.REPEAT);
    ctxGl.texParameteri(ctxGl.TEXTURE_2D, ctxGl.TEXTURE_WRAP_T, ctxGl.REPEAT);
    ctxGl.texParameteri(ctxGl.TEXTURE_2D, ctxGl.TEXTURE_MIN_FILTER, ctxGl.LINEAR);
    ctxGl.texParameteri(ctxGl.TEXTURE_2D, ctxGl.TEXTURE_MAG_FILTER, ctxGl.LINEAR);
    return tex;
  }

  // -------------------------------------------------------------------------
  // 4. WebGL Relief Shader (3 Texture Taps Total — Ultra-Light & 100% Exact)
  // -------------------------------------------------------------------------
  const reliefCanvas = document.getElementById('reliefCanvas');
  const isSubpage = document.body.classList.contains('is-subpage');
  let gl = null;
  let glProgram = null;
  let glU = {};
  let markLoaded = false;
  let rafId = null;

  let cachedMaxScroll = 1;
  const updateMaxScroll = () => {
    cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  };

  let mx = window.innerWidth * 0.72;
  let my = window.innerHeight * 0.50;
  let smoothMx = mx;
  let smoothMy = my;
  let ringX = mx;
  let ringY = my;
  let pointerMoved = false;
  let wakeEnergy = 0;
  let smoothScroll = 0;

  const WAKE_N = 3;
  const wake = Array.from({ length: WAKE_N }, () => ({ x: 0.72, y: 0.50, s: 0 }));
  const flatWake = new Float32Array(WAKE_N * 3);
  let wakeStepAcc = 0;

  function initWebGL() {
    if (!reliefCanvas) return false;
    gl = reliefCanvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return false;

    const vsSrc = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = a_pos * 0.5 + 0.5;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      precision highp float;
      varying vec2 v_uv;
      uniform sampler2D u_grain;
      uniform sampler2D u_mark;
      uniform float u_markReady;
      uniform vec2 u_res;
      uniform float u_scroll;
      uniform vec2 u_mouse;
      uniform float u_active;
      uniform float u_subpage;
      uniform vec3 u_wake[3];

      void main() {
        vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
        vec2 uv = v_uv;

        // 1. Seamless matte cool-limestone plaster grain (2 fast taps — glides naturally with scroll)
        vec2 gUV = uv * aspect * 0.78 - vec2(0.0, u_scroll * 0.32);
        vec3 g1 = texture2D(u_grain, gUV).rgb;
        vec3 g2 = texture2D(u_grain, gUV * 2.25 + vec2(0.41, 0.27)).rgb;
        vec2 plasterSlope = (g1.gb - 0.5) * 0.44 + (g2.gb - 0.5) * 0.20;

        // 2. Exact leurn-mark.png SDF sculpted blind-embossed paper relief
        // Stays gently visible across the entire scroll rather than fading out:
        // - Home: large hero focal emblem -> eases into the right gallery margin beside the 680px rail
        // - Sub-pages: refined right-margin architectural watermark gliding subtly down to the footer
        float bodyEase = smoothstep(0.0, 0.18, u_scroll);
        float homeSize = mix(min(0.76, 0.78 * aspect.x), min(0.64, 0.68 * aspect.x), bodyEase);
        float subSize  = min(0.60, 0.64 * aspect.x);
        float markSize = mix(homeSize, subSize, u_subpage);

        vec2 homeCenter = vec2(
          mix(0.71, 0.78, bodyEase),
          mix(0.50, 0.53, bodyEase) - u_scroll * 0.08
        );
        vec2 subCenter = vec2(
          0.79,
          mix(0.62, 0.46, u_scroll)
        );
        vec2 markCenter = mix(homeCenter, subCenter, u_subpage) * aspect;
        vec2 mUV = (uv * aspect - markCenter) / markSize + 0.5;

        float inMark = step(0.0, mUV.x) * step(mUV.x, 1.0) * step(0.0, mUV.y) * step(mUV.y, 1.0);
        vec3 mk = texture2D(u_mark, clamp(mUV, 0.0, 1.0)).rgb;

        float pDist = length((uv - u_mouse) * aspect);
        float pointerCone = smoothstep(0.56, 0.05, pDist);
        float scrollAtten = mix(mix(1.0, 0.80, bodyEase), mix(0.84, 0.76, smoothstep(0.0, 0.30, u_scroll)), u_subpage);
        float baseAmbient = mix(0.28, 0.25, u_subpage);
        float reveal = (baseAmbient + 0.54 * pointerCone * u_active) * scrollAtten * u_markReady * inMark;

        // Whisper-soft blind-embossed paper slope (matte, subtle, organic)
        vec2 markSlope = (mk.gb - 0.5) * 1.48 * reveal;
        float markHeight = mk.r * reveal;

        // 3. Three gentle pointer-wake swells
        vec2 wakeSlope = vec2(0.0);
        for (int i = 0; i < 3; i++) {
          vec3 w = u_wake[i];
          if (w.z > 0.005) {
            vec2 wd = (uv - w.xy) * aspect;
            float wr = length(wd) + 0.0001;
            float k = wr * 8.5;
            float env = exp(-k * k) * w.z;
            wakeSlope += (wd / wr) * (-2.0 * k * 8.5 * env) * 0.009;
          }
        }

        vec3 n = normalize(vec3(-(markSlope.x + plasterSlope.x * 0.36 + wakeSlope.x), -(markSlope.y + plasterSlope.y * 0.36 + wakeSlope.y), 1.0));

        // Soft diffused upper-left gallery light — pure matte paper, zero plastic specular
        vec3 lightDir = normalize(vec3(-0.56, 0.64, 0.80));
        float diff = dot(n, lightDir);

        // Blind-embossed cool limestone paper + whisper-soft shadow + delicate warm-gold daylight lift
        vec3 shadowCol  = vec3(0.854, 0.865, 0.876); // whisper-soft pressed paper shadow (#dadde0)
        vec3 limestone  = vec3(0.902, 0.910, 0.918); // cool mineral paper (#e6e8ea)
        vec3 paperLight = vec3(0.955, 0.946, 0.924); // subtle matte sunlit warm-gold highlight

        vec3 col = mix(shadowCol, limestone, smoothstep(0.56, 0.78, diff));
        col = mix(col, paperLight, smoothstep(0.78, 0.95, diff) * (0.48 + 0.34 * markHeight));

        // Delicate seamless paper tooth
        col += (g1.r - 0.5) * 0.013;

        // Quiet edge vignette
        float vig = smoothstep(1.38, 0.32, length((uv - 0.5) * vec2(1.12, 1.0)));
        col *= mix(0.972, 1.0, vig);

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { gl.deleteShader(s); return null; }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return false;

    glProgram = gl.createProgram();
    gl.attachShader(glProgram, vs);
    gl.attachShader(glProgram, fs);
    gl.linkProgram(glProgram);
    if (!gl.getProgramParameter(glProgram, gl.LINK_STATUS)) return false;

    gl.useProgram(glProgram);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(glProgram, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    buildPlasterTexture(gl);

    // 1x1 neutral fallback texture on unit 1 until leurn-mark.png finishes baking (~5ms)
    const fallbackTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, fallbackTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 128, 128, 255]));

    glU = {
      grain: gl.getUniformLocation(glProgram, 'u_grain'),
      mark: gl.getUniformLocation(glProgram, 'u_mark'),
      markReady: gl.getUniformLocation(glProgram, 'u_markReady'),
      res: gl.getUniformLocation(glProgram, 'u_res'),
      scroll: gl.getUniformLocation(glProgram, 'u_scroll'),
      mouse: gl.getUniformLocation(glProgram, 'u_mouse'),
      active: gl.getUniformLocation(glProgram, 'u_active'),
      subpage: gl.getUniformLocation(glProgram, 'u_subpage'),
      wake: gl.getUniformLocation(glProgram, 'u_wake'),
    };
    gl.uniform1i(glU.grain, 0);
    gl.uniform1i(glU.mark, 1);

    // Load exact ./leurn-mark.png and bake SDF stone relief texture ONCE
    const markImg = new Image();
    markImg.decoding = 'async';
    markImg.onload = () => {
      bakeMarkNormalTexture(gl, markImg);
      markLoaded = true;
      renderReliefFrame();
      requestFrame();
    };
    markImg.src = '/assets/leurn-mark.png';

    return true;
  }

  const webglOk = initWebGL();

  function resizeRelief() {
    updateMaxScroll();
    if (!reliefCanvas || !gl) return;
    // Uniform aspect-preserving scale (capped at 1280x800 max) -> zero oval distortion on 16:9 / ultrawide!
    const vw = Math.max(320, window.innerWidth);
    const vh = Math.max(240, window.innerHeight);
    const scale = Math.min(0.80, 1280 / vw, 800 / vh);
    const w = Math.max(320, Math.round(vw * scale));
    const h = Math.max(240, Math.round(vh * scale));
    if (reliefCanvas.width !== w || reliefCanvas.height !== h) {
      reliefCanvas.width = w;
      reliefCanvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    renderReliefFrame();
    requestFrame();
  }

  function renderReliefFrame() {
    if (!webglOk || !gl || !glProgram) return;
    for (let i = 0; i < WAKE_N; i++) {
      flatWake[i * 3] = wake[i].x;
      flatWake[i * 3 + 1] = wake[i].y;
      flatWake[i * 3 + 2] = wake[i].s;
    }
    gl.uniform1f(glU.markReady, markLoaded ? 1.0 : 0.0);
    gl.uniform2f(glU.res, reliefCanvas.width, reliefCanvas.height);
    gl.uniform1f(glU.scroll, smoothScroll);
    gl.uniform2f(glU.mouse, smoothMx / Math.max(1, window.innerWidth), 1.0 - smoothMy / Math.max(1, window.innerHeight));
    gl.uniform1f(glU.active, reliefAlive ? 1.0 : 0.0);
    gl.uniform1f(glU.subpage, isSubpage ? 1.0 : 0.0);
    gl.uniform3fv(glU.wake, flatWake);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  // -------------------------------------------------------------------------
  // 5. Frame-Rate-Independent Demand-Driven Loop & Quiet Cursor (0% Idle CPU)
  // -------------------------------------------------------------------------
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  let lastT = performance.now();
  let scrollDirtyHover = false;

  const applyHoverFromEl = (el) => {
    if (!cursorRing || !cursorDot) return;
    const isNative = el instanceof Element && Boolean(el.closest('input, textarea, select, pre, code, [contenteditable]'));
    document.body.classList.toggle('cursor-native', isNative);
    const interactive = !isNative && el instanceof Element && Boolean(el.closest('a, button, summary, .story-line, [data-hover]'));
    cursorRing.classList.toggle('is-hover', interactive);
    cursorDot.classList.toggle('is-hover', interactive);
  };

  function stepLoop(now) {
    rafId = null;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) * 0.001));
    lastT = now;

    const targetScroll = (window.scrollY || 0) / cachedMaxScroll;
    const prevScroll = smoothScroll;
    smoothScroll = damp(smoothScroll, targetScroll, 11.0, dt);

    if (reliefAlive) {
      smoothMx = damp(smoothMx, mx, 7.5, dt);
      smoothMy = damp(smoothMy, my, 7.5, dt);
    }

    if (pointerMoved && cursorRing) {
      ringX = damp(ringX, mx, 13.0, dt);
      ringY = damp(ringY, my, 13.0, dt);
      cursorRing.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
    }

    if (scrollDirtyHover && pointerMoved) {
      scrollDirtyHover = false;
      applyHoverFromEl(document.elementFromPoint(mx, my));
    }

    const prevWake = wake[WAKE_N - 1].s + wakeEnergy;
    wakeEnergy = Math.max(0, wakeEnergy - dt * 1.45);
    wakeStepAcc += dt;
    if (wakeStepAcc > 0.045) {
      wakeStepAcc = 0;
      for (let i = WAKE_N - 1; i > 0; i--) {
        wake[i].x = wake[i - 1].x;
        wake[i].y = wake[i - 1].y;
        wake[i].s = wake[i - 1].s * 0.76;
      }
      wake[0].x = smoothMx / Math.max(1, window.innerWidth);
      wake[0].y = 1.0 - smoothMy / Math.max(1, window.innerHeight);
      wake[0].s = reliefAlive ? wakeEnergy : 0;
    } else {
      const decay = Math.exp(-3.6 * dt);
      for (let i = 0; i < WAKE_N; i++) wake[i].s *= decay;
    }

    // Skip GPU draw when relief is Static and scroll hasn't moved
    const needWebGL =
      Math.abs(smoothScroll - prevScroll) > 0.0001 ||
      (reliefAlive && (Math.abs(smoothMx - mx) > 0.2 || Math.abs(smoothMy - my) > 0.2 || prevWake > 0.004));

    if (needWebGL) renderReliefFrame();

    const stillMoving =
      Math.abs(smoothScroll - targetScroll) > 0.0004 ||
      (pointerMoved && (Math.abs(ringX - mx) > 0.25 || Math.abs(ringY - my) > 0.25)) ||
      (reliefAlive && (
        Math.abs(smoothMx - mx) > 0.25 ||
        Math.abs(smoothMy - my) > 0.25 ||
        wake[WAKE_N - 1].s > 0.005 ||
        wakeEnergy > 0.005
      ));

    if (stillMoving && document.visibilityState === 'visible') {
      rafId = requestAnimationFrame(stepLoop);
    }
  }

  function requestFrame() {
    if (rafId !== null || document.visibilityState !== 'visible') return;
    lastT = performance.now();
    rafId = requestAnimationFrame(stepLoop);
  }

  if (motionToggle) {
    motionToggle.addEventListener('click', (e) => {
      reliefAlive = !reliefAlive;
      motionToggle.classList.toggle('is-paused', !reliefAlive);
      if (motionStatus) motionStatus.textContent = reliefAlive ? 'Relief' : 'Static';
      if (e.detail > 0) motionToggle.blur();
      renderReliefFrame();
      requestFrame();
    });
  }

  const syncScrollFlag = () => {
    const threshold = document.body.classList.contains('is-subpage') ? 24 : 120;
    document.body.classList.toggle('is-scrolled', (window.scrollY || 0) > threshold);
  };

  const highContrast = window.matchMedia('(prefers-contrast: more)').matches || window.matchMedia('(forced-colors: active)').matches;

  if (finePointer && !reducedMotion && !highContrast && cursorDot && cursorRing) {
    // Inject crisp 4-arc broken antique-gold ring echoing leurn-mark.png diagonal gaps (45°/135°/225°/315°)
    cursorRing.innerHTML =
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
        '<circle class="cr-fill" cx="18" cy="18" r="14.5" />' +
        '<g class="cr-halo">' +
          '<path d="M 11.42 5.08 A 14.5 14.5 0 0 1 24.58 5.08" />' +
          '<path d="M 30.92 11.42 A 14.5 14.5 0 0 1 30.92 24.58" />' +
          '<path d="M 24.58 30.92 A 14.5 14.5 0 0 1 11.42 30.92" />' +
          '<path d="M 5.08 24.58 A 14.5 14.5 0 0 1 5.08 11.42" />' +
        '</g>' +
        '<g class="cr-arc">' +
          '<path d="M 11.42 5.08 A 14.5 14.5 0 0 1 24.58 5.08" />' +
          '<path d="M 30.92 11.42 A 14.5 14.5 0 0 1 30.92 24.58" />' +
          '<path d="M 24.58 30.92 A 14.5 14.5 0 0 1 11.42 30.92" />' +
          '<path d="M 5.08 24.58 A 14.5 14.5 0 0 1 5.08 11.42" />' +
        '</g>' +
      '</svg>';

    document.body.classList.add('custom-cursor-on');

    window.addEventListener('pointermove', (e) => {
      const dist = Math.hypot(e.clientX - mx, e.clientY - my);
      mx = e.clientX;
      my = e.clientY;
      if (reliefAlive) wakeEnergy = Math.min(0.85, wakeEnergy + dist * 0.009);

      if (!pointerMoved) {
        pointerMoved = true;
        smoothMx = mx;
        smoothMy = my;
        ringX = mx;
        ringY = my;
        cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        document.body.classList.add('cursor-ready');
      }
      cursorDot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      applyHoverFromEl(e.target);
      requestFrame();
    }, { passive: true });

    window.addEventListener('pointerdown', () => {
      cursorDot.classList.add('is-down');
      cursorRing.classList.add('is-down');
    }, { passive: true });

    window.addEventListener('pointerup', () => {
      cursorDot.classList.remove('is-down');
      cursorRing.classList.remove('is-down');
    }, { passive: true });

    const hideCursor = () => {
      document.body.classList.remove('cursor-ready', 'cursor-native');
      cursorRing.classList.remove('is-hover', 'is-down');
      cursorDot.classList.remove('is-hover', 'is-down');
      pointerMoved = false;
    };
    document.addEventListener('mouseleave', hideCursor);
    window.addEventListener('blur', hideCursor);

    window.addEventListener('scroll', () => {
      syncScrollFlag();
      scrollDirtyHover = true;
      requestFrame();
    }, { passive: true });
  } else {
    window.addEventListener('scroll', () => {
      syncScrollFlag();
      requestFrame();
    }, { passive: true });
  }

  window.addEventListener('resize', resizeRelief, { passive: true });
  window.addEventListener('load', updateMaxScroll);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') requestFrame();
  });

  syncScrollFlag();
  resizeRelief();
})();
