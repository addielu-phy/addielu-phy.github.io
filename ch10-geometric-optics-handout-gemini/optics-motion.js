(() => {
  'use strict';

  const PI = Math.PI;
  const TAU = 2 * PI;
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pingpong = (t) => 1 - Math.abs(2 * (t % 1) - 1);
  const smooth = (t) => t * t * (3 - 2 * t);

  const C = {
    bg: '#ffffff',
    ink: '#1e293b',
    muted: '#64748b',
    normal: '#94a3b8',
    ray: '#dc2626',
    ray2: '#ea580c',
    refl: '#e11d48',
    tir: '#d97706',
    blue: '#0284c7',
    green: '#059669',
    purple: '#7c3aed',
    water: 'rgba(186, 230, 253, 0.52)',
    waterStroke: '#0284c7',
    glass: 'rgba(203, 213, 225, 0.50)',
    glassTint: 'rgba(186, 230, 253, 0.36)',
    glassStroke: '#334155',
    goldFill: 'rgba(254, 240, 138, 0.55)',
    lensFill: 'rgba(186, 230, 253, 0.45)',
    mirror: '#475569',
    spec: ['#dc2626', '#f97316', '#eab308', '#16a34a', '#2563eb', '#7c3aed']
  };

  function makePen(ctx, w, h) {
    const s = Math.min(w / 300, h / 200);
    const ox = (w - 300 * s) / 2;
    const oy = (h - 200 * s) / 2;

    function line(x1, y1, x2, y2, color = C.ink, lw = 2, dash = null) {
      ctx.save();
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    function poly(pts, stroke = C.ink, lw = 1.6, fill = null) {
      if (!pts.length) return;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (lw > 0 && stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    }

    function ray(x1, y1, x2, y2, color = C.ray, lw = 2.2, pulse = null, dash = null) {
      line(x1, y1, x2, y2, color, lw, dash);
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 6) return;
      const ang = Math.atan2(dy, dx);
      // Midpoint arrow
      const mx = x1 + dx * 0.55, my = y1 + dy * 0.55;
      const ah = Math.min(7.5, len * 0.25);
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(mx + ah * Math.cos(ang), my + ah * Math.sin(ang));
      ctx.lineTo(mx - ah * 0.7 * Math.cos(ang - 0.52), my - ah * 0.7 * Math.sin(ang - 0.52));
      ctx.lineTo(mx - ah * 0.7 * Math.cos(ang + 0.52), my - ah * 0.7 * Math.sin(ang + 0.52));
      ctx.closePath();
      ctx.fill();
      // Traveling photon pulse
      if (pulse !== null && !dash) {
        const p = ((pulse % 1) + 1) % 1;
        const px = x1 + dx * p, py = y1 + dy * p;
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, TAU);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = color;
        ctx.stroke();
      }
      ctx.restore();
    }

    function arrow(x1, y1, x2, y2, color = C.blue, lw = 2.4) {
      line(x1, y1, x2, y2, color, lw);
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const ah = 7;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - ah * Math.cos(ang - 0.45), y2 - ah * Math.sin(ang - 0.45));
      ctx.lineTo(x2 - ah * Math.cos(ang + 0.45), y2 - ah * Math.sin(ang + 0.45));
      ctx.closePath();
      ctx.fill();
    }

    function dot(x, y, r = 3.2, fill = C.ink, stroke = null) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke(); }
    }

    function text(str, x, y, color = C.ink, size = 11.5, align = 'center') {
      ctx.save();
      ctx.fillStyle = color;
      ctx.font = `600 ${size}px "Noto Sans TC", system-ui, sans-serif`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillText(str, x, y);
      ctx.restore();
    }

    function badge(str, x = 150, y = 188, bg = 'rgba(241,245,249,0.94)', color = '#0b5c99') {
      ctx.save();
      ctx.font = '600 10.5px "Noto Sans TC", system-ui, sans-serif';
      const tw = ctx.measureText(str).width + 14;
      const bh = 18;
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x - tw / 2, y - bh / 2, tw, bh, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(str, x, y + 0.5);
      ctx.restore();
    }

    function eye(x, y, ang = 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.quadraticCurveTo(0, -8, 10, 0);
      ctx.quadraticCurveTo(0, 8, -10, 0);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(2, 0, 3.3, 0, TAU);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.restore();
    }

    function lensShape(x, y, hh, type = 'convex', thick = 11) {
      ctx.save();
      ctx.fillStyle = C.lensFill;
      ctx.strokeStyle = C.glassStroke;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (type === 'convex') {
        ctx.moveTo(x, y - hh);
        ctx.quadraticCurveTo(x + thick, y, x, y + hh);
        ctx.quadraticCurveTo(x - thick, y, x, y - hh);
      } else {
        const w2 = thick * 0.7;
        ctx.moveTo(x - w2, y - hh);
        ctx.lineTo(x + w2, y - hh);
        ctx.quadraticCurveTo(x + w2 * 0.2, y, x + w2, y + hh);
        ctx.lineTo(x - w2, y + hh);
        ctx.quadraticCurveTo(x - w2 * 0.2, y, x - w2, y - hh);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function mirrorHatch(x1, y1, x2, y2, nx, ny) {
      line(x1, y1, x2, y2, C.mirror, 2.4);
      const len = Math.hypot(x2 - x1, y2 - y1);
      const n = Math.max(4, Math.floor(len / 8));
      for (let i = 0; i <= n; i++) {
        const f = i / n;
        const px = lerp(x1, x2, f), py = lerp(y1, y2, f);
        line(px, py, px + nx * 6, py + ny * 6, '#94a3b8', 1.1);
      }
    }

    return { ctx, s, ox, oy, line, poly, ray, arrow, dot, text, badge, eye, lensShape, mirrorHatch };
  }

  // ==================== SCENE LIBRARY ====================
  const scenes = {};

  // 1. REFRACTION & SNELL'S LAW
  scenes.refraction = (p, t, v, sec) => {
    const q = smooth(pingpong(t));
    const pulse = (sec * 0.85) % 1;

    if (v === 'basic') {
      const n1 = 1.0, n2 = 1.5;
      const th1 = lerp(18, 66, q) * PI / 180;
      const th2 = Math.asin(Math.sin(th1) * n1 / n2);
      const cx = 150, cy = 96;
      p.poly([[16, cy], [284, cy], [284, 174], [16, 174]], null, 0, C.water);
      p.line(16, cy, 284, cy, C.glassStroke, 1.8);
      p.line(cx, 16, cx, 172, C.normal, 1.3, [5, 4]);
      const L = 86;
      p.ray(cx - L * Math.sin(th1), cy - L * Math.cos(th1), cx, cy, C.ray, 2.3, pulse);
      p.ray(cx, cy, cx + L * Math.sin(th1), cy - L * Math.cos(th1), 'rgba(220,38,38,0.55)', 1.7, pulse);
      p.ray(cx, cy, cx + L * Math.sin(th2), cy + L * Math.cos(th2), C.blue, 2.5, pulse);
      p.text('法線 N', cx + 22, 24, C.muted, 10);
      p.text('第一介質 (空氣)', 58, 78, C.ink, 10.5);
      p.text('第二介質 (n=1.5)', 62, 118, C.blue, 10.5);
      p.text(`θ₁=${(th1 * 180 / PI).toFixed(0)}°`, cx - 32, cy - 32, C.ray, 10.5);
      p.text(`θ₂=${(th2 * 180 / PI).toFixed(0)}°`, cx + 26, cy + 36, C.blue, 10.5);
      p.badge(`司乃耳定律：n₁sinθ₁ = n₂sinθ₂  (sinθ₁/sinθ₂ = ${n2.toFixed(1)})`);
      return;
    }

    if (v === 'rev_down' || v === 'rev_up') {
      const up = v === 'rev_up';
      const th1 = lerp(28, 56, q) * PI / 180;
      const th2 = Math.asin(Math.sin(th1) / 1.5);
      const cx = 150, cy = 96, L = 80;
      p.poly([[16, cy], [284, cy], [284, 174], [16, 174]], null, 0, C.water);
      p.line(16, cy, 284, cy, C.glassStroke, 1.8);
      p.line(cx, 18, cx, 170, C.normal, 1.3, [4, 4]);
      const pTop = [cx - L * Math.sin(th1), cy - L * Math.cos(th1)];
      const pBot = [cx + L * Math.sin(th2), cy + L * Math.cos(th2)];
      if (!up) {
        p.ray(pTop[0], pTop[1], cx, cy, C.ray, 2.4, pulse);
        p.ray(cx, cy, pBot[0], pBot[1], C.ray, 2.4, pulse);
        p.text('入射線 (光疏)', 68, 30, C.ray, 10.5);
        p.text('折射線 (偏向法線)', 216, 152, C.ray, 10.5);
        p.badge('光疏 → 光密：折射角 θ₂ < 入射角 θ₁');
      } else {
        p.ray(pBot[0], pBot[1], cx, cy, C.blue, 2.4, pulse);
        p.ray(cx, cy, pTop[0], pTop[1], C.blue, 2.4, pulse);
        p.text('折射線 (偏離法線)', 76, 30, C.blue, 10.5);
        p.text('入射線 (光密)', 220, 152, C.blue, 10.5);
        p.badge('光路可逆性：反向入射沿完全相同路徑折出');
      }
      return;
    }

    if (v === 'slab' || v === 'slab_formula' || v === 'slab_45') {
      const n = v === 'slab_45' ? 1.5 : 1.55;
      const iDeg = v === 'slab_45' ? 45 : lerp(22, 65, q);
      const iRad = iDeg * PI / 180;
      const rRad = Math.asin(Math.sin(iRad) / n);
      const y1 = 62, y2 = 132, d = y2 - y1;
      const x1 = 112;
      const x2 = x1 + d * Math.tan(rRad);
      const xExt = x1 + d * Math.tan(iRad);
      p.poly([[36, y1], [264, y1], [264, y2], [36, y2]], C.glassStroke, 1.6, C.glassTint);
      p.line(x1, 24, x1, 156, C.normal, 1.2, [4, 3]);
      p.line(x2, 40, x2, 170, C.normal, 1.2, [4, 3]);
      const L = 56;
      p.ray(x1 - L * Math.sin(iRad), y1 - L * Math.cos(iRad), x1, y1, C.ray, 2.3, pulse);
      p.ray(x1, y1, x2, y2, C.blue, 2.4, pulse);
      p.ray(x2, y2, x2 + L * Math.sin(iRad), y2 + L * Math.cos(iRad), C.ray, 2.3, pulse);
      // Original path extension
      p.line(x1, y1, xExt + L * Math.sin(iRad), y2 + L * Math.cos(iRad), C.muted, 1.3, [4, 4]);
      // Lateral shift perpendicular
      const sVal = d * Math.sin(iRad - rRad) / Math.cos(rRad);
      const px = x2 + sVal * Math.cos(iRad), py = y2 - sVal * Math.sin(iRad);
      p.arrow(x2, y2, px, py, C.green, 2.2);
      p.text('s', (x2 + px) / 2 + 10, (y2 + py) / 2 - 4, C.green, 11.5);
      p.text(`i=${iDeg.toFixed(0)}°`, x1 - 24, y1 - 22, C.ray, 10.5);
      p.text(`r=${(rRad * 180 / PI).toFixed(0)}°`, x1 + 16, y1 + 26, C.blue, 10.5);
      p.text('d', 48, (y1 + y2) / 2, C.ink, 11);
      if (v === 'slab_45') {
        p.ray(x1, y1, x1 + L * Math.sin(iRad), y1 - L * Math.cos(iRad), 'rgba(220,38,38,0.55)', 1.5, pulse);
        p.ray(x2, y2, x2 + d * Math.tan(rRad), y1, 'rgba(2,132,199,0.55)', 1.5, pulse);
        const x3 = x2 + d * Math.tan(rRad);
        p.ray(x3, y1, x3 + L * Math.sin(iRad), y1 - L * Math.cos(iRad), 'rgba(220,38,38,0.55)', 1.5, pulse);
        p.badge('平行磚兩次反射回空氣的光線互相平行');
      } else {
        p.badge(`平行玻璃板：出射與入射平行，橫向位移 s 隨入射角 i 增大`);
      }
      return;
    }

    if (v === 'prism_pair_ab') {
      const ox = 150, oy = 104, sz = 66;
      // Prism A (top-right right triangle), Prism B (bottom-left)
      p.poly([[ox - sz, oy - sz], [ox + sz, oy - sz], [ox + sz, oy + sz]], C.glassStroke, 1.5, C.glassTint);
      p.poly([[ox - sz, oy - sz], [ox + sz, oy + sz], [ox - sz * 0.72, oy + sz * 0.44]], C.glassStroke, 1.5, C.goldFill);
      p.text('A', ox + 32, oy - 34, C.blue, 13);
      p.text('B', ox - 32, oy + 4, C.tir, 13);
      // Ray straight down into A
      const rx = ox + 4, hitY = oy + (rx - ox);
      p.ray(rx, 16, rx, hitY, C.ray, 2.3, pulse);
      // Interface normal (slope +1 -> normal at -45 deg / 135 deg)
      p.line(rx - 30, hitY + 30, rx + 30, hitY - 30, C.normal, 1.2, [4, 3]);
      // Refracted into B at 30 deg from normal (angle 135 - 30 = 105 deg)
      const angB = lerp(100, 112, q) * PI / 180;
      p.ray(rx, hitY, rx + 72 * Math.cos(angB), hitY + 72 * Math.sin(angB), C.blue, 2.4, pulse);
      p.badge('A→B 界面入射角 45°、折射角 30° ⇒ n_AB = sin30°/sin45° = √2/2');
      return;
    }

    if (v === 'cup_coin') {
      const filled = t > 0.42;
      const frac = filled ? smooth(clamp((t - 0.42) / 0.25)) : 0;
      const xL = 74, xR = 166, yTop = 64, yBot = 158;
      // Cup water rising
      const wy = lerp(yBot, yTop, frac);
      if (frac > 0.02) {
        p.poly([[xL, wy], [xR, wy], [xR, yBot], [xL, yBot]], null, 0, C.water);
      }
      p.line(xL, yTop, xL, yBot, C.ink, 2.4);
      p.line(xL, yBot, xR, yBot, C.ink, 2.4);
      p.line(xR, yTop, xR, yBot, C.ink, 2.4);
      p.dot(xL + 2, yBot - 2, 4, C.ray);
      p.text('A', xL - 10, yBot + 2, C.ink, 11);
      p.text('B', xR + 10, yBot + 2, C.ink, 11);
      p.text('C', xR + 10, yTop + 6, C.ink, 11);
      // Normal at C
      p.line(xR, 22, xR, 110, C.normal, 1.2, [4, 3]);
      // Empty sightline A -> C -> D (37 deg)
      const angEmpty = Math.atan2(xR - xL, yBot - yTop);
      p.ray(xL + 2, yBot - 2, xR, yTop, C.muted, 1.6, null, [4, 3]);
      p.ray(xR, yTop, xR + 62 * Math.sin(angEmpty), yTop - 62 * Math.cos(angEmpty), C.muted, 1.5, null, [4, 3]);
      p.text('D', xR + 46, 18, C.muted, 10.5);
      // Filled refracted ray A -> C -> E (53 deg)
      const angAir = lerp(angEmpty, 53 * PI / 180, frac);
      p.ray(xL + 2, yBot - 2, xR, yTop, C.ray, 2.4, pulse);
      p.ray(xR, yTop, xR + 74 * Math.sin(angAir), yTop - 74 * Math.cos(angAir), C.blue, 2.4, pulse);
      p.eye(xR + 78 * Math.sin(angAir), yTop - 78 * Math.cos(angAir), angAir - PI / 2);
      p.badge(filled ? '注滿液體：光線偏離法線 16° 至 EC，n = sin53°/sin37° = 4/3' : '空杯時：僅能沿直線 DC（37°）看見杯底 A');
      return;
    }

    if (v === 'glass_brick_mirror') {
      const sx = 54, gx1 = 152, gx2 = 204, cy = 92;
      p.poly([[gx1, 38], [gx2, 38], [gx2, 148], [gx1, 148]], C.glassStroke, 1.5, C.glassTint);
      p.mirrorHatch(gx2, 38, gx2, 148, 1, 0);
      p.dot(sx, cy, 4, C.ray);
      p.text('S', sx - 12, cy, C.ray, 11.5);
      // Virtual image at 50/3 cm right of mirror
      const ix = gx2 + 64;
      p.dot(ix, cy, 4, C.blue);
      p.text("S'(虛像)", ix, cy + 16, C.blue, 10.5);
      const dy = lerp(16, 36, q);
      // Ray S -> glass -> mirror -> glass -> back
      const yG1 = cy - dy, yM = cy - dy * 1.18, yG2 = cy - dy * 1.36;
      p.ray(sx, cy, gx1, yG1, C.ray, 1.9, pulse);
      p.ray(gx1, yG1, gx2, yM, C.tir, 2.0, pulse);
      p.ray(gx2, yM, gx1, yG2, C.blue, 2.0, pulse);
      p.ray(gx1, yG2, 34, yG2 - (gx1 - 34) * ((yG1 - cy) / (gx1 - sx)), C.blue, 1.9, pulse);
      p.line(gx1, yG2, ix, cy, C.blue, 1.2, [4, 3]);
      p.badge('經玻璃磚折射＋右面鍍銀反射：最終虛像在鏡右 50/3 cm');
      return;
    }

    if (v === 'block_two_layers') {
      const n1 = 1.35, n2 = 1.2;
      const aDeg = lerp(25, 76, q);
      const aRad = aDeg * PI / 180;
      const thRad = Math.asin(Math.sin(aRad) / n1);
      const sinPhi = (n1 * Math.cos(thRad)) / n2;
      const bx1 = 92, bx2 = 258, by1 = 42, byMid = 96, by2 = 152;
      p.poly([[bx1, by1], [bx2, by1], [bx2, byMid], [bx1, byMid]], C.glassStroke, 1.4, C.goldFill);
      p.poly([[bx1, byMid], [bx2, byMid], [bx2, by2], [bx1, by2]], C.glassStroke, 1.4, C.water);
      p.text('乙 (n₂)', 232, 68, C.tir, 11);
      p.text('甲 (n₁)', 232, 124, C.blue, 11);
      const ey = 128;
      p.ray(bx1 - 54 * Math.cos(aRad), ey + 54 * Math.sin(aRad), bx1, ey, C.ray, 2.2, pulse);
      const dx1 = (ey - byMid) / Math.tan(thRad);
      const mx = Math.min(bx2 - 8, bx1 + dx1);
      p.ray(bx1, ey, mx, byMid, C.blue, 2.2, pulse);
      if (sinPhi < 1) {
        const phi = Math.asin(sinPhi);
        const dx2 = (byMid - by1) * Math.tan(phi);
        const tx = Math.min(bx2 - 6, mx + dx2);
        p.ray(mx, byMid, tx, by1, C.tir, 2.2, pulse);
        const sinAir = n2 * Math.sin(phi);
        if (sinAir >= 1) {
          p.ray(tx, by1, Math.min(bx2, tx + 42 * Math.sin(phi)), by1 + 42 * Math.cos(phi), C.tir, 2.4, pulse);
          p.badge(`α=${aDeg.toFixed(0)}° ⇒ 乙–空氣面全反射！(sinα ≤ √(n₁²-1))`);
        } else {
          const outA = Math.asin(sinAir);
          p.ray(tx, by1, tx + 38 * Math.sin(outA), by1 - 38 * Math.cos(outA), C.green, 2.0, pulse);
          p.badge(`α=${aDeg.toFixed(0)}° 過大 ⇒ 光線折射透出頂面`);
        }
      } else {
        p.ray(mx, byMid, mx + 44 * Math.cos(thRad), byMid + 44 * Math.sin(thRad), C.tir, 2.3, pulse);
        p.badge('α 過小 ⇒ 在甲–乙界面即提前全反射');
      }
      return;
    }

    if (v === 'cube_corner') {
      const n = lerp(1.15, 1.65, q);
      const bx1 = 96, bx2 = 204, by1 = 34, by2 = 142;
      p.poly([[bx1, by1], [bx2, by1], [bx2, by2], [bx1, by2]], C.glassStroke, 1.7, C.glassTint);
      p.text('A', bx1 - 10, by2 + 6, C.ink, 11);
      p.text('B', bx2 + 10, by2 + 6, C.ink, 11);
      p.text('C', bx2 + 10, by1, C.ink, 11);
      const iRad = 75 * PI / 180;
      const rRad = Math.asin(Math.sin(iRad) / n);
      const hitX = bx2 - 36;
      p.ray(hitX - 48 * Math.sin(iRad), by2 + 30 * Math.cos(iRad), hitX, by2, C.ray, 2.2, pulse);
      const dy = (bx2 - hitX) / Math.tan(rRad);
      const hitY = Math.max(by1 + 8, by2 - dy);
      p.ray(hitX, by2, bx2, hitY, C.blue, 2.3, pulse);
      const sinOut = n * Math.cos(rRad);
      if (sinOut < 1) {
        const outA = Math.asin(sinOut);
        p.ray(bx2, hitY, bx2 + 54 * Math.cos(outA), hitY - 54 * Math.sin(outA), C.green, 2.3, pulse);
        p.badge(`n = ${n.toFixed(2)} < √2：可由 AB 面經 B 角看見 BC 面外！`);
      } else {
        p.ray(bx2, hitY, bx2 - 48 * Math.sin(rRad), hitY - 48 * Math.cos(rRad), C.tir, 2.3, pulse);
        p.badge(`n = ${n.toFixed(2)} ≥ √2：在 BC 面發生全反射，無法透出`);
      }
      return;
    }

    if (v === 'double_slab') {
      const iRad = 48 * PI / 180;
      const n1 = 1.65, n2 = 1.25, nEq = 1.42;
      const r1 = Math.asin(Math.sin(iRad) / n1);
      const r2 = Math.asin(Math.sin(iRad) / n2);
      const rEq = Math.asin(Math.sin(iRad) / nEq);
      const y0 = 42, ym = 92, y1 = 142, d = 50;
      p.poly([[36, y0], [264, y0], [264, ym], [36, ym]], C.glassStroke, 1.3, C.water);
      p.poly([[36, ym], [264, ym], [264, y1], [36, y1]], C.glassStroke, 1.3, C.goldFill);
      const x0 = 96;
      const xm = x0 + d * Math.tan(r1);
      const x1 = xm + d * Math.tan(r2);
      const xEq = x0 + 2 * d * Math.tan(rEq);
      p.ray(x0 - 44 * Math.sin(iRad), y0 - 44 * Math.cos(iRad), x0, y0, C.ray, 2.2, pulse);
      p.ray(x0, y0, xm, ym, C.blue, 2.3, pulse);
      p.ray(xm, ym, x1, y1, C.tir, 2.3, pulse);
      p.ray(x1, y1, x1 + 42 * Math.sin(iRad), y1 + 42 * Math.cos(iRad), C.ray, 2.2, pulse);
      // Equivalent single slab ray
      if (t > 0.35) {
        p.line(x0, y0, xEq, y1, C.purple, 1.8, [5, 3]);
        p.text('等效單層 n', xEq + 26, ym, C.purple, 10);
      }
      p.text('n₁ 較大', 62, 67, C.blue, 10.5);
      p.text('n₂ 較小', 62, 117, C.tir, 10.5);
      p.badge('同進出位移：折線斜率介於兩者間 ⇒ n₁ > n > n₂');
      return;
    }

    if (v === 'corner_mirror_glass') {
      const th = 30 * PI / 180;
      const nLiq = 1.2, nGl = 1.5;
      const phi = Math.asin((nLiq * Math.sin(th)) / nGl);
      const x0 = 186, y0 = 136;
      // Glass upper half, liquid lower half
      p.poly([[30, 26], [270, 26], [270, y0], [30, y0]], null, 0, C.glassTint);
      p.poly([[30, y0], [270, y0], [270, 174], [30, 174]], null, 0, C.water);
      p.line(30, y0, 270, y0, C.ink, 1.6);
      // 90-deg corner mirror inside glass
      const mx = 74, my = 56;
      p.mirrorHatch(mx, my, 172, my, 0, -1);
      p.mirrorHatch(mx, my, mx, y0, -1, 0);
      // Incident in liquid -> A
      const A = [x0, y0];
      p.ray(A[0] + 54 * Math.sin(th), A[1] + 40 * Math.cos(th), A[0], A[1], C.ray, 2.2, pulse);
      // A -> B on top mirror
      const dy1 = y0 - my;
      const bx = A[0] - dy1 * Math.tan(phi);
      const B = [bx, my];
      p.ray(A[0], A[1], B[0], B[1], C.blue, 2.2, pulse);
      // B -> C on left mirror
      const dx2 = bx - mx;
      const cy = my + dx2 / Math.tan(phi);
      const Cpt = [mx, cy];
      p.ray(B[0], B[1], Cpt[0], Cpt[1], C.blue, 2.2, pulse);
      // C -> D on bottom interface
      const dy3 = y0 - cy;
      const dx = mx + dy3 * Math.tan(phi);
      const D = [dx, y0];
      p.ray(Cpt[0], Cpt[1], D[0], D[1], C.blue, 2.2, pulse);
      // Exit into liquid parallel to incident!
      p.ray(D[0], D[1], D[0] + 54 * Math.sin(th), D[1] + 40 * Math.cos(th), C.green, 2.3, pulse);
      p.text('A', A[0] + 10, A[1] - 8, C.ink, 10);
      p.text('B', B[0], B[1] - 10, C.ink, 10);
      p.text('C', Cpt[0] - 12, Cpt[1], C.ink, 10);
      p.text('D', D[0] - 10, D[1] + 10, C.ink, 10);
      p.badge('直角雙面鏡兩次反射必反向：α+β=90°，射出角 γ = θ = 30°');
      return;
    }

    // grid_rays (109 指考補考)
    const cx = 150, cy = 96, R = 60;
    p.poly([[36, cy], [264, cy], [264, 168], [36, 168]], null, 0, C.water);
    // Grid
    for (let gx = 48; gx <= 252; gx += 17) p.line(gx, 24, gx, 168, '#e2e8f0', 0.8);
    for (let gy = 28; gy <= 164; gy += 17) p.line(36, gy, 264, gy, '#e2e8f0', 0.8);
    p.line(36, cy, 264, cy, C.ink, 1.8);
    p.ctx.save();
    p.ctx.setLineDash([4, 3]);
    p.ctx.strokeStyle = C.muted;
    p.ctx.beginPath();
    p.ctx.arc(cx, cy, R, 0, TAU);
    p.ctx.stroke();
    p.ctx.restore();
    const isTIR = t > 0.5;
    const th1 = isTIR ? 62 * PI / 180 : 38 * PI / 180;
    p.ray(cx - R * Math.sin(th1), cy + R * Math.cos(th1), cx, cy, C.ray, 2.3, pulse);
    p.ray(cx, cy, cx + R * Math.sin(th1), cy + R * Math.cos(th1), C.tir, 2.1, pulse);
    if (!isTIR) {
      const th2 = Math.asin(1.25 * Math.sin(th1));
      p.ray(cx, cy, cx + R * Math.sin(th2), cy - R * Math.cos(th2), C.blue, 2.4, pulse);
      p.badge('折射情形 (C)：(5/4)sinθ₁ = sinθ₂ ⇒ 折射線偏離法線');
    } else {
      p.badge('全反射情形 (D)：sinθ₁ > 4/5 (θ₁>53°) ⇒ 僅剩反射光');
    }
  };

  // 2. WAVEFRONT REFRACTION
  scenes.wavefront = (p, t, v, sec) => {
    const cy = 96;
    p.poly([[16, cy], [284, cy], [284, 174], [16, 174]], null, 0, C.water);
    p.line(16, cy, 284, cy, C.glassStroke, 1.8);
    const th1 = 48 * PI / 180;
    const n = 1.6;
    const th2 = Math.asin(Math.sin(th1) / n);
    // Two beam edges
    const ax = 108, cx2 = 178;
    const L = 92;
    p.ray(ax - L * Math.sin(th1), cy - L * Math.cos(th1), ax, cy, C.ray, 2.0, (sec * 0.7) % 1);
    p.ray(cx2 - L * Math.sin(th1), cy - L * Math.cos(th1), cx2, cy, C.ray, 2.0, (sec * 0.7) % 1);
    p.ray(ax, cy, ax + L * Math.sin(th2), cy + L * Math.cos(th2), C.blue, 2.0, (sec * 0.45) % 1);
    p.ray(cx2, cy, cx2 + L * Math.sin(th2), cy + L * Math.cos(th2), C.blue, 2.0, (sec * 0.45) % 1);

    // Moving wavefronts
    const count = 7;
    const speed = 18;
    const phase = (sec * 0.9) % 1;
    for (let k = -2; k < count; k++) {
      const sProg = (k + phase) * speed;
      // Intersection of wavefront with interface: x_int = ax + sProg / sin(th1)
      const xInt = 48 + sProg / Math.sin(th1);
      // Draw upper segment in air from left beam edge to interface
      const uLen = 58;
      // Air wavefront direction perpendicular to ray1: (cos th1, -sin th1)
      const wx1 = xInt, wy1 = cy;
      p.line(wx1, wy1, wx1 - uLen * Math.cos(th1), wy1 + uLen * Math.sin(th1) * -1, '#0369a1', 1.6);
      // Medium wavefront direction perpendicular to ray2: (-cos th2, sin th2)
      const mLen = 46;
      p.line(wx1, wy1, wx1 - mLen * Math.cos(th2), wy1 + mLen * Math.sin(th2), '#7c3aed', 1.7);
    }
    p.text('真空光速 c', 242, 46, C.ray, 10.5);
    p.text('介質光速 v = c/n', 238, 134, C.blue, 10.5);
    p.badge('波前進入介質變慢（vt < ct），波前偏轉造成折射！');
  };

  // 3. INTERACTIVE TABLES
  scenes.table = (p, t, v) => {
    if (v === 'materials') {
      const rows = [
        ['空氣', 1.0003, '#64748b'],
        ['水', 1.333, '#0284c7'],
        ['酒精', 1.361, '#0891b2'],
        ['石英', 1.458, '#6366f1'],
        ['冕玻璃', 1.52, '#4f46e5'],
        ['鉛玻璃', 1.75, '#7c3aed'],
        ['鑽石', 2.419, '#d97706']
      ];
      const idx = Math.floor(t * rows.length) % rows.length;
      const [name, nVal, col] = rows[idx];
      p.text('折射率越大 → 光速越慢、偏折越劇烈', 150, 18, C.ink, 11.5);
      // List on left
      rows.forEach(([nm, nv, cl], i) => {
        const y = 40 + i * 19;
        if (i === idx) {
          p.poly([[16, y - 8], [132, y - 8], [132, y + 8], [16, y + 8]], cl, 1.3, 'rgba(14,165,233,0.12)');
        }
        p.text(nm, 46, y, i === idx ? cl : C.ink, 10.5);
        p.text(`n=${nv}`, 102, y, i === idx ? cl : C.muted, 10);
      });
      // Live mini refraction preview on right
      const cx = 216, cy = 96;
      p.poly([[148, cy], [284, cy], [284, 168], [148, 168]], null, 0, 'rgba(186,230,253,0.45)');
      p.line(148, cy, 284, cy, C.ink, 1.4);
      p.line(cx, 38, cx, 166, C.normal, 1, [3, 3]);
      const th1 = 55 * PI / 180;
      const th2 = Math.asin(Math.sin(th1) / nVal);
      p.ray(cx - 56 * Math.sin(th1), cy - 56 * Math.cos(th1), cx, cy, C.ray, 2);
      p.ray(cx, cy, cx + 62 * Math.sin(th2), cy + 62 * Math.cos(th2), col, 2.4);
      p.text(`v = ${(1 / nVal).toFixed(2)} c`, 216, 158, col, 10.5);
      p.badge(`${name}：n = ${nVal}，入射 55° → 折射 ${(th2 * 180 / PI).toFixed(1)}°`);
      return;
    }

    if (v === 'red_violet' || v === 'dispersion_n') {
      const prog = t;
      p.text('紅光 vs 紫光在介質中的動態比較', 150, 20, C.ink, 12);
      // Red wave faster, longer wavelength
      const yR = 64, yV = 124;
      p.poly([[96, 38], [284, 38], [284, 156], [96, 156]], C.glassStroke, 1.2, C.glassTint);
      p.text('真空', 56, 48, C.muted, 10);
      p.text('介質內', 190, 48, C.blue, 10);
      // Draw sine waves
      for (let mode = 0; mode < 2; mode++) {
        const y0 = mode === 0 ? yR : yV;
        const col = mode === 0 ? '#dc2626' : '#7c3aed';
        const wlOut = mode === 0 ? 28 : 18;
        const wlIn = mode === 0 ? 20 : 11;
        const spd = mode === 0 ? 1.0 : 0.72;
        p.ctx.beginPath();
        for (let x = 18; x <= 280; x += 2) {
          const ph = x < 96 ? (x / wlOut) : (96 / wlOut + (x - 96) / wlIn);
          const yy = y0 + 12 * Math.sin(TAU * (ph - prog * 5 * spd));
          if (x === 18) p.ctx.moveTo(x, yy); else p.ctx.lineTo(x, yy);
        }
        p.ctx.strokeStyle = col;
        p.ctx.lineWidth = 2;
        p.ctx.stroke();
        // Photon marker racing through medium
        const px = 96 + ((prog * 180 * spd) % 180);
        p.dot(px, y0, 4.5, col, '#fff');
      }
      p.text('紅光：λ長、n小、v快、偏折小', 150, 94, '#dc2626', 10.5);
      p.text('紫光：λ短、n大、v慢、偏折大', 150, 150, '#7c3aed', 10.5);
      p.badge('同介質中頻率不變，紫光折射率大、速率慢、偏向角大');
      return;
    }

    // lens_summary (P27)
    const cases = [
      { label: '凸透鏡 p > 2f：倒立縮小實像 (f<q<2f)', pF: 2.8, type: 'convex' },
      { label: '凸透鏡 p = 2f：倒立等大實像 (q=2f)', pF: 2.0, type: 'convex' },
      { label: '凸透鏡 f < p < 2f：倒立放大實像 (q>2f)', pF: 1.4, type: 'convex' },
      { label: '凸透鏡 p = f：平行射出不成像 (q=∞)', pF: 1.0, type: 'convex' },
      { label: '凸透鏡 p < f：正立放大虛像 (鏡前)', pF: 0.62, type: 'convex' },
      { label: '凹透鏡 p > 0：恆成正立縮小虛像', pF: 1.7, type: 'concave' }
    ];
    const idx = Math.floor(t * cases.length) % cases.length;
    const cur = cases[idx];
    const lx = 150, cy = 92, F = 38;
    p.line(18, cy, 282, cy, C.muted, 1.2);
    p.lensShape(lx, cy, 62, cur.type, 10);
    [-2, -1, 1, 2].forEach(k => {
      p.dot(lx + k * F, cy, 2.5, C.ink);
      p.text(Math.abs(k) === 1 ? 'F' : '2F', lx + k * F, cy + 12, C.muted, 9.5);
    });
    const ox = lx - cur.pF * F, oh = 28;
    p.arrow(ox, cy, ox, cy - oh, C.blue, 2.5);
    const fSigned = cur.type === 'convex' ? F : -F;
    const pDist = lx - ox;
    if (Math.abs(pDist - fSigned) > 2) {
      const qDist = (pDist * fSigned) / (pDist - fSigned);
      const ix = lx + qDist;
      const ih = -oh * (qDist / pDist);
      const isVirt = qDist < 0;
      p.ray(ox, cy - oh, lx, cy - oh, C.ray, 1.8);
      if (cur.type === 'convex') {
        p.ray(lx, cy - oh, isVirt ? 276 : ix, isVirt ? cy - oh + (276 - lx) * (oh / F) : cy - ih, C.ray, 1.8);
        if (isVirt) p.line(lx, cy - oh, ix, cy - ih, C.ray, 1.3, [4, 3]);
      } else {
        const slope = -oh / F;
        p.ray(lx, cy - oh, 276, cy - oh + (276 - lx) * slope, C.ray, 1.8);
        p.line(lx, cy - oh, lx - F, cy, C.ray, 1.3, [4, 3]);
      }
      p.ray(ox, cy - oh, isVirt ? 276 : ix, isVirt ? cy - oh + (276 - ox) * (oh / pDist) : cy - ih, C.green, 1.6);
      if (isVirt) p.line(ox, cy - oh, ix, cy - ih, C.green, 1.2, [4, 3]);
      if (ix > 18 && ix < 282) {
        p.arrow(ix, cy, ix, cy - clamp(ih, -65, 65), isVirt ? C.purple : C.tir, 2.4);
      }
    } else {
      p.ray(ox, cy - oh, lx, cy - oh, C.ray, 1.8);
      p.ray(lx, cy - oh, 276, cy - oh + (276 - lx) * (oh / F), C.ray, 1.8);
      p.ray(ox, cy - oh, 276, cy - oh + (276 - ox) * (oh / F), C.green, 1.8);
    }
    p.badge(cur.label);
  };

  // 4. APPARENT DEPTH
  scenes.apparentDepth = (p, t, v, sec) => {
    const q = smooth(pingpong(t));
    const pulse = (sec * 0.8) % 1;

    if (v === 'single') {
      const wy = 78, px = 110, py = 160, n = 1.333;
      const pyApp = wy + (py - wy) / n;
      p.poly([[20, wy], [280, wy], [280, 174], [20, 174]], null, 0, C.water);
      p.line(20, wy, 280, wy, C.waterStroke, 1.8);
      const qx = lerp(132, 168, q);
      const th1 = Math.atan2(qx - px, py - wy);
      const th2 = Math.asin(Math.min(0.95, n * Math.sin(th1)));
      p.ray(px, py, qx, wy, C.ray, 2.2, pulse);
      p.ray(qx, wy, qx + 70 * Math.sin(th2), wy - 70 * Math.cos(th2), C.ray, 2.2, pulse);
      p.line(qx, wy, px, pyApp, C.blue, 1.5, [4, 3]);
      p.ray(px, py, px, 26, C.muted, 1.3);
      p.dot(px, py, 4, C.ink); p.text('P (實物)', px - 30, py, C.ink, 10.5);
      p.dot(px, pyApp, 4, C.blue); p.text("P' (虛像)", px - 32, pyApp, C.blue, 10.5);
      p.eye(qx + 72 * Math.sin(th2), wy - 72 * Math.cos(th2), -PI / 2 + th2);
      p.text('h', 228, (wy + py) / 2, C.ink, 11);
      p.text("h'=h/n", 196, (wy + pyApp) / 2, C.blue, 10.5);
      p.badge('視深公式：h\' / n\' = h / n（水中看物變淺）');
      return;
    }

    if (v === 'multi_layer') {
      const ys = [46, 84, 122, 160];
      const ns = [1.25, 1.45, 1.65];
      const fills = ['rgba(254,240,138,0.4)', 'rgba(186,230,253,0.45)', 'rgba(199,210,254,0.45)'];
      for (let i = 0; i < 3; i++) {
        p.poly([[24, ys[i]], [276, ys[i]], [276, ys[i + 1]], [24, ys[i + 1]]], C.glassStroke, 1.1, fills[i]);
        p.text(`n${i + 1}`, 44, (ys[i] + ys[i + 1]) / 2, C.ink, 10.5);
      }
      const xStart = 96;
      const thAir = lerp(24, 48, q) * PI / 180;
      let cx = xStart, cy = ys[3];
      for (let i = 2; i >= 0; i--) {
        const th = Math.asin(Math.sin(thAir) / ns[i]);
        const nx = cx + (ys[i + 1] - ys[i]) * Math.tan(th);
        p.ray(cx, cy, nx, ys[i], C.ray, 2.2, pulse);
        cx = nx; cy = ys[i];
      }
      p.ray(cx, cy, cx + 48 * Math.sin(thAir), cy - 48 * Math.cos(thAir), C.blue, 2.3, pulse);
      const hApp = (38 / ns[0] + 38 / ns[1] + 38 / ns[2]);
      p.line(cx, cy, xStart, ys[0] + hApp, C.blue, 1.4, [4, 3]);
      p.dot(xStart, ys[3], 4, C.ink);
      p.dot(xStart, ys[0] + hApp, 4, C.blue);
      p.text("P'", xStart - 12, ys[0] + hApp, C.blue, 11);
      p.badge("多層視深：h'/n' = h₁/n₁ + h₂/n₂ + h₃/n₃");
      return;
    }

    if (v === 'five_acrylic') {
      const names = ['甲(平磚)', '乙(平頂半球)', '丙(凸頂半球)', '丁(挖空半球)', '戊(圓球)'];
      const same = [true, true, false, true, false];
      const idx = Math.floor(t * 5) % 5;
      for (let i = 0; i < 5; i++) {
        const cx = 34 + i * 58, topY = 74, botY = 128, R = 24;
        const active = i === idx;
        const fill = same[i] ? (active ? 'rgba(16,185,129,0.28)' : 'rgba(16,185,129,0.12)') : (active ? 'rgba(244,63,94,0.25)' : 'rgba(148,163,184,0.18)');
        const stroke = active ? (same[i] ? C.green : C.ray) : C.glassStroke;
        if (i === 0) p.poly([[cx - R, topY], [cx + R, topY], [cx + R, botY], [cx - R, botY]], stroke, active ? 2 : 1.2, fill);
        else if (i === 1) {
          p.ctx.beginPath(); p.ctx.arc(cx, topY, R, 0, PI); p.ctx.closePath();
          p.ctx.fillStyle = fill; p.ctx.fill(); p.ctx.strokeStyle = stroke; p.ctx.lineWidth = active ? 2 : 1.2; p.ctx.stroke();
        } else if (i === 2) {
          p.ctx.beginPath(); p.ctx.arc(cx, botY, R, PI, TAU); p.ctx.closePath();
          p.ctx.fillStyle = fill; p.ctx.fill(); p.ctx.strokeStyle = stroke; p.ctx.lineWidth = active ? 2 : 1.2; p.ctx.stroke();
        } else if (i === 3) {
          p.ctx.beginPath(); p.ctx.moveTo(cx - R, botY); p.ctx.lineTo(cx - R, topY); p.ctx.lineTo(cx + R, topY); p.ctx.lineTo(cx + R, botY);
          p.ctx.arc(cx, botY, R, 0, PI, true); p.ctx.closePath();
          p.ctx.fillStyle = fill; p.ctx.fill(); p.ctx.strokeStyle = stroke; p.ctx.lineWidth = active ? 2 : 1.2; p.ctx.stroke();
        } else {
          p.ctx.beginPath(); p.ctx.arc(cx, (topY + botY) / 2, R, 0, TAU);
          p.ctx.fillStyle = fill; p.ctx.fill(); p.ctx.strokeStyle = stroke; p.ctx.lineWidth = active ? 2 : 1.2; p.ctx.stroke();
        }
        p.dot(cx, botY, 3, C.ink);
        p.dot(cx, topY, 2.5, C.blue);
        // Ray from P to S and out
        const dx = 9;
        p.ray(cx, botY, cx + dx, topY, active ? C.ray : '#94a3b8', active ? 2 : 1.1);
        const outDx = same[i] ? dx * 1.55 : (i === 2 ? dx : dx * 0.45);
        p.ray(cx + dx, topY, cx + dx + outDx, topY - 26, active ? C.blue : '#94a3b8', active ? 2 : 1.1);
        p.text(names[i].slice(0, 1), cx, 42, active ? stroke : C.ink, 11.5);
        p.text(same[i] ? 'h\'=R/n' : (i === 2 ? 'h\'=R' : '球面折'), cx, 148, same[i] ? C.green : C.muted, 9.5);
      }
      p.badge('甲、乙、丁在 S 處皆經平面折射出空氣 ⇒ 視距同為 R/n！');
      return;
    }

    if (v === 'bird_frog') {
      const wy = 98, x = 150;
      p.poly([[20, wy], [280, wy], [280, 174], [20, 174]], null, 0, C.water);
      p.line(20, wy, 280, wy, C.waterStroke, 1.8);
      const birdY = 52, frogY = 136;
      const frogView = t < 0.5;
      p.dot(x, birdY, 5, C.tir); p.text('飛鳥 (3m)', x - 48, birdY, C.tir, 10.5);
      p.dot(x, frogY, 5, C.green); p.text('青蛙 (2m)', x - 48, frogY, C.green, 10.5);
      if (frogView) {
        const appBirdY = wy - (wy - birdY) * (4 / 3);
        p.ray(x, birdY, x + 28, wy, C.ray, 2, pulse);
        p.ray(x + 28, wy, x, frogY, C.ray, 2, pulse);
        p.line(x + 28, wy, x, appBirdY, C.blue, 1.4, [4, 3]);
        p.dot(x, appBirdY, 4, C.blue); p.text('鳥像 (4m高)', x + 52, appBirdY, C.blue, 10);
        p.badge('青蛙看鳥：視距 = 2 + 3×(4/3) = 6 m');
      } else {
        const appFrogY = wy + (frogY - wy) * (3 / 4);
        p.ray(x, frogY, x + 24, wy, C.green, 2, pulse);
        p.ray(x + 24, wy, x, birdY, C.green, 2, pulse);
        p.line(x + 24, wy, x, appFrogY, C.blue, 1.4, [4, 3]);
        p.dot(x, appFrogY, 4, C.blue); p.text('蛙像 (1.5m深)', x + 54, appFrogY, C.blue, 10);
        p.badge('飛鳥看蛙：視距 = 3 + 2×(3/4) = 4.5 m ⇒ 比值 4/3');
      }
      return;
    }

    if (v === 'fish_tank') {
      const fx = lerp(112, 168, q), fy = 92;
      p.poly([[62, 52], [202, 52], [202, 136], [62, 136]], C.glassStroke, 1.6, C.water);
      p.eye(246, fy, PI);
      const appX = 202 - (202 - fx) / 1.333;
      p.dot(fx, fy, 6, C.ink); p.text('實魚', fx, fy + 16, C.ink, 10);
      p.dot(appX, fy, 5, C.blue); p.text('虛像', appX, fy - 16, C.blue, 10);
      p.ray(fx, fy, 202, fy - 18, C.ray, 1.8, pulse);
      p.ray(202, fy - 18, 240, fy, C.ray, 1.8, pulse);
      p.line(202, fy - 18, appX, fy, C.blue, 1.3, [4, 3]);
      p.badge('沿視線游離：虛像較近、表觀速率 v\' = v/n < v');
      return;
    }

    if (v === 'hemi_mirror_water') {
      const wy = 56, by = 158, R = 50, cx = 150;
      p.poly([[24, wy], [276, wy], [276, by], [24, by]], null, 0, C.water);
      p.line(24, wy, 276, wy, C.waterStroke, 1.6);
      p.line(24, by, 276, by, C.ink, 2);
      // Hemispherical convex mirror at bottom
      p.ctx.beginPath(); p.ctx.arc(cx, by, R, PI, TAU); p.ctx.fillStyle = '#cbd5e1'; p.ctx.fill();
      p.ctx.strokeStyle = C.mirror; p.ctx.lineWidth = 2.4; p.ctx.stroke();
      const fRealY = by - R / 2; // focus at H/4 below mirror top = 3H/4 below surface
      const fAppY = wy + (fRealY - wy) * 0.75; // 9H/16 below surface
      const dx = lerp(10, 26, q);
      const hy = by - Math.sqrt(R * R - dx * dx);
      p.ray(cx + dx, 18, cx + dx, hy, C.ray, 2, pulse);
      // Reflected diverging from virtual focus (cx, fRealY)
      const slope = (cx + dx - cx) / (fRealY - hy);
      const surfX = cx + dx + (hy - wy) * slope;
      p.ray(cx + dx, hy, surfX, wy, C.tir, 2, pulse);
      p.line(cx + dx, hy, cx, fRealY, C.muted, 1.2, [3, 3]);
      // Refracted into air
      const thW = Math.atan(slope);
      const thA = Math.asin(Math.min(0.95, 1.333 * Math.sin(thW)));
      p.ray(surfX, wy, surfX + 42 * Math.sin(thA), wy - 42 * Math.cos(thA), C.blue, 2.2, pulse);
      p.line(surfX, wy, cx, fAppY, C.blue, 1.4, [4, 3]);
      p.dot(cx, fRealY, 3.5, C.ink); p.text('F實(3H/4)', cx - 44, fRealY, C.ink, 9.5);
      p.dot(cx, fAppY, 4, C.blue); p.text('F視(9H/16)', cx - 46, fAppY, C.blue, 9.5);
      p.badge('凸面鏡虛焦點深 3H/4，再經水折射視深 = (3H/4)/(4/3) = 9H/16');
      return;
    }

    if (v === 'fish_sphere_abc') {
      const cx = 184, cy = 96, R = 58;
      p.ctx.beginPath(); p.ctx.arc(cx, cy, R, 0, TAU);
      p.ctx.fillStyle = C.water; p.ctx.fill(); p.ctx.strokeStyle = C.waterStroke; p.ctx.lineWidth = 1.8; p.ctx.stroke();
      p.line(26, cy, 268, cy, C.muted, 1.1);
      p.eye(42, cy, 0); p.text('P', 38, cy - 16, C.ink, 10.5);
      const pts = [
        { x: cx - 32, lbl: 'A(變近)', col: C.green, appX: cx - 38 },
        { x: cx, lbl: 'B(球心不變)', col: C.blue, appX: cx },
        { x: cx + 32, lbl: 'C(變遠)', col: C.ray, appX: cx + 44 }
      ];
      const idx = Math.floor(t * 3) % 3;
      pts.forEach((pt, i) => {
        p.dot(pt.x, cy, i === idx ? 4.5 : 3, pt.col);
        p.text(pt.lbl[0], pt.x, cy + 14, pt.col, 10);
      });
      const cur = pts[idx];
      const hitY = cy - 22;
      const hitX = cx - Math.sqrt(R * R - 22 * 22);
      p.ray(cur.x, cy, hitX, hitY, cur.col, 2.1, pulse);
      p.ray(hitX, hitY, 48, cy, cur.col, 2.1, pulse);
      p.line(hitX, hitY, cur.appX, cy, cur.col, 1.3, [3, 3]);
      p.dot(cur.appX, cy, 3.5, '#ffffff', cur.col);
      p.badge(`球形魚缸：${cur.lbl}（球心 B 沿半徑出射不偏折）`);
      return;
    }

    // glass_brick_eye (P17 Q11)
    const mx = 42, sx = 90, gx1 = 138, gx2 = 186, cy = 92;
    p.mirrorHatch(mx, 36, mx, 148, -1, 0);
    p.poly([[gx1, 44], [gx2, 44], [gx2, 140], [gx1, 140]], C.glassStroke, 1.5, C.glassTint);
    p.dot(sx, cy, 4, C.ray); p.text('S', sx, cy - 12, C.ray, 11);
    p.eye(252, cy, PI); p.text('E', 252, cy - 16, C.ink, 11);
    const shift = 16; // d*(1 - 1/1.5) = d/3
    p.dot(sx + shift, cy, 3.5, C.blue); p.text("S₁'", sx + shift, cy + 14, C.blue, 9.5);
    p.dot(mx - (sx - mx) + shift, cy, 3.5, C.green);
    p.ray(sx, cy, gx1, cy - 16, C.ray, 1.8, pulse);
    p.ray(gx1, cy - 16, gx2, cy - 24, C.blue, 1.8, pulse);
    p.ray(gx2, cy - 24, 244, cy, C.ray, 1.8, pulse);
    p.badge('玻璃磚使兩像同向右移 d/3 ⇒ 兩像間距仍維持 2d！');
  };

  // 5. TOTAL INTERNAL REFLECTION (TIR)
  scenes.tir = (p, t, v, sec) => {
    const q = smooth(pingpong(t));
    const pulse = (sec * 0.9) % 1;

    if (v === 'fan') {
      const wy = 78, px = 70, py = 158, n = 1.333;
      const thC = Math.asin(1 / n);
      p.poly([[16, wy], [284, wy], [284, 174], [16, 174]], null, 0, C.water);
      p.line(16, wy, 284, wy, C.waterStroke, 1.8);
      const th = lerp(14, 66, q) * PI / 180;
      const hx = px + (py - wy) * Math.tan(th);
      p.line(hx, 26, hx, 166, C.normal, 1.1, [4, 3]);
      p.ray(px, py, hx, wy, C.ray, 2.3, pulse);
      const sinAir = n * Math.sin(th);
      if (sinAir < 0.995) {
        const thA = Math.asin(sinAir);
        p.ray(hx, wy, hx + 64 * Math.sin(thA), wy - 64 * Math.cos(thA), C.blue, 2.1, pulse);
        p.ray(hx, wy, hx + 60 * Math.sin(th), wy + 60 * Math.cos(th), 'rgba(220,38,38,0.45)', 1.5, pulse);
        p.badge(`θ = ${(th * 180 / PI).toFixed(1)}° < θc (48.6°)：部分折射 + 部分反射`);
      } else {
        p.ray(hx, wy, hx + 76 * Math.sin(th), wy + 76 * Math.cos(th), C.tir, 2.8, pulse);
        p.badge(`θ = ${(th * 180 / PI).toFixed(1)}° ≥ θc：發生全反射！(100% 反射回水中)`);
      }
      p.dot(px, py, 4.5, C.ray); p.text('P', px - 12, py, C.ink, 11);
      return;
    }

    if (v === 'fiber_bend' || v === 'fiber_3d') {
      // Curved optical fiber
      p.ctx.save();
      p.ctx.beginPath();
      p.ctx.moveTo(22, 128);
      p.ctx.bezierCurveTo(96, 62, 198, 138, 278, 72);
      p.ctx.strokeStyle = '#94a3b8'; p.ctx.lineWidth = 34; p.ctx.lineCap = 'round'; p.ctx.stroke();
      p.ctx.strokeStyle = '#e0f2fe'; p.ctx.lineWidth = 20; p.ctx.stroke();
      p.ctx.restore();
      // Zigzag bouncing rays inside fiber
      const pts = [[24, 128], [62, 92], [104, 102], [146, 86], [186, 110], [228, 92], [274, 74]];
      for (let i = 0; i < pts.length - 1; i++) {
        p.ray(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], C.ray, 2.0, (pulse + i * 0.14) % 1);
      }
      p.text('纖芯 (高 n₁)', 76, 54, C.blue, 10.5);
      p.text('包層 (低 n₂)', 186, 148, C.muted, 10.5);
      p.badge('光纖全反射導光：光線在纖芯與包層界面反覆全反射前進');
      return;
    }

    if (v === 'fiber_cross') {
      const cx = 150, cy = 92;
      p.dot(cx, cy, 62, '#cbd5e1', C.glassStroke);
      const glow = 0.55 + 0.35 * Math.sin(t * TAU);
      p.dot(cx, cy, 36, `rgba(14,165,233,${glow.toFixed(2)})`, C.blue);
      p.text('纖芯 n₁', cx, cy, '#ffffff', 11.5);
      p.text('包層 n₂ (n₁ > n₂)', cx, cy + 49, C.ink, 10);
      p.badge('纖芯折射率 n₁ > 包層折射率 n₂，光被鎖在纖芯內');
      return;
    }

    if (v === 'fiber_profile' || v === 'thin_film') {
      const isFilm = v === 'thin_film';
      const n1 = 1.5, n2 = isFilm ? Math.SQRT2 : 1.3;
      const thMax = Math.asin(Math.sqrt(n1 * n1 - n2 * n2)); // rad
      const th = lerp(12, isFilm ? 46 : 62, q) * PI / 180;
      const alpha = Math.asin(Math.sin(th) / n1);
      const yT = 56, yB = 132, x0 = 78;
      if (!isFilm) p.poly([[x0, 32], [280, 32], [280, yT], [x0, yT]], C.glassStroke, 1.1, '#cbd5e1');
      p.poly([[x0, yT], [280, yT], [280, yB], [x0, yB]], C.glassStroke, 1.3, isFilm ? C.goldFill : C.water);
      p.poly([[x0, yB], [280, yB], [280, 158], [x0, 158]], C.glassStroke, 1.1, isFilm ? 'rgba(248,113,113,0.45)' : '#cbd5e1');
      const cy = (yT + yB) / 2;
      p.line(22, cy, 280, cy, C.normal, 1, [4, 3]);
      p.ray(x0 - 52 * Math.cos(th), cy + 52 * Math.sin(th), x0, cy, C.ray, 2.2, pulse);
      const dx1 = (cy - yT) / Math.tan(alpha);
      const x1 = x0 + dx1;
      p.ray(x0, cy, Math.min(278, x1), yT, C.blue, 2.2, pulse);
      const ok = th < thMax;
      if (x1 < 276) {
        const dx2 = (yB - yT) / Math.tan(alpha);
        const x2 = x1 + dx2;
        if (ok || isFilm) {
          p.ray(x1, yT, Math.min(278, x2), yB, C.tir, 2.3, pulse);
          if (x2 < 276) {
            if (ok) p.ray(x2, yB, Math.min(278, x2 + dx2), yT, C.tir, 2.3, pulse);
            else p.ray(x2, yB, x2 + 44, yB + 26, C.ray, 2, pulse);
          }
        } else {
          p.ray(x1, yT, x1 + 44, yT - 22, C.ray, 2, pulse);
        }
      }
      p.badge(ok ? `θ=${(th * 180 / PI).toFixed(0)}° < ${(thMax * 180 / PI).toFixed(0)}°：滿足全反射導光 (sinθ < √(n₁²-n₂²))`
                 : `θ=${(th * 180 / PI).toFixed(0)}° 過大：入射角小於臨界角，光線漏出！`);
      return;
    }

    if (v === 'prism_90' || v === 'prism_dove' || v === 'prism_180' || v === 'prism_retro_53') {
      if (v === 'prism_90') {
        p.poly([[102, 34], [102, 146], [214, 146]], C.glassStroke, 1.7, C.glassTint);
        [66, 108].forEach((y, i) => {
          const hx = 102 + (y - 34);
          const col = i === 0 ? C.ray : C.blue;
          p.ray(28, y, hx, y, col, 2.2, pulse);
          p.ray(hx, y, hx, 174, col, 2.2, pulse);
        });
        p.arrow(42, 108, 42, 66, C.ink, 2); p.text('AB', 28, 87, C.ink, 10);
        p.badge('45° 等腰直角稜鏡：斜面全反射使光路偏轉 90°');
      } else if (v === 'prism_dove') {
        p.poly([[76, 136], [150, 56], [224, 136]], C.glassStroke, 1.7, C.glassTint);
        p.ray(24, 92, 114, 92, C.ray, 2.2, pulse);
        p.ray(114, 92, 150, 136, C.ray, 2.2, pulse);
        p.ray(150, 136, 186, 92, C.ray, 2.2, pulse);
        p.ray(186, 92, 276, 92, C.ray, 2.2, pulse);
        p.ray(24, 118, 94, 118, C.blue, 2.2, pulse);
        p.ray(94, 118, 128, 136, C.blue, 2.2, pulse);
        p.ray(128, 136, 206, 118, C.blue, 2.2, pulse);
        p.ray(206, 118, 276, 118, C.blue, 2.2, pulse);
        p.badge('倒像稜鏡：底面全反射使上下像倒立（AB → B\'A\'）');
      } else {
        p.poly([[122, 34], [122, 154], [218, 94]], C.glassStroke, 1.7, C.glassTint);
        [68, 116].forEach((y, i) => {
          const col = i === 0 ? C.ray : C.blue;
          const hy1 = y < 94 ? y : y;
          const hx1 = 218 - Math.abs(94 - y) * (96 / 60);
          const y2 = 188 - y;
          p.ray(34, y, hx1, hy1, col, 2.1, pulse);
          p.ray(hx1, hy1, hx1, y2, col, 2.1, pulse);
          p.ray(hx1, y2, 34, y2, col, 2.1, pulse);
        });
        p.badge('兩次 45° 全反射：光線 180° 反向折返並上下倒立');
      }
      return;
    }

    if (v === 'prism_right_double') {
      const thDeg = lerp(24, 66, q);
      const th = thDeg * PI / 180;
      const ok = thDeg > 30 && thDeg < 60;
      const A = [44, 146], Cpt = [256, 146];
      const L = Cpt[0] - A[0];
      const bx = A[0] + L * Math.cos(th) * Math.cos(th);
      const by = A[1] - L * Math.cos(th) * Math.sin(th);
      p.poly([A, [bx, by], Cpt], C.glassStroke, 1.7, C.glassTint);
      p.text(`θ=${thDeg.toFixed(0)}°`, A[0] + 36, A[1] - 10, C.ink, 10.5);
      // Enter vertically near middle of hypotenuse
      const rx = bx - 10;
      const hy1 = A[1] - (rx - A[0]) * Math.tan(th);
      p.ray(rx, 174, rx, hy1, C.ray, 2.2, pulse);
      if (thDeg > 30) {
        // Reflects off AB with angle th -> goes at direction (90 - 2*th) to right leg BC
        const dx = (Cpt[0] - rx) * 0.48;
        const hy2 = hy1 + dx * Math.tan(2 * th - PI / 2);
        const hx2 = clamp(rx + 64 * Math.sin(2 * th), bx, Cpt[0] - 8);
        const iy2 = by + (hx2 - bx) * Math.tan(PI / 2 - th);
        p.ray(rx, hy1, hx2, iy2, C.tir, 2.3, pulse);
        if (thDeg < 60) {
          p.ray(hx2, iy2, hx2, 174, C.green, 2.4, pulse);
          p.badge(`θ=${thDeg.toFixed(0)}° ∈ (30°,60°)：兩次全反射由斜邊射出！`);
        } else {
          p.ray(hx2, iy2, hx2 + 38, iy2 - 14, C.blue, 2.1, pulse);
          p.badge(`θ=${thDeg.toFixed(0)}° ≥ 60°：第二面入射角 90°-θ ≤ 30°，折射漏出`);
        }
      } else {
        p.ray(rx, hy1, rx - 30, hy1 - 36, C.blue, 2.1, pulse);
        p.badge(`θ=${thDeg.toFixed(0)}° ≤ 30°：第一面無法全反射，直接漏出`);
      }
      return;
    }

    if (v === 'multi_6layers' || v === 'multi_3layers' || v === 'multi_5layers') {
      const layers = v === 'multi_6layers'
        ? [1.7, 1.5, 1.3, 1.6, 1.4, 1.0]
        : v === 'multi_3layers' ? [2.0, 1.75, 1.5]
        : [1.0, 1.3, 1.33, 1.64, 1.5];
      const N = layers.length;
      const topY = 22, botY = 166, dy = (botY - topY) / N;
      const th0 = lerp(22, 74, q) * PI / 180;
      const inv = layers[0] * Math.sin(th0);
      for (let i = 0; i < N; i++) {
        const y = topY + i * dy;
        const alpha = 0.08 + (layers[i] - 1) * 0.35;
        p.poly([[32, y], [268, y], [268, y + dy], [32, y + dy]], '#cbd5e1', 1, `rgba(14,165,233,${clamp(alpha, 0.04, 0.45)})`);
        p.text(`n${i + 1}=${layers[i]}`, 60, y + dy / 2, C.ink, 9.5);
      }
      let cx = 104, cy = topY, tirAt = -1;
      for (let i = 0; i < N; i++) {
        const sVal = inv / layers[i];
        if (sVal >= 1) {
          tirAt = i;
          // Reflect back up
          const prevS = inv / layers[i - 1];
          const prevTh = Math.asin(prevS);
          p.ray(cx, cy, cx + dy * Math.tan(prevTh), cy - dy, C.tir, 2.5, pulse);
          break;
        }
        const th = Math.asin(sVal);
        const nx = Math.min(264, cx + dy * Math.tan(th));
        p.ray(cx, cy, nx, cy + dy, C.ray, 2.1, pulse);
        cx = nx; cy += dy;
      }
      if (v === 'multi_5layers') {
        p.badge('由空氣 (n=1) 射入，所有層 n>1 ⇒ 永遠不會發生全反射！');
      } else if (tirAt > 0) {
        p.badge(`θ₁=${(th0 * 180 / PI).toFixed(0)}°：於第 ${tirAt} 界面發生全反射 (n₁sinθ₁ ≥ n${tirAt + 1})`);
      } else {
        p.badge(`θ₁=${(th0 * 180 / PI).toFixed(0)}°：穿透全部界面（未達臨界角）`);
      }
      return;
    }

    if (v === 'cone_surface') {
      const wy = 68, sx = 150, sy = 156, n = 1.333;
      const thC = Math.asin(1 / n);
      const R = (sy - wy) * Math.tan(thC);
      p.poly([[20, wy], [280, wy], [280, 174], [20, 174]], null, 0, C.water);
      p.line(20, wy, 280, wy, C.waterStroke, 1.6);
      // Bright surface ellipse
      p.ctx.save();
      p.ctx.beginPath();
      p.ctx.ellipse(sx, wy, R, 9, 0, 0, TAU);
      p.ctx.fillStyle = 'rgba(250,204,21,0.45)'; p.ctx.fill();
      p.ctx.strokeStyle = C.tir; p.ctx.lineWidth = 1.8; p.ctx.stroke();
      p.ctx.restore();
      // Sweeping ray
      const ang = lerp(-62, 62, q) * PI / 180;
      const hx = sx + (sy - wy) * Math.tan(ang);
      p.ray(sx, sy, hx, wy, C.ray, 2.1, pulse);
      if (Math.abs(ang) < thC) {
        const out = Math.asin(n * Math.sin(ang));
        p.ray(hx, wy, hx + 48 * Math.sin(out), wy - 48 * Math.cos(out), C.blue, 2.1, pulse);
      } else {
        p.ray(hx, wy, hx + 42 * Math.sin(ang), wy + 42 * Math.cos(ang), C.tir, 2.2, pulse);
      }
      p.dot(sx, sy, 4.5, C.tir, C.ink);
      p.badge('水底光源透光圓：半徑 R = h/√(n²-1)，面積 πh²/(n²-1)');
      return;
    }

    if (v === 'hemi_scan' || v === 'hemi_5rays') {
      const cx = 136, cy = 94, R = 64, n = v === 'hemi_5rays' ? 1.8 : 1.5;
      p.ctx.beginPath(); p.ctx.arc(cx, cy, R, -PI / 2, PI / 2); p.ctx.closePath();
      p.ctx.fillStyle = C.glassTint; p.ctx.fill(); p.ctx.strokeStyle = C.glassStroke; p.ctx.lineWidth = 1.8; p.ctx.stroke();
      p.line(44, cy, 240, cy, C.normal, 1.1, [4, 3]);
      const xs = v === 'hemi_5rays' ? [0, 0.2, 0.4, 0.6, 0.8] : [lerp(0.12, 0.88, q)];
      xs.forEach((frac) => {
        const y = cy - frac * R;
        const hx = cx + Math.sqrt(R * R - (frac * R) ** 2);
        const th = Math.asin(frac);
        const tir = n * frac >= 1;
        p.ray(48, y, hx, y, tir ? C.tir : C.ray, 2.0, pulse);
        if (!tir) {
          const out = Math.asin(n * frac);
          const dir = out - th;
          p.ray(hx, y, hx + 52 * Math.cos(dir), y + 52 * Math.sin(dir), C.blue, 2.0, pulse);
        } else {
          const refAng = PI - 2 * th;
          p.ray(hx, y, hx + 56 * Math.cos(refAng), y + 56 * Math.sin(refAng), C.tir, 2.2, pulse);
        }
      });
      p.badge(v === 'hemi_5rays' ? 'n=1.8 ⇒ sinθc=5/9：甲乙丙透出，丁(3/5)戊(4/5)全反射！'
                                  : `x/R = sinθ：當 x ≥ R/n 時於球面發生全反射`);
      return;
    }

    if (v === 'curved_pipe') {
      const cx = 104, cy = 158, R = 62, D = 32;
      p.ctx.beginPath();
      p.ctx.arc(cx, cy, R + D, -PI / 2, 0);
      p.ctx.arc(cx, cy, R, 0, -PI / 2, true);
      p.ctx.closePath();
      p.ctx.fillStyle = C.glassTint; p.ctx.fill(); p.ctx.strokeStyle = C.glassStroke; p.ctx.lineWidth = 1.6; p.ctx.stroke();
      const y = lerp(cy - R - D + 6, cy - R - 2, q);
      const hx = cx + Math.sqrt((R + D) ** 2 - (cy - y) ** 2);
      p.ray(42, y, hx, y, C.ray, 2.2, pulse);
      p.line(cx, cy, hx, y, C.normal, 1.2, [4, 3]);
      // Reflect off outer arc
      const phi = Math.atan2(cy - y, hx - cx);
      const refDir = 2 * phi - PI;
      p.ray(hx, y, hx + 56 * Math.cos(refDir), y - 56 * Math.sin(refDir), C.tir, 2.3, pulse);
      p.badge('最內側光線入射角最小：sinθ = R/(R+D) ⇒ n ≥ (R+D)/R');
      return;
    }

    if (v === 'sphere_parallel') {
      const cx = 150, cy = 94, R = 58, n = 1.5;
      p.ctx.beginPath(); p.ctx.arc(cx, cy, R, 0, TAU);
      p.ctx.fillStyle = C.glassTint; p.ctx.fill(); p.ctx.strokeStyle = C.glassStroke; p.ctx.lineWidth = 1.7; p.ctx.stroke();
      const iRad = Math.acos(n / 2); // cos(i/2) = n/2 -> i/2 = 41.4 deg? Actually sin i = n sin r, 2r=i => 2 sin(i/2)cos(i/2) = n sin(i/2) => cos(i/2)=n/2!
      const iAng = 2 * Math.acos(n / 2);
      const yIn = cy - R * Math.sin(iAng);
      const xIn = cx - R * Math.cos(iAng);
      p.ray(34, yIn, xIn, yIn, C.ray, 2.2, pulse);
      p.ray(xIn, yIn, cx + R, cy, C.blue, 2.2, pulse);
      p.ray(cx + R, cy, xIn, cy + R * Math.sin(iAng), C.tir, 2.2, pulse);
      p.ray(xIn, cy + R * Math.sin(iAng), 34, cy + R * Math.sin(iAng), C.green, 2.2, pulse);
      p.badge('兩次折射＋一次反射反向平行：i = 2r ⇒ n = 2cos(i/2)');
      return;
    }

    if (v === 'cylinder_source') {
      const cx = 150, cy = 94, R = 54;
      p.ctx.beginPath(); p.ctx.arc(cx, cy, R, 0, TAU);
      p.ctx.fillStyle = C.water; p.ctx.fill(); p.ctx.strokeStyle = C.waterStroke; p.ctx.lineWidth = 1.7; p.ctx.stroke();
      // Highlight 50% illuminated arc (right half)
      p.ctx.beginPath(); p.ctx.arc(cx, cy, R, -PI / 2, PI / 2);
      p.ctx.strokeStyle = C.tir; p.ctx.lineWidth = 4; p.ctx.stroke();
      const sx = cx - R, sy = cy;
      p.dot(sx, sy, 4.5, C.ray); p.text('S', sx - 12, sy, C.ray, 11);
      const a = lerp(-75, 75, q) * PI / 180;
      const hx = cx + R * Math.cos(2 * a), hy = cy + R * Math.sin(2 * a);
      p.ray(sx, sy, hx, hy, C.ray, 2.1, pulse);
      if (Math.abs(a) < PI / 4) {
        p.ray(hx, hy, hx + 44 * Math.cos(2 * a), hy + 44 * Math.sin(2 * a), C.blue, 2.1, pulse);
        p.badge('圓周角=入射角 < 45° (θc)：光線透出右半圓 (占 50%)');
      } else {
        p.badge('圓周角 ≥ 45° (n=√2)：發生全反射，左半圓不透光！');
      }
      return;
    }

    if (v === 'prism_right_30') {
      const A = [88, 42], B = [88, 146], Cpt = [256, 146];
      p.poly([A, B, Cpt], C.glassStroke, 1.7, C.glassTint);
      const n = lerp(1.08, 2.15, q);
      const y = 94;
      const hx = 88 + (y - 42) * Math.sqrt(3);
      p.ray(32, y, hx, y, C.ray, 2.2, pulse);
      if (n * Math.sin(PI / 3) >= 1) {
        // TIR on AC (60 deg) -> hits BC at 30 deg
        const bx = hx + (146 - y) / Math.sqrt(3);
        p.ray(hx, y, bx, 146, C.tir, 2.3, pulse);
        if (n * 0.5 < 1) {
          const out = Math.asin(n * 0.5);
          p.ray(bx, 146, bx + 42 * Math.sin(out), 146 + 34 * Math.cos(out), C.green, 2.3, pulse);
          p.badge(`n=${n.toFixed(2)} ∈ (2√3/3, 2)：AC 全反射，由 BC 射出！`);
        } else {
          p.ray(bx, 146, bx + 36, 114, C.tir, 2.3, pulse);
          p.badge(`n=${n.toFixed(2)} ≥ 2：在 BC 面也發生全反射`);
        }
      } else {
        p.ray(hx, y, hx + 44, y - 24, C.blue, 2.1, pulse);
        p.badge(`n=${n.toFixed(2)} ≤ 2√3/3：AC 面無法全反射`);
      }
      return;
    }

    if (v === 'double_prism_gap') {
      const x1 = 92, x2 = 208, y1 = 36, y2 = 152;
      p.poly([[x1, y1], [x1 + 74, y2], [x1, y2]], C.glassStroke, 1.4, C.glassTint);
      p.poly([[x1 + 34, y1], [x2, y1], [x2, y2]], C.glassStroke, 1.4, C.glassTint);
      p.poly([[x1, y1], [x1 + 34, y1], [x2, y2], [x1 + 74, y2]], C.glassStroke, 1.2, 'rgba(148,163,184,0.45)');
      const shift = lerp(-24, 24, q);
      const y0 = 94;
      p.ray(28, y0, x1 + 37, y0, C.ray, 2.2, pulse);
      p.ray(x1 + 37, y0, x1 + 71, y0 + shift, C.blue, 2.2, pulse);
      p.ray(x1 + 71, y0 + shift, 278, y0 + shift, C.green, 2.3, pulse);
      p.badge('斜向平行介質層僅造成上下平移，出射光線必水平平行 (4,5,6)');
      return;
    }

    if (v === 'hemi_bright') {
      const cx = 150, cy = 148, R = 42, sy = 44, n = 1.45;
      p.line(36, sy, 264, sy, C.ink, 2.4); p.text('屏幕 S', 56, sy - 12, C.ink, 10.5);
      p.ctx.beginPath(); p.ctx.arc(cx, cy, R, PI, TAU); p.ctx.closePath();
      p.ctx.fillStyle = C.glassTint; p.ctx.fill(); p.ctx.strokeStyle = C.glassStroke; p.ctx.lineWidth = 1.6; p.ctx.stroke();
      const thC = Math.asin(1 / n);
      [-1, 1].forEach(sgn => {
        const hx = cx + sgn * R * Math.sin(thC);
        const hy = cy - R * Math.cos(thC);
        p.ray(hx, 174, hx, hy, C.ray, 2.0, pulse);
        // Tangent at critical angle goes across axis to screen!
        const slopeX = -sgn * Math.cos(thC), slopeY = -Math.sin(thC);
        const k = (sy - hy) / slopeY;
        p.ray(hx, hy, hx + k * slopeX, sy, C.tir, 2.2, pulse);
      });
      p.badge('臨界光線沿球面切線射出 ⇒ 屏幕亮區半徑 r = D√(n²-1) - nR');
      return;
    }

    // double_right_prism / prism_60_30
    p.poly([[88, 146], [134, 48], [238, 146]], C.glassStroke, 1.7, C.glassTint);
    p.ray(32, 114, 108, 96, C.ray, 2.2, pulse);
    p.ray(108, 96, 186, 96, C.blue, 2.3, pulse);
    p.ray(186, 96, 264, 148, C.green, 2.2, pulse);
    p.badge('直角稜鏡內部光線平行底邊：兩次折射總偏向角 δ = 60°');
  };

  // 6. DISPERSION & PRISM & RAINBOW
  scenes.dispersion = (p, t, v, sec) => {
    const q = smooth(pingpong(t));
    const pulse = (sec * 0.85) % 1;

    if (v === 'prism_mono') {
      const A = [150, 32], B = [78, 156], Cpt = [222, 156];
      p.poly([A, B, Cpt], C.glassStroke, 1.7, C.glassTint);
      const n = Math.SQRT2;
      const i1 = lerp(34, 62, q) * PI / 180;
      const r1 = Math.asin(Math.sin(i1) / n);
      const r2 = PI / 3 - r1;
      const sinI2 = n * Math.sin(r2);
      const hx1 = 114, hy1 = 94;
      const angIn = i1 - PI / 6;
      p.ray(hx1 - 68 * Math.cos(angIn), hy1 + 68 * Math.sin(angIn), hx1, hy1, C.ray, 2.2, pulse);
      const angInt = r1 - PI / 6;
      const hx2 = 186, hy2 = hy1 - (hx2 - hx1) * Math.tan(angInt);
      p.ray(hx1, hy1, hx2, hy2, C.blue, 2.3, pulse);
      if (sinI2 < 1) {
        const i2 = Math.asin(sinI2);
        const angOut = i2 - PI / 6;
        p.ray(hx2, hy2, hx2 + 72 * Math.cos(angOut), hy2 + 72 * Math.sin(angOut), C.ray, 2.3, pulse);
        p.line(hx1, hy1, hx1 + 115 * Math.cos(angIn), hy1 - 115 * Math.sin(angIn), C.muted, 1.2, [4, 3]);
        const delta = (i1 + i2 - PI / 3) * 180 / PI;
        p.badge(`i₁=${(i1 * 180 / PI).toFixed(0)}°, δ = i₁+i₂-θ = ${delta.toFixed(1)}°（對稱時最小偏向角 30°）`);
      }
      return;
    }

    if (v === 'prism_white') {
      const A = [134, 34], B = [74, 154], Cpt = [194, 154];
      p.poly([A, B, Cpt], C.glassStroke, 1.7, C.glassTint);
      p.ray(20, 108, 104, 94, '#1e293b', 2.8, pulse);
      p.text('白光', 42, 92, C.ink, 10.5);
      const spread = 0.55 + 0.45 * q;
      C.spec.forEach((col, i) => {
        const dy = (i - 2.5) * 4.5 * spread;
        const yMid = 96 + i * 3.5;
        p.line(104, 94, 168, yMid, col, 1.6);
        p.ray(168, yMid, 276, yMid + 14 + dy * 4.2, col, 2.0, (pulse + i * 0.08) % 1);
      });
      p.text('紅 (n小)', 258, 92, '#dc2626', 10);
      p.text('紫 (n大)', 258, 154, '#7c3aed', 10);
      p.badge('三稜鏡色散：紫光折射率最大偏向角最大，紅光最小');
      return;
    }

    if (v === 'rainbow_caustic' || v === 'rainbow_primary' || v === 'rainbow_secondary') {
      const cx = 186, cy = 84, R = 48;
      p.ctx.beginPath(); p.ctx.arc(cx, cy, R, 0, TAU);
      p.ctx.fillStyle = C.water; p.ctx.fill(); p.ctx.strokeStyle = C.waterStroke; p.ctx.lineWidth = 1.6; p.ctx.stroke();
      if (v === 'rainbow_caustic') {
        const k = lerp(0.15, 0.96, q);
        const yIn = cy - k * R;
        const xIn = cx - Math.sqrt(R * R - (k * R) ** 2);
        const i = Math.asin(k), r = Math.asin(k / 1.333);
        const a1 = PI - i;
        const a2 = a1 - (PI - 2 * r);
        const a3 = a2 - (PI - 2 * r);
        const P2 = [cx + R * Math.cos(a2), cy - R * Math.sin(a2)];
        const P3 = [cx + R * Math.cos(a3), cy - R * Math.sin(a3)];
        const exitDeg = (4 * r - 2 * i) * 180 / PI;
        p.ray(24, yIn, xIn, yIn, C.ray, 2.1, pulse);
        p.ray(xIn, yIn, P2[0], P2[1], C.ray, 2.0, pulse);
        p.ray(P2[0], P2[1], P3[0], P3[1], C.ray, 2.0, pulse);
        p.ray(P3[0], P3[1], P3[0] - 96 * Math.cos(exitDeg * PI / 180), P3[1] + 96 * Math.sin(exitDeg * PI / 180), C.tir, 2.3, pulse);
        p.badge(`水滴一次內反射：出射仰角極大值集中於 42°（虹的亮帶）`);
      } else if (v === 'rainbow_primary') {
        p.ray(26, 48, cx - 32, 48, '#334155', 2.4, pulse);
        [[1.331, '#dc2626', '紅 42°', 0], [1.344, '#7c3aed', '紫 40°', 1]].forEach(([n, col, lbl, idx]) => {
          const P1 = [cx - 32, 48], P2 = [cx + 46, cy - 4 + idx * 6], P3 = [cx - 10 + idx * 8, cy + 44];
          p.line(P1[0], P1[1], P2[0], P2[1], col, 1.8);
          p.line(P2[0], P2[1], P3[0], P3[1], col, 1.8);
          p.ray(P3[0], P3[1], P3[0] - 88, P3[1] + (idx === 0 ? 78 : 70), col, 2.2, pulse);
          p.text(lbl, 70 + idx * 54, 166, col, 10);
        });
        p.badge('虹（主虹）：兩次折射＋一次內反射，內紫 40° 外紅 42°');
      } else {
        p.ray(26, 120, cx - 32, 120, '#334155', 2.4, pulse);
        [['#dc2626', '紅 51°', 0], ['#7c3aed', '紫 54°', 1]].forEach(([col, lbl, idx]) => {
          const P1 = [cx - 32, 120], P2 = [cx + 44, cy + 12 - idx * 5], P3 = [cx + 12, cy - 46], P4 = [cx - 42, cy - 16 + idx * 5];
          p.line(P1[0], P1[1], P2[0], P2[1], col, 1.7);
          p.line(P2[0], P2[1], P3[0], P3[1], col, 1.7);
          p.line(P3[0], P3[1], P4[0], P4[1], col, 1.7);
          p.ray(P4[0], P4[1], P4[0] - 82, P4[1] + (idx === 0 ? 96 : 108), col, 2.1, pulse);
          p.text(lbl, 56 + idx * 58, 166, col, 10);
        });
        p.badge('霓（副虹）：兩次折射＋兩次內反射，內紅 51° 外紫 54°');
      }
      return;
    }

    if (v === 'semicircle_tir180') {
      const cx = 150, cy = 58, R = 86;
      p.ctx.beginPath(); p.ctx.arc(cx, cy, R, 0, PI); p.ctx.closePath();
      p.ctx.fillStyle = C.goldFill; p.ctx.fill(); p.ctx.strokeStyle = C.glassStroke; p.ctx.lineWidth = 1.7; p.ctx.stroke();
      const d = R * Math.sqrt(3) / 2;
      const P1 = [cx - d, cy + R * 0.5];
      const P2 = [cx, cy + R];
      const P3 = [cx + d, cy + R * 0.5];
      p.ray(cx - d, 16, P1[0], P1[1], C.ray, 2.3, pulse);
      p.ray(P1[0], P1[1], P2[0], P2[1], C.tir, 2.4, pulse);
      p.ray(P2[0], P2[1], P3[0], P3[1], C.tir, 2.4, pulse);
      p.ray(P3[0], P3[1], cx + d, 16, C.green, 2.3, pulse);
      p.line(cx, cy, P1[0], P1[1], C.normal, 1.1, [3, 3]);
      p.line(cx, cy, P2[0], P2[1], C.normal, 1.1, [3, 3]);
      p.line(cx, cy, P3[0], P3[1], C.normal, 1.1, [3, 3]);
      p.badge('60° > θc(45°)：三次 60° 全反射垂直射出，總偏向角 = 180°！');
      return;
    }

    if (v === 'prism_mirror_30') {
      const A = [56, 56], Cpt = [224, 56], B = [224, 152];
      p.poly([A, Cpt, B], C.glassStroke, 1.6, C.glassTint);
      p.mirrorHatch(A[0], A[1], B[0], B[1], -0.5, 0.866);
      const dx = (Cpt[0] - A[0]) / 3;
      const Dx = A[0] + dx;
      const hy = A[1] + dx * Math.tan(PI / 6);
      p.ray(Dx, 18, Dx, hy, C.ray, 2.2, pulse);
      // Reflects off 30-deg mirror -> hits BC at 30 deg normal incidence (60 deg from horizontal -> actually normal to BC is horizontal!)
      const by = hy + (Cpt[0] - Dx) * Math.tan(PI / 6);
      p.ray(Dx, hy, Cpt[0], by, C.tir, 2.3, pulse);
      // Exits BC at n=sqrt(3), sin(30)*sqrt(3)=sqrt(3)/2 -> 60 deg from horizontal!
      p.ray(Cpt[0], by, Cpt[0] + 44 * Math.cos(PI / 3), by + 44 * Math.sin(PI / 3), C.green, 2.3, pulse);
      p.badge('斜面鏡反射後以 30° 射向 BC 面 ⇒ 折射角 60° 射出！');
      return;
    }

    if (v === 'semicircle_ab') {
      const cx = 148, cy = 128, R = 64;
      p.ctx.beginPath(); p.ctx.arc(cx, cy, R, PI, TAU); p.ctx.closePath();
      p.ctx.fillStyle = C.water; p.ctx.fill(); p.ctx.strokeStyle = C.glassStroke; p.ctx.lineWidth = 1.6; p.ctx.stroke();
      // A (red, larger angle from normal -> smaller n), B (blue, smaller angle -> larger n)
      const aA = 34 * PI / 180, aB = 20 * PI / 180, out = 62 * PI / 180;
      p.ray(cx - (R + 24) * Math.sin(aA), cy - (R + 24) * Math.cos(aA), cx, cy, '#dc2626', 2.2, pulse);
      p.ray(cx - (R + 24) * Math.sin(aB), cy - (R + 24) * Math.cos(aB), cx, cy, '#2563eb', 2.2, pulse);
      p.ray(cx, cy, cx + 82 * Math.sin(out), cy + 52 * Math.cos(out), '#7c3aed', 2.4, pulse);
      p.text('A(紅)', cx - 56, 46, '#dc2626', 10.5);
      p.text('B(藍)', cx - 22, 36, '#2563eb', 10.5);
      p.badge('沿半徑至 O 同向射出：B 偏折大 ⇒ n_B > n_A，A 較快通過！');
      return;
    }

    // droplet_30 / droplet_pq / hemi_water_5paths
    const cx = 150, cy = 94, R = 56;
    if (v === 'hemi_water_5paths') {
      p.ctx.beginPath(); p.ctx.arc(cx, cy, R, 0, PI); p.ctx.closePath();
      p.ctx.fillStyle = C.glass; p.ctx.fill(); p.ctx.strokeStyle = C.glassStroke; p.ctx.lineWidth = 1.6; p.ctx.stroke();
      p.ray(cx - 64, cy - 42, cx, cy, C.ray, 2.3, pulse);
      const rAng = 32 * PI / 180;
      p.ray(cx, cy, cx + (R + 34) * Math.sin(rAng), cy + (R + 34) * Math.cos(rAng), C.green, 2.4, pulse);
      p.line(cx, cy, cx + 76, cy + 50, C.muted, 1.1, [3, 3]);
      p.badge('經圓心 O 偏向法線，再沿半徑垂直射出球面不偏折（丁）');
      return;
    }
    p.ctx.beginPath(); p.ctx.arc(cx, cy, R, 0, TAU);
    p.ctx.fillStyle = C.water; p.ctx.fill(); p.ctx.strokeStyle = C.waterStroke; p.ctx.lineWidth = 1.6; p.ctx.stroke();
    const y1 = cy - 28, x1 = cx - Math.sqrt(R * R - 28 * 28);
    p.ray(34, y1, x1, y1, C.ray, 2.2, pulse);
    p.ray(x1, y1, cx + R * 0.94, cy - 18, C.blue, 2.2, pulse);
    p.ray(cx + R * 0.94, cy - 18, 270, cy + 28, C.ray, 2.2, pulse);
    p.badge('球形水滴對稱折射：出射角 α 等於入射角 30°（sinα = 1/2）');
  };

  // 7. THIN LENSES & OPTICAL INSTRUMENTS
  scenes.lens = (p, t, v, sec) => {
    const q = smooth(pingpong(t));
    const pulse = (sec * 0.85) % 1;
    const cy = 96;

    if (v === 'shapes_convex' || v === 'shapes_concave') {
      const isConv = v === 'shapes_convex';
      const labels = isConv ? ['雙凸', '平凸', '凹凸'] : ['雙凹', '平凹', '凸凹'];
      for (let i = 0; i < 3; i++) {
        const lx = 58 + i * 92;
        p.lensShape(lx, cy - 6, 46, isConv ? 'convex' : 'concave', isConv ? 10 : 12);
        [-22, 0, 22].forEach(dy => {
          p.ray(lx - 40, cy - 6 + dy, lx, cy - 6 + dy, C.ray, 1.6, pulse);
          if (isConv) p.ray(lx, cy - 6 + dy, lx + 38, cy - 6 + dy * (1 - 1.15), C.blue, 1.6, pulse);
          else p.ray(lx, cy - 6 + dy, lx + 38, cy - 6 + dy * 1.6, C.blue, 1.6, pulse);
        });
        p.text(labels[i], lx, 156, C.ink, 11);
      }
      p.badge(isConv ? '凸透鏡（中央較厚）：空氣中皆為會聚透鏡' : '凹透鏡（中央較薄）：空氣中皆為發散透鏡');
      return;
    }

    if (v === 'parallel_convex' || v === 'parallel_concave' || v === 'focus_convex' || v === 'focus_concave' || v === 'case_inf') {
      const isConv = v.includes('convex') || v === 'case_inf';
      const rev = v.startsWith('focus_');
      const lx = 150, F = 72;
      p.line(18, cy, 282, cy, C.muted, 1.2);
      p.lensShape(lx, cy, 62, isConv ? 'convex' : 'concave', 11);
      p.dot(lx - F, cy, 3.2, C.ink); p.text('F', lx - F, cy + 14, C.ink, 10.5);
      p.dot(lx + F, cy, 3.2, C.ink); p.text('F', lx + F, cy + 14, C.ink, 10.5);
      const ys = [-42, -21, 0, 21, 42];
      ys.forEach(dy => {
        if (!rev) {
          p.ray(24, cy + dy, lx, cy + dy, C.ray, 1.9, pulse);
          if (isConv) {
            p.ray(lx, cy + dy, lx + F + 48, cy + dy - (F + 48) * (dy / F), C.ray, 1.9, pulse);
          } else {
            p.ray(lx, cy + dy, 276, cy + dy + (276 - lx) * (dy / F), C.ray, 1.9, pulse);
            if (dy !== 0) p.line(lx, cy + dy, lx - F, cy, C.blue, 1.2, [4, 3]);
          }
        } else {
          if (isConv) {
            p.ray(lx - F, cy, lx, cy + dy, C.ray, 1.9, pulse);
            p.ray(lx, cy + dy, 276, cy + dy, C.blue, 1.9, pulse);
          } else {
            const xIn = 24;
            const yIn = cy + dy * ((lx + F - xIn) / F);
            p.ray(xIn, yIn, lx, cy + dy, C.ray, 1.9, pulse);
            p.line(lx, cy + dy, lx + F, cy, C.muted, 1.2, [4, 3]);
            p.ray(lx, cy + dy, 276, cy + dy, C.blue, 1.9, pulse);
          }
        }
      });
      const msg = !rev
        ? (isConv ? '平行主軸光線經凸透鏡會聚於鏡後實焦點 F' : '平行主軸光線經凹透鏡發散，反向延長交於虛焦點 F')
        : (isConv ? '光路可逆：過前焦點 F 光線折射後平行主軸' : '光路可逆：指向後焦點 F 光線折射後平行主軸');
      p.badge(msg);
      return;
    }

    if (v === 'three_rays_convex' || v === 'three_rays_concave' || v === 'formula_geo') {
      const isConv = v !== 'three_rays_concave';
      const lx = 152, F = 48;
      const ox = lx - (isConv ? 94 : 84), oh = 36;
      const fS = isConv ? F : -F;
      const pDist = lx - ox;
      const qDist = (pDist * fS) / (pDist - fS);
      const ix = lx + qDist, ih = -oh * (qDist / pDist);
      p.line(18, cy, 282, cy, C.muted, 1.2);
      p.lensShape(lx, cy, 62, isConv ? 'convex' : 'concave', 10);
      p.dot(lx - F, cy, 3, C.ink); p.text('F', lx - F, cy + 13, C.ink, 10);
      p.dot(lx + F, cy, 3, C.ink); p.text('F', lx + F, cy + 13, C.ink, 10);
      p.arrow(ox, cy, ox, cy - oh, C.blue, 2.6);
      const step = t * 3;
      // Ray 1 (parallel -> F)
      if (step > 0.1) {
        p.ray(ox, cy - oh, lx, cy - oh, C.ray, 2, pulse);
        if (isConv) p.ray(lx, cy - oh, ix + 18, cy - ih - 18 * (-ih - oh) / qDist, C.ray, 2, pulse);
        else {
          p.ray(lx, cy - oh, 276, cy - oh - (276 - lx) * (oh / F), C.ray, 2, pulse);
          p.line(lx, cy - oh, lx - F, cy, C.ray, 1.3, [4, 3]);
        }
      }
      // Ray 2 (F -> parallel)
      if (step > 1.0) {
        if (isConv) {
          const yL2 = cy - oh + (lx - ox) * (oh / (pDist - F));
          p.ray(ox, cy - oh, lx, yL2, C.purple, 2, pulse);
          p.ray(lx, yL2, ix + 20, yL2, C.purple, 2, pulse);
        } else {
          const yL2 = cy - oh + (lx - ox) * (oh / (pDist + F));
          p.ray(ox, cy - oh, lx, yL2, C.purple, 2, pulse);
          p.line(lx, yL2, lx + F, cy, C.purple, 1.2, [3, 3]);
          p.ray(lx, yL2, 276, yL2, C.purple, 2, pulse);
          p.line(lx, yL2, ix, cy - ih, C.purple, 1.2, [3, 3]);
        }
      }
      // Ray 3 (center O)
      if (step > 1.9) {
        p.ray(ox, cy - oh, isConv ? ix + 18 : 276, isConv ? cy - ih + 18 * (oh / pDist) : cy - oh + (276 - ox) * (oh / pDist), C.green, 2, pulse);
      }
      if (step > 2.1) {
        p.arrow(ix, cy, ix, cy - ih, isConv ? C.tir : C.purple, 2.6);
        p.text(isConv ? '倒立實像' : '正立虛像', ix, cy - ih + (ih < 0 ? 14 : -12), isConv ? C.tir : C.purple, 10);
      }
      p.badge(v === 'formula_geo' ? '相似三角形導出薄透鏡公式：1/p + 1/q = 1/f，M = -q/p'
                                   : '三條主要光線作圖：①平行→焦點 ②焦點→平行 ③過鏡心不偏折');
      return;
    }

    if (v.startsWith('case_') || v.startsWith('concave_')) {
      const isConc = v.startsWith('concave_');
      const lx = 150, F = 42;
      let pF = 2.5;
      if (v === 'case_gt2f') pF = lerp(3.0, 2.25, q);
      else if (v === 'case_2f') pF = 2.0;
      else if (v === 'case_f2f') pF = lerp(1.75, 1.25, q);
      else if (v === 'case_f') pF = 1.0;
      else if (v === 'case_ltf_a') pF = 0.65;
      else if (v === 'case_ltf_b') pF = lerp(0.75, 0.32, q);
      else if (v === 'concave_a') pF = 2.0;
      else if (v === 'concave_b') pF = lerp(2.6, 0.55, q);

      const ox = lx - pF * F, oh = 28;
      const fS = isConc ? -F : F;
      p.line(16, cy, 284, cy, C.muted, 1.2);
      p.lensShape(lx, cy, 60, isConc ? 'concave' : 'convex', 10);
      [-1, 1].forEach(k => { p.dot(lx + k * F, cy, 2.8, C.ink); p.text('F', lx + k * F, cy + 12, C.ink, 9.5); });
      p.arrow(ox, cy, ox, cy - oh, C.blue, 2.5);
      p.ray(ox, cy - oh, lx, cy - oh, C.ray, 1.9, pulse);
      if (Math.abs(pF - 1) < 0.02 && !isConc) {
        p.ray(lx, cy - oh, 276, cy - oh + (276 - lx) * (oh / F), C.ray, 1.9, pulse);
        p.ray(ox, cy - oh, 276, cy - oh + (276 - ox) * (oh / F), C.green, 1.9, pulse);
        p.badge('p = f：折射光線互相平行，成像於無窮遠 (q = ∞)');
        return;
      }
      const qDist = (pF * F * fS) / (pF * F - fS);
      const ix = lx + qDist, ih = -oh * (qDist / (pF * F));
      const isVirt = qDist < 0;
      if (!isConc) {
        p.ray(lx, cy - oh, isVirt ? 276 : clamp(ix + 16, lx + 20, 280), cy - oh + ((isVirt ? 276 : clamp(ix + 16, lx + 20, 280)) - lx) * (oh / F), C.ray, 1.9, pulse);
        if (isVirt) p.line(lx, cy - oh, ix, cy - ih, C.ray, 1.3, [4, 3]);
      } else {
        p.ray(lx, cy - oh, 276, cy - oh - (276 - lx) * (oh / F), C.ray, 1.9, pulse);
        p.line(lx, cy - oh, lx - F, cy, C.ray, 1.3, [4, 3]);
      }
      p.ray(ox, cy - oh, isVirt ? 276 : clamp(ix + 16, lx + 20, 280), cy - oh + ((isVirt ? 276 : clamp(ix + 16, lx + 20, 280)) - ox) * (oh / (pF * F)), C.green, 1.8, pulse);
      if (isVirt) p.line(ox, cy - oh, ix, cy - ih, C.green, 1.2, [4, 3]);
      if (ix > 18 && ix < 282) p.arrow(ix, cy, ix, cy - clamp(ih, -66, 66), isVirt ? C.purple : C.tir, 2.5);
      p.badge(`p = ${pF.toFixed(2)}f ⇒ q = ${(qDist / F).toFixed(2)}f，|M| = ${Math.abs(qDist / (pF * F)).toFixed(2)} (${isVirt ? '正立虛像' : '倒立實像'})`);
      return;
    }

    if (v === 'bessel_two_pos') {
      const ox = 38, sx = 262, D = sx - ox, F = 42;
      const disc = Math.sqrt(D * D - 4 * F * D);
      const p1 = (D - disc) / 2, p2 = (D + disc) / 2;
      const curP = lerp(p1, p2, q);
      const lx = ox + curP;
      p.line(18, cy, 284, cy, C.muted, 1.2);
      p.line(sx, 28, sx, 162, C.ink, 3); p.text('光屏', sx - 14, 24, C.ink, 10);
      p.arrow(ox, cy, ox, cy - 26, C.blue, 2.5);
      // Ghost positions
      p.lensShape(ox + p1, cy, 50, 'convex', 7);
      p.lensShape(ox + p2, cy, 50, 'convex', 7);
      // Active moving lens
      p.lensShape(lx, cy, 58, 'convex', 11);
      const qD = (curP * F) / (curP - F);
      const ix = lx + qD, ih = -26 * (qD / curP);
      p.ray(ox, cy - 26, lx, cy - 26, C.ray, 2, pulse);
      p.ray(lx, cy - 26, clamp(ix, lx + 20, 280), cy - ih, C.ray, 2, pulse);
      p.ray(ox, cy - 26, clamp(ix, lx + 20, 280), cy - ih, C.green, 1.8, pulse);
      const sharp = Math.abs(ix - sx) < 10;
      p.arrow(clamp(ix, lx + 20, 276), cy, clamp(ix, lx + 20, 276), cy - clamp(ih, -60, 60), sharp ? C.green : C.tir, 2.4);
      p.badge(sharp ? '★ 清晰成像於光屏！兩共軛位置間距 Δx = √(d² - 4fd)' : '移動透鏡尋找兩組共軛成像位置 (m₁·m₂ = 1)');
      return;
    }

    if (v === 'letter_4') {
      // 4 classic character imaging cases (F, 田, 王, 凹透鏡田)
      const idx = Math.floor(t * 4) % 4;
      const isConc = idx === 3;
      const lx = 150, F = 42;
      p.line(18, cy, 282, cy, C.muted, 1.2);
      p.lensShape(lx, cy, 58, isConc ? 'concave' : 'convex', 10);
      [-2, -1, 1, 2].forEach(k => { p.dot(lx + k * F, cy, 2.5, C.ink); });
      const labels = ['(1) F 在 2f 外 → 倒立左右相反縮小實像', '(2) 田在 f~2f → 倒立梯形放大實像', '(3) 王在 f 內 → 正立放大虛像', '(4) 凹透鏡前田 → 鏡前正立縮小虛像'];
      const mapPt = (x, y) => {
        const pd = lx - x, fS = isConc ? -F : F;
        const qd = (pd * fS) / (pd - fS);
        return [lx + qd, cy - (cy - y) * (-qd / pd)];
      };
      const segs = idx === 0
        ? [[[34, cy], [34, cy - 26]], [[34, cy - 26], [52, cy - 26]], [[34, cy - 14], [48, cy - 14]]]
        : idx === 1
        ? [[[82, cy], [82, cy - 18]], [[98, cy], [98, cy - 18]], [[82, cy - 18], [98, cy - 18]], [[82, cy - 9], [98, cy - 9]], [[90, cy], [90, cy - 18]]]
        : idx === 2
        ? [[[122, cy - 16], [136, cy - 16]], [[124, cy - 8], [134, cy - 8]], [[122, cy], [136, cy]], [[129, cy], [129, cy - 16]]]
        : [[[82, cy], [82, cy - 20]], [[98, cy], [98, cy - 20]], [[82, cy - 20], [98, cy - 20]], [[82, cy - 10], [98, cy - 10]], [[90, cy], [90, cy - 20]]];
      segs.forEach(([a, b]) => {
        p.line(a[0], a[1], b[0], b[1], C.blue, 2.4);
        const ia = mapPt(a[0], a[1]), ib = mapPt(b[0], b[1]);
        p.line(clamp(ia[0], 12, 288), clamp(ia[1], 18, 172), clamp(ib[0], 12, 288), clamp(ib[1], 18, 172), C.ray, 2.4);
      });
      p.badge(labels[idx]);
      return;
    }

    if (v === 'concave_virtual_obj') {
      const lx = 112, s2 = 160, s1 = 232;
      p.line(18, cy, 282, cy, C.muted, 1.2);
      p.lensShape(lx, cy, 58, 'concave', 11);
      [-34, 34].forEach(dy => {
        p.ray(28, cy + dy * 1.45, lx, cy + dy, C.ray, 2, pulse);
        p.line(lx, cy + dy, s2, cy, C.muted, 1.3, [4, 3]);
        p.ray(lx, cy + dy, s1, cy, C.blue, 2.2, pulse);
      });
      p.dot(s2, cy, 4, C.ink); p.text('S₂(虛物)', s2, cy + 16, C.ink, 10);
      p.dot(s1, cy, 4, C.blue); p.text('S₁(實像)', s1, cy + 16, C.blue, 10);
      p.badge('會聚光經凹透鏡發散後焦點後移：1/(-6) + 1/24 = 1/f ⇒ f = -8 cm');
      return;
    }

    if (v === 'blackbox_diverge' || v === 'blackbox_options' || v === 'blackbox_sol') {
      const lx = 150;
      p.line(108, 42, 192, 42, C.muted, 1.4, [5, 4]);
      p.line(108, 146, 192, 146, C.muted, 1.4, [5, 4]);
      p.line(108, 42, 108, 146, C.muted, 1.4, [5, 4]);
      p.line(192, 42, 192, 146, C.muted, 1.4, [5, 4]);
      const mode = Math.floor(t * 3) % 3;
      const titles = ['(C) 雙倒置稜鏡：上下光向外偏折（發散）', '(D) 雙凹透鏡：發散平行光', '(E) 凸凹透鏡（中間較薄）：發散平行光'];
      if (mode === 0) {
        p.poly([[154, 52], [184, 52], [154, 82]], C.glassStroke, 1.4, C.glassTint);
        p.poly([[116, 136], [146, 136], [116, 106]], C.glassStroke, 1.4, C.glassTint);
      } else {
        p.lensShape(lx, cy, 48, 'concave', mode === 1 ? 12 : 9);
      }
      [-26, 0, 26].forEach(dy => {
        p.ray(34, cy + dy, lx, cy + dy, C.ray, 2, pulse);
        p.ray(lx, cy + dy, 264, cy + dy * 2.1, C.blue, 2.1, pulse);
      });
      p.badge(titles[mode]);
      return;
    }

    if (v === 'peephole_door') {
      const x1 = 132, x2 = 188, y1 = 44, y2 = 148, cy2 = 96;
      p.poly([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], C.glassStroke, 1.6, C.glassTint);
      p.dot(x2, cy2, 4, C.blue); p.text('P', x2 + 12, cy2, C.blue, 11);
      const thIn = lerp(18, 64, q) * PI / 180;
      const thRef = Math.asin(Math.sin(thIn) / 1.5);
      const dy = (x2 - x1) * Math.tan(thRef);
      const hitY = clamp(cy2 - dy, y1, cy2);
      p.ray(x1 - 56 * Math.cos(thIn), hitY - 56 * Math.sin(thIn), x1, hitY, C.ray, 2.2, pulse);
      p.ray(x1, hitY, x2, hitY + (x2 - x1) * Math.tan(thRef), C.blue, 2.3, pulse);
      p.badge('門眼圓柱玻璃 (d/r=4/3, n=3/2)：最大視野 sinθ = 1.5×(3/5) = 9/10');
      return;
    }

    // two_sources (110 指考)
    const s1x = 58, s2x = 242, lx = 104, F = 68; // scaled: 24cm -> 184px (1cm = 7.67px), p1=6cm (46px), p2=18cm (138px), f=9cm (69px)
    p.line(18, cy, 282, cy, C.muted, 1.2);
    p.lensShape(lx, cy, 62, 'convex', 10);
    p.dot(s1x, cy, 4.5, C.ray); p.text('S₁ (6cm)', s1x, cy + 16, C.ray, 10);
    p.dot(s2x, cy, 4.5, C.blue); p.text('S₂ (18cm)', s2x, cy + 16, C.blue, 10);
    const imgX = lx - 138; // wait: 18cm to left of lens = 104 - 138 -> scale slightly tighter!
    const sc = 4.6, lxc = 136, p1x = lxc - 6 * sc, p2x = lxc + 18 * sc, ix2 = lxc - 18 * sc;
    // Clear and draw clean
    p.ctx.fillStyle = C.bg; p.ctx.fillRect(0, 0, 300, 200);
    p.line(14, cy, 286, cy, C.muted, 1.2);
    p.lensShape(lxc, cy, 58, 'convex', 9);
    p.dot(p1x, cy, 4.5, C.ray); p.text('S₁(6cm)', p1x, cy + 16, C.ray, 9.5);
    p.dot(p2x, cy, 4.5, C.blue); p.text('S₂(18cm)', p2x, cy + 16, C.blue, 9.5);
    p.dot(ix2, cy, 5, C.green); p.text('共像點(鏡左18cm)', ix2 + 12, cy - 18, C.green, 9.5);
    // S1 rays (virtual image at ix2)
    p.ray(p1x, cy, lxc, cy - 30, C.ray, 1.9, pulse);
    p.ray(lxc, cy - 30, lxc + 72, cy - 30 - 72 * (30 / (lxc - ix2)), C.ray, 1.9, pulse);
    p.line(lxc, cy - 30, ix2, cy, C.ray, 1.2, [4, 3]);
    // S2 rays (real image at ix2)
    p.ray(p2x, cy, lxc, cy + 30, C.blue, 1.9, pulse);
    p.ray(lxc, cy + 30, ix2, cy, C.blue, 1.9, pulse);
    p.badge('S₁ 成虛像、S₂ 成實像於同點：距離比 6 : 18 = 1 : 3');
  };

  window.OpticsMotion = {
    draw(ctx, w, h, model, variant, t, sec) {
      ctx.save();
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, w, h);
      const p = makePen(ctx, w, h);
      ctx.translate(p.ox, p.oy);
      ctx.scale(p.s, p.s);
      const fn = scenes[model] || scenes.refraction;
      fn(p, t, variant, sec || 0);
      ctx.restore();
    }
  };
})();
