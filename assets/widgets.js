/* ==========================================================================
   Leurn — Exact 4 Website 3D Ontology Animations (Ported Verbatim)
   Unified with Cool Mineral Limestone + Charcoal + Calibrated Antique Gold:
   - Decoupled warn pigment (Burnt Umber #8d5333) so gold stays exclusively noble
   - Cached flat limestone-vellum drafting surface (zero per-frame dot loops)
   - Newsreader plate headers + 2x2 accessible <button> beat steps + Replay ↺
   - Viewport-safe auto-play, single-player arbiter, ResizeObserver size cache,
     prefers-reduced-motion support, and 0% idle CPU sleep
   ========================================================================== */
(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DURATION = 28.0;
  const BEAT = DURATION / 4;
  // Start resting preview at Beat 1 climax (00:06) so every plate is richly legible immediately
  const REST_PREVIEW_T = 6.2;
  const F = "'Helvetica Neue', -apple-system, BlinkMacSystemFont, sans-serif";

  // Harmonised Mineral Pigment Palette calibrated to Cool Limestone (#e6e8ea)
  const P = {
    canvas: '#e9ebed',
    canvasLit: '#f0f1f3',
    s1: '#f4f5f6',
    s2: '#e7eaee',
    s3: '#dce0e5',
    bdSub: '#cfd4da',
    bdStr: '#b5bcc5',
    ink1: '#14161a',
    ink2: '#464b54',
    muted: '#666c77',
    // Semantic mineral pigments
    ochre: '#9a7634',       // Antique Burnished Gold — EXCLUSIVELY Physical / Continuant / Leurn logic
    ochreInk: '#7d5d22',
    ochreSoft: 'rgba(154, 118, 52, 0.08)',
    warn: '#8d5333',        // Burnt Sienna/Umber — decoupled for legacy friction / silos / bad input
    warnInk: '#764124',
    warnBg: '#efe5de',
    warnBd: '#ceb09c',
    cobalt: '#36516b',      // Architectural Prussian Slate (Process / Lab / AI Reader)
    cobaltSoft: 'rgba(54, 81, 107, 0.08)',
    cobaltPlane: 'rgba(54, 81, 107, 0.08)',
    gdc: '#2e5c5e',         // Patinated Verdigris (Record / ICE / Virtual Layer)
    gdcSoft: 'rgba(46, 92, 94, 0.08)',
    gdcPlane: 'rgba(46, 92, 94, 0.08)',
    clear: '#33634c',       // Mineral Moss-Sage (Verified / Cleared / Matched)
    clearBg: '#e4ebe7',
    clearBd: '#adc4b8',
    avoid: '#86323e',       // Oxblood Carmine (Blocked / Collision / Conflict)
    avoidBg: '#efe1e3',
    avoidBd: '#cfa6ac',
    shadow: 'rgba(20, 22, 26, 0.08)',
    slabTop: '#f2f3f5',
    slabTop2: '#e9ebee',
    slabLeft: '#dfe2e6',
    slabRight: '#cfd4da',
  };

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const easeOut = (v) => { const c = clamp01(v); return 1 - Math.pow(1 - c, 3); };
  const easeExpo = (v) => { const c = clamp01(v); return c >= 1 ? 1 : 1 - Math.pow(2, -9 * c); };
  const easeInOut = (v) => { const c = clamp01(v); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
  const springOut = (v) => { const c = clamp01(v); if (c <= 0 || c >= 1) return c; return 1 + Math.pow(2, -9 * c) * Math.sin((c * 6.5 - 0.75) * Math.PI * 0.48) * 0.09; };
  const win = (t, a, b) => easeOut((t - a) / (b - a));
  const winIO = (t, a, b) => easeInOut((t - a) / (b - a));
  const lerp = (a, b, k) => a + (b - a) * k;

  function isoProj(W, H, baseDiv, scMult, cxFrac, cyBase) {
    const sc = Math.min(W / baseDiv, H / 400, 1.0) * scMult;
    const cx = W * cxFrac;
    const cy = cyBase;
    return { sc, cx, cy, p(x, y, z) { return [cx + (x - y) * 0.866025 * sc, cy + (x + y) * 0.44 * sc - z * sc]; } };
  }

  function poly(ctx, pts, fill, stroke, lw = 1.05) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr); ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr); ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawSigil(ctx, type, cx, cy, col, sz = 4.2) {
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.25; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (type === 'cont') {
      ctx.beginPath(); ctx.arc(cx, cy, sz * 0.78, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'proc') {
      for (const dx of [-sz * 0.42, sz * 0.25]) {
        ctx.beginPath(); ctx.moveTo(cx + dx - sz * 0.35, cy - sz * 0.65); ctx.lineTo(cx + dx + sz * 0.32, cy); ctx.lineTo(cx + dx - sz * 0.35, cy + sz * 0.65); ctx.stroke();
      }
    } else if (type === 'gdc') {
      ctx.beginPath(); ctx.moveTo(cx, cy - sz); ctx.lineTo(cx + sz, cy); ctx.lineTo(cx, cy + sz); ctx.lineTo(cx - sz, cy); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, sz * 0.32, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'entail') {
      ctx.beginPath(); ctx.moveTo(cx - sz * 0.55, cy - sz * 0.8); ctx.lineTo(cx - sz * 0.55, cy + sz * 0.8);
      ctx.moveTo(cx - sz * 0.55, cy); ctx.lineTo(cx + sz * 0.72, cy); ctx.stroke();
    }
    ctx.restore();
  }

  function strokePolylineProgress(ctx, pts, progress) {
    const k = clamp01(progress);
    if (k <= 0.001 || pts.length < 2) return pts[0];
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      segs.push(d); total += d;
    }
    if (total <= 0.001) return pts[pts.length - 1];
    let rem = total * k;
    let tip = pts[0];
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < segs.length; i++) {
      const a = pts[i], b = pts[i + 1], len = segs[i];
      if (rem >= len) {
        ctx.lineTo(b[0], b[1]); tip = b; rem -= len;
      } else {
        const f = len > 0 ? rem / len : 0;
        tip = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
        ctx.lineTo(tip[0], tip[1]); break;
      }
    }
    ctx.stroke();
    return tip;
  }

  function strokeQuadProgress(ctx, p0, pc, p1, progress) {
    const k = clamp01(progress);
    if (k <= 0.001) return p0;
    const q0 = [lerp(p0[0], pc[0], k), lerp(p0[1], pc[1], k)];
    const q1 = [lerp(pc[0], p1[0], k), lerp(pc[1], p1[1], k)];
    const end = [lerp(q0[0], q1[0], k), lerp(q0[1], q1[1], k)];
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.quadraticCurveTo(q0[0], q0[1], end[0], end[1]);
    ctx.stroke();
    return end;
  }

  function quadPt(p0, pc, p1, u) {
    const m = 1 - u;
    return [m * m * p0[0] + 2 * m * u * pc[0] + u * u * p1[0], m * m * p0[1] + 2 * m * u * pc[1] + u * u * p1[1]];
  }

  function drawPulseComet(ctx, ptsFn, u, col, r = 4.6, trail = 0.14) {
    if (u <= 0.005 || u >= 0.992) return;
    const fade = u > 0.90 ? clamp01((0.992 - u) / 0.092) : 1;
    ctx.save();
    const steps = 10;
    for (let s = steps; s >= 1; s--) {
      const tu = Math.max(0, u - (s / steps) * trail);
      const pt = ptsFn(tu);
      const frac = 1 - s / steps;
      ctx.fillStyle = col;
      ctx.globalAlpha = frac * frac * 0.28 * fade;
      ctx.beginPath(); ctx.arc(pt[0], pt[1], r * (0.45 + 0.55 * frac), 0, Math.PI * 2); ctx.fill();
    }
    const head = ptsFn(clamp01(u));
    ctx.globalAlpha = 0.22 * fade; ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(head[0], head[1], r * 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = fade; ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(head[0], head[1], r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4f5f6';
    ctx.beginPath(); ctx.arc(head[0], head[1], r * 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawRipple(ctx, x, y, rx, ry, k, col) {
    if (k <= 0.01 || k >= 0.99) return;
    ctx.save();
    ctx.strokeStyle = col;
    ctx.globalAlpha = (1 - k) * 0.65;
    ctx.lineWidth = lerp(2.0, 0.7, k);
    ctx.beginPath();
    ctx.ellipse(x, y, rx * (0.5 + 0.95 * easeOut(k)), ry * (0.5 + 0.95 * easeOut(k)), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Cached flat architectural limestone-vellum plate background (zero per-frame dot-grid loops!)
  const bgCache = new Map();
  function drawBg(ctx, W, H) {
    const key = `${W}x${H}`;
    let cached = bgCache.get(key);
    if (!cached) {
      cached = document.createElement('canvas');
      cached.width = W;
      cached.height = H;
      const gctx = cached.getContext('2d');
      const grad = gctx.createRadialGradient(W * 0.50, H * 0.45, 24, W * 0.50, H * 0.50, Math.max(W, H) * 0.76);
      grad.addColorStop(0, P.canvasLit);
      grad.addColorStop(1, P.canvas);
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, W, H);
      // Four whisper-quiet gold architectural registration crosshairs at plate corners
      gctx.strokeStyle = 'rgba(154, 118, 52, 0.28)';
      gctx.lineWidth = 1;
      const m = 12, arm = 4;
      for (const [cx, cy] of [[m, m], [W - m, m], [m, H - m], [W - m, H - m]]) {
        gctx.beginPath();
        gctx.moveTo(cx - arm, cy); gctx.lineTo(cx + arm, cy);
        gctx.moveTo(cx, cy - arm); gctx.lineTo(cx, cy + arm);
        gctx.stroke();
      }
      if (bgCache.size > 6) bgCache.clear();
      bgCache.set(key, cached);
    }
    ctx.drawImage(cached, 0, 0, W, H);
  }

  function drawFlatTableRef(ctx, x, y, w, mob, rowVis, hits, lift, queryMatch, alpha = 1) {
    if (alpha <= 0.02) return;
    const hdrH = mob ? 15 : 19, rowH = mob ? 14 : 20, bh = hdrH + rowH * 3;
    const rows = [
      { id: 'Batch_04', val: mob ? '3 drums' : '3 factory drums', col: P.ochre, bg: P.ochreSoft },
      { id: 'Batch_04', val: mob ? '24-vial tray' : '24-vial lab tray', col: P.cobalt, bg: P.cobaltSoft },
      { id: 'Batch_04', val: mob ? 'queue sheet' : 'logistics queue sheet', col: P.gdc, bg: P.gdcSoft }
    ];
    ctx.save();
    ctx.globalAlpha = alpha;
    roundRectPath(ctx, x, y, w, bh, 2);
    ctx.fillStyle = P.s1; ctx.fill();
    ctx.strokeStyle = 'rgba(20, 22, 26, 0.16)'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.fillStyle = P.s2; ctx.fillRect(x + 0.5, y + 0.5, w - 1, hdrH - 0.5);
    ctx.strokeStyle = P.bdSub; ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.moveTo(x, y + hdrH); ctx.lineTo(x + w, y + hdrH); ctx.stroke();
    const colSplit = x + (mob ? 62 : 76);
    ctx.beginPath(); ctx.moveTo(colSplit, y); ctx.lineTo(colSplit, y + bh); ctx.stroke();
    ctx.font = `500 ${mob ? 8.3 : 9.5}px ` + F;
    ctx.fillStyle = P.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('Batch_ID', x + (mob ? 6 : 8), y + hdrH / 2);
    ctx.fillText('Logged item', colSplit + (mob ? 6 : 8), y + hdrH / 2);

    rows.forEach((r, i) => {
      const rv = rowVis[i];
      if (rv <= 0.02) return;
      const ry = y + hdrH + i * rowH;
      const isHit = hits[i] > 0.5;
      const isMatch = queryMatch > 0.35 && i === 0;
      const isDim = queryMatch > 0.35 && i > 0;
      ctx.save();
      ctx.globalAlpha = alpha * rv * (isDim ? 0.38 : 1);
      if (isMatch) { ctx.fillStyle = P.clearBg; ctx.fillRect(x + 0.6, ry + 0.4, w - 1.2, rowH - 0.8); }
      else if (isHit) { ctx.fillStyle = P.avoidBg; ctx.fillRect(x + 0.6, ry + 0.4, w - 1.2, rowH - 0.8); }
      else if (lift > 0.4) { ctx.fillStyle = r.bg; ctx.fillRect(x + 0.6, ry + 0.4, w - 1.2, rowH - 0.8); }
      const barCol = isMatch ? P.clear : (isHit ? P.avoid : r.col);
      ctx.fillStyle = barCol; ctx.fillRect(x + 0.5, ry + 0.5, 2.2, rowH - 1);
      if (i > 0) {
        ctx.strokeStyle = P.bdSub; ctx.lineWidth = 0.75;
        ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x + w, ry); ctx.stroke();
      }
      ctx.font = `500 ${mob ? 8.5 : 10}px ` + F;
      ctx.fillStyle = isMatch ? P.clear : (isHit ? P.avoid : P.ink1);
      ctx.fillText(r.id, x + (mob ? 6 : 8), ry + rowH / 2);
      ctx.font = `400 ${mob ? 8.5 : 10}px ` + F;
      ctx.fillStyle = isMatch ? P.ink1 : (isHit ? P.avoid : P.ink2);
      ctx.fillText(r.val, colSplit + (mob ? 6 : 8), ry + rowH / 2);
      ctx.restore();
    });
    ctx.restore();
  }

  function drawSlabShadow(ctx, proj, x, y, z, rx, ry, alpha = 1) {
    if (alpha <= 0.01) return;
    ctx.save();
    for (let s = 0; s < 3; s++) {
      const off = 4 + s * 4.5;
      const pts = [
        proj.p(x - rx + off, y - ry + off, z),
        proj.p(x + rx + off, y - ry + off, z),
        proj.p(x + rx + off, y + ry + off, z),
        proj.p(x - rx + off, y + ry + off, z)
      ];
      poly(ctx, pts, `rgba(20, 22, 26, ${(0.038 - s * 0.010) * alpha})`, null);
    }
    ctx.restore();
  }

  function drawPrism(ctx, proj, x, y, z, rx, ry, h, topF, leftF, rightF, stroke, lw = 1.05, bevel = true) {
    const a0 = proj.p(x - rx, y - ry, z), b0 = proj.p(x + rx, y - ry, z), c0 = proj.p(x + rx, y + ry, z), d0 = proj.p(x - rx, y + ry, z);
    const a1 = proj.p(x - rx, y - ry, z + h), b1 = proj.p(x + rx, y - ry, z + h), c1 = proj.p(x + rx, y + ry, z + h), d1 = proj.p(x - rx, y + ry, z + h);
    poly(ctx, [d0, c0, c1, d1], leftF, stroke, lw);
    poly(ctx, [b0, c0, c1, b1], rightF, stroke, lw);
    let fillTop = topF;
    if (topF === P.slabTop) {
      const tg = ctx.createLinearGradient(a1[0], a1[1], c1[0], c1[1]);
      tg.addColorStop(0, '#f7f8f9');
      tg.addColorStop(0.55, P.slabTop);
      tg.addColorStop(1, P.slabTop2);
      fillTop = tg;
    }
    poly(ctx, [a1, b1, c1, d1], fillTop, stroke, lw);
    if (bevel && h >= 4) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 0.85;
      ctx.beginPath(); ctx.moveTo(d1[0], d1[1]); ctx.lineTo(a1[0], a1[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke();
      ctx.restore();
    }
    return proj.p(x, y, z + h);
  }

  function drawGlassPlane(ctx, proj, rx, ry, z, fillTop, fillL, fillR, stroke, alpha = 1) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    drawPrism(ctx, proj, 0, 0, z, rx, ry, 5.5, fillTop, fillL, fillR, stroke, 1.1, true);
    ctx.strokeStyle = stroke;
    ctx.globalAlpha = alpha * 0.14;
    ctx.lineWidth = 0.75;
    for (let gx = -rx + 46; gx < rx; gx += 46) {
      const p1 = proj.p(gx, -ry + 4, z + 5.6), p2 = proj.p(gx, ry - 4, z + 5.6);
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    }
    for (let gy = -ry + 32; gy < ry; gy += 32) {
      const p1 = proj.p(-rx + 4, gy, z + 5.6), p2 = proj.p(rx - 4, gy, z + 5.6);
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    }
    ctx.restore();
  }

  // Calm architectural folio callouts (neutral hairline border + 2.2px pigment spine; full status fill strictly on alert/verified states)
  function drawCallout(ctx, ax, ay, lx, ly, align, title, sub, color, bgFill, reveal = 1, fadeOut = 1, compact = false, maxW = 999, sigil = null) {
    const r = clamp01(reveal), fo = clamp01(fadeOut);
    if (r <= 0.01 || fo <= 0.01) return;
    const dotK = easeExpo(r / 0.28);
    const lineK = easeOut((r - 0.10) / 0.48);
    const boxK = easeOut((r - 0.42) / 0.58);
    const tFs = compact ? 10 : 11.8, sFs = compact ? 8.8 : 10.2;
    const sigPad = sigil ? (compact ? 11 : 14) : 0;
    const isStatus = color === P.avoid || (bgFill === P.clearBg && color === P.clear) || color === P.warn;
    ctx.save();
    ctx.font = `500 ${tFs}px ` + F;
    const tw = ctx.measureText(title).width + sigPad;
    ctx.font = `400 ${sFs}px ` + F;
    const sw = sub ? ctx.measureText(sub).width : 0;
    const padX = compact ? 12 : 20;
    const bw = Math.min(maxW, Math.max(tw, sw) + padX), bh = sub ? (compact ? 26 : 36) : (compact ? 20 : 24);

    ctx.globalAlpha = fo * dotK * 0.22;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(ax, ay, (compact ? 4.6 : 5.8) * dotK, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = fo * dotK;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(ax, ay, (compact ? 2.1 : 2.6) * (0.6 + 0.4 * dotK), 0, Math.PI * 2); ctx.fill();

    if (lineK > 0.01) {
      ctx.globalAlpha = fo;
      ctx.strokeStyle = color; ctx.lineWidth = compact ? 1.0 : 1.1;
      const linePts = align === 'center'
        ? [[ax, ay], [ax, ay > ly ? ly + bh / 2 : ly - bh / 2]]
        : [[ax, ay], [ax, ly], [lx, ly]];
      strokePolylineProgress(ctx, linePts, lineK);
    }
    if (boxK > 0.01) {
      const shift = (1 - boxK) * 4.5 * (align === 'left' ? -1 : align === 'right' ? 1 : 0);
      const shiftY = align === 'center' ? (1 - boxK) * 4.5 : 0;
      let bx = (align === 'left' ? lx : align === 'right' ? lx - bw : lx - bw / 2) + shift;
      if (maxW < 900) bx = Math.max(6, Math.min(maxW - bw + 6, bx));
      const by = ly - bh / 2 + shiftY;
      ctx.globalAlpha = fo * boxK;
      roundRectPath(ctx, bx, by, bw, bh, 2);
      ctx.fillStyle = P.s1; ctx.fill();
      if (isStatus && bgFill) { ctx.fillStyle = bgFill; ctx.fill(); }
      ctx.strokeStyle = isStatus ? color : 'rgba(20, 22, 26, 0.15)';
      ctx.lineWidth = compact ? 0.9 : 0.95; ctx.stroke();
      ctx.fillStyle = color; ctx.fillRect(bx, by + 0.5, compact ? 2.0 : 2.2, bh - 1);

      const tx = bx + (compact ? 6 : 10);
      const ty = sub ? by + (compact ? 8.5 : 12.5) : by + bh / 2;
      if (sigil) drawSigil(ctx, sigil, tx + (compact ? 3.5 : 4.5), ty, color, compact ? 3.2 : 3.8);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `500 ${tFs}px ` + F;
      ctx.fillStyle = P.ink1; ctx.fillText(title, tx + sigPad, ty);
      if (sub) { ctx.font = `400 ${sFs}px ` + F; ctx.fillStyle = P.muted; ctx.fillText(sub, tx, by + (compact ? 19 : 26.5)); }
    }
    ctx.restore();
  }

  function drawRightRail(ctx, pt, railLeft, W, yCard, title, sub, col, bg, reveal = 1, fadeOut = 1, compact = false, sigil = null) {
    const r = clamp01(reveal), fo = clamp01(fadeOut);
    if (r <= 0.01 || fo <= 0.01) return;
    const dotK = easeExpo(r / 0.28);
    const lineK = easeOut((r - 0.10) / 0.48);
    const boxK = easeOut((r - 0.42) / 0.58);
    const sigPad = sigil ? (compact ? 10.5 : 14) : 0;
    const isStatus = col === P.avoid || (bg === P.clearBg && col === P.clear);
    ctx.save();
    ctx.globalAlpha = fo * dotK * 0.22;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(pt[0], pt[1], (compact ? 4.6 : 5.8) * dotK, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = fo * dotK;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(pt[0], pt[1], (compact ? 2.2 : 2.8) * (0.6 + 0.4 * dotK), 0, Math.PI * 2); ctx.fill();
    if (lineK > 0.01) {
      ctx.globalAlpha = fo;
      ctx.strokeStyle = col; ctx.lineWidth = compact ? 1.0 : 1.1;
      const elbow = Math.max(pt[0] + 4, railLeft - (compact ? 6 : 12));
      strokePolylineProgress(ctx, [pt, [elbow, pt[1]], [elbow, yCard], [railLeft, yCard]], lineK);
    }
    if (boxK > 0.01) {
      const rightPad = compact ? 6 : 18;
      const bw = Math.max(compact ? 86 : 150, W - rightPad - railLeft), bh = sub ? (compact ? 27 : 38) : (compact ? 21 : 28);
      const bx = railLeft - (1 - boxK) * 5, by = yCard - bh / 2;
      ctx.globalAlpha = fo * boxK;
      roundRectPath(ctx, bx, by, bw, bh, 2);
      ctx.fillStyle = P.s1; ctx.fill();
      if (isStatus && bg) { ctx.fillStyle = bg; ctx.fill(); }
      ctx.strokeStyle = isStatus ? col : 'rgba(20, 22, 26, 0.15)';
      ctx.lineWidth = compact ? 0.9 : 0.95; ctx.stroke();
      ctx.fillStyle = col; ctx.fillRect(bx, by + 0.5, compact ? 2.0 : 2.2, bh - 1);

      const tx = bx + (compact ? 6 : 10);
      const ty = sub ? by + (compact ? 9 : 13) : by + bh / 2;
      if (sigil) drawSigil(ctx, sigil, tx + (compact ? 3.2 : 4.2), ty, col, compact ? 3.1 : 3.8);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `500 ${compact ? 9.6 : 11.4}px ` + F; ctx.fillStyle = P.ink1;
      ctx.fillText(title, tx + sigPad, ty);
      if (sub) { ctx.font = `400 ${compact ? 8.5 : 10.2}px ` + F; ctx.fillStyle = P.muted; ctx.fillText(sub, tx, by + (compact ? 19.5 : 27)); }
    }
    ctx.restore();
  }

  function drawDrums3D(ctx, proj, x, y, z, accent, alpha = 1, scale = 1) {
    if (alpha <= 0.01) return proj.p(x, y, z + 33 * scale);
    ctx.save(); ctx.globalAlpha = alpha;
    const sc = proj.sc * scale, offsets = [[-16 * scale, -8 * scale], [15 * scale, -8 * scale], [0, 13 * scale]], r = 13, h = 34 * scale;
    const sh = proj.p(x + 3, y + 5, z + 0.5);
    ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(sh[0], sh[1], 40 * sc, 21 * sc, 0, 0, Math.PI * 2); ctx.fill();
    offsets.sort((u, v) => (u[0] + u[1]) - (v[0] + v[1]));
    for (const [ox, oy] of offsets) {
      const bot = proj.p(x + ox, y + oy, z), top = proj.p(x + ox, y + oy, z + h), rx = r * 1.06 * sc, ry = r * 0.55 * sc;
      const ao = proj.p(x + ox + 1.5, y + oy + 2, z + 0.3);
      ctx.fillStyle = 'rgba(20,22,26,0.11)'; ctx.beginPath(); ctx.ellipse(ao[0], ao[1], rx * 1.08, ry * 1.15, 0, 0, Math.PI * 2); ctx.fill();
      const grad = ctx.createLinearGradient(bot[0] - rx, 0, bot[0] + rx, 0);
      grad.addColorStop(0, '#dcd2bf'); grad.addColorStop(0.24, '#faf8f3'); grad.addColorStop(0.46, '#eee5d4'); grad.addColorStop(0.78, '#d2c1a2'); grad.addColorStop(1, '#b59c72');
      ctx.beginPath(); ctx.moveTo(top[0] - rx, top[1]); ctx.lineTo(bot[0] - rx, bot[1]);
      ctx.ellipse(bot[0], bot[1], rx, ry, 0, Math.PI, 0, true); ctx.lineTo(top[0] + rx, top[1]); ctx.closePath();
      ctx.fillStyle = grad; ctx.fill(); ctx.strokeStyle = accent; ctx.lineWidth = 1.05; ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.fillRect(bot[0] - rx * 0.56, top[1] + ry * 0.4, rx * 0.24, bot[1] - top[1] - ry * 0.2);

      for (const frac of [0.33, 0.67]) {
        const mid = proj.p(x + ox, y + oy, z + h * frac);
        ctx.beginPath(); ctx.ellipse(mid[0], mid[1], rx * 1.01, ry * 1.01, 0, 0.06 * Math.PI, 0.94 * Math.PI);
        ctx.strokeStyle = accent; ctx.globalAlpha = alpha * 0.56; ctx.lineWidth = 1.05; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(mid[0], mid[1] - 1.1 * sc, rx * 0.96, ry * 0.96, 0, 0.12 * Math.PI, 0.88 * Math.PI);
        ctx.strokeStyle = 'rgba(255,255,255,0.62)'; ctx.lineWidth = 0.7; ctx.stroke();
        ctx.globalAlpha = alpha;
      }
      ctx.beginPath(); ctx.ellipse(top[0], top[1], rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#faf9f6'; ctx.fill(); ctx.strokeStyle = accent; ctx.lineWidth = 1.1; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(top[0], top[1] + 0.6 * sc, rx * 0.80, ry * 0.78, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#eee9de'; ctx.fill(); ctx.strokeStyle = accent; ctx.globalAlpha = alpha * 0.42; ctx.lineWidth = 0.75; ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.beginPath(); ctx.ellipse(top[0] + rx * 0.34, top[1] - ry * 0.14, 2.3 * sc, 1.2 * sc, 0, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
      ctx.beginPath(); ctx.ellipse(top[0] - rx * 0.36, top[1] + ry * 0.16, 1.4 * sc, 0.8 * sc, 0, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
    }
    ctx.restore(); return proj.p(x, y, z + h);
  }

  function drawVialTray3D(ctx, proj, x, y, z, accent, alpha = 1) {
    if (alpha <= 0.01) return proj.p(x, y, z + 25);
    ctx.save(); ctx.globalAlpha = alpha; const sc = proj.sc;
    const sh = proj.p(x + 3, y + 5, z + 0.5);
    ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(sh[0], sh[1], 44 * sc, 22 * sc, 0, 0, Math.PI * 2); ctx.fill();
    drawPrism(ctx, proj, x, y, z, 34, 24, 8.5, '#f2f5f8', '#dae1e9', '#c5d0dc', accent, 1.1);
    poly(ctx, [proj.p(x - 28, y - 18, z + 8.7), proj.p(x + 28, y - 18, z + 8.7), proj.p(x + 28, y + 18, z + 8.7), proj.p(x - 28, y + 18, z + 8.7)], 'rgba(54,81,107,0.07)', 'rgba(54,81,107,0.20)', 0.75);
    for (const ry of [-12, 0, 12]) for (const rx of [-20, -6.7, 6.7, 20]) {
      const vb = proj.p(x + rx, y + ry, z + 8.6), vm = proj.p(x + rx, y + ry, z + 16), vt = proj.p(x + rx, y + ry, z + 23.5), vr = 3.5 * sc, vry = 1.85 * sc;
      ctx.beginPath(); ctx.moveTo(vt[0] - vr, vt[1]); ctx.lineTo(vb[0] - vr, vb[1]);
      ctx.ellipse(vb[0], vb[1], vr, vry, 0, Math.PI, 0, true); ctx.lineTo(vt[0] + vr, vt[1]); ctx.closePath();
      ctx.fillStyle = '#fbfcfd'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(vm[0] - vr * 0.85, vm[1]); ctx.lineTo(vb[0] - vr * 0.85, vb[1]);
      ctx.ellipse(vb[0], vb[1], vr * 0.85, vry * 0.85, 0, Math.PI, 0, true); ctx.lineTo(vm[0] + vr * 0.85, vm[1]); ctx.closePath();
      ctx.fillStyle = accent === P.clear ? 'rgba(51,99,76,0.26)' : (accent === P.avoid ? 'rgba(134,50,62,0.24)' : 'rgba(54,81,107,0.22)'); ctx.fill();
      ctx.beginPath(); ctx.moveTo(vt[0] - vr, vt[1]); ctx.lineTo(vb[0] - vr, vb[1]);
      ctx.ellipse(vb[0], vb[1], vr, vry, 0, Math.PI, 0, true); ctx.lineTo(vt[0] + vr, vt[1]); ctx.closePath();
      ctx.strokeStyle = accent; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(vt[0], vt[1], vr * 1.05, vry * 1.05, 0, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
      ctx.beginPath(); ctx.ellipse(vt[0] - vr * 0.25, vt[1] - vry * 0.15, vr * 0.35, vry * 0.35, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.58)'; ctx.fill();
    }
    ctx.restore(); return proj.p(x, y, z + 25);
  }

  function drawRecordStack3D(ctx, proj, x, y, z, accent, alpha = 1, scale = 1, seal = null) {
    if (alpha <= 0.01) return proj.p(x, y, z + 16 * scale);
    ctx.save(); ctx.globalAlpha = alpha; const sc = proj.sc * scale;
    const sh = proj.p(x + 3, y + 5, z + 0.5);
    ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(sh[0], sh[1], 40 * sc, 21 * sc, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 3; i++) {
      drawPrism(ctx, proj, x + (i - 1) * 1.5, y + (1 - i) * 1.5, z + i * 4.9 * scale, 29.5 * scale, 22.5 * scale, 3 * scale, '#f5f6f7', '#e0e6e7', '#cbd6d8', accent, 1.0, i === 2);
    }
    const topZ = z + 13 * scale;
    poly(ctx, [proj.p(x - 19 * scale, y - 14 * scale, topZ), proj.p(x + 19 * scale, y - 14 * scale, topZ), proj.p(x + 19 * scale, y - 8 * scale, topZ), proj.p(x - 19 * scale, y - 8 * scale, topZ)], accent, null);
    ctx.strokeStyle = accent; ctx.globalAlpha = alpha * 0.45; ctx.lineWidth = 1.1 * sc;
    for (const ly of [-2, 3.5, 9, 14]) {
      const a = proj.p(x - 19 * scale, y + ly * scale, topZ), b = proj.p(x + (ly === 14 ? 4 : 18) * scale, y + ly * scale, topZ);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    if (seal) {
      const sp = proj.p(x + 12 * scale, y + 11 * scale, topZ + 0.3);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = seal === 'ok' ? P.clear : P.avoid;
      ctx.beginPath(); ctx.ellipse(sp[0], sp[1], 5.5 * sc, 3.2 * sc, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore(); return proj.p(x, y, z + 16 * scale);
  }

  function drawSqlDb3D(ctx, proj, x, y, z, accent, label, alpha = 1, ledCol = null) {
    if (alpha <= 0.01) return proj.p(x, y, z + 31);
    ctx.save(); ctx.globalAlpha = alpha; const sc = proj.sc, rx = 35 * sc, ry = 18 * sc;
    const sh = proj.p(x + 3, y + 5, z + 0.5);
    ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(sh[0], sh[1], rx * 1.15, ry * 1.18, 0, 0, Math.PI * 2); ctx.fill();
    for (let tier = 0; tier < 3; tier++) {
      const tz = z + tier * 10.6, bot = proj.p(x, y, tz), top = proj.p(x, y, tz + 8.8);
      const grad = ctx.createLinearGradient(bot[0] - rx, 0, bot[0] + rx, 0);
      grad.addColorStop(0, '#dadde2'); grad.addColorStop(0.25, '#f8f9fb'); grad.addColorStop(0.55, '#ebedf1'); grad.addColorStop(0.84, '#cfd4db'); grad.addColorStop(1, '#b6bcc5');
      ctx.beginPath(); ctx.moveTo(top[0] - rx, top[1]); ctx.lineTo(bot[0] - rx, bot[1]);
      ctx.ellipse(bot[0], bot[1], rx, ry, 0, Math.PI, 0, true); ctx.lineTo(top[0] + rx, top[1]); ctx.closePath();
      ctx.fillStyle = grad; ctx.fill(); ctx.strokeStyle = accent; ctx.lineWidth = 1.0; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(top[0], top[1], rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = tier === 2 ? '#f7f8fa' : '#f1f3f5'; ctx.fill(); ctx.strokeStyle = accent; ctx.lineWidth = 1.0; ctx.stroke();
      if (ledCol) {
        const led = proj.p(x + 15, y + 18, tz + 4.4);
        ctx.fillStyle = ledCol;
        ctx.beginPath(); ctx.arc(led[0], led[1], 1.7 * sc, 0, Math.PI * 2); ctx.fill();
      }
    }
    const topC = proj.p(x, y, z + 30.2);
    ctx.beginPath(); ctx.ellipse(topC[0], topC[1], rx * 0.84, ry * 0.82, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,22,26,0.16)'; ctx.lineWidth = 0.75; ctx.stroke();
    if (label) {
      ctx.font = `500 ${Math.max(8, Math.min(10, Math.round(11 * sc)))}px ` + F;
      ctx.fillStyle = P.ink1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, topC[0], topC[1]);
    }
    ctx.restore(); return topC;
  }

  function drawSingleVial3D(ctx, proj, x, y, z, accent, alpha = 1) {
    if (alpha <= 0.01) return proj.p(x, y, z + 35);
    ctx.save(); ctx.globalAlpha = alpha; const sc = proj.sc, rx = 11.5 * sc, ry = 6.0 * sc, h = 35;
    const bot = proj.p(x, y, z), top = proj.p(x, y, z + h), mid = proj.p(x, y, z + 18), sh = proj.p(x + 2.5, y + 4, z + 0.5);
    ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(sh[0], sh[1], 17 * sc, 9 * sc, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(top[0] - rx, top[1]); ctx.lineTo(bot[0] - rx, bot[1]);
    ctx.ellipse(bot[0], bot[1], rx, ry, 0, Math.PI, 0, true); ctx.lineTo(top[0] + rx, top[1]); ctx.closePath();
    ctx.fillStyle = '#f8fafc'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(mid[0] - rx * 0.86, mid[1]); ctx.lineTo(bot[0] - rx * 0.86, bot[1]);
    ctx.ellipse(bot[0], bot[1], rx * 0.86, ry * 0.86, 0, Math.PI, 0, true); ctx.lineTo(mid[0] + rx * 0.86, mid[1]); ctx.closePath();
    ctx.fillStyle = 'rgba(54, 81, 107, 0.22)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(mid[0], mid[1], rx * 0.86, ry * 0.86, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(54, 81, 107, 0.30)'; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(top[0] - rx * 0.62, top[1] + ry * 0.6, rx * 0.25, bot[1] - top[1] - ry);
    ctx.strokeStyle = accent; ctx.globalAlpha = alpha * 0.45; ctx.lineWidth = 0.8;
    for (const gz of [9, 15, 21, 27]) {
      const gp = proj.p(x, y, z + gz);
      ctx.beginPath(); ctx.moveTo(gp[0] + rx * 0.25, gp[1]); ctx.lineTo(gp[0] + rx * 0.72, gp[1]); ctx.stroke();
    }
    ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.moveTo(top[0] - rx, top[1]); ctx.lineTo(bot[0] - rx, bot[1]);
    ctx.ellipse(bot[0], bot[1], rx, ry, 0, Math.PI, 0, true); ctx.lineTo(top[0] + rx, top[1]); ctx.closePath();
    ctx.strokeStyle = accent; ctx.lineWidth = 1.05; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(top[0], top[1], rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
    ctx.beginPath(); ctx.ellipse(top[0] - rx * 0.22, top[1] - ry * 0.15, rx * 0.38, ry * 0.35, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
    ctx.restore(); return top;
  }

  function drawAssayInstrument3D(ctx, proj, x, y, z, accent, alpha = 1, t = 0) {
    if (alpha <= 0.01) return proj.p(x, y, z + 27);
    ctx.save(); ctx.globalAlpha = alpha; const sc = proj.sc;
    const sh = proj.p(x + 3, y + 5, z + 0.5);
    ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(sh[0], sh[1], 35 * sc, 18 * sc, 0, 0, Math.PI * 2); ctx.fill();
    drawPrism(ctx, proj, x, y, z, 26, 21, 6, '#edf0f4', '#d4dce5', '#bfc9d6', accent, 1.0, false);
    const top = drawPrism(ctx, proj, x, y, z + 6, 24.5, 19.5, 21, '#f4f6f9', '#dce2ea', '#c7d1de', accent, 1.1, true);
    poly(ctx, [proj.p(x - 15, y - 9, z + 27.4), proj.p(x + 15, y - 9, z + 27.4), proj.p(x + 15, y + 5, z + 27.4), proj.p(x - 15, y + 5, z + 27.4)], '#1c2633', accent, 0.85);
    const shift = Math.sin(t * 2.2) * 1.4;
    ctx.strokeStyle = '#b8cde0'; ctx.lineWidth = 1.2;
    const wPts = [[-11, -1], [-6, -1.5], [-2, -6 + shift * 0.5], [2, 1.5], [6, -4.5 - shift * 0.4], [11, -1]].map(([dx, dy]) => proj.p(x + dx, y + dy, z + 27.6));
    ctx.beginPath(); wPts.forEach((p, idx) => idx ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    poly(ctx, [proj.p(x - 10, y + 19.6, z + 11), proj.p(x + 6, y + 19.6, z + 11), proj.p(x + 6, y + 19.6, z + 18), proj.p(x - 10, y + 19.6, z + 18)], '#253447', null);
    const led = proj.p(x + 14, y + 19.6, z + 15);
    ctx.fillStyle = P.clear; ctx.beginPath(); ctx.arc(led[0], led[1], 1.8 * sc, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); return top;
  }

  // Exact 4 Website 3D Animations with Editorial Folio Titles & UK English polish
  const WIDGETS = [
    {
      num: '01',
      title: 'Separate reality from labels',
      std: 'BFO 2020 · Reality layers',
      lines: [
        'Three of your teams log different things as "Batch" (drums, lab vials, and a sheet) inside one column.',
        'When you ask your dashboard or AI how much stock sits in Batch 04, it counts all three and gets it wrong.',
        'We separate them onto physical, process, and record layers so they stay linked without getting mixed up.',
        'Now you run that same query, and it returns only the physical drums while keeping full traceability.'
      ],
      render(ctx, W, H, t) {
        const mob = W < 540;
        const collide = win(t, 4.0, 4.7) * (1 - win(t, 7.6, 8.2));
        const lift = winIO(t, 8.0, 9.3);
        const queryBox = win(t, 12.0, 12.65);
        const queryLine = win(t, 12.55, 13.45);
        const queryMatch = win(t, 13.35, 14.15);
        const spread = lift;

        drawBg(ctx, W, H);

        const baseSc = mob ? Math.min(W / 540, H / 285, 0.54) : Math.min(W / 860, H / 400, 0.94);
        const sc = lerp(baseSc, baseSc * (mob ? 0.76 : 0.87), lift);
        const cx = W * lerp(0.50, mob ? 0.38 : 0.44, lift);
        const cy = H * 0.62 + (mob ? 40 : 48) * lift * sc;
        const proj = { sc, cx, cy, p(x, y, z) { return [cx + (x - y) * 0.866025 * sc, cy + (x + y) * 0.44 * sc - z * sc]; } };
        const z1 = 0, z2 = 86 * lift, z3 = 172 * lift, floorRx = lerp(200, 182, lift), floorRy = lerp(92, 68, lift);

        const box1R = win(t, 0.15, 0.95);
        const trayIn = win(t, 0.95, 1.50), box2R = win(t, 1.15, 1.95);
        const recIn = win(t, 1.95, 2.50), box3R = win(t, 2.15, 2.95);
        const colBadgeR = win(t, 2.95, 3.65);

        const qBoxIn = win(t, 4.05, 4.70) * (1 - win(t, 7.6, 8.15));
        const hit1 = win(t, 4.75, 5.35) * (1 - win(t, 7.6, 8.15));
        const hit2 = win(t, 5.40, 6.00) * (1 - win(t, 7.6, 8.15));
        const hit3 = win(t, 6.05, 6.65) * (1 - win(t, 7.6, 8.15));
        const allHit = win(t, 6.45, 7.05) * (1 - win(t, 7.6, 8.15));

        const rail1R = win(t, 9.05, 9.85);
        const rail2R = win(t, 9.95, 10.75);
        const rail3R = win(t, 10.85, 11.65);
        const provLink1 = win(t, 11.05, 11.55);
        const provLink2 = win(t, 11.35, 11.85);

        drawSlabShadow(ctx, proj, 0, 0, z1, floorRx, floorRy, 1);
        drawPrism(ctx, proj, 0, 0, z1, floorRx, floorRy, 10, allHit > 0.4 ? '#f6eaec' : P.slabTop, P.slabLeft, P.slabRight, allHit > 0.4 ? P.avoid : (lift > 0.5 ? P.ochre : P.bdStr), 1.15);

        if (lift > 0.1) {
          ctx.save(); ctx.globalAlpha = lift * 0.07;
          poly(ctx, [proj.p(-floorRx * 0.9, -floorRy * 0.9, 10.4), proj.p(floorRx * 0.9, -floorRy * 0.9, 10.4), proj.p(floorRx * 0.9, floorRy * 0.9, 10.4), proj.p(-floorRx * 0.9, floorRy * 0.9, 10.4)], P.cobalt, null);
          ctx.restore();
        }

        const flatAlpha = Math.max(0, 1 - lift * 1.45);
        if (flatAlpha > 0.02) {
          ctx.save(); ctx.globalAlpha = flatAlpha;
          for (const divX of [-66, 66]) {
            const a = proj.p(divX, -floorRy + 8, 10.5), b = proj.p(divX, floorRy - 8, 10.5);
            ctx.strokeStyle = allHit > 0.4 ? P.avoidBd : P.bdSub; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]);
          }
          const hL = proj.p(-186, floorRy - 18, 10.5), hR = proj.p(186, floorRy - 18, 10.5);
          ctx.strokeStyle = allHit > 0.4 ? P.avoid : P.bdStr; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(hL[0], hL[1]); ctx.lineTo(hR[0], hR[1]); ctx.stroke();
          if (colBadgeR > 0.02) {
            ctx.globalAlpha = flatAlpha * colBadgeR;
            const txt = mob ? (allHit > 0.45 ? 'All 3 rows collide' : 'One "Batch" column') : (allHit > 0.45 ? 'One query hits all three rows at once' : 'Everything sits in one "Batch" column');
            ctx.font = `500 ${mob ? 9.5 : 10.8}px ` + F;
            const lw = ctx.measureText(txt).width + (mob ? 12 : 18);
            const rawLbl = proj.p(-116, floorRy + 38, 0);
            const bx = mob ? 8 : Math.max(12, Math.min(W - lw - 12, rawLbl[0] - lw / 2));
            const by = (mob ? H - 27 : Math.min(H - 30, rawLbl[1] - 11)) + (1 - colBadgeR) * 4;
            const bh = mob ? 19 : 22;
            roundRectPath(ctx, bx, by, lw, bh, 2);
            ctx.fillStyle = allHit > 0.45 ? P.avoidBg : P.s1; ctx.fill();
            ctx.strokeStyle = allHit > 0.45 ? P.avoid : 'rgba(20, 22, 26, 0.16)'; ctx.lineWidth = 1; ctx.stroke();
            ctx.fillStyle = allHit > 0.45 ? P.avoid : P.ink2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(txt, bx + lw / 2, by + bh / 2);
          }
          ctx.restore();
        }

        if (lift > 0.06) {
          ctx.save(); ctx.globalAlpha = lift * 0.40; ctx.strokeStyle = P.bdStr; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
          for (const [cxp, cyp] of [[-floorRx, -floorRy], [floorRx, -floorRy], [floorRx, floorRy], [-floorRx, floorRy]]) {
            const bot = proj.p(cxp, cyp, 10), top = proj.p(cxp, cyp, z3 + 6);
            ctx.beginPath(); ctx.moveTo(bot[0], bot[1]); ctx.lineTo(top[0], top[1]); ctx.stroke();
          }
          ctx.setLineDash([]); ctx.restore();
        }

        const drumX = lerp(-124, -104, spread), drumY = lerp(-4, 20, spread);
        if (queryMatch > 0.05) {
          ctx.save(); ctx.globalAlpha = queryMatch;
          const ring = proj.p(drumX, drumY, 11);
          ctx.fillStyle = 'rgba(51, 99, 76, 0.10)';
          ctx.beginPath(); ctx.ellipse(ring[0], ring[1], 50 * sc * springOut(queryMatch), 26 * sc * springOut(queryMatch), 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = P.clear; ctx.lineWidth = 1.7; ctx.stroke();
          ctx.setLineDash([4, 4]); ctx.lineWidth = 1.0; ctx.globalAlpha = queryMatch * 0.55;
          ctx.beginPath(); ctx.ellipse(ring[0], ring[1], 58 * sc, 30 * sc, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]); ctx.restore();
        }
        const drumTop = drawDrums3D(ctx, proj, drumX, drumY, 10, hit1 > 0.7 ? P.avoid : (queryMatch > 0.4 ? P.clear : P.ochre), 1.0);
        const drumBase = proj.p(drumX, drumY, 11);
        drawRipple(ctx, drumBase[0], drumBase[1], 44 * sc, 23 * sc, clamp01((t - 5.2) / 0.8), P.avoid);
        drawRipple(ctx, drumBase[0], drumBase[1], 48 * sc, 25 * sc, clamp01((t - 13.4) / 0.9), P.clear);

        const trayX = lerp(0, -14, spread), trayY = lerp(-4, 6, spread), trayDim = lerp(1.0, 0.36, queryMatch);
        if (lift > 0.05) drawGlassPlane(ctx, proj, floorRx, floorRy, z2, P.cobaltPlane, 'rgba(54,81,107,0.10)', 'rgba(54,81,107,0.16)', P.cobalt, lift * lerp(1.0, 0.50, queryMatch));
        if (provLink1 > 0.02) {
          ctx.save(); ctx.globalAlpha = lerp(0.85, 0.42, queryMatch);
          const a = proj.p(trayX - 24, trayY + 6, z2 + 6), b = proj.p(drumX + 18, drumY - 6, 30);
          ctx.strokeStyle = P.cobalt; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]);
          strokePolylineProgress(ctx, [a, b], provLink1);
          ctx.setLineDash([]); ctx.restore();
        }
        const trayZDrop = (1 - trayIn) * 14;
        const trayTop = drawVialTray3D(ctx, proj, trayX, trayY, z2 + (lift > 0.05 ? 6 : 10) + trayZDrop, hit2 > 0.7 ? P.avoid : P.cobalt, trayIn * trayDim);
        const trayBase = proj.p(trayX, trayY, 11);
        drawRipple(ctx, trayBase[0], trayBase[1], 44 * sc, 23 * sc, clamp01((t - 5.85) / 0.8), P.avoid);

        const recX = lerp(124, 78, spread), recY = lerp(-4, -14, spread), recDim = lerp(1.0, 0.36, queryMatch);
        if (lift > 0.05) drawGlassPlane(ctx, proj, floorRx, floorRy, z3, P.gdcPlane, 'rgba(46,92,94,0.10)', 'rgba(46,92,94,0.16)', P.gdc, lift * lerp(1.0, 0.50, queryMatch));
        if (provLink2 > 0.02) {
          ctx.save(); ctx.globalAlpha = lerp(0.85, 0.42, queryMatch);
          const a = proj.p(recX - 20, recY + 10, z3 + 6), b = proj.p(trayX + 20, trayY - 6, z2 + 20);
          ctx.strokeStyle = P.gdc; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]);
          strokePolylineProgress(ctx, [a, b], provLink2);
          ctx.setLineDash([]); ctx.restore();
        }
        const recZDrop = (1 - recIn) * 14;
        const recTop = drawRecordStack3D(ctx, proj, recX, recY, z3 + (lift > 0.05 ? 6 : 10) + recZDrop, hit3 > 0.7 ? P.avoid : P.gdc, recIn * recDim);
        const recBase = proj.p(recX, recY, 11);
        drawRipple(ctx, recBase[0], recBase[1], 40 * sc, 21 * sc, clamp01((t - 6.5) / 0.8), P.avoid);

        if (qBoxIn > 0.02) {
          ctx.save();
          const qBoxX = W * 0.50, qBoxY = mob ? 24 : 40, qBh = mob ? 30 : 38;
          const hitPairs = [[drumTop, hit1], [trayTop, hit2], [recTop, hit3]];
          for (const [tgt, hk] of hitPairs) {
            if (hk <= 0.02) continue;
            ctx.globalAlpha = collide;
            ctx.strokeStyle = P.avoid; ctx.lineWidth = mob ? 1.3 : 1.5; ctx.setLineDash([4, 3]);
            const tip = strokePolylineProgress(ctx, [[qBoxX, qBoxY + qBh / 2], [tgt[0], tgt[1] - 4]], hk);
            ctx.setLineDash([]);
            ctx.fillStyle = P.avoid; ctx.beginPath(); ctx.arc(tip[0], tip[1], mob ? 3 : 3.6, 0, Math.PI * 2); ctx.fill();
          }
          ctx.globalAlpha = qBoxIn;
          const qT = mob ? 'Query: "Stock in Batch 04?"' : 'You ask: "How much stock is in Batch 04?"';
          const qS = mob ? (allHit > 0.35 ? 'Grabs all 3 rows and corrupts count' : 'Searching "Batch" column...') : (allHit > 0.35 ? 'It grabs all three rows and corrupts your count' : 'Searching the "Batch" column...');
          ctx.font = `500 ${mob ? 10 : 11.8}px ` + F;
          const tw1 = ctx.measureText(qT).width;
          ctx.font = `400 ${mob ? 8.8 : 10.2}px ` + F;
          const tw2 = ctx.measureText(mob ? 'Grabs all 3 rows and corrupts count' : 'It grabs all three rows and corrupts your count').width;
          const bw = Math.min(W - 14, Math.max(tw1, tw2) + (mob ? 16 : 28));
          const by = qBoxY - qBh / 2 + (1 - qBoxIn) * 4;
          roundRectPath(ctx, qBoxX - bw / 2, by, bw, qBh, 2);
          ctx.fillStyle = P.avoidBg; ctx.fill();
          ctx.strokeStyle = P.avoid; ctx.lineWidth = 1.1; ctx.stroke();
          ctx.fillStyle = P.avoid; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.font = `500 ${mob ? 10 : 11.8}px ` + F; ctx.fillText(qT, qBoxX, by + qBh * 0.34);
          ctx.font = `400 ${mob ? 8.8 : 10.2}px ` + F; ctx.fillText(qS, qBoxX, by + qBh * 0.72);
          ctx.restore();
        }

        if (queryBox > 0.02) {
          ctx.save();
          const qx = mob ? 8 : 18, qBh = mob ? 30 : 40, qy = H - (mob ? 22 : 34);
          const qT = mob ? 'Query: "Stock in Batch 04?"' : 'You ask: "How much stock is in Batch 04?"';
          const qS = mob ? (queryMatch > 0.3 ? '⊢ Physical layer only → Drums' : '⊢ Targeting physical layer...') : (queryMatch > 0.3 ? '⊢ Reads the physical layer only and returns the drums' : '⊢ Targeting the physical layer...');
          ctx.font = `500 ${mob ? 9.8 : 11.4}px ` + F;
          const bw = Math.min(W - 16, Math.max(ctx.measureText(qT).width, ctx.measureText(mob ? '⊢ Physical layer only → Drums' : '⊢ Reads the physical layer only and returns the drums').width) + (mob ? 16 : 24));
          const drumL = proj.p(drumX - 30, drumY + 6, 24);
          if (queryLine > 0.02) {
            ctx.globalAlpha = 1;
            ctx.strokeStyle = P.clear; ctx.lineWidth = mob ? 1.5 : 1.8;
            const anchorX = qx + (mob ? 24 : 48);
            const tip = strokePolylineProgress(ctx, [[anchorX, qy - qBh / 2], [anchorX, drumL[1]], [drumL[0] - 4, drumL[1]]], queryLine);
            ctx.fillStyle = P.clear; ctx.beginPath(); ctx.arc(tip[0], tip[1], mob ? 3 : 3.8, 0, Math.PI * 2); ctx.fill();
          }
          ctx.globalAlpha = queryBox;
          const by = qy - qBh / 2 + (1 - queryBox) * 4;
          roundRectPath(ctx, qx, by, bw, qBh, 2);
          ctx.fillStyle = P.clearBg; ctx.fill();
          ctx.strokeStyle = P.clear; ctx.lineWidth = 1.1; ctx.stroke();
          ctx.fillStyle = P.clear; ctx.fillRect(qx, by + 0.5, 2.2, qBh - 1);
          ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = P.ink1;
          ctx.font = `500 ${mob ? 9.8 : 11.4}px ` + F; ctx.fillText(qT, qx + (mob ? 8 : 12), by + qBh * 0.34);
          ctx.font = `500 ${mob ? 8.8 : 10.2}px ` + F; ctx.fillStyle = P.clear; ctx.fillText(qS, qx + (mob ? 8 : 12), by + qBh * 0.72);
          ctx.restore();
        }

        if (!mob) {
          drawFlatTableRef(ctx, 18, 16, 212, false, [1.0, trayIn, recIn], [hit1, hit2, hit3], lift, queryMatch, 1.0);
          if (lift < 0.45) {
            const fo = 1 - lift / 0.45;
            const cC = hit1 > 0.7 ? P.avoid : P.ochre, tC = hit2 > 0.7 ? P.avoid : P.cobalt, rC = hit3 > 0.7 ? P.avoid : P.gdc;
            const bC = hit1 > 0.7 ? P.avoidBg : P.ochreSoft, bT = hit2 > 0.7 ? P.avoidBg : P.cobaltSoft, bR = hit3 > 0.7 ? P.avoidBg : P.gdcSoft;
            const dL = proj.p(drumX - 24, drumY, 26), tB = proj.p(trayX + 22, trayY + 20, 10), rR = proj.p(recX + 26, recY, 16);
            drawCallout(ctx, dL[0], dL[1], 190, 144, 'right', 'Physical Drums', 'Factory logs this as "Batch"', cC, bC, box1R, fo, false, 999, 'cont');
            drawCallout(ctx, tB[0], tB[1], Math.min(W - 22, tB[0] + 195), H - 30, 'right', '24-Vial Lab Tray', 'Lab QA logs this as "Batch"', tC, bT, box2R, fo, false, 999, 'proc');
            drawCallout(ctx, rR[0], rR[1], W - 196, 148, 'left', 'Queue Sheet', 'Logistics logs this as "Batch"', rC, bR, box3R, fo, false, 999, 'gdc');
          } else {
            const r3 = proj.p(floorRx, -18, z3 + 4), r2 = proj.p(floorRx, -18, z2 + 4), r1 = proj.p(floorRx, -18, z1 + 8);
            const railLeft = Math.max(r3[0] + 30, W - 262);
            drawRightRail(ctx, r1, railLeft, W, r1[1], queryMatch > 0.4 ? 'Physical Layer (Matched)' : 'Physical Layer', queryMatch > 0.4 ? 'Returns only the factory drums' : 'Holds the factory drums', queryMatch > 0.4 ? P.clear : P.ochre, queryMatch > 0.4 ? P.clearBg : P.ochreSoft, rail1R, 1, false, 'cont');
            drawRightRail(ctx, r2, railLeft, W, r2[1], 'Process Layer', 'Tracks the 24-vial lab run', P.cobalt, P.cobaltSoft, rail2R, lerp(1, 0.48, queryMatch), false, 'proc');
            drawRightRail(ctx, r3, railLeft, W, r3[1], 'Record Layer', 'Holds the logistics queue sheet', P.gdc, P.gdcSoft, rail3R, lerp(1, 0.48, queryMatch), false, 'gdc');
          }
        } else {
          const mobTblA = 1 - win(t, 3.7, 4.1);
          if (mobTblA > 0.02) drawFlatTableRef(ctx, (W - 186) * 0.5, 6, 186, true, [1.0, trayIn, recIn], [hit1, hit2, hit3], 0, 0, mobTblA);
          if (lift < 0.45) {
            const fo = 1 - lift / 0.45;
            const cC = hit1 > 0.7 ? P.avoid : P.ochre, tC = hit2 > 0.7 ? P.avoid : P.cobalt, rC = hit3 > 0.7 ? P.avoid : P.gdc;
            const bC = hit1 > 0.7 ? P.avoidBg : P.ochreSoft, bT = hit2 > 0.7 ? P.avoidBg : P.cobaltSoft, bR = hit3 > 0.7 ? P.avoidBg : P.gdcSoft;
            const dL = proj.p(drumX - 20, drumY, 26), tB = proj.p(trayX + 16, trayY + 20, 10), rR = proj.p(recX + 20, recY, 16);
            drawCallout(ctx, dL[0], dL[1], 78, 84, 'right', 'Drums', 'Factory', cC, bC, box1R, fo, true, W - 12, 'cont');
            drawCallout(ctx, tB[0], tB[1], W - 8, H - 18, 'right', 'Vial Tray', 'Lab QA', tC, bT, box2R, fo, true, W - 12, 'proc');
            drawCallout(ctx, rR[0], rR[1], W - 76, 98, 'left', 'Queue Sheet', 'Logistics', rC, bR, box3R, fo, true, W - 12, 'gdc');
          } else {
            const r3 = proj.p(floorRx, -18, z3 + 4), r2 = proj.p(floorRx, -18, z2 + 4), r1 = proj.p(floorRx, -18, z1 + 8);
            const railLeft = Math.max(r3[0] + 10, W - 104);
            drawRightRail(ctx, r1, railLeft, W, 174, queryMatch > 0.4 ? 'Physical ✓' : 'Physical', 'Drums', queryMatch > 0.4 ? P.clear : P.ochre, queryMatch > 0.4 ? P.clearBg : P.ochreSoft, rail1R, 1, true, 'cont');
            drawRightRail(ctx, r2, railLeft, W, 114, 'Process', 'Lab run', P.cobalt, P.cobaltSoft, rail2R, lerp(1, 0.48, queryMatch), true, 'proc');
            drawRightRail(ctx, r3, railLeft, W, 54, 'Record', 'Sheet', P.gdc, P.gdcSoft, rail3R, lerp(1, 0.48, queryMatch), true, 'gdc');
          }
        }
      }
    },
    {
      num: '02',
      title: 'Catch bad AI claims before storage',
      std: 'W3C SHACL · OWL 2 veto gate',
      lines: [
        'Imagine your AI reads incoming files and proposes new facts to save straight into your master store.',
        'It mistakes a supplier form for a lab scan, so our logic gate blocks it and sends it into quarantine.',
        'Next, a genuine lab scan reaches the same gate, passes every rule, and goes straight through automatically.',
        'Your master store stays clean on its own, and every blocked claim logs why it failed in quarantine.'
      ],
      render(ctx, W, H, t) {
        const mob = W < 540;
        const badArrived = win(t, 6.4, 7.1);
        const passDone = win(t, 12.2, 12.9);
        const gateRed = win(t, 4.5, 4.9) * (1 - win(t, 7.6, 8.1));
        const gateGreen = win(t, 9.5, 10.0);
        const gateOpen = winIO(t, 9.95, 10.50) * (1 - winIO(t, 11.75, 12.35));

        drawBg(ctx, W, H);

        const proj = mob ? isoProj(W, H, 580, 0.96, 0.50, H * 0.62) : isoProj(W, H, 900, 0.92, 0.50, H * 0.63), sc = proj.sc;
        drawSlabShadow(ctx, proj, 0, 0, 0, 235, 92, 1);
        drawPrism(ctx, proj, 0, 0, 0, 235, 92, 10, P.slabTop, P.slabLeft, P.slabRight, P.bdStr, 1.15);

        poly(ctx, [proj.p(-190, -24, 10.5), proj.p(116, -24, 10.5), proj.p(116, 8, 10.5), proj.p(-190, 8, 10.5)], P.s2, P.bdSub, 1);
        ctx.save(); ctx.strokeStyle = 'rgba(20, 22, 26, 0.18)'; ctx.lineWidth = 1;
        const chevShift = (t * 22) % 36;
        for (let cxp = -132 + chevShift; cxp < 104; cxp += 36) {
          if (Math.abs(cxp - 12) < 16) continue;
          const c1 = proj.p(cxp - 5, -14, 10.7), c2 = proj.p(cxp + 3, -8, 10.7), c3 = proj.p(cxp - 5, -2, 10.7);
          ctx.beginPath(); ctx.moveTo(c1[0], c1[1]); ctx.lineTo(c2[0], c2[1]); ctx.lineTo(c3[0], c3[1]); ctx.stroke();
        }
        ctx.restore();

        poly(ctx, [proj.p(-112, 30, 10.6), proj.p(-28, 30, 10.6), proj.p(-28, 80, 10.6), proj.p(-112, 80, 10.6)], badArrived > 0.2 ? P.avoidBg : P.s2, badArrived > 0.2 ? P.avoid : P.bdStr, 1.1);

        const cAi = win(t, 0.15, 0.90);
        const cGate = win(t, 1.00, 1.75);
        const cVault = win(t, 1.85, 2.60);
        const cQuar = win(t, 2.70, 3.45);

        drawPrism(ctx, proj, -175, -8, 10, 34, 28, 7, '#e5ebf2', '#cfd9e5', '#bcc8d7', P.cobalt, 1.0, false);
        const srcTop = drawPrism(ctx, proj, -175, -8, 17, 30, 24, 20, '#f3f6fa', '#dce2eb', '#c8d2df', P.cobalt, 1.1, true);
        const nA = proj.p(-184, -14, 37.5), nB = proj.p(-166, -14, 37.5), nC = proj.p(-175, 0, 37.5), nM = proj.p(-175, -9, 37.5);
        ctx.strokeStyle = P.cobalt; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(nA[0], nA[1]); ctx.lineTo(nB[0], nB[1]); ctx.lineTo(nC[0], nC[1]); ctx.closePath(); ctx.stroke();
        for (const np of [nA, nB, nC, nM]) { ctx.fillStyle = P.cobalt; ctx.beginPath(); ctx.arc(np[0], np[1], np === nM ? 2.8 : 2.1, 0, Math.PI * 2); ctx.fill(); }

        const badVis = win(t, 2.7, 3.2), badMoveIn = winIO(t, 3.0, 4.6), badDeflect = winIO(t, 5.2, 6.7);
        const badX = lerp(-126, -46, badMoveIn) - 24 * badDeflect;
        const badY = -8 + 63 * badDeflect;
        const badZ = 11.5 + Math.sin(badDeflect * Math.PI) * 32;

        const goodVis = win(t, 8.0, 8.5), goodApproach = winIO(t, 8.3, 9.5);
        const goodThru = winIO(t, 10.45, 11.45);
        const goodMount = winIO(t, 11.45, 12.65);
        const goodX = lerp(-126, -46, goodApproach) + 118 * goodThru + 93 * goodMount;
        const goodY = -8;
        const goodZ = 11.5 + 50.5 * goodMount + Math.sin(goodMount * Math.PI) * 24;

        const gFill = gateRed > 0.4 ? 'rgba(134, 50, 62, 0.18)' : (gateGreen > 0.4 ? 'rgba(51, 99, 76, 0.14)' : 'rgba(154, 118, 52, 0.10)');
        const gSide = gateRed > 0.4 ? 'rgba(134, 50, 62, 0.24)' : (gateGreen > 0.4 ? 'rgba(51, 99, 76, 0.20)' : 'rgba(154, 118, 52, 0.16)');
        const gStroke = gateRed > 0.4 ? P.avoid : (gateGreen > 0.4 ? P.clear : P.ochre);

        drawPrism(ctx, proj, 12, -8, 10, 9, 60, 2.5, P.s2, P.slabLeft, P.slabRight, gStroke, 1.0, false);
        drawPrism(ctx, proj, 12, -63, 12.5, 4, 3, 90, P.s1, P.slabLeft, P.slabRight, gStroke, 1.0, false);

        if (badVis > 0.02 && badDeflect < 0.05) {
          drawRecordStack3D(ctx, proj, badX, badY, badZ, badMoveIn > 0.85 ? P.avoid : P.warn, badVis, 0.86, badMoveIn > 0.85 ? 'no' : null);
        }
        if (goodVis > 0.02 && goodX <= 12) {
          drawVialTray3D(ctx, proj, goodX, goodY, goodZ, P.clear, goodVis);
        }

        const glassH = Math.max(2, lerp(89, 2, gateOpen));
        drawPrism(ctx, proj, 12, -8, 12.5, 4.5, 53, glassH, gFill, gFill, gSide, gStroke, 1.25, glassH > 12);

        const redScan = clamp01((t - 4.4) / 0.80);
        const grnScan = clamp01((t - 9.4) / 0.60);
        if (redScan > 0.01 && redScan < 0.99) {
          const sz = 16 + Math.sin(redScan * Math.PI) * 82;
          const s1 = proj.p(17, -60, sz), s2 = proj.p(17, 44, sz);
          ctx.save(); ctx.strokeStyle = P.avoid; ctx.lineWidth = 2.0; ctx.globalAlpha = 0.85;
          ctx.beginPath(); ctx.moveTo(s1[0], s1[1]); ctx.lineTo(s2[0], s2[1]); ctx.stroke(); ctx.restore();
        }
        if (grnScan > 0.01 && grnScan < 0.99 && gateOpen < 0.25) {
          const sz = 16 + Math.sin(grnScan * Math.PI) * 82;
          const s1 = proj.p(17, -60, sz), s2 = proj.p(17, 44, sz);
          ctx.save(); ctx.strokeStyle = P.clear; ctx.lineWidth = 2.0; ctx.globalAlpha = 0.85;
          ctx.beginPath(); ctx.moveTo(s1[0], s1[1]); ctx.lineTo(s2[0], s2[1]); ctx.stroke(); ctx.restore();
        }
        const hitPt = proj.p(4, -8, 28);
        drawRipple(ctx, hitPt[0], hitPt[1], 24 * sc, 24 * sc, clamp01((t - 4.7) / 0.75), P.avoid);

        if (badDeflect >= 0.04) {
          ctx.save(); ctx.strokeStyle = P.avoid; ctx.lineWidth = 1.3; ctx.setLineDash([4, 3]);
          const pHit = proj.p(-46, -8, 24), pEnd = proj.p(-70, 55, 22);
          strokeQuadProgress(ctx, pHit, [(pHit[0] + pEnd[0]) * 0.5, pHit[1] - (mob ? 24 : 36)], pEnd, badDeflect);
          ctx.setLineDash([]); ctx.restore();
          drawRecordStack3D(ctx, proj, badX, badY, badZ, P.avoid, 1.0, 0.86, 'no');
        }
        const qLand = proj.p(-70, 55, 11);
        drawRipple(ctx, qLand[0], qLand[1], 36 * sc, 19 * sc, clamp01((t - 6.65) / 0.85), P.avoid);

        if (goodVis > 0.02 && goodX > 12 && goodMount < 0.05) {
          drawVialTray3D(ctx, proj, goodX, goodY, goodZ, P.clear, goodVis);
        }

        drawPrism(ctx, proj, 12, 47, 12.5, 4, 3, 90, P.s1, P.slabLeft, P.slabRight, gStroke, 1.0, false);
        const gateTop = drawPrism(ctx, proj, 12, -8, 102.5, 4.5, 58, 3.5, P.s1, P.slabLeft, P.slabRight, gStroke, 1.05, true);

        // Carved pale limestone Master Store Vault with quiet Mineral Sage trim (zero hospital-mint glare!)
        drawPrism(ctx, proj, 165, -8, 10, 46, 38, 8, '#ebeeec', '#d8dedb', '#c6cfca', P.clear, 1.05, false);
        const vaultTop = drawPrism(ctx, proj, 165, -8, 18, 42, 34, 38, passDone > 0.3 ? P.clearBg : '#f2f4f3', '#dfe5e2', '#ccd5d0', P.clear, 1.15, true);
        for (const vz of [28, 38, 48]) {
          const p1 = proj.p(132, 26.2, vz), p2 = proj.p(196, 26.2, vz);
          ctx.strokeStyle = 'rgba(51, 99, 76, 0.30)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
        }
        drawPrism(ctx, proj, 165, -8, 56, 32, 24, 6, P.clearBg, '#d2dfd8', '#bccfc5', P.clear, 1.0, true);
        const vBase = proj.p(165, -8, 11);
        drawRipple(ctx, vBase[0], vBase[1], 56 * sc, 30 * sc, clamp01((t - 12.6) / 1.0), P.clear);

        if (goodVis > 0.02 && goodMount >= 0.05) {
          ctx.save(); ctx.strokeStyle = P.clear; ctx.lineWidth = 1.25; ctx.setLineDash([4, 3]); ctx.globalAlpha = 0.65 * (1 - win(t, 12.9, 13.5));
          const pStart = proj.p(72, -8, 18), pLand = proj.p(165, -8, 66);
          strokeQuadProgress(ctx, pStart, [(pStart[0] + pLand[0]) * 0.5, Math.min(pStart[1], pLand[1]) - 36 * sc], pLand, goodMount);
          ctx.setLineDash([]); ctx.restore();
          drawVialTray3D(ctx, proj, goodX, goodY, goodZ, P.clear, goodVis);
        }

        const qPad = proj.p(-70, 78, 10);
        const cSaved = win(t, 12.85, 13.75);
        if (!mob) {
          drawCallout(ctx, srcTop[0], srcTop[1], 148, 68, 'right', 'AI Reader', 'Proposes new facts', P.cobalt, P.cobaltSoft, cAi, 1);
          const gT = gateRed > 0.4 ? 'Blocked by Rules' : (gateGreen > 0.4 ? 'Cleared to Save' : 'Logic Gate');
          const gS = gateRed > 0.4 ? 'A supplier form is not a lab scan' : (gateGreen > 0.4 ? 'Matches every domain rule' : 'Checks claims before saving');
          drawCallout(ctx, gateTop[0], gateTop[1], gateTop[0], 38, 'center', gT, gS, gStroke, gateRed > 0.4 ? P.avoidBg : (gateGreen > 0.4 ? P.clearBg : P.ochreSoft), cGate, 1, false, 999, 'entail');
          drawCallout(ctx, vaultTop[0] + 18, vaultTop[1] + 6, W - 20, 108, 'right', passDone > 0.4 ? 'Master Store (1 Saved)' : 'Master Store', 'Keeps verified facts only', P.clear, passDone > 0.4 ? P.clearBg : null, cVault, 1);
          drawCallout(ctx, qPad[0], qPad[1], 216, H - 30, 'right', badArrived > 0.5 ? 'Quarantine (1 Blocked)' : 'Quarantine', badArrived > 0.5 ? 'Caught the supplier form' : 'Holds blocked claims', badArrived > 0.5 ? P.avoid : P.muted, badArrived > 0.5 ? P.avoidBg : P.s2, cQuar, 1);
          if (cSaved > 0.01) {
            const vR = proj.p(197, 18, 66);
            drawCallout(ctx, vR[0], vR[1], W - 20, H - 30, 'right', 'Lab Scan Saved', 'Cleared the logic check', P.clear, P.clearBg, cSaved, 1);
          }
        } else {
          drawCallout(ctx, srcTop[0], srcTop[1], 68, 52, 'right', 'AI Reader', 'Proposes', P.cobalt, P.cobaltSoft, cAi, 1, true, W - 12);
          const gT = gateRed > 0.4 ? 'Blocked' : (gateGreen > 0.4 ? 'Cleared' : 'Logic Gate');
          const gS = gateRed > 0.4 ? 'Not a lab scan' : (gateGreen > 0.4 ? 'Passes rules' : 'Checks rules');
          drawCallout(ctx, gateTop[0], gateTop[1], gateTop[0], 22, 'center', gT, gS, gStroke, gateRed > 0.4 ? P.avoidBg : (gateGreen > 0.4 ? P.clearBg : P.ochreSoft), cGate, 1, true, W - 12, 'entail');
          drawCallout(ctx, vaultTop[0] + 10, vaultTop[1] + 4, W - 8, 66, 'right', passDone > 0.4 ? 'Master (1)' : 'Master Store', 'Verified only', P.clear, passDone > 0.4 ? P.clearBg : null, cVault, 1, true, W - 12);
          drawCallout(ctx, qPad[0], qPad[1], 112, H - 20, 'right', badArrived > 0.5 ? 'Quarantine (1)' : 'Quarantine', badArrived > 0.5 ? 'Supplier form' : 'Blocked claims', badArrived > 0.5 ? P.avoid : P.muted, badArrived > 0.5 ? P.avoidBg : P.s2, cQuar, 1, true, W - 12);
          if (cSaved > 0.01) {
            const vR = proj.p(197, 18, 66);
            drawCallout(ctx, vR[0], vR[1], W - 8, H - 20, 'right', 'Lab Scan Saved', 'Verified ✓', P.clear, P.clearBg, cSaved, 1, true, W - 12);
          }
        }
      }
    },
    {
      num: '03',
      title: 'Query legacy SQL as one live graph',
      std: 'OBDA · R2RML & SPARQL 1.1',
      lines: [
        'Your operational data sits in three separate legacy SQL databases you cannot afford to migrate.',
        'We place a virtual layer above them and map them live while your databases keep running untouched.',
        'Now your teams query orders, assets, and checks as one live graph, reading straight from SQL.',
        'Whenever a scheduling or compliance conflict turns up, the rules flag it straight away instead of weeks later.'
      ],
      render(ctx, W, H, t) {
        const mob = W < 540;
        const layerIn = winIO(t, 4.1, 5.5), queryLine = win(t, 8.0, 9.2), queryOn = win(t, 8.8, 9.6), conflictOn = win(t, 12.1, 12.9);

        drawBg(ctx, W, H);

        const proj = mob ? isoProj(W, H, 560, 0.84, 0.41, H * 0.72) : isoProj(W, H, 860, 0.92, 0.43, H * 0.70), sc = proj.sc;
        const rx = 192, ry = 76;
        drawSlabShadow(ctx, proj, 0, 0, 0, rx, ry, 1);
        drawPrism(ctx, proj, 0, 0, 0, rx, ry, 10, P.slabTop, P.slabLeft, P.slabRight, P.bdStr, 1.15);

        if (layerIn > 0.1) {
          ctx.save(); ctx.globalAlpha = layerIn * 0.07;
          poly(ctx, [proj.p(-rx * 0.92, -ry * 0.92, 10.4), proj.p(rx * 0.92, -ry * 0.92, 10.4), proj.p(rx * 0.92, ry * 0.92, 10.4), proj.p(-rx * 0.92, ry * 0.92, 10.4)], P.gdc, null);
          ctx.restore();
        }

        const db2In = win(t, 0.30, 0.92), db3In = win(t, 0.95, 1.58);
        const isoBoxR = win(t, 1.65, 2.45), isoBoxFo = 1 - win(t, 3.85, 4.35);
        const botRailR = win(t, 2.55, 3.35);

        const beamR = [win(t, 5.2, 5.8), win(t, 5.7, 6.3), win(t, 6.2, 6.8)];
        const topRailR = win(t, 6.75, 7.55);

        const xs = [-118, 0, 118], names = ['Orders', 'Assets', 'Checks'];
        const dbAlphas = [1.0, db2In, db3In];
        const dbDrops = [0, (1 - db2In) * 14, (1 - db3In) * 14];
        const dbTops = xs.map((x, i) => {
          const led = conflictOn > 0.5 && i === 2 ? P.avoid : (queryOn > 0.3 ? P.clear : (beamR[i] > 0.7 ? P.cobalt : P.bdStr));
          return drawSqlDb3D(ctx, proj, x, 4, 10 + dbDrops[i], P.muted, names[i], dbAlphas[i], led);
        });

        const zUpper = 122;
        if (layerIn > 0.05) {
          ctx.save(); ctx.globalAlpha = layerIn;
          ctx.strokeStyle = P.bdStr; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
          for (const [cxp, cyp] of [[-rx, -ry], [rx, -ry], [rx, ry], [-rx, ry]]) {
            const b = proj.p(cxp, cyp, 10), tp = proj.p(cxp, cyp, lerp(40, zUpper, layerIn));
            ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(tp[0], tp[1]); ctx.stroke();
          }
          ctx.setLineDash([]);
          const curZ = lerp(48, zUpper, layerIn);
          const pulseEndFade = 1 - win(t, 15.2, 15.95);
          for (let i = 0; i < 3; i++) {
            if (beamR[i] <= 0.02) continue;
            const pBot = [dbTops[i][0], dbTops[i][1] - 5], pTop = proj.p(xs[i], 4, curZ + 7);
            ctx.strokeStyle = P.cobalt; ctx.lineWidth = 1.3; ctx.setLineDash([4, 3]);
            strokePolylineProgress(ctx, [pBot, pTop], beamR[i]);
            ctx.setLineDash([]);
            if (beamR[i] > 0.9 && pulseEndFade > 0.01) {
              const u = ((t * 0.75 + i * 0.33) % 1);
              const px = lerp(pBot[0], pTop[0], u), py = lerp(pBot[1], pTop[1], u);
              ctx.fillStyle = queryOn > 0.3 ? P.clear : P.cobalt;
              ctx.globalAlpha = layerIn * pulseEndFade * Math.sin(u * Math.PI) * 0.85;
              ctx.beginPath(); ctx.arc(px, py, mob ? 2.2 : 2.7, 0, Math.PI * 2); ctx.fill();
              ctx.globalAlpha = layerIn;
            }
          }
          drawGlassPlane(ctx, proj, rx, ry, curZ, P.gdcPlane, 'rgba(46,92,94,0.10)', 'rgba(46,92,94,0.16)', P.gdc, layerIn);
          const vPts = xs.map(x => proj.p(x, 4, curZ + 12));
          if (queryLine > 0.02) {
            ctx.strokeStyle = conflictOn > 0.4 ? P.avoid : P.clear; ctx.lineWidth = 1.85;
            strokePolylineProgress(ctx, vPts, queryLine);
          }
          const vLabels = ['Order', 'Asset', conflictOn > 0.5 ? 'Conflict!' : (mob ? 'Check' : 'Rule Check')];
          for (let i = 0; i < 3; i++) {
            if (beamR[i] <= 0.4) continue;
            const nodeA = easeOut((beamR[i] - 0.4) / 0.6);
            const isAlert = i === 2 && conflictOn > 0.5;
            const nCol = isAlert ? P.avoid : (queryOn > 0.3 ? P.clear : P.gdc);
            const nBg = isAlert ? P.avoidBg : (queryOn > 0.3 ? P.clearBg : P.s1);
            ctx.save(); ctx.globalAlpha = layerIn * nodeA;
            drawPrism(ctx, proj, xs[i], 4, curZ + 5.5 + (1 - nodeA) * 6, 30, 18, 8.5, nBg, P.slabLeft, P.slabRight, nCol, 1.15, true);
            const tc = proj.p(xs[i], 4, curZ + 14 + (1 - nodeA) * 6);
            ctx.font = `500 ${mob ? 8.2 : 10.2}px ` + F;
            ctx.fillStyle = isAlert ? P.avoid : P.ink1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(vLabels[i], tc[0], tc[1]);
            ctx.restore();
          }
          if (queryOn > 0.05) {
            const u = clamp01((t - 8.8) / 3.4);
            drawPulseComet(ctx, (k) => {
              const seg = k * 2;
              return seg < 1 ? [lerp(vPts[0][0], vPts[1][0], seg), lerp(vPts[0][1], vPts[1][1], seg)] : [lerp(vPts[1][0], vPts[2][0], seg - 1), lerp(vPts[1][1], vPts[2][1], seg - 1)];
            }, u, conflictOn > 0.4 ? P.avoid : P.clear, mob ? 3.4 : 4.5, 0.16);
          }
          if (conflictOn > 0.3) {
            const cp = proj.p(xs[2], 4, curZ + 14);
            drawRipple(ctx, cp[0], cp[1], 36 * sc, 22 * sc, clamp01((t - 12.2) / 1.1), P.avoid);
          }
          ctx.restore();
        }

        const rBot = proj.p(rx, -14, 8);
        if (!mob) {
          const railLeft = Math.max(rBot[0] + 32, W - 266);
          drawRightRail(ctx, rBot, railLeft, W, rBot[1], 'Your Legacy SQL Databases', 'Keep running untouched', P.muted, P.s2, botRailR, 1);
          if (topRailR > 0.01) {
            const curZ = lerp(48, zUpper, layerIn), rTop = proj.p(rx, -14, curZ + 4);
            const topT = conflictOn > 0.5 ? 'Conflict Caught Live' : (queryOn > 0.4 ? 'One Live Graph' : 'Virtual Semantic Layer');
            const topS = conflictOn > 0.5 ? 'Flags the mismatch straight away' : (queryOn > 0.4 ? 'Reads all three tables at once' : 'Maps live without copying data');
            drawRightRail(ctx, rTop, railLeft, W, Math.min(rBot[1] - 60, rTop[1]), topT, topS, conflictOn > 0.5 ? P.avoid : (queryOn > 0.4 ? P.clear : P.gdc), conflictOn > 0.5 ? P.avoidBg : (queryOn > 0.4 ? P.clearBg : P.gdcSoft), topRailR, 1, false, 'gdc');
          }
          if (isoBoxFo > 0.02) {
            const dL = proj.p(-150, -8, 28);
            drawCallout(ctx, dL[0], dL[1], 212, 70, 'right', 'Three Separate Databases', 'Nothing connects them yet', P.warn, P.warnBg, isoBoxR, isoBoxFo);
          }
        } else {
          const railLeft = Math.max(rBot[0] + 8, W - 106);
          drawRightRail(ctx, rBot, railLeft, W, Math.min(H - 24, rBot[1]), 'Legacy SQL', 'Untouched', P.muted, P.s2, botRailR, 1, true);
          if (topRailR > 0.01) {
            const curZ = lerp(48, zUpper, layerIn), rTop = proj.p(rx, -14, curZ + 4);
            const topT = conflictOn > 0.5 ? 'Conflict Live!' : (queryOn > 0.4 ? 'Live Graph' : 'Virtual Layer');
            const topS = conflictOn > 0.5 ? 'Flagged now' : (queryOn > 0.4 ? 'All 3 tables' : 'Zero copy');
            drawRightRail(ctx, rTop, railLeft, W, Math.max(24, Math.min(rBot[1] - 42, rTop[1])), topT, topS, conflictOn > 0.5 ? P.avoid : (queryOn > 0.4 ? P.clear : P.gdc), conflictOn > 0.5 ? P.avoidBg : (queryOn > 0.4 ? P.clearBg : P.gdcSoft), topRailR, 1, true, 'gdc');
          }
          if (isoBoxFo > 0.02) {
            const dL = proj.p(-150, -8, 28);
            drawCallout(ctx, dL[0], dL[1], 138, 36, 'right', '3 Separate DBs', 'No link yet', P.warn, P.warnBg, isoBoxR, isoBoxFo, true, W - 12);
          }
        }
      }
    },
    {
      num: '04',
      title: 'Replace brittle joins with one rule',
      std: 'OWL 2 · Property chains',
      lines: [
        'Between a raw material and its test certificate, your systems scatter the trail across four records.',
        'To answer one simple question, you have to wire four brittle table joins that break when a schema changes.',
        'We add one formal chain rule so the reasoner draws a direct link from the material to its result.',
        'You get the answer in one step while all four records stay intact underneath whenever auditors ask.'
      ],
      render(ctx, W, H, t) {
        const mob = W < 540;
        const slowBanner = win(t, 4.0, 4.75) * (1 - win(t, 7.6, 8.2));
        const slowTrace = win(t, 4.5, 5.0) * (1 - win(t, 7.6, 8.2));
        const arcDraw = winIO(t, 8.3, 10.2);
        const arcBadge = win(t, 10.1, 11.1);
        const fastRun = win(t, 12.0, 12.7);

        drawBg(ctx, W, H);

        const proj = mob ? isoProj(W, H, 540, 0.94, 0.50, H * 0.62) : isoProj(W, H, 880, 0.94, 0.50, H * 0.64), sc = proj.sc;
        drawSlabShadow(ctx, proj, 0, 0, 0, 240, 84, 1);
        drawPrism(ctx, proj, 0, 0, 0, 240, 84, 10, P.slabTop, P.slabLeft, P.slabRight, P.bdStr, 1.15);

        const stIn = [1.0, win(t, 0.95, 1.55), win(t, 1.85, 2.45), win(t, 2.75, 3.35)];
        const lblIn = [win(t, 0.15, 0.85), win(t, 1.15, 1.80), win(t, 2.05, 2.70), win(t, 2.95, 3.60)];
        const hopLineIn = [win(t, 0.75, 1.20), win(t, 1.65, 2.10), win(t, 2.55, 3.00)];

        const xs = [-172, -58, 58, 172], midDim = lerp(1.0, 0.44, fastRun), plinthCols = [P.ochre, P.cobalt, P.cobalt, P.clear];
        xs.forEach((x, i) => {
          if (stIn[i] <= 0.02) return;
          ctx.save(); ctx.globalAlpha = stIn[i] * ((i === 1 || i === 2) ? midDim : 1.0);
          drawPrism(ctx, proj, x, 0, 10, 38, 30, 8, P.s2, P.slabLeft, P.slabRight, slowTrace > 0.4 ? P.warn : plinthCols[i], 1.05, true);
          ctx.restore();
        });

        const hopPts = xs.map(x => proj.p(x, 0, 20));
        for (let i = 0; i < 3; i++) {
          if (hopLineIn[i] <= 0.02) continue;
          ctx.save(); ctx.globalAlpha = lerp(1.0, 0.36, fastRun);
          ctx.strokeStyle = slowTrace > 0.4 ? P.warn : P.bdStr; ctx.lineWidth = slowTrace > 0.4 ? 1.9 : 1.3;
          ctx.setLineDash(slowTrace > 0.4 ? [5, 3] : []);
          strokePolylineProgress(ctx, [hopPts[i], hopPts[i + 1]], hopLineIn[i]);
          ctx.setLineDash([]); ctx.restore();
        }

        if (slowTrace > 0.05) {
          const u = clamp01((t - 4.6) / 2.8);
          drawPulseComet(ctx, (k) => {
            const p = k * 3, seg = Math.min(2, Math.floor(p)), f = seg === 2 && p >= 3 ? 1 : p - seg;
            return [lerp(hopPts[seg][0], hopPts[seg + 1][0], f), lerp(hopPts[seg][1], hopPts[seg + 1][1], f)];
          }, u, P.warn, mob ? 3.8 : 4.6, 0.12);
          for (let i = 0; i < 4; i++) {
            const hitT = 4.6 + (i / 3) * 2.8;
            drawRipple(ctx, hopPts[i][0], hopPts[i][1], 24 * sc, 13 * sc, clamp01((t - hitT) / 0.55), P.warn);
          }
        }

        if (arcDraw > 0.02) {
          const flStart = proj.p(xs[0], 0, 10.6), flEnd = proj.p(xs[3], 0, 10.6);
          const flCtrl = [(flStart[0] + flEnd[0]) * 0.5, (flStart[1] + flEnd[1]) * 0.5 + 14 * sc];
          ctx.save(); ctx.strokeStyle = 'rgba(20, 22, 26, 0.08)'; ctx.lineWidth = mob ? 3 : 4.5;
          strokeQuadProgress(ctx, flStart, flCtrl, flEnd, arcDraw);
          ctx.restore();
        }

        const t0 = drawDrums3D(ctx, proj, xs[0], 0, 18, fastRun > 0.4 ? P.clear : P.ochre, stIn[0], 0.82);
        drawSingleVial3D(ctx, proj, xs[1], 0, 18 + (1 - stIn[1]) * 14, P.cobalt, stIn[1] * midDim);
        drawAssayInstrument3D(ctx, proj, xs[2], 0, 18 + (1 - stIn[2]) * 14, P.cobalt, stIn[2] * midDim, t);
        const t3 = drawRecordStack3D(ctx, proj, xs[3], 0, 18 + (1 - stIn[3]) * 14, P.clear, stIn[3], 0.86, 'ok');

        if (arcDraw > 0.01) {
          ctx.save();
          const start = [t0[0], t0[1] - (mob ? 7 : 10)], end = [t3[0], t3[1] - (mob ? 7 : 10)], peakX = (start[0] + end[0]) * 0.5, peakY = Math.min(start[1], end[1]) - (mob ? 115 : 130) * sc;
          const arcCol = fastRun > 0.4 ? P.clear : P.ochre;
          const arcTextCol = fastRun > 0.4 ? P.clear : P.ochreInk;
          ctx.strokeStyle = fastRun > 0.4 ? 'rgba(51, 99, 76, 0.14)' : 'rgba(154, 118, 52, 0.16)'; ctx.lineWidth = mob ? 4.5 : 5.5;
          strokeQuadProgress(ctx, start, [peakX, peakY], end, arcDraw);
          ctx.strokeStyle = arcCol; ctx.lineWidth = mob ? 2.0 : 2.4;
          const tip = strokeQuadProgress(ctx, start, [peakX, peakY], end, arcDraw);
          for (const ep of [start, tip]) {
            ctx.fillStyle = arcCol; ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.arc(ep[0], ep[1], mob ? 5.2 : 6.5, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(ep[0], ep[1], mob ? 2.8 : 3.6, 0, Math.PI * 2); ctx.fill();
          }

          if (fastRun > 0.05) {
            const u = easeInOut((t - 12.2) / 2.2);
            drawPulseComet(ctx, (k) => quadPt(start, [peakX, peakY], end, k), u, P.clear, mob ? 3.8 : 4.8, 0.18);
            drawRipple(ctx, end[0], end[1], 24 * sc, 14 * sc, clamp01((t - 14.35) / 0.85), P.clear);
          }

          if (arcBadge > 0.01) {
            const apexY = 0.25 * start[1] + 0.5 * peakY + 0.25 * end[1], badgeBottom = apexY - (mob ? 10 : 12);
            const stemK = easeOut(arcBadge / 0.45), boxK = easeOut((arcBadge - 0.35) / 0.65);
            const badgeText = mob
              ? (fastRun > 0.4 ? '1 direct link replaces 4 joins' : '1 rule links material to result')
              : (fastRun > 0.4 ? 'One direct link replaces all four joins' : 'One rule links material straight to its result');
            ctx.font = `500 ${mob ? 9.8 : 11.6}px ` + F;
            const sigW = mob ? 11 : 13;
            const bw = Math.min(W - 14, ctx.measureText(badgeText).width + sigW + (mob ? 16 : 24));
            const bh = mob ? 22 : 26;
            ctx.strokeStyle = arcCol; ctx.lineWidth = 1.1;
            strokePolylineProgress(ctx, [[peakX, apexY], [peakX, badgeBottom]], stemK);
            if (boxK > 0.01) {
              ctx.globalAlpha = boxK;
              const bx = Math.max(7, Math.min(W - bw - 7, peakX - bw / 2));
              const by = Math.max(8, badgeBottom - bh + (1 - boxK) * 4);
              roundRectPath(ctx, bx, by, bw, bh, 2);
              ctx.fillStyle = fastRun > 0.4 ? P.clearBg : P.s1; ctx.fill();
              ctx.strokeStyle = arcCol; ctx.lineWidth = 1.05; ctx.stroke();
              const contentW = sigW + ctx.measureText(badgeText).width;
              const startX = bx + (bw - contentW) / 2;
              drawSigil(ctx, 'entail', startX + 3.5, by + bh / 2, arcTextCol, mob ? 3.2 : 3.8);
              ctx.fillStyle = arcTextCol; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
              ctx.fillText(badgeText, startX + sigW, by + bh / 2);
            }
          }
          ctx.restore();
        }

        if (slowBanner > 0.02) {
          ctx.save(); ctx.globalAlpha = slowBanner;
          const txt = mob ? '4 brittle table joins for 1 answer' : 'You have to join four separate tables just to get one answer';
          ctx.font = `500 ${mob ? 10 : 11.6}px ` + F;
          const bw = Math.min(W - 14, ctx.measureText(txt).width + (mob ? 16 : 26));
          const bh = mob ? 22 : 28;
          const by = (mob ? 14 : 26) + (1 - slowBanner) * 4;
          roundRectPath(ctx, W * 0.5 - bw / 2, by, bw, bh, 2);
          ctx.fillStyle = P.warnBg; ctx.fill();
          ctx.strokeStyle = P.warn; ctx.lineWidth = 1.1; ctx.stroke();
          ctx.fillStyle = P.warnInk; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W * 0.5, by + bh / 2);
          ctx.restore();
        }

        const lblNames = mob ? ['Material', 'Vial', 'Assay', 'Result'] : ['Material', 'Sample Vial', 'Lab Assay', 'Test Result'];
        const lblSubs = ['Sits in drums', 'Drawn from drums', 'Tests the vial', 'Certifies result'];
        xs.forEach((x, i) => {
          if (lblIn[i] <= 0.02) return;
          const p = proj.p(x, mob ? 54 : 42, 0);
          ctx.save(); ctx.globalAlpha = lblIn[i] * ((i === 1 || i === 2) ? midDim : 1.0);
          const col = i === 0 ? (fastRun > 0.4 ? P.clear : P.ochre) : (i === 3 ? P.clear : P.cobalt);
          if (!mob) {
            ctx.font = '500 11px ' + F;
            const w = Math.max(88, ctx.measureText(lblNames[i]).width + 18, ctx.measureText(lblSubs[i]).width + 14);
            const by = Math.min(H - 38, p[1] - 4 + (1 - lblIn[i]) * 5);
            roundRectPath(ctx, p[0] - w / 2, by, w, 32, 2);
            ctx.fillStyle = P.s1; ctx.fill();
            ctx.strokeStyle = 'rgba(20, 22, 26, 0.15)'; ctx.lineWidth = 0.95; ctx.stroke();
            ctx.fillStyle = col; ctx.fillRect(p[0] - w / 2, by + 0.5, 2.2, 31);
            ctx.fillStyle = P.ink1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lblNames[i], p[0] + 1, by + 11);
            ctx.font = '400 9.5px ' + F; ctx.fillStyle = P.muted; ctx.fillText(lblSubs[i], p[0] + 1, by + 24);
          } else {
            ctx.font = '500 9.5px ' + F;
            const w = Math.max(40, ctx.measureText(lblNames[i]).width + 12);
            const bx = Math.max(6, Math.min(W - w - 6, p[0] - w / 2));
            const by = Math.min(H - 22, p[1] - 2 + (1 - lblIn[i]) * 4);
            roundRectPath(ctx, bx, by, w, 17, 2);
            ctx.fillStyle = P.s1; ctx.fill();
            ctx.strokeStyle = 'rgba(20, 22, 26, 0.15)'; ctx.lineWidth = 0.9; ctx.stroke();
            ctx.fillStyle = P.ink1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lblNames[i], bx + w / 2, by + 8.5);
          }
          ctx.restore();
        });
      }
    }
  ];

  // Mount into #feed with ResizeObserver cache, single-player arbiter & 0% idle CPU
  const feed = document.getElementById('feed');
  if (!feed) return;
  feed.replaceChildren();

  const instances = [];
  const fmt = (sec) => `00:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  let widgetRaf = null;
  let lastTs = null;
  let menuOpen = false;

  function pauseAllExcept(keepInst) {
    for (const other of instances) {
      if (other !== keepInst && other.playing) {
        other.playing = false;
        other.syncChrome();
      }
    }
  }

  function ensureWidgetLoop() {
    if (widgetRaf !== null || menuOpen) return;
    if (!instances.some((inst) => inst.playing && !inst.dragging)) return;
    lastTs = null;
    widgetRaf = requestAnimationFrame(tickWidgets);
  }

  function tickWidgets(now) {
    widgetRaf = null;
    if (menuOpen) return;
    const dt = lastTs === null ? 0 : Math.max(0, Math.min(0.05, (now - lastTs) / 1000));
    lastTs = now;
    let anyPlaying = false;
    for (const inst of instances) {
      if (inst.playing && !inst.dragging) {
        inst.t = Math.max(0, inst.t + dt);
        if (inst.t >= DURATION) {
          inst.t = DURATION;
          inst.playing = false;
          inst.finished = true;
        } else {
          anyPlaying = true;
        }
        inst.syncChrome();
        inst.draw();
      }
    }
    if (anyPlaying && document.visibilityState === 'visible') {
      widgetRaf = requestAnimationFrame(tickWidgets);
    }
  }

  // Single-active-player arbiter across all 4 plates
  function arbitrateVisibility() {
    if (reducedMotion || menuOpen || document.visibilityState !== 'visible') {
      for (const inst of instances) {
        if (inst.dwellTimer) { clearTimeout(inst.dwellTimer); inst.dwellTimer = null; }
        if (inst.playing) { inst.playing = false; inst.syncChrome(); }
      }
      return;
    }

    const vh = window.innerHeight || 800;
    let best = null;
    for (const inst of instances) {
      const reqStage = 0.72;
      const reqCard = Math.min(0.70, (vh * 0.72) / Math.max(360, inst.cardHeight));
      const eligible = inst.stageRatio >= reqStage && inst.cardRatio >= reqCard;
      if (eligible && !inst.finished && !inst.userPaused) {
        if (!best || inst.stageRatio > best.stageRatio) best = inst;
      }
      if (!eligible) {
        if (inst.dwellTimer) { clearTimeout(inst.dwellTimer); inst.dwellTimer = null; }
        if (inst.playing && (inst.stageRatio < 0.45 || inst.cardRatio < 0.40)) {
          inst.playing = false;
          inst.syncChrome();
        }
      }
    }

    if (best && !best.playing && !best.dwellTimer) {
      best.dwellTimer = setTimeout(() => {
        best.dwellTimer = null;
        if (menuOpen || document.visibilityState !== 'visible' || best.finished || best.userPaused) return;
        const reqCard = Math.min(0.70, ((window.innerHeight || 800) * 0.72) / Math.max(360, best.cardHeight));
        if (best.stageRatio >= 0.72 && best.cardRatio >= reqCard) {
          pauseAllExcept(best);
          best.playing = true;
          best.syncChrome();
          ensureWidgetLoop();
        }
      }, 350);
    }
  }

  window.addEventListener('leurn:menu', (e) => {
    menuOpen = Boolean(e.detail && e.detail.open);
    arbitrateVisibility();
  });

  WIDGETS.forEach((w) => {
    const card = document.createElement('article');
    card.className = 'widget-plate reveal-scroll';
    const linesHtml = w.lines.map((line, i) => `
      <button type="button" class="story-line" data-beat="${i}">
        <span class="story-step">0${i + 1}</span>
        <span>${line}</span>
      </button>
    `).join('');

    card.innerHTML = `
      <div class="plate-head">
        <div class="plate-head-left">
          <span class="plate-num">${w.num}</span>
          <h3 class="plate-title">${w.title}</h3>
        </div>
        <div class="plate-head-right">
          <span class="plate-std">${w.std}</span>
          <span class="time-lbl tabular">00:06 / 00:28</span>
          <button class="play-btn" type="button" aria-label="Play, pause, or replay ${w.title}">
            <svg class="icon-pause hidden" width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><rect x="2" y="1.5" width="3" height="9" rx="0.5"/><rect x="7" y="1.5" width="3" height="9" rx="0.5"/></svg>
            <svg class="icon-play" width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><path d="M2.5 1.5L10.5 6L2.5 10.5Z"/></svg>
            <svg class="icon-replay hidden" width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2.6 5.6A4.7 4.7 0 1 1 3.3 9.7"/><path d="M2.4 2.5v3.2h3.2"/></svg>
          </button>
        </div>
      </div>
      <div class="stage-wrap"><canvas class="stage" title="Click to play or pause"></canvas></div>
      <div class="scrub-wrap">
        <div class="track-bg"><div class="fill-bar"></div></div>
        <div class="tick" style="left: 25%;"></div>
        <div class="tick" style="left: 50%;"></div>
        <div class="tick" style="left: 75%;"></div>
        <input type="range" class="leurn-scrub" min="0" max="${DURATION}" step="0.02" value="${REST_PREVIEW_T}" aria-label="Timeline for ${w.title}" />
      </div>
      <div class="story-strip">${linesHtml}</div>
    `;
    feed.appendChild(card);

    const stageWrap = card.querySelector('.stage-wrap');
    const canvas = card.querySelector('.stage'), ctx = canvas.getContext('2d');
    const lineEls = Array.from(card.querySelectorAll('.story-line'));
    const playBtn = card.querySelector('.play-btn');
    const iconPause = card.querySelector('.icon-pause');
    const iconPlay = card.querySelector('.icon-play');
    const iconReplay = card.querySelector('.icon-replay');
    const scrub = card.querySelector('.leurn-scrub');
    const fillBar = card.querySelector('.fill-bar');
    const timeLbl = card.querySelector('.time-lbl');

    const inst = {
      card, stageWrap, w, canvas, ctx,
      W: 960, H: 356,
      t: reducedMotion ? DURATION : REST_PREVIEW_T,
      playing: false,
      finished: reducedMotion,
      userPaused: false,
      dragging: false,
      stageRatio: 0,
      cardRatio: 0,
      cardHeight: 500,
      dwellTimer: null,
      lastPhase: -1,
      lastTimeStr: '',
      syncChrome() {
        inst.t = Math.max(0, Math.min(DURATION, Number.isFinite(inst.t) ? inst.t : 0));
        fillBar.style.transform = `scaleX(${(inst.t / DURATION).toFixed(4)})`;
        if (!inst.dragging) scrub.value = inst.t.toFixed(2);
        const ts = `${fmt(inst.t)} / ${fmt(DURATION)}`;
        if (ts !== inst.lastTimeStr) {
          inst.lastTimeStr = ts;
          timeLbl.textContent = ts;
        }
        iconPause.classList.toggle('hidden', !inst.playing);
        iconPlay.classList.toggle('hidden', inst.playing || inst.finished);
        iconReplay.classList.toggle('hidden', inst.playing || !inst.finished);
        const phase = Math.max(0, Math.min(3, Math.floor(inst.t / BEAT)));
        if (phase !== inst.lastPhase) {
          inst.lastPhase = phase;
          lineEls.forEach((el, i) => {
            const active = i === phase;
            el.classList.toggle('is-active', active);
            if (active) el.setAttribute('aria-current', 'step');
            else el.removeAttribute('aria-current');
          });
        }
      },
      measure() {
        const rect = canvas.getBoundingClientRect();
        inst.W = Math.max(220, Math.round(rect.width));
        inst.H = Math.max(200, Math.round(rect.height));
        inst.cardHeight = card.getBoundingClientRect().height || 500;
      },
      draw() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const W = inst.W, H = inst.H;
        const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
        if (canvas.width !== pw || canvas.height !== ph) {
          canvas.width = pw;
          canvas.height = ph;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        w.render(ctx, W, H, (inst.t / DURATION) * 16.0);
      }
    };

    const togglePlay = (blurBtn = false) => {
      if (inst.dwellTimer) { clearTimeout(inst.dwellTimer); inst.dwellTimer = null; }
      if (!inst.playing && (inst.t >= DURATION - 0.05 || inst.finished)) {
        inst.t = 0;
        inst.finished = false;
      }
      inst.playing = !inst.playing;
      inst.userPaused = !inst.playing;
      if (inst.playing) pauseAllExcept(inst);
      inst.syncChrome();
      inst.draw();
      if (inst.playing) ensureWidgetLoop();
      if (blurBtn) playBtn.blur();
    };

    playBtn.addEventListener('click', (e) => togglePlay(e.detail > 0));
    canvas.addEventListener('click', () => togglePlay(false));

    lineEls.forEach((el, i) => {
      el.addEventListener('click', () => {
        if (inst.dwellTimer) { clearTimeout(inst.dwellTimer); inst.dwellTimer = null; }
        inst.t = i === 0 ? 0 : i * BEAT + 0.05;
        inst.finished = false;
        inst.userPaused = false;
        inst.playing = !reducedMotion;
        if (inst.playing) pauseAllExcept(inst);
        inst.syncChrome();
        inst.draw();
        if (inst.playing) ensureWidgetLoop();
      });
    });

    const endScrub = () => {
      if (!inst.dragging) return;
      inst.dragging = false;
      if (inst.playing) ensureWidgetLoop();
    };
    scrub.addEventListener('pointerdown', (e) => {
      inst.dragging = true;
      try { scrub.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
    });
    scrub.addEventListener('input', () => {
      inst.t = parseFloat(scrub.value);
      inst.finished = inst.t >= DURATION;
      if (!inst.playing) inst.userPaused = true;
      inst.syncChrome();
      inst.draw();
    });
    scrub.addEventListener('pointerup', endScrub);
    scrub.addEventListener('pointercancel', endScrub);
    scrub.addEventListener('change', endScrub);
    window.addEventListener('pointerup', endScrub);

    inst.measure();
    inst.syncChrome();
    inst.draw();
    instances.push(inst);
  });

  // ResizeObserver caches sizes cleanly (eliminating 60Hz getBoundingClientRect reflows!)
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        const inst = instances.find((x) => x.canvas === e.target);
        if (inst) {
          inst.measure();
          inst.draw();
        }
      }
      arbitrateVisibility();
    });
    instances.forEach((inst) => ro.observe(inst.canvas));
  } else {
    window.addEventListener('resize', () => {
      for (const inst of instances) { inst.measure(); inst.draw(); }
    }, { passive: true });
  }

  const plateReveal = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        plateReveal.unobserve(e.target);
      }
    }
  }, { threshold: 0.08 });
  instances.forEach((inst) => plateReveal.observe(inst.card));

  // Dense 21-step thresholds eliminate laptop auto-play dead zones
  if ('IntersectionObserver' in window) {
    const thresholds = Array.from({ length: 21 }, (_, i) => i / 20);
    const stageIO = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const inst = instances.find((x) => x.stageWrap === e.target);
        if (inst) inst.stageRatio = e.intersectionRatio;
      }
      arbitrateVisibility();
    }, { threshold: thresholds });
    const cardIO = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const inst = instances.find((x) => x.card === e.target);
        if (inst) {
          inst.cardRatio = e.intersectionRatio;
          inst.cardHeight = e.boundingClientRect.height || inst.cardHeight;
        }
      }
      arbitrateVisibility();
    }, { threshold: thresholds });
    instances.forEach((inst) => { stageIO.observe(inst.stageWrap); cardIO.observe(inst.card); });
    document.addEventListener('visibilitychange', () => {
      arbitrateVisibility();
      if (document.visibilityState === 'visible') ensureWidgetLoop();
    });
  }
})();
