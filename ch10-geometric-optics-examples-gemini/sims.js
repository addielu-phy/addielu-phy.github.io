(() => {
  'use strict';

  const PI = Math.PI;
  const TAU = 2 * PI;
  const deg = (r) => (r * 180) / PI;
  const rad = (d) => (d * PI) / 180;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function pal() {
    const d = isDark();
    return {
      bg: d ? '#111b29' : '#f8fafc',
      grid: d ? 'rgba(148,163,184,0.09)' : 'rgba(15,23,42,0.05)',
      ink: d ? '#e2e8f0' : '#0f172a',
      muted: d ? '#94a3b8' : '#475569',
      normal: d ? '#64748b' : '#94a3b8',
      ray: d ? '#f87171' : '#dc2626',
      ray2: d ? '#38bdf8' : '#0284c7',
      tir: d ? '#fbbf24' : '#d97706',
      green: d ? '#34d399' : '#059669',
      purple: d ? '#c084fc' : '#7c3aed',
      water: d ? 'rgba(56,189,248,0.20)' : 'rgba(186,230,253,0.55)',
      waterLine: d ? '#38bdf8' : '#0284c7',
      glass: d ? 'rgba(148,163,184,0.24)' : 'rgba(186,230,253,0.38)',
      glass2: d ? 'rgba(251,191,36,0.22)' : 'rgba(254,240,138,0.52)',
      glassStroke: d ? '#94a3b8' : '#334155',
      mirror: d ? '#cbd5e1' : '#334155',
      accent: d ? '#60a5fa' : '#0f5499'
    };
  }

  function createCtxHelpers(ctx, w, h) {
    const P = pal();
    const s = Math.min(w / 680, h / 300);
    const ox = (w - 680 * s) / 2;
    const oy = (h - 300 * s) / 2;

    function line(x1, y1, x2, y2, col = P.ink, lw = 2, dash = null) {
      ctx.save();
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    function poly(pts, stroke = P.glassStroke, lw = 1.6, fill = null) {
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (lw > 0 && stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    }

    function ray(x1, y1, x2, y2, col = P.ray, lw = 2.4, pulse = null, dash = null) {
      line(x1, y1, x2, y2, col, lw, dash);
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 8) return;
      const a = Math.atan2(dy, dx);
      const mx = x1 + dx * 0.55, my = y1 + dy * 0.55;
      const ah = Math.min(9, len * 0.25);
      ctx.save();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(mx + ah * Math.cos(a), my + ah * Math.sin(a));
      ctx.lineTo(mx - ah * 0.68 * Math.cos(a - 0.5), my - ah * 0.68 * Math.sin(a - 0.5));
      ctx.lineTo(mx - ah * 0.68 * Math.cos(a + 0.5), my - ah * 0.68 * Math.sin(a + 0.5));
      ctx.closePath();
      ctx.fill();
      if (pulse !== null && !dash) {
        const q = ((pulse % 1) + 1) % 1;
        const px = x1 + dx * q, py = y1 + dy * q;
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, TAU);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }

    function arrow(x1, y1, x2, y2, col = P.accent, lw = 2.8) {
      line(x1, y1, x2, y2, col, lw);
      const a = Math.atan2(y2 - y1, x2 - x1);
      const ah = 9;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - ah * Math.cos(a - 0.44), y2 - ah * Math.sin(a - 0.44));
      ctx.lineTo(x2 - ah * Math.cos(a + 0.44), y2 - ah * Math.sin(a + 0.44));
      ctx.closePath();
      ctx.fill();
    }

    function dot(x, y, r = 4, fill = P.ink, stroke = null) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.4; ctx.stroke(); }
    }

    function text(str, x, y, col = P.ink, size = 12.5, align = 'center') {
      ctx.save();
      ctx.fillStyle = col;
      ctx.font = `600 ${size}px "Noto Sans TC", "IBM Plex Mono", sans-serif`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillText(str, x, y);
      ctx.restore();
    }

    function eye(x, y, a = 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.quadraticCurveTo(0, -9, 12, 0);
      ctx.quadraticCurveTo(0, 9, -12, 0);
      ctx.fillStyle = P.bg;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(2, 0, 3.8, 0, TAU);
      ctx.fillStyle = P.ink;
      ctx.fill();
      ctx.restore();
    }

    function lens(x, cy, hh, type = 'convex', thick = 14) {
      ctx.save();
      ctx.fillStyle = P.glass;
      ctx.strokeStyle = P.glassStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (type === 'convex') {
        ctx.moveTo(x, cy - hh);
        ctx.quadraticCurveTo(x + thick, cy, x, cy + hh);
        ctx.quadraticCurveTo(x - thick, cy, x, cy - hh);
      } else {
        const w2 = thick * 0.72;
        ctx.moveTo(x - w2, cy - hh);
        ctx.lineTo(x + w2, cy - hh);
        ctx.quadraticCurveTo(x + w2 * 0.18, cy, x + w2, cy + hh);
        ctx.lineTo(x - w2, cy + hh);
        ctx.quadraticCurveTo(x - w2 * 0.18, cy, x - w2, cy - hh);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function grid() {
      ctx.fillStyle = P.bg;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(s, s);
      ctx.strokeStyle = P.grid;
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= 680; gx += 34) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 300); ctx.stroke();
      }
      for (let gy = 0; gy <= 300; gy += 30) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(680, gy); ctx.stroke();
      }
      ctx.restore();
    }

    return { ctx, P, s, ox, oy, line, poly, ray, arrow, dot, text, eye, lens, grid };
  }

  // Registry of all 20 simulations
  const sims = new Map();

  function registerSim(id, config) {
    const canvas = document.getElementById(`canvas-ex${id}`);
    const panel = document.getElementById(`sol-ex${id}`);
    if (!canvas || !panel) return;
    const ctx = canvas.getContext('2d');
    const state = { ...config.defaults };
    const simObj = { id, canvas, panel, ctx, state, config };

    // Bind controls
    if (config.bind) config.bind(simObj);

    const resetBtn = document.getElementById(`ex${id}-reset`);
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        Object.assign(simObj.state, config.defaults);
        if (config.syncUI) config.syncUI(simObj);
        drawOne(simObj, performance.now() / 1000);
      });
    }
    if (config.syncUI) config.syncUI(simObj);
    sims.set(id, simObj);
  }

  function ensureSize(sim) {
    const rect = sim.canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const tw = Math.round(rect.width * dpr);
    const th = Math.round(rect.height * dpr);
    if (sim.canvas.width !== tw || sim.canvas.height !== th) {
      sim.canvas.width = tw;
      sim.canvas.height = th;
    }
    return true;
  }

  function drawOne(sim, sec) {
    if (!ensureSize(sim)) return;
    const { ctx, canvas } = sim;
    const h = createCtxHelpers(ctx, canvas.width, canvas.height);
    h.grid();
    ctx.save();
    ctx.translate(h.ox, h.oy);
    ctx.scale(h.s, h.s);
    sim.config.draw(h, sim.state, sec);
    ctx.restore();
    if (sim.config.readout) sim.config.readout(sim.state);
  }

  function bindRange(id, state, key, fmt, sim) {
    const el = document.getElementById(id);
    const valEl = document.getElementById(id + '-val');
    if (!el) return;
    const sync = () => {
      el.value = String(state[key]);
      if (valEl) valEl.textContent = fmt(state[key]);
    };
    el.addEventListener('input', () => {
      state[key] = parseFloat(el.value);
      if (valEl) valEl.textContent = fmt(state[key]);
      drawOne(sim, performance.now() / 1000);
    });
    return sync;
  }

  function setHtml(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  // ==================== EX 1: §10-1【例】平行玻璃板橫向位移 ====================
  registerSim(1, {
    defaults: { iDeg: 50, n: 1.5, d: 8.0 },
    bind(sim) {
      sim._s1 = bindRange('ex1-i', sim.state, 'iDeg', v => `${v.toFixed(0)}°`, sim);
      sim._s2 = bindRange('ex1-n', sim.state, 'n', v => v.toFixed(2), sim);
      sim._s3 = bindRange('ex1-d', sim.state, 'd', v => `${v.toFixed(1)} cm`, sim);
    },
    syncUI(sim) { sim._s1?.(); sim._s2?.(); sim._s3?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.7) % 1;
      const iR = rad(st.iDeg);
      const rR = Math.asin(Math.sin(iR) / st.n);
      const dPx = st.d * 14;
      const y1 = 150 - dPx / 2, y2 = 150 + dPx / 2;
      const x1 = 230, x2 = x1 + dPx * Math.tan(rR);
      const xExt = x1 + dPx * Math.tan(iR);
      h.poly([[90, y1], [590, y1], [590, y2], [90, y2]], h.P.glassStroke, 1.8, h.P.glass);
      h.line(x1, 22, x1, 278, h.P.normal, 1.3, [5, 4]);
      h.line(x2, 34, x2, 286, h.P.normal, 1.3, [5, 4]);
      const L = 125;
      h.ray(x1 - L * Math.sin(iR), y1 - L * Math.cos(iR), x1, y1, h.P.ray, 2.5, pulse);
      h.ray(x1, y1, x2, y2, h.P.ray2, 2.6, pulse);
      h.ray(x2, y2, x2 + L * Math.sin(iR), y2 + L * Math.cos(iR), h.P.ray, 2.5, pulse);
      h.line(x1, y1, xExt + L * Math.sin(iR), y2 + L * Math.cos(iR), h.P.muted, 1.4, [5, 4]);
      // Perpendicular shift vector s
      const sPx = dPx * Math.sin(iR - rR) / Math.cos(rR);
      const px = x2 + sPx * Math.cos(iR), py = y2 - sPx * Math.sin(iR);
      h.arrow(x2, y2, px, py, h.P.green, 2.8);
      h.text('A', x1 - 12, y1 - 10, h.P.ink, 13);
      h.text('B', x2 - 12, y2 + 14, h.P.ink, 13);
      h.text(`d = ${st.d.toFixed(1)} cm`, 132, 150, h.P.ink, 12.5);
      h.text(`i = ${st.iDeg.toFixed(0)}°`, x1 - 36, y1 - 36, h.P.ray, 12);
      h.text(`r = ${deg(rR).toFixed(1)}°`, x1 + 32, y1 + 34, h.P.ray2, 12);
      h.text('s', (x2 + px) / 2 + 12, (y2 + py) / 2 - 10, h.P.green, 14);
    },
    readout(st) {
      const iR = rad(st.iDeg), rR = Math.asin(Math.sin(iR) / st.n);
      const AB = st.d / Math.cos(rR);
      const sVal = st.d * Math.sin(iR) * (1 - Math.cos(iR) / Math.sqrt(st.n * st.n - Math.sin(iR) ** 2));
      setHtml('ex1-readout', `<span>入射角 i = ${st.iDeg.toFixed(0)}°</span><span>折射角 r = ${deg(rR).toFixed(2)}°</span><span>內部光程 AB = ${AB.toFixed(2)} cm</span><span>橫向位移 s = <strong>${sVal.toFixed(2)} cm</strong></span>`);
    }
  });

  // ==================== EX 2: §10-1【範例1】直角三稜鏡兩次全反射 ====================
  registerSim(2, {
    defaults: { thDeg: 45, nOut: 1.0 },
    bind(sim) {
      sim._s1 = bindRange('ex2-th', sim.state, 'thDeg', v => `${v.toFixed(0)}°`, sim);
      const bAir = document.getElementById('ex2-air');
      const bLiq = document.getElementById('ex2-liq');
      const setMode = (nOut) => {
        sim.state.nOut = nOut;
        bAir?.classList.toggle('active', nOut === 1.0);
        bLiq?.classList.toggle('active', nOut !== 1.0);
        drawOne(sim, performance.now() / 1000);
      };
      bAir?.addEventListener('click', () => setMode(1.0));
      bLiq?.addEventListener('click', () => setMode(1.5));
      sim._syncMode = () => {
        bAir?.classList.toggle('active', sim.state.nOut === 1.0);
        bLiq?.classList.toggle('active', sim.state.nOut !== 1.0);
      };
    },
    syncUI(sim) { sim._s1?.(); sim._syncMode?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.75) % 1;
      const nP = 2.0, n0 = st.nOut;
      const thC = deg(Math.asin(n0 / nP));
      if (n0 > 1.0) {
        h.poly([[20, 16], [660, 16], [660, 284], [20, 284]], null, 0, h.P.water);
        h.text('外部透明液體 n₀ = 1.5', 110, 36, h.P.waterLine, 12.5);
      } else {
        h.text('外部介質：空氣 n₀ = 1.0', 110, 36, h.P.muted, 12.5);
      }
      const th = rad(st.thDeg);
      const Ax = 130, Ay = 230, Cx = 550, Cy = 230;
      const hyp = Cx - Ax;
      const Bx = Ax + hyp * Math.cos(th) * Math.cos(th);
      const By = Ay - hyp * Math.cos(th) * Math.sin(th);
      h.poly([[Ax, Ay], [Bx, By], [Cx, Cy]], h.P.glassStroke, 2, h.P.glass);
      h.text(`θ = ${st.thDeg.toFixed(0)}°`, Ax + 46, Ay - 14, h.P.ink, 12.5);
      h.text('n = 2.0', (Ax + Bx + Cx) / 3, Ay - 36, h.P.accent, 13);
      // Enter perpendicular to hypotenuse at x = Ax + 0.42*hyp (if under left leg, clamp)
      const rx = clamp(Bx - 24, Ax + 36, Bx - 12);
      const y1 = Ay - (rx - Ax) * Math.tan(th);
      h.ray(rx, 286, rx, y1, h.P.ray, 2.5, pulse);
      const tir1 = st.thDeg > thC;
      const ang2 = 90 - st.thDeg;
      const tir2 = ang2 > thC;
      if (!tir1) {
        const ref1 = Math.asin(clamp((nP / n0) * Math.sin(th), -1, 1));
        const normAng = th - PI / 2; // outward normal of AB
        const outAng = normAng - ref1;
        h.ray(rx, y1, rx + 110 * Math.cos(outAng), y1 + 110 * Math.sin(outAng), h.P.ray2, 2.4, pulse);
        h.text('第一面折射漏出！', rx - 70, y1 - 36, h.P.ray2, 12.5);
      } else {
        // Reflects horizontally-ish towards BC: direction angle = -PI/2 + 2*th (in standard screen coords y down: inc dir=(0,-1), normal of AB inward=(sin th, cos th), dot=-cos th => ref = (2 sin th cos th, -1 + 2 cos^2 th) = (sin 2th, cos 2th))
        const vx = Math.sin(2 * th), vy = Math.cos(2 * th);
        // Intersect with BC: line through B with dir (sin th, cos th)? Wait BC goes from B to C: (Cx-Bx, Cy-By) = hyp*sin(th)*(sin th, cos th)
        // Solve (rx + k*vx - Bx)*(Cy-By) - (y1 + k*vy - By)*(Cx-Bx) = 0
        const dBCx = Cx - Bx, dBCy = Cy - By;
        const denom = vx * dBCy - vy * dBCx;
        const k = ((Bx - rx) * dBCy - (By - y1) * dBCx) / denom;
        const x2 = rx + k * vx, y2 = y1 + k * vy;
        h.ray(rx, y1, x2, y2, h.P.tir, 2.6, pulse);
        if (tir2 && x2 <= Cx && x2 >= Bx) {
          h.ray(x2, y2, x2, 286, h.P.green, 2.7, pulse);
          h.text('✓ 兩次全反射由斜邊射出', 490, 62, h.P.green, 13);
        } else {
          h.ray(x2, y2, x2 + 95, y2 - 28, h.P.ray2, 2.4, pulse);
          h.text('第二面折射漏出！', x2 + 62, y2 - 36, h.P.ray2, 12.5);
        }
      }
    },
    readout(st) {
      const thC = deg(Math.asin(st.nOut / 2.0));
      const ok1 = st.thDeg > thC, ok2 = (90 - st.thDeg) > thC;
      setHtml('ex2-readout', `<span>臨界角 θc = ${thC.toFixed(1)}°</span><span>第一面入射角 θ = ${st.thDeg.toFixed(0)}° (${ok1 ? '全反射✓' : '漏出✗'})</span><span>第二面入射角 90°-θ = ${(90 - st.thDeg).toFixed(0)}° (${ok2 ? '全反射✓' : '漏出✗'})</span><span>結果：<strong>${ok1 && ok2 ? '成功雙次全反射！' : '無法完成雙次全反射'}</strong></span>`);
    }
  });

  // ==================== EX 3: §10-1【範例2】光纖全反射最大入射角 ====================
  registerSim(3, {
    defaults: { thDeg: 35, n1: 1.50, n2: 1.30 },
    bind(sim) {
      sim._s1 = bindRange('ex3-th', sim.state, 'thDeg', v => `${v.toFixed(0)}°`, sim);
      sim._s2 = bindRange('ex3-n1', sim.state, 'n1', v => v.toFixed(2), sim);
      sim._s3 = bindRange('ex3-n2', sim.state, 'n2', v => v.toFixed(2), sim);
    },
    syncUI(sim) { sim._s1?.(); sim._s2?.(); sim._s3?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.8) % 1;
      const n1 = Math.max(st.n1, st.n2 + 0.04);
      const n2 = st.n2;
      const x0 = 180, yT = 84, yB = 216, cy = 150;
      h.poly([[x0, 46], [648, 46], [648, yT], [x0, yT]], h.P.glassStroke, 1.4, h.P.glass);
      h.poly([[x0, yT], [648, yT], [648, yB], [x0, yB]], h.P.glassStroke, 1.6, h.P.water);
      h.poly([[x0, yB], [648, yB], [648, 254], [x0, 254]], h.P.glassStroke, 1.4, h.P.glass);
      h.line(40, cy, 650, cy, h.P.normal, 1.2, [6, 4]);
      h.text(`包層 n₂ = ${n2.toFixed(2)}`, 575, 65, h.P.muted, 12);
      h.text(`纖芯 n₁ = ${n1.toFixed(2)}`, 575, 110, h.P.accent, 12.5);
      const th = rad(st.thDeg);
      const alpha = Math.asin(Math.sin(th) / n1);
      const tir = n1 * Math.cos(alpha) > n2;
      // Draw acceptance cone
      const na = Math.sqrt(Math.max(0, n1 * n1 - n2 * n2));
      const thMax = na >= 1 ? PI / 2 : Math.asin(na);
      if (na < 1) {
        h.line(x0, cy, x0 - 125 * Math.cos(thMax), cy - 125 * Math.sin(thMax), h.P.green, 1.2, [4, 3]);
        h.line(x0, cy, x0 - 125 * Math.cos(thMax), cy + 125 * Math.sin(thMax), h.P.green, 1.2, [4, 3]);
      }
      // Incident ray
      h.ray(x0 - 128 * Math.cos(th), cy + 128 * Math.sin(th), x0, cy, h.P.ray, 2.6, pulse);
      // Propagate inside core
      let cx = x0, cyCur = cy, dirY = -1;
      for (let b = 0; b < 4 && cx < 640; b++) {
        const targetY = dirY < 0 ? yT : yB;
        const dy = Math.abs(targetY - cyCur);
        const dx = Math.tan(alpha) > 1e-4 ? dy / Math.tan(alpha) : 500;
        const nx = Math.min(646, cx + dx);
        const ny = cx + dx > 646 ? cyCur + dirY * (646 - cx) * Math.tan(alpha) : targetY;
        h.ray(cx, cyCur, nx, ny, tir ? h.P.tir : h.P.ray2, 2.5, pulse);
        if (nx >= 645) break;
        if (!tir) {
          const beta = Math.asin(clamp((n1 / n2) * Math.cos(alpha), -1, 1));
          h.ray(nx, ny, nx + 75 * Math.sin(beta), ny + dirY * 75 * Math.cos(beta), h.P.ray, 2.2, pulse);
          h.text('未達全反射，漏入包層！', nx + 45, ny - 26, h.P.ray, 12.5);
          break;
        }
        cx = nx; cyCur = ny; dirY = -dirY;
      }
      h.text(`θ = ${st.thDeg.toFixed(0)}°`, x0 - 52, cy + 28, h.P.ray, 12);
    },
    readout(st) {
      const n1 = Math.max(st.n1, st.n2 + 0.04), n2 = st.n2;
      const na = Math.sqrt(n1 * n1 - n2 * n2);
      const sTh = Math.sin(rad(st.thDeg));
      const ok = sTh < na;
      setHtml('ex3-readout', `<span>sinθ = ${sTh.toFixed(3)}</span><span>√(n₁² - n₂²) = ${na.toFixed(3)}</span><span>最大入射角 θmax = ${na >= 1 ? '90° (全部接收)' : deg(Math.asin(na)).toFixed(1) + '°'}</span><span>導光狀態：<strong>${ok ? '全反射成功導光 ✓' : '超過接收角，漏光 ✗'}</strong></span>`);
    }
  });

  // ==================== EX 4: §10-1 例題1 相對折射率 ====================
  registerSim(4, {
    defaults: { iDeg: 45 },
    bind(sim) { sim._s1 = bindRange('ex4-i', sim.state, 'iDeg', v => `${v.toFixed(0)}°`, sim); },
    syncUI(sim) { sim._s1?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.7) % 1;
      const nw = Math.SQRT2, ng = Math.sqrt(3), nwg = ng / nw;
      const panels = [
        { cx: 115, title: '空氣 → 水', n1: 1, n2: nw, iD: 45, rD: 30, top: '空氣', bot: '水 (n=√2)' },
        { cx: 340, title: '玻璃 → 空氣', n1: ng, n2: 1, iD: 30, rD: 60, top: '玻璃 (n=√3)', bot: '空氣' },
        { cx: 565, title: '水 → 玻璃 (相對)', n1: nw, n2: ng, iD: st.iDeg, rD: deg(Math.asin(Math.sin(rad(st.iDeg)) / nwg)), top: '水', bot: '玻璃' }
      ];
      panels.forEach((pn, idx) => {
        const x1 = pn.cx - 98, x2 = pn.cx + 98, cy = 152;
        h.poly([[x1, 44], [x2, 44], [x2, cy], [x1, cy]], h.P.glassStroke, 1.2, idx === 0 ? 'transparent' : (idx === 1 ? h.P.glass : h.P.water));
        h.poly([[x1, cy], [x2, cy], [x2, 266], [x1, 266]], h.P.glassStroke, 1.2, idx === 1 ? 'transparent' : (idx === 0 ? h.P.water : h.P.glass));
        h.line(pn.cx, 54, pn.cx, 256, h.P.normal, 1.2, [4, 4]);
        const iR = rad(pn.iD), rR = rad(pn.rD), L = 88;
        h.ray(pn.cx - L * Math.sin(iR), cy - L * Math.cos(iR), pn.cx, cy, h.P.ray, 2.4, pulse);
        h.ray(pn.cx, cy, pn.cx + L * Math.sin(rR), cy + L * Math.cos(rR), h.P.ray2, 2.4, pulse);
        h.text(pn.title, pn.cx, 24, h.P.accent, 13);
        h.text(pn.top, x1 + 42, 62, h.P.muted, 10.5);
        h.text(pn.bot, x1 + 46, 248, h.P.muted, 10.5);
        h.text(`${pn.iD.toFixed(0)}°`, pn.cx - 26, cy - 38, h.P.ray, 11.5);
        h.text(`${pn.rD.toFixed(1)}°`, pn.cx + 28, cy + 40, h.P.ray2, 11.5);
      });
    },
    readout(st) {
      const nwg = Math.sqrt(1.5);
      const rWG = deg(Math.asin(Math.sin(rad(st.iDeg)) / nwg));
      setHtml('ex4-readout', `<span>n_水 = √2 ≈ 1.414</span><span>n_玻璃 = √3 ≈ 1.732</span><span>玻璃對水 n_wg = n_g / n_w = <strong>√(3/2) ≈ 1.225</strong></span><span>水→玻璃 (${st.iDeg}° → ${rWG.toFixed(1)}°)</span>`);
    }
  });

  // ==================== EX 5: §10-1 例題2 杯底折射 ====================
  registerSim(5, {
    defaults: { n: 4 / 3, filled: true },
    bind(sim) {
      sim._s1 = bindRange('ex5-n', sim.state, 'n', v => v.toFixed(2), sim);
      const btn = document.getElementById('ex5-fill');
      btn?.addEventListener('click', () => {
        sim.state.filled = !sim.state.filled;
        sim._syncBtn();
        drawOne(sim, performance.now() / 1000);
      });
      sim._syncBtn = () => {
        if (btn) {
          btn.textContent = sim.state.filled ? '目前：注滿液體（點此倒空）' : '目前：空杯狀態（點此注滿液體）';
          btn.classList.toggle('active', sim.state.filled);
        }
      };
    },
    syncUI(sim) { sim._s1?.(); sim._syncBtn?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.75) % 1;
      const Ax = 220, Bx = 340, By = 250, Cy = 90; // AB=120 (3cm), BC=160 (4cm)
      if (st.filled) h.poly([[Ax, Cy], [Bx, Cy], [Bx, By], [Ax, By]], null, 0, h.P.water);
      h.line(Ax, Cy, Ax, By, h.P.ink, 3);
      h.line(Ax, By, Bx, By, h.P.ink, 3);
      h.line(Bx, Cy, Bx, By, h.P.ink, 3);
      h.line(Bx, 16, Bx, 190, h.P.normal, 1.3, [5, 4]);
      h.dot(Ax + 2, By - 2, 5, h.P.ray);
      h.text('A', Ax - 14, By + 2, h.P.ink, 13);
      h.text('B', Bx + 14, By + 2, h.P.ink, 13);
      h.text('C', Bx + 14, Cy + 8, h.P.ink, 13);
      h.text('AB = 3.0 cm', (Ax + Bx) / 2, By + 18, h.P.muted, 12);
      h.text('BC = 4.0 cm', Bx + 44, (By + Cy) / 2, h.P.muted, 12);
      const thIn = Math.atan2(3, 4); // 36.87 deg
      // Empty line A->C->D
      h.ray(Ax + 2, By - 2, Bx, Cy, h.P.ray, 2.5, pulse);
      h.line(Bx, Cy, Bx + 110 * Math.sin(thIn), Cy - 110 * Math.cos(thIn), h.P.muted, 1.6, [5, 4]);
      h.text('D (空杯視線 37°)', Bx + 74, 24, h.P.muted, 11.5);
      const sinAir = st.filled ? st.n * (3 / 5) : (3 / 5);
      if (sinAir < 1) {
        const thAir = Math.asin(sinAir);
        h.ray(Bx, Cy, Bx + 135 * Math.sin(thAir), Cy - 135 * Math.cos(thAir), h.P.ray2, 2.7, pulse);
        h.eye(Bx + 146 * Math.sin(thAir), Cy - 146 * Math.cos(thAir), thAir - PI / 2);
        h.text(`E (偏折角 Δ=${(deg(thAir) - deg(thIn)).toFixed(1)}°)`, Bx + 135 * Math.sin(thAir) + 60, Cy - 135 * Math.cos(thAir) + 12, h.P.ray2, 12);
      } else {
        h.ray(Bx, Cy, Bx - 90 * Math.sin(thIn), Cy + 90 * Math.cos(thIn), h.P.tir, 2.6, pulse);
        h.text('全反射！空氣中看不見 A', 490, 120, h.P.tir, 13);
      }
    },
    readout(st) {
      const thIn = deg(Math.atan2(3, 4));
      const sinA = st.filled ? st.n * 0.6 : 0.6;
      const thAir = sinA < 1 ? deg(Math.asin(sinA)) : NaN;
      setHtml('ex5-readout', `<span>液中入射角 θ₁ = ${thIn.toFixed(1)}° (sin=3/5)</span><span>空氣折射角 θ₂ = ${isNaN(thAir) ? '全反射' : thAir.toFixed(1) + '°'}</span><span>視線偏轉 Δθ = ${isNaN(thAir) ? '—' : (thAir - thIn).toFixed(1) + '°'}</span><span>題目條件 (Δθ=16°) ⇒ <strong>n = 4/3 ≈ 1.33</strong></span>`);
    }
  });

  // ==================== EX 6: §10-1 例題3 平行玻璃板反推折射率 ====================
  registerSim(6, {
    defaults: { n: 4 / 3 },
    bind(sim) { sim._s1 = bindRange('ex6-n', sim.state, 'n', v => v.toFixed(3), sim); },
    syncUI(sim) { sim._s1?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.72) % 1;
      const iR = Math.asin(0.8); // 53.13 deg
      const rR = Math.asin(0.8 / st.n);
      const dPx = 130, y1 = 85, y2 = 215, x1 = 210;
      const x2 = x1 + dPx * Math.tan(rR);
      const xExt = x1 + dPx * Math.tan(iR);
      h.poly([[80, y1], [600, y1], [600, y2], [80, y2]], h.P.glassStroke, 1.8, h.P.glass);
      h.line(x1, 20, x1, 278, h.P.normal, 1.2, [5, 4]);
      h.line(x2, 46, x2, 286, h.P.normal, 1.2, [5, 4]);
      h.ray(x1 - 110 * Math.sin(iR), y1 - 110 * Math.cos(iR), x1, y1, h.P.ray, 2.5, pulse);
      h.ray(x1, y1, x2, y2, h.P.ray2, 2.6, pulse);
      h.ray(x2, y2, x2 + 95 * Math.sin(iR), y2 + 95 * Math.cos(iR), h.P.ray, 2.5, pulse);
      h.line(x1, y1, xExt + 95 * Math.sin(iR), y2 + 95 * Math.cos(iR), h.P.muted, 1.4, [5, 4]);
      const sVal = 10 * (0.8 - 0.6 * Math.tan(rR));
      const sPx = dPx * Math.sin(iR - rR) / Math.cos(rR);
      const px = x2 + sPx * Math.cos(iR), py = y2 - sPx * Math.sin(iR);
      const match = Math.abs(sVal - 3.5) < 0.08;
      h.arrow(x2, y2, px, py, match ? h.P.green : h.P.tir, 2.8);
      h.text(`s = ${sVal.toFixed(2)} cm`, (x2 + px) / 2 + 46, (y2 + py) / 2 - 8, match ? h.P.green : h.P.tir, 13);
      h.text('d = 10 cm', 124, 150, h.P.ink, 12.5);
      h.text('i = 53°', x1 - 44, y1 - 24, h.P.ray, 12);
      h.text(`r = ${deg(rR).toFixed(1)}°`, x1 + 36, y1 + 36, h.P.ray2, 12);
    },
    readout(st) {
      const rR = Math.asin(0.8 / st.n);
      const sVal = 10 * (0.8 - 0.6 * Math.tan(rR));
      setHtml('ex6-readout', `<span>嘗試折射率 n = ${st.n.toFixed(3)}</span><span>折射角 r = ${deg(rR).toFixed(1)}°</span><span>tan r = ${Math.tan(rR).toFixed(3)}</span><span>旁側位移 s = <strong>${sVal.toFixed(2)} cm</strong>（目標 3.50 cm @ n=4/3）</span>`);
    }
  });

  // ==================== EX 7: §10-1 例題4 隔玻璃板移近量 ====================
  registerSim(7, {
    defaults: { d: 6.0, n: 1.5 },
    bind(sim) {
      sim._s1 = bindRange('ex7-d', sim.state, 'd', v => `${v.toFixed(1)} cm`, sim);
      sim._s2 = bindRange('ex7-n', sim.state, 'n', v => v.toFixed(2), sim);
    },
    syncUI(sim) { sim._s1?.(); sim._s2?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.72) % 1;
      const cy = 152, px = 110, gx1 = 240, dPx = st.d * 24, gx2 = gx1 + dPx;
      const shiftPx = dPx * (1 - 1 / st.n);
      const appX = px + shiftPx;
      h.poly([[gx1, 38], [gx2, 38], [gx2, 266], [gx1, 266]], h.P.glassStroke, 1.8, h.P.glass);
      h.line(40, cy, 620, cy, h.P.normal, 1.2, [5, 4]);
      h.dot(px, cy, 5.5, h.P.ink); h.text('實物 P', px, cy + 20, h.P.ink, 12.5);
      h.dot(appX, cy, 5.5, h.P.ray2); h.text("虛像 P'", appX, cy - 22, h.P.ray2, 12.5);
      h.arrow(px, cy + 44, appX, cy + 44, h.P.green, 2.5);
      h.text(`移近 Δ = ${(st.d * (1 - 1 / st.n)).toFixed(2)} cm`, (px + appX) / 2, cy + 62, h.P.green, 12.5);
      // Trace two symmetric paraxial rays
      [-1, 1].forEach(sgn => {
        const th = 0.24;
        const yG1 = cy + sgn * (gx1 - px) * Math.tan(th);
        const r = Math.asin(Math.sin(th) / st.n);
        const yG2 = yG1 + sgn * dPx * Math.tan(r);
        const exX = 560, exY = yG2 + sgn * (exX - gx2) * Math.tan(th);
        h.ray(px, cy, gx1, yG1, h.P.ray, 2.2, pulse);
        h.ray(gx1, yG1, gx2, yG2, h.P.tir, 2.2, pulse);
        h.ray(gx2, yG2, exX, exY, h.P.ray, 2.2, pulse);
        h.line(gx2, yG2, appX, cy, h.P.ray2, 1.4, [5, 4]);
      });
      h.eye(592, cy, PI);
      h.text(`d = ${st.d.toFixed(1)} cm`, (gx1 + gx2) / 2, 56, h.P.ink, 12);
    },
    readout(st) {
      const appD = st.d / st.n, shift = st.d - appD;
      setHtml('ex7-readout', `<span>玻璃厚 d = ${st.d.toFixed(1)} cm</span><span>折射率 n = ${st.n.toFixed(2)}</span><span>玻璃視厚 d/n = ${appD.toFixed(2)} cm</span><span>覺得移近 Δ = d(n-1)/n = <strong>${shift.toFixed(2)} cm</strong></span>`);
    }
  });

  // ==================== EX 8: §10-1 例題5 下沉物體力圖與視加速度 ====================
  registerSim(8, {
    defaults: { d1: 2.5, d2: 1.0, n: 4 / 3 },
    bind(sim) {
      sim._s1 = bindRange('ex8-d1', sim.state, 'd1', v => `${v.toFixed(1)}`, sim);
      sim._s2 = bindRange('ex8-d2', sim.state, 'd2', v => `${v.toFixed(1)}`, sim);
      sim._s3 = bindRange('ex8-n', sim.state, 'n', v => v.toFixed(2), sim);
    },
    syncUI(sim) { sim._s1?.(); sim._s2?.(); sim._s3?.(); },
    draw(h, st, sec) {
      const g = 9.8;
      const d1 = Math.max(st.d1, st.d2 + 0.1);
      const aReal = ((d1 - st.d2) / d1) * g;
      const aApp = aReal / st.n;
      const tCyc = sec % 2.8;
      const wy = 78, maxDepthPx = 190;
      // Left: Motion comparison (real vs apparent depth)
      h.poly([[28, wy], [420, wy], [420, 280], [28, 280]], h.P.waterLine, 1.5, h.P.water);
      h.text('空氣 (俯視觀察者)', 195, 24, h.P.muted, 12);
      h.eye(215, 48, PI / 2);
      const sFrac = clamp((0.5 * aReal * tCyc * tCyc) / 22, 0, 1);
      const yReal = wy + 12 + sFrac * (maxDepthPx - 16);
      const yApp = wy + (yReal - wy) / st.n;
      // Real ball
      h.dot(145, yReal, 11, h.P.ink, '#fff');
      h.text('實物', 145, yReal + 22, h.P.ink, 11.5);
      h.arrow(145, yReal, 145, Math.min(272, yReal + aReal * 5.2), h.P.ray, 2.5);
      // Apparent image
      h.dot(285, yApp, 11, h.P.ray2, '#fff');
      h.text('虛像 (較淺較慢)', 285, yApp + 22, h.P.ray2, 11.5);
      h.arrow(285, yApp, 285, Math.min(272, yApp + aApp * 5.2), h.P.green, 2.5);
      h.line(145, yReal, 285, yReal, h.P.normal, 1, [3, 3]);
      h.line(145, yApp, 285, yApp, h.P.ray2, 1, [3, 3]);

      // Right: Free-Body Force Diagram (力圖)
      const fx = 550, fy = 140;
      h.poly([[446, 26], [658, 26], [658, 276], [446, 276]], h.P.glassStroke, 1.2, null);
      h.text('物體受力圖 (FBD)', fx, 44, h.P.accent, 13);
      h.dot(fx, fy, 13, h.P.glass, h.P.ink);
      const wLen = 68;
      const bLen = wLen * (st.d2 / d1);
      h.arrow(fx, fy, fx, fy + wLen, h.P.ray, 3);
      h.text(`重力 W = d₁Vg`, fx, fy + wLen + 16, h.P.ray, 11.5);
      h.arrow(fx, fy, fx, fy - bLen, h.P.ray2, 3);
      h.text(`浮力 B = d₂Vg`, fx, fy - bLen - 16, h.P.ray2, 11.5);
      h.text(`淨加速度 a = (d₁-d₂)g / d₁`, fx, 256, h.P.green, 11.5);
    },
    readout(st) {
      const d1 = Math.max(st.d1, st.d2 + 0.1);
      const aR = ((d1 - st.d2) / d1) * 9.8, aA = aR / st.n;
      setHtml('ex8-readout', `<span>物體真實加速度 a = ${aR.toFixed(2)} m/s²</span><span>液體折射率 n = ${st.n.toFixed(2)}</span><span>空氣中所見像的加速度 a' = a/n = <strong>${aA.toFixed(2)} m/s²</strong></span>`);
    }
  });

  // ==================== EX 9: §10-1 例題6 水箱底平面鏡兩像距離 ====================
  registerSim(9, {
    defaults: { depthObj: 8, H: 20 },
    bind(sim) { sim._s1 = bindRange('ex9-h', sim.state, 'depthObj', v => `${v.toFixed(0)} cm`, sim); },
    syncUI(sim) { sim._s1?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.72) % 1;
      const n = 4 / 3, wy = 68, scale = 5.8;
      const my = wy + st.H * scale;
      const oy = wy + st.depthObj * scale;
      const img1Y = wy + (st.depthObj / n) * scale;
      const realRefY = wy + (2 * st.H - st.depthObj) * scale;
      const img2Y = wy + ((2 * st.H - st.depthObj) / n) * scale;
      h.poly([[80, wy], [600, wy], [600, my], [80, my]], h.P.waterLine, 1.5, h.P.water);
      // Mirror bottom
      h.line(80, my, 600, my, h.P.mirror, 3.2);
      for (let mx = 88; mx <= 592; mx += 14) h.line(mx, my, mx - 8, my + 9, h.P.muted, 1.2);
      h.text('水箱底平面鏡 (深 20 cm)', 510, my - 14, h.P.muted, 11.5);
      // Object
      const ox = 250;
      h.dot(ox, oy, 5.5, h.P.ink); h.text(`實物 (${st.depthObj}cm)`, ox - 56, oy, h.P.ink, 12);
      // Direct ray -> eye
      h.ray(ox, oy, ox + 46, wy, h.P.ray, 2.2, pulse);
      h.ray(ox + 46, wy, ox + 78, 22, h.P.ray, 2.2, pulse);
      h.line(ox + 46, wy, ox, img1Y, h.P.ray, 1.4, [4, 3]);
      h.dot(ox, img1Y, 5, h.P.ray); h.text(`像1 (${(st.depthObj / n).toFixed(1)}cm)`, ox - 60, img1Y, h.P.ray, 12);
      // Reflected ray -> mirror -> surface -> eye
      const mxHit = ox + 74;
      const sxHit = mxHit + (st.H / (st.H - st.depthObj)) * 46;
      const sxClamped = clamp(sxHit, ox + 110, 490);
      h.ray(ox, oy, mxHit, my, h.P.ray2, 2.2, pulse);
      h.ray(mxHit, my, sxClamped, wy, h.P.ray2, 2.2, pulse);
      h.ray(sxClamped, wy, sxClamped + 36, 22, h.P.ray2, 2.2, pulse);
      h.line(sxClamped, wy, ox, img2Y, h.P.ray2, 1.4, [4, 3]);
      h.dot(ox, img2Y, 5, h.P.ray2); h.text(`像2 (${((2 * st.H - st.depthObj) / n).toFixed(1)}cm)`, ox - 64, img2Y, h.P.ray2, 12);
      // Distance bracket between image 1 and image 2
      h.arrow(128, img1Y, 128, img2Y, h.P.green, 2.5);
      h.text(`Δh' = ${(((2 * st.H - 2 * st.depthObj) / n)).toFixed(1)} cm`, 78, (img1Y + img2Y) / 2, h.P.green, 12);
      h.eye(385, 24, PI / 2);
    },
    readout(st) {
      const n = 4 / 3, h1 = st.depthObj / n, h2 = (2 * st.H - st.depthObj) / n;
      setHtml('ex9-readout', `<span>直接視深 h₁' = ${h1.toFixed(2)} cm</span><span>鏡像實深 = ${2 * st.H - st.depthObj} cm</span><span>鏡像視深 h₂' = ${h2.toFixed(2)} cm</span><span>兩像距離 Δh' = <strong>${(h2 - h1).toFixed(2)} cm</strong></span>`);
    }
  });

  // ==================== EX 10: §10-1 例題7 五塊壓克力透明體視深 ====================
  registerSim(10, {
    defaults: { shape: 0, n: 1.5 },
    bind(sim) {
      for (let i = 0; i < 5; i++) {
        const btn = document.getElementById(`ex10-s${i}`);
        btn?.addEventListener('click', () => {
          sim.state.shape = i;
          sim._syncBtns();
          drawOne(sim, performance.now() / 1000);
        });
      }
      sim._syncBtns = () => {
        for (let i = 0; i < 5; i++) {
          document.getElementById(`ex10-s${i}`)?.classList.toggle('active', sim.state.shape === i);
        }
      };
    },
    syncUI(sim) { sim._syncBtns?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.75) % 1;
      const names = ['甲：長方體 (厚R)', '乙：平底朝上半球', '丙：球面朝上半球', '丁：長方體挖空半球', '戊：直徑R圓球'];
      const same = [true, true, false, true, false];
      // Draw all 5 miniature on left, zoomed selected ray trace on right!
      for (let i = 0; i < 5; i++) {
        const cx = 66 + (i % 2) * 124, cyTop = 44 + Math.floor(i / 2) * 86;
        const R = 28, active = i === st.shape;
        const fill = active ? (same[i] ? 'rgba(16,185,129,0.28)' : 'rgba(239,68,68,0.25)') : h.P.glass;
        const stroke = active ? (same[i] ? h.P.green : h.P.ray) : h.P.glassStroke;
        if (i === 0) h.poly([[cx - R, cyTop], [cx + R, cyTop], [cx + R, cyTop + R], [cx - R, cyTop + R]], stroke, active ? 2.4 : 1.3, fill);
        else if (i === 1) { h.ctx.beginPath(); h.ctx.arc(cx, cyTop, R, 0, PI); h.ctx.closePath(); h.ctx.fillStyle = fill; h.ctx.fill(); h.ctx.strokeStyle = stroke; h.ctx.lineWidth = active ? 2.4 : 1.3; h.ctx.stroke(); }
        else if (i === 2) { h.ctx.beginPath(); h.ctx.arc(cx, cyTop + R, R, PI, TAU); h.ctx.closePath(); h.ctx.fillStyle = fill; h.ctx.fill(); h.ctx.strokeStyle = stroke; h.ctx.lineWidth = active ? 2.4 : 1.3; h.ctx.stroke(); }
        else if (i === 3) { h.ctx.beginPath(); h.ctx.moveTo(cx - R, cyTop + R); h.ctx.lineTo(cx - R, cyTop); h.ctx.lineTo(cx + R, cyTop); h.ctx.lineTo(cx + R, cyTop + R); h.ctx.arc(cx, cyTop + R, R, 0, PI, true); h.ctx.closePath(); h.ctx.fillStyle = fill; h.ctx.fill(); h.ctx.strokeStyle = stroke; h.ctx.lineWidth = active ? 2.4 : 1.3; h.ctx.stroke(); }
        else { h.ctx.beginPath(); h.ctx.arc(cx, cyTop + R / 2, R / 2, 0, TAU); h.ctx.fillStyle = fill; h.ctx.fill(); h.ctx.strokeStyle = stroke; h.ctx.lineWidth = active ? 2.4 : 1.3; h.ctx.stroke(); }
        h.text(names[i].slice(0, 1), cx, cyTop + R + 15, active ? stroke : h.P.muted, 11.5);
      }

      // Zoomed ray trace on right (cx=490, topY=105, botY=235, R=130)
      const cx = 480, topY = 108, botY = 238, R = 130, idx = st.shape;
      const fill = same[idx] ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.18)';
      const stroke = same[idx] ? h.P.green : h.P.ray;
      if (idx === 0) h.poly([[cx - 110, topY], [cx + 110, topY], [cx + 110, botY], [cx - 110, botY]], stroke, 2, fill);
      else if (idx === 1) { h.ctx.beginPath(); h.ctx.arc(cx, topY, R, 0, PI); h.ctx.closePath(); h.ctx.fillStyle = fill; h.ctx.fill(); h.ctx.strokeStyle = stroke; h.ctx.lineWidth = 2; h.ctx.stroke(); }
      else if (idx === 2) { h.ctx.beginPath(); h.ctx.arc(cx, botY, R, PI, TAU); h.ctx.closePath(); h.ctx.fillStyle = fill; h.ctx.fill(); h.ctx.strokeStyle = stroke; h.ctx.lineWidth = 2; h.ctx.stroke(); }
      else if (idx === 3) { h.ctx.beginPath(); h.ctx.moveTo(cx - R, botY); h.ctx.lineTo(cx - R, topY); h.ctx.lineTo(cx + R, topY); h.ctx.lineTo(cx + R, botY); h.ctx.arc(cx, botY, R, 0, PI, true); h.ctx.closePath(); h.ctx.fillStyle = fill; h.ctx.fill(); h.ctx.strokeStyle = stroke; h.ctx.lineWidth = 2; h.ctx.stroke(); }
      else { h.ctx.beginPath(); h.ctx.arc(cx, (topY + botY) / 2, R / 2, 0, TAU); h.ctx.fillStyle = fill; h.ctx.fill(); h.ctx.strokeStyle = stroke; h.ctx.lineWidth = 2; h.ctx.stroke(); }

      h.dot(cx, botY, 5, h.P.ink); h.text('P', cx, botY + 14, h.P.ink, 13);
      h.dot(cx, topY, 4, h.P.accent); h.text('S', cx - 14, topY - 10, h.P.accent, 13);
      const dx = 34;
      const appY = same[idx] ? topY + R / st.n : (idx === 2 ? botY : topY + R / (2 - st.n));
      h.ray(cx, botY, cx + dx, topY, h.P.ray, 2.4, pulse);
      const outDx = same[idx] ? dx * st.n : (idx === 2 ? dx : dx * (2 - st.n));
      h.ray(cx + dx, topY, cx + dx + outDx * 0.85, topY - 82, h.P.ray2, 2.4, pulse);
      h.line(cx + dx, topY, cx, clamp(appY, topY + 20, 290), h.P.ray2, 1.5, [4, 3]);
      h.dot(cx, clamp(appY, topY + 20, 290), 5, h.P.ray2);
      h.text("P'", cx - 18, clamp(appY, topY + 20, 280), h.P.ray2, 12.5);
      h.text(names[idx], cx, 24, stroke, 13.5);
      h.eye(cx + dx + outDx * 0.9, topY - 86, -1.1);
    },
    readout(st) {
      const desc = [
        '甲：光由平面 S 處折出，視距 = R/n ✓',
        '乙：光由平面 S 處折出，視距 = R/n ✓',
        '丙：光沿半徑垂直穿出球面不偏折，視距 = R ✗',
        '丁：空氣腔內光沿半徑垂直入壓克力不偏折，再由平面 S 折出，視距 = R/n ✓',
        '戊：上表面為半徑 R/2 凸球面，視距 = R/(2-n) ≠ R/n ✗'
      ];
      setHtml('ex10-readout', `<span>目前檢視：<strong>${desc[st.shape]}</strong></span><span>相同組合：<strong>(A)甲、(B)乙、(D)丁</strong></span>`);
    }
  });

  // ==================== EX 11: §10-1 例題8 雙層介質全反射最大入射角 ====================
  registerSim(11, {
    defaults: { aDeg: 45, n1: 1.35, n2: 1.20 },
    bind(sim) {
      sim._s1 = bindRange('ex11-a', sim.state, 'aDeg', v => `${v.toFixed(0)}°`, sim);
      sim._s2 = bindRange('ex11-n1', sim.state, 'n1', v => v.toFixed(2), sim);
      sim._s3 = bindRange('ex11-n2', sim.state, 'n2', v => v.toFixed(2), sim);
    },
    syncUI(sim) { sim._s1?.(); sim._s2?.(); sim._s3?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.78) % 1;
      const n1 = Math.max(st.n1, st.n2 + 0.05), n2 = st.n2;
      const x1 = 210, x2 = 590, yT = 76, yM = 156, yB = 240;
      h.poly([[x1, yT], [x2, yT], [x2, yM], [x1, yM]], h.P.glassStroke, 1.5, h.P.glass2);
      h.poly([[x1, yM], [x2, yM], [x2, yB], [x1, yB]], h.P.glassStroke, 1.5, h.P.water);
      h.text(`介質乙 (n₂=${n2.toFixed(2)})`, 525, 114, h.P.tir, 12.5);
      h.text(`介質甲 (n₁=${n1.toFixed(2)})`, 525, 198, h.P.accent, 12.5);
      const aR = rad(st.aDeg), th = Math.asin(Math.sin(aR) / n1);
      const ey = 212;
      h.ray(x1 - 120 * Math.cos(aR), ey + 120 * Math.sin(aR), x1, ey, h.P.ray, 2.5, pulse);
      const mx = Math.min(x2 - 20, x1 + (ey - yM) / Math.tan(th));
      h.ray(x1, ey, mx, yM, h.P.ray2, 2.5, pulse);
      const sinPhi = (n1 * Math.cos(th)) / n2;
      if (sinPhi >= 1) {
        h.ray(mx, yM, mx + 90 * Math.cos(th), yM + 90 * Math.sin(th), h.P.tir, 2.5, pulse);
        h.text('於甲–乙界面提前全反射', mx + 36, yM - 18, h.P.tir, 12);
      } else {
        const phi = Math.asin(sinPhi);
        const tx = Math.min(x2 - 14, mx + (yM - yT) * Math.tan(phi));
        h.ray(mx, yM, tx, yT, h.P.tir, 2.5, pulse);
        const sinAir = n2 * Math.sin(phi);
        if (sinAir >= 1) {
          h.ray(tx, yT, Math.min(x2, tx + 90 * Math.sin(phi)), yT + 90 * Math.cos(phi), h.P.green, 2.7, pulse);
          h.text('✓ 乙–空氣面全反射！', tx - 10, yT - 22, h.P.green, 12.5);
        } else {
          const out = Math.asin(sinAir);
          h.ray(tx, yT, tx + 68 * Math.sin(out), yT - 68 * Math.cos(out), h.P.ray, 2.4, pulse);
          h.text('α 過大，由頂面折射透出', tx - 10, yT - 24, h.P.ray, 12.5);
        }
      }
    },
    readout(st) {
      const n1 = Math.max(st.n1, st.n2 + 0.05);
      const lim = Math.sqrt(n1 * n1 - 1);
      const sA = Math.sin(rad(st.aDeg));
      setHtml('ex11-readout', `<span>sinα = ${sA.toFixed(3)}</span><span>上限 √(n₁² - 1) = <strong>${lim.toFixed(3)}</strong>（與 n₂ 無關！）</span><span>狀態：${sA <= lim ? '可達乙–空氣全反射 ✓' : '超過上限，頂面透出 ✗'}</span>`);
    }
  });

  // ==================== EX 12: §10-1 例題9 六層平行介質全反射 ====================
  registerSim(12, {
    defaults: { thDeg: 55 },
    bind(sim) { sim._s1 = bindRange('ex12-th', sim.state, 'thDeg', v => `${v.toFixed(0)}°`, sim); },
    syncUI(sim) { sim._s1?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.8) % 1;
      const ns = [1.7, 1.5, 1.3, 1.6, 1.4, 1.0];
      const names = ['(A)', '(B)', '(C)', '(D)', '(E)'];
      const topY = 24, dy = 42;
      const th0 = rad(st.thDeg), inv = ns[0] * Math.sin(th0);
      for (let i = 0; i < 6; i++) {
        const y = topY + i * dy;
        const a = 0.06 + (ns[i] - 1) * 0.34;
        h.poly([[88, y], [610, y], [610, y + dy], [88, y + dy]], h.P.glassStroke, 1, `rgba(14,165,233,${a.toFixed(2)})`);
        h.text(`n${i + 1} = ${ns[i].toFixed(1)}`, 48, y + dy / 2, h.P.ink, 12);
        if (i < 5) h.text(names[i], 636, y + dy, [0, 1, 4].includes(i) ? h.P.green : h.P.muted, 12.5);
      }
      let cx = 140, cy = topY, tirIdx = -1;
      for (let i = 0; i < 6; i++) {
        const sV = inv / ns[i];
        if (sV >= 1) {
          tirIdx = i - 1;
          const prevTh = Math.asin(inv / ns[i - 1]);
          h.ray(cx, cy, cx + dy * Math.tan(prevTh) * 1.4, cy - dy * 1.4, h.P.tir, 2.8, pulse);
          h.dot(cx, cy, 6, h.P.tir);
          h.text(`全反射於 ${names[tirIdx]}`, cx + 70, cy - 16, h.P.tir, 13);
          break;
        }
        const th = Math.asin(sV);
        const nx = Math.min(600, cx + dy * Math.tan(th));
        h.ray(cx, cy, nx, cy + dy, h.P.ray, 2.4, pulse);
        cx = nx; cy += dy;
      }
      if (tirIdx === -1) h.text('穿透所有介面射入 n₆=1.0', 460, 260, h.P.green, 12.5);
    },
    readout(st) {
      const inv = 1.7 * Math.sin(rad(st.thDeg));
      let where = '全部穿透（未全反射）';
      if (inv >= 1.5) where = '界面 (A) [n₁→n₂] 全反射';
      else if (inv >= 1.3) where = '界面 (B) [n₂→n₃] 全反射';
      else if (inv >= 1.0) where = '界面 (E) [n₅→n₆] 全反射';
      setHtml('ex12-readout', `<span>平行層不變量 n₁sinθ₁ = ${inv.toFixed(3)}</span><span>當前結果：<strong>${where}</strong></span><span>可能全反射界面：<strong>(A)(B)(E)</strong>（嚴格創歷史新低之 n）</span>`);
    }
  });

  // ==================== EX 13: §10-1 例題10 水底點光源透光圓面積 ====================
  registerSim(13, {
    defaults: { n: 4 / 3, h: 5.0 },
    bind(sim) {
      sim._s1 = bindRange('ex13-n', sim.state, 'n', v => v.toFixed(2), sim);
      sim._s2 = bindRange('ex13-h', sim.state, 'h', v => `${v.toFixed(1)} m`, sim);
    },
    syncUI(sim) { sim._s1?.(); sim._s2?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.78) % 1;
      const wy = 98, sy = 256, sx = 340, hPx = sy - wy;
      const thC = Math.asin(1 / st.n);
      const Rpx = clamp(hPx * Math.tan(thC), 42, 240);
      h.poly([[40, wy], [640, wy], [640, 278], [40, 278]], h.P.waterLine, 1.5, h.P.water);
      // Bright circle on surface
      h.ctx.save();
      h.ctx.beginPath(); h.ctx.ellipse(sx, wy, Rpx, 16, 0, 0, TAU);
      h.ctx.fillStyle = 'rgba(250,204,21,0.38)'; h.ctx.fill();
      h.ctx.strokeStyle = h.P.tir; h.ctx.lineWidth = 2.2; h.ctx.stroke();
      h.ctx.restore();
      // Rays inside and outside cone
      [-1.15, -1, -0.5, 0, 0.5, 1, 1.15].forEach(k => {
        const ang = k * thC;
        const hx = sx + hPx * Math.tan(ang);
        if (Math.abs(k) < 0.99) {
          h.ray(sx, sy, hx, wy, h.P.ray, 2.1, pulse);
          const out = Math.asin(st.n * Math.sin(ang));
          h.ray(hx, wy, hx + 68 * Math.sin(out), wy - 68 * Math.cos(out), h.P.ray2, 2.1, pulse);
        } else if (Math.abs(k) === 1) {
          h.ray(sx, sy, hx, wy, h.P.tir, 2.6, pulse);
          h.ray(hx, wy, hx + Math.sign(k) * 65, wy, h.P.tir, 2.4, pulse);
        } else {
          h.ray(sx, sy, clamp(hx, 45, 635), wy, h.P.muted, 1.7, pulse);
          h.ray(clamp(hx, 45, 635), wy, clamp(hx, 45, 635) + Math.sign(k) * 52, wy + 55, h.P.muted, 1.7, pulse);
        }
      });
      h.dot(sx, sy, 6, h.P.tir, h.P.ink);
      h.text('光源 S', sx, sy + 16, h.P.ink, 12.5);
      h.arrow(sx, wy - 24, sx + Rpx, wy - 24, h.P.green, 2.2);
      h.text(`R = ${(st.h / Math.sqrt(st.n * st.n - 1)).toFixed(2)} m`, sx + Rpx / 2, wy - 38, h.P.green, 12);
    },
    readout(st) {
      const denom = Math.sqrt(st.n * st.n - 1);
      const R = st.h / denom, area = PI * R * R, Lmax = (st.n * st.h) / denom;
      setHtml('ex13-readout', `<span>臨界角 θc = ${deg(Math.asin(1 / st.n)).toFixed(1)}°</span><span>透光半徑 R = ${R.toFixed(2)} m</span><span>透光面積 A = <strong>${area.toFixed(2)} m²</strong></span><span>液中最長光程 Lmax = <strong>${Lmax.toFixed(2)} m</strong></span>`);
    }
  });

  // ==================== EX 14: §10-2 例題1 正三角形三稜鏡偏向角 ====================
  registerSim(14, {
    defaults: { i1Deg: 45, n: Math.SQRT2 },
    bind(sim) {
      sim._s1 = bindRange('ex14-i1', sim.state, 'i1Deg', v => `${v.toFixed(0)}°`, sim);
      sim._s2 = bindRange('ex14-n', sim.state, 'n', v => v.toFixed(3), sim);
    },
    syncUI(sim) { sim._s1?.(); sim._s2?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.78) % 1;
      const A = [210, 44], B = [110, 218], Cpt = [310, 218];
      h.poly([A, B, Cpt], h.P.glassStroke, 2, h.P.glass);
      h.text('60°', 210, 74, h.P.muted, 11.5);
      const i1 = rad(st.i1Deg), r1 = Math.asin(Math.sin(i1) / st.n), r2 = PI / 3 - r1;
      const sinI2 = st.n * Math.sin(r2);
      const hx1 = 160, hy1 = 131;
      const angIn = i1 - PI / 6;
      h.ray(hx1 - 115 * Math.cos(angIn), hy1 + 115 * Math.sin(angIn), hx1, hy1, h.P.ray, 2.5, pulse);
      const angInt = r1 - PI / 6;
      const hx2 = 260, hy2 = hy1 - (hx2 - hx1) * Math.tan(angInt);
      h.ray(hx1, hy1, hx2, hy2, h.P.ray2, 2.5, pulse);
      if (sinI2 < 1) {
        const i2 = Math.asin(sinI2);
        const angOut = i2 - PI / 6;
        h.ray(hx2, hy2, hx2 + 115 * Math.cos(angOut), hy2 + 115 * Math.sin(angOut), h.P.green, 2.6, pulse);
        h.line(hx1, hy1, hx1 + 185 * Math.cos(angIn), hy1 - 185 * Math.sin(angIn), h.P.muted, 1.2, [4, 4]);
      } else {
        h.ray(hx2, hy2, hx2 - 40, hy2 + 70, h.P.tir, 2.5, pulse);
        h.text('第二面全反射！', hx2 + 52, hy2, h.P.tir, 12);
      }
      // Right panel: live delta(i1) curve
      const gx0 = 420, gy0 = 236, gw = 220, gh = 170;
      h.line(gx0, gy0, gx0 + gw, gy0, h.P.ink, 1.5);
      h.line(gx0, gy0, gx0, gy0 - gh, h.P.ink, 1.5);
      h.text('偏向角 δ(i₁) 曲線', gx0 + gw / 2, 44, h.P.accent, 12.5);
      h.text('i₁ (°)', gx0 + gw - 14, gy0 + 18, h.P.muted, 11);
      h.text('δ', gx0 - 14, gy0 - gh + 8, h.P.muted, 11);
      h.ctx.beginPath();
      let started = false;
      for (let d1 = 20; d1 <= 85; d1 += 1) {
        const rr1 = Math.asin(Math.sin(rad(d1)) / st.n);
        const rr2 = PI / 3 - rr1;
        const s2 = st.n * Math.sin(rr2);
        if (s2 >= 1) continue;
        const dd = deg(rad(d1) + Math.asin(s2) - PI / 3);
        const px = gx0 + ((d1 - 20) / 65) * gw;
        const py = gy0 - clamp((dd - 15) / 55, 0, 1) * gh;
        if (!started) { h.ctx.moveTo(px, py); started = true; } else h.ctx.lineTo(px, py);
      }
      h.ctx.strokeStyle = h.P.ray2; h.ctx.lineWidth = 2.2; h.ctx.stroke();
      if (sinI2 < 1) {
        const dd = deg(i1 + Math.asin(sinI2) - PI / 3);
        const px = gx0 + ((st.i1Deg - 20) / 65) * gw;
        const py = gy0 - clamp((dd - 15) / 55, 0, 1) * gh;
        h.dot(px, py, 5.5, h.P.green, '#fff');
        h.text(`(${st.i1Deg.toFixed(0)}°, ${dd.toFixed(1)}°)`, px, py - 16, h.P.green, 11.5);
      }
    },
    readout(st) {
      const i1 = rad(st.i1Deg), r1 = Math.asin(Math.sin(i1) / st.n), r2 = PI / 3 - r1, s2 = st.n * Math.sin(r2);
      const dd = s2 < 1 ? deg(i1 + Math.asin(s2) - PI / 3) : NaN;
      setHtml('ex14-readout', `<span>r₁ = ${deg(r1).toFixed(1)}°</span><span>r₂ = 60° - r₁ = ${deg(r2).toFixed(1)}°</span><span>i₂ = ${s2 < 1 ? deg(Math.asin(s2)).toFixed(1) + '°' : '全反射'}</span><span>偏向角 δ = i₁+i₂-60° = <strong>${isNaN(dd) ? '—' : dd.toFixed(1) + '°'}</strong></span>`);
    }
  });

  // ==================== EX 15: §10-2 例題2 透明半圓柱體 180° 偏折 ====================
  registerSim(15, {
    defaults: { ratio: Math.sqrt(3) / 2 },
    bind(sim) { sim._s1 = bindRange('ex15-r', sim.state, 'ratio', v => `${v.toFixed(3)} r`, sim); },
    syncUI(sim) { sim._s1?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.78) % 1;
      const cx = 340, cy = 88, R = 165, n = Math.SQRT2;
      h.ctx.beginPath(); h.ctx.arc(cx, cy, R, 0, PI); h.ctx.closePath();
      h.ctx.fillStyle = h.P.glass2; h.ctx.fill(); h.ctx.strokeStyle = h.P.glassStroke; h.ctx.lineWidth = 2; h.ctx.stroke();
      h.line(cx, 24, cx, cy + R + 18, h.P.normal, 1.2, [5, 4]);
      const d = st.ratio * R;
      const x1 = cx - d, y1 = cy + Math.sqrt(R * R - d * d);
      h.ray(x1, 18, x1, y1, h.P.ray, 2.5, pulse);
      h.line(cx, cy, x1, y1, h.P.normal, 1.2, [4, 3]);
      // Exact multi-bounce vector reflection inside semicircle (y >= cy)
      let px = x1, py = y1, vx = 0, vy = 1, bounces = 0;
      const th1 = Math.asin(st.ratio);
      const sinOut = n * st.ratio;
      if (sinOut < 1) {
        const out = Math.asin(sinOut);
        const radA = Math.atan2(py - cy, px - cx);
        const exitA = radA - out;
        h.ray(px, py, px + 95 * Math.cos(exitA), py + 95 * Math.sin(exitA), h.P.ray2, 2.5, pulse);
        h.text('入射角 < 45°，直接折射透出', px - 52, py + 34, h.P.ray2, 12);
      } else {
        for (let step = 0; step < 8; step++) {
          bounces++;
          // Inward unit normal at (px, py)
          const nx = (cx - px) / R, ny = (cy - py) / R;
          const dot = vx * nx + vy * ny;
          vx = vx - 2 * dot * nx;
          vy = vy - 2 * dot * ny;
          // Intersect ray (px + t*vx, py + t*vy) with circle and top plane y = cy
          const dx0 = px - cx, dy0 = py - cy;
          const tCirc = -2 * (dx0 * vx + dy0 * vy); // > 0
          const tTop = vy < -1e-6 ? (cy - py) / vy : Infinity;
          if (tTop < tCirc) {
            const xTop = px + tTop * vx;
            h.ray(px, py, xTop, cy, h.P.green, 2.6, pulse);
            const incTop = Math.atan2(vx, -vy);
            const sinAir = n * Math.sin(Math.abs(incTop));
            if (sinAir < 1) {
              const outTop = Math.sign(incTop) * Math.asin(sinAir);
              h.ray(xTop, cy, xTop + 72 * Math.sin(outTop), cy - 72 * Math.cos(outTop), h.P.green, 2.6, pulse);
            }
            break;
          } else {
            const nxP = px + tCirc * vx, nyP = py + tCirc * vy;
            h.ray(px, py, nxP, nyP, h.P.tir, 2.6, pulse);
            h.line(cx, cy, nxP, nyP, h.P.normal, 1.1, [4, 3]);
            px = nxP; py = nyP;
          }
        }
      }
      h.text(`θ₁ = ${deg(th1).toFixed(1)}°`, x1 + 32, y1 - 24, h.P.ray, 12);
    },
    readout(st) {
      const th1 = deg(Math.asin(st.ratio));
      const isTriple180 = Math.abs(st.ratio - Math.sqrt(3) / 2) < 0.015;
      const numBounces = th1 < 45 ? 0 : Math.floor(180 / (180 - 2 * th1));
      setHtml('ex15-readout', `<span>d / r = ${st.ratio.toFixed(3)}</span><span>圓弧面入射角 θ = ${th1.toFixed(1)}° (θc = 45°)</span><span>反射結果：<strong>${th1 < 45 ? '直接折射透出' : isTriple180 ? '三次 60° 全反射 (3×60°)，總偏向角 = 180°！' : `歷經 ${numBounces} 次全反射`}</strong></span>`);
    }
  });

  // ==================== EX 16: §10-2 例題3 陽光斜射入水紅藍光比較 ====================
  registerSim(16, {
    defaults: { iDeg: 55 },
    bind(sim) { sim._s1 = bindRange('ex16-i', sim.state, 'iDeg', v => `${v.toFixed(0)}°`, sim); },
    syncUI(sim) { sim._s1?.(); },
    draw(h, st, sec) {
      const cy = 112, cx = 210, iR = rad(st.iDeg);
      // Exaggerate dispersion slightly for visual clarity while showing exact n values
      const rRed = Math.asin(Math.sin(iR) / 1.331);
      const rBlu = Math.asin(Math.sin(iR) / 1.46); // visual separation
      h.poly([[24, cy], [656, cy], [656, 282], [24, 282]], h.P.waterLine, 1.5, h.P.water);
      h.line(cx, 20, cx, 274, h.P.normal, 1.2, [5, 4]);
      h.ray(cx - 120 * Math.sin(iR), cy - 120 * Math.cos(iR), cx, cy, h.P.ink, 3, (sec * 0.9) % 1);
      h.ray(cx, cy, cx + 190 * Math.sin(rRed), cy + 190 * Math.cos(rRed), '#dc2626', 2.6, (sec * 0.75) % 1);
      h.ray(cx, cy, cx + 190 * Math.sin(rBlu), cy + 190 * Math.cos(rBlu), '#2563eb', 2.6, (sec * 0.62) % 1);
      h.text('陽光 (空氣 v = c)', 106, 48, h.P.ink, 12);
      h.text('紅光：v較快、λ較長', 355, 210, '#dc2626', 12);
      h.text('藍光：v較慢、偏折大', 280, 260, '#2563eb', 12);
      // Right: wavelength comparison bars
      const bx = 435;
      h.text('進入水中前後比較 (f 不變)', 545, 36, h.P.accent, 12.5);
      [['紅光 (n=1.332)', '#dc2626', 148, 26, 19.5, 0.75], ['藍光 (n=1.339)', '#2563eb', 216, 18, 13.4, 0.74]].forEach(([lbl, col, y0, wlA, wlW, spd]) => {
        h.text(lbl, 545, y0 - 24, col, 11.5);
        h.ctx.beginPath();
        for (let x = bx; x <= 645; x += 2) {
          const isW = x > 540;
          const ph = !isW ? (x - bx) / wlA : (540 - bx) / wlA + (x - 540) / wlW;
          const yy = y0 + 11 * Math.sin(TAU * (ph - sec * 1.4));
          if (x === bx) h.ctx.moveTo(x, yy); else h.ctx.lineTo(x, yy);
        }
        h.ctx.strokeStyle = col; h.ctx.lineWidth = 2; h.ctx.stroke();
      });
      h.line(540, 122, 540, 246, h.P.waterLine, 1.4, [4, 3]);
      h.text('空氣', 486, 128, h.P.muted, 10.5);
      h.text('水中 (λ變短)', 592, 128, h.P.waterLine, 10.5);
    },
    readout() {
      setHtml('ex16-readout', `<span>頻率 f：入水不變</span><span>波長 λ = λ₀/n：兩色光皆變短</span><span>波速 v = c/n：<strong>v_紅 (2.252×10⁸) > v_藍 (2.240×10⁸ m/s)</strong></span><span>正確選項：<strong>(D)</strong></span>`);
    }
  });

  // ==================== EX 17: §10-3 例題1 凸透鏡成像五選項檢驗 ====================
  registerSim(17, {
    defaults: { pf: 2.5 },
    bind(sim) { sim._s1 = bindRange('ex17-pf', sim.state, 'pf', v => `${v.toFixed(2)} f`, sim); },
    syncUI(sim) { sim._s1?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.78) % 1;
      const lx = 340, cy = 156, F = 82, oh = 56;
      const pPx = st.pf * F, ox = lx - pPx;
      h.line(20, cy, 660, cy, h.P.muted, 1.3);
      h.lens(lx, cy, 118, 'convex', 14);
      [-3, -2, -1, 1, 2, 3].forEach(k => {
        h.dot(lx + k * F, cy, 3.2, h.P.ink);
        h.text(Math.abs(k) === 1 ? 'F' : `${Math.abs(k)}F`, lx + k * F, cy + 16, h.P.muted, 11);
      });
      h.arrow(ox, cy, ox, cy - oh, h.P.accent, 3.2);
      h.text('物', ox, cy + 16, h.P.accent, 12);
      h.ray(ox, cy - oh, lx, cy - oh, h.P.ray, 2.2, pulse);
      if (Math.abs(st.pf - 1) < 0.04) {
        h.ray(lx, cy - oh, 650, cy - oh + (650 - lx) * (oh / F), h.P.ray, 2.2, pulse);
        h.ray(ox, cy - oh, 650, cy - oh + (650 - ox) * (oh / F), h.P.green, 2.1, pulse);
        h.text('物在焦點：折射光平行射出，不成像！', 500, 44, h.P.tir, 13);
      } else {
        const qf = st.pf / (st.pf - 1);
        const ix = lx + qf * F, ih = -oh * (qf / st.pf);
        const isV = qf < 0;
        const endX = isV ? 650 : clamp(ix + 35, lx + 25, 656);
        h.ray(lx, cy - oh, endX, cy - oh + (endX - lx) * (oh / F), h.P.ray, 2.2, pulse);
        h.ray(ox, cy - oh, endX, cy - oh + (endX - ox) * (oh / pPx), h.P.green, 2.1, pulse);
        if (isV) {
          h.line(lx, cy - oh, ix, cy - ih, h.P.ray, 1.4, [4, 3]);
          h.line(ox, cy - oh, ix, cy - ih, h.P.green, 1.4, [4, 3]);
        }
        if (ix > 18 && ix < 662) {
          h.arrow(ix, cy, ix, cy - clamp(ih, -135, 135), isV ? h.P.purple : h.P.tir, 3.2);
          h.text(isV ? '虛像' : '實像', ix, cy + (ih < 0 ? -14 : 16), isV ? h.P.purple : h.P.tir, 12);
        }
      }
    },
    readout(st) {
      if (Math.abs(st.pf - 1) < 0.04) {
        setHtml('ex17-readout', `<span>p = f</span><span>q = ∞（平行射出，故選項 A 錯）</span><span>正確選項：<strong>(C)(D)(E)</strong></span>`);
      } else {
        const qf = st.pf / (st.pf - 1), M = -qf / st.pf;
        setHtml('ex17-readout', `<span>p = ${st.pf.toFixed(2)}f</span><span>q = ${qf.toFixed(2)}f</span><span>放大率 |M| = ${Math.abs(M).toFixed(2)}</span><span>像性質：<strong>${qf > 0 ? '倒立實像' : '正立虛像'}（${Math.abs(M) > 1.02 ? '放大' : Math.abs(M) < 0.98 ? '縮小' : '等大'}）</strong></span>`);
      }
    }
  });

  // ==================== EX 18: §10-3 例題2 n 倍像之雙解 ====================
  registerSim(18, {
    defaults: { n: 2.5, mode: 'real' },
    bind(sim) {
      sim._s1 = bindRange('ex18-n', sim.state, 'n', v => `${v.toFixed(1)} 倍`, sim);
      const bV = document.getElementById('ex18-virt');
      const bR = document.getElementById('ex18-real');
      const setM = (m) => {
        sim.state.mode = m;
        bV?.classList.toggle('active', m === 'virt');
        bR?.classList.toggle('active', m === 'real');
        drawOne(sim, performance.now() / 1000);
      };
      bV?.addEventListener('click', () => setM('virt'));
      bR?.addEventListener('click', () => setM('real'));
      sim._syncM = () => {
        bV?.classList.toggle('active', sim.state.mode === 'virt');
        bR?.classList.toggle('active', sim.state.mode === 'real');
      };
    },
    syncUI(sim) { sim._s1?.(); sim._syncM?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.78) % 1;
      const lx = 340, cy = 152, F = 86, oh = 36;
      const isV = st.mode === 'virt';
      const pf = isV ? (st.n - 1) / st.n : (st.n + 1) / st.n;
      const qf = isV ? -(st.n - 1) : (st.n + 1);
      const ox = lx - pf * F, ix = lx + qf * F, ih = isV ? oh * st.n : -oh * st.n;
      h.line(20, cy, 660, cy, h.P.muted, 1.3);
      h.lens(lx, cy, 118, 'convex', 14);
      [-1, 1].forEach(k => { h.dot(lx + k * F, cy, 3.2, h.P.ink); h.text('F', lx + k * F, cy + 16, h.P.muted, 11); });
      h.arrow(ox, cy, ox, cy - oh, h.P.accent, 3.2);
      h.ray(ox, cy - oh, lx, cy - oh, h.P.ray, 2.2, pulse);
      const endX = isV ? 650 : clamp(ix, lx + 20, 650);
      h.ray(lx, cy - oh, endX, cy - oh + (endX - lx) * (oh / F), h.P.ray, 2.2, pulse);
      h.ray(ox, cy - oh, endX, cy - oh + (endX - ox) * (oh / (pf * F)), h.P.green, 2.1, pulse);
      if (isV) {
        h.line(lx, cy - oh, clamp(ix, 20, lx), cy - clamp(ih, -130, 130), h.P.ray, 1.4, [4, 3]);
        h.line(ox, cy - oh, clamp(ix, 20, lx), cy - clamp(ih, -130, 130), h.P.green, 1.4, [4, 3]);
      }
      if (ix > 18 && ix < 662) {
        h.arrow(ix, cy, ix, cy - clamp(ih, -130, 130), isV ? h.P.purple : h.P.tir, 3.2);
        h.text(`${st.n.toFixed(1)} 倍${isV ? '正立虛像' : '倒立實像'}`, clamp(ix, 75, 600), cy - clamp(ih, -120, 120) + (isV ? -14 : 16), isV ? h.P.purple : h.P.tir, 12);
      }
    },
    readout(st) {
      const pV = (st.n - 1) / st.n, pR = (st.n + 1) / st.n;
      setHtml('ex18-readout', `<span>放大倍率 n = ${st.n.toFixed(1)}</span><span>虛像物距 p = (n-1)f/n = <strong>${pV.toFixed(3)} f</strong> (C)</span><span>實像物距 p = (n+1)f/n = <strong>${pR.toFixed(3)} f</strong> (E)</span>`);
    }
  });

  // ==================== EX 19: §10-3 例題3 共軛焦點法 (兩成像位置間距) ====================
  registerSim(19, {
    defaults: { d: 100, f: 20, pos: 27.6 },
    bind(sim) {
      sim._s1 = bindRange('ex19-p', sim.state, 'pos', v => `${v.toFixed(1)} cm`, sim);
      const b1 = document.getElementById('ex19-p1'), b2 = document.getElementById('ex19-p2');
      b1?.addEventListener('click', () => {
        const disc = Math.sqrt(sim.state.d ** 2 - 4 * sim.state.f * sim.state.d);
        sim.state.pos = (sim.state.d - disc) / 2;
        sim._s1?.(); drawOne(sim, performance.now() / 1000);
      });
      b2?.addEventListener('click', () => {
        const disc = Math.sqrt(sim.state.d ** 2 - 4 * sim.state.f * sim.state.d);
        sim.state.pos = (sim.state.d + disc) / 2;
        sim._s1?.(); drawOne(sim, performance.now() / 1000);
      });
    },
    syncUI(sim) { sim._s1?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.78) % 1;
      const ox = 80, sx = 600, scale = (sx - ox) / st.d, cy = 152;
      const disc = Math.sqrt(st.d * st.d - 4 * st.f * st.d);
      const p1 = (st.d - disc) / 2, p2 = (st.d + disc) / 2;
      const lx = ox + st.pos * scale;
      h.line(30, cy, 650, cy, h.P.muted, 1.3);
      // Screen
      h.line(sx, 36, sx, 268, h.P.ink, 4);
      h.text('光屏', sx, 22, h.P.ink, 12.5);
      // Object
      h.arrow(ox, cy, ox, cy - 42, h.P.accent, 3.2);
      h.text('物體', ox, cy + 18, h.P.accent, 12);
      // Ghost conjugate positions
      [p1, p2].forEach((pp, i) => {
        const gx = ox + pp * scale;
        h.line(gx, 52, gx, 252, h.P.green, 1.4, [5, 4]);
        h.text(`位置${i + 1}`, gx, 38, h.P.green, 11);
      });
      h.arrow(ox + p1 * scale, 266, ox + p2 * scale, 266, h.P.green, 2.2);
      h.text(`Δx = √(d²-4fd) = ${disc.toFixed(1)} cm`, ox + (st.d / 2) * scale, 282, h.P.green, 12);
      // Active lens
      h.lens(lx, cy, 98, 'convex', 13);
      const q = (st.pos * st.f) / (st.pos - st.f);
      const ix = lx + q * scale, ih = -42 * (q / st.pos);
      const sharp = Math.abs(ix - sx) < 9;
      h.ray(ox, cy - 42, lx, cy - 42, h.P.ray, 2.2, pulse);
      h.ray(lx, cy - 42, clamp(ix, lx + 20, 655), cy - clamp(ih, -135, 135), h.P.ray, 2.2, pulse);
      h.ray(ox, cy - 42, clamp(ix, lx + 20, 655), cy - clamp(ih, -135, 135), h.P.green, 2.0, pulse);
      if (ix > lx + 12 && ix < 660) {
        h.arrow(ix, cy, ix, cy - clamp(ih, -135, 135), sharp ? h.P.green : h.P.tir, 3);
      }
      if (sharp) h.text('★ 光屏上成清晰實像！', 340, 22, h.P.green, 13.5);
    },
    readout(st) {
      const disc = Math.sqrt(st.d * st.d - 4 * st.f * st.d);
      const q = (st.pos * st.f) / (st.pos - st.f);
      const err = Math.abs(st.pos + q - st.d);
      setHtml('ex19-readout', `<span>d = 100 cm, f = 20 cm</span><span>目前 p = ${st.pos.toFixed(1)} cm, q = ${q.toFixed(1)} cm</span><span>兩成像位置間距 √(d²-4fd) = <strong>${disc.toFixed(2)} cm</strong></span><span>對焦狀態：<strong>${err < 1.8 ? '清晰對焦 ✓' : '失焦（點按鈕跳至共軛位置）'}</strong></span>`);
    }
  });

  // ==================== EX 20: §10-3 例題4 孔徑與光幕亮區面積 ====================
  registerSim(20, {
    defaults: { type: 'convex', screenD: 40 },
    bind(sim) {
      sim._s1 = bindRange('ex20-L', sim.state, 'screenD', v => `${v.toFixed(0)} cm`, sim);
      const b1 = document.getElementById('ex20-conv'), b2 = document.getElementById('ex20-conc');
      const setT = (tp) => {
        sim.state.type = tp;
        b1?.classList.toggle('active', tp === 'convex');
        b2?.classList.toggle('active', tp === 'concave');
        drawOne(sim, performance.now() / 1000);
      };
      b1?.addEventListener('click', () => setT('convex'));
      b2?.addEventListener('click', () => setT('concave'));
      sim._syncT = () => {
        b1?.classList.toggle('active', sim.state.type === 'convex');
        b2?.classList.toggle('active', sim.state.type === 'concave');
      };
    },
    syncUI(sim) { sim._s1?.(); sim._syncT?.(); },
    draw(h, st, sec) {
      const pulse = (sec * 0.78) % 1;
      const isConv = st.type === 'convex';
      const p = 30, f = isConv ? 20 : -20, r0 = 3; // cm
      const q = (p * f) / (p - f); // +60 or -12
      const L = st.screenD;
      const rSpot = isConv ? r0 * Math.abs(q - L) / q : r0 * (Math.abs(q) + L) / Math.abs(q);
      const lx = 230, cy = 152, sxScale = 3.5, syScale = 8.2;
      const ox = lx - p * sxScale, scx = lx + L * sxScale, qx = lx + q * sxScale;
      const lensH = r0 * syScale * 1.45;
      h.line(20, cy, 520, cy, h.P.muted, 1.2);
      h.lens(lx, cy, lensH + 6, isConv ? 'convex' : 'concave', 11);
      h.dot(ox, cy, 5, h.P.ray); h.text('光點 S (30cm)', ox, cy + 18, h.P.ray, 11.5);
      // Screen
      h.line(scx, 26, scx, 278, h.P.ink, 3.2);
      h.text(`幕 (${L}cm)`, scx, 18, h.P.ink, 11.5);
      // Cone rays from S through top & bottom of aperture (r0)
      const rimY = r0 * syScale * 1.3;
      const spotRimY = clamp(rSpot * syScale * 1.3 / (isConv ? 1 : 2.8), 2, 122);
      [-1, 1].forEach(sgn => {
        h.ray(ox, cy, lx, cy + sgn * rimY, h.P.ray, 2.2, pulse);
        if (isConv) {
          h.ray(lx, cy + sgn * rimY, qx, cy, h.P.ray2, 2.2, pulse);
          if (scx > qx) {
            const slope = -sgn * rimY / (qx - lx);
            h.ray(qx, cy, scx, cy + slope * (scx - qx), h.P.ray2, 2.2, pulse);
          }
        } else {
          const slope = sgn * rimY / (lx - qx);
          h.line(qx, cy, lx, cy + sgn * rimY, h.P.purple, 1.3, [4, 3]);
          h.ray(lx, cy + sgn * rimY, scx, clamp(cy + sgn * rimY + slope * (scx - lx), 24, 280), h.P.ray2, 2.2, pulse);
        }
      });
      h.dot(qx, cy, 4.5, isConv ? h.P.green : h.P.purple);
      h.text(isConv ? '實像點 (60cm)' : '虛像點 (-12cm)', qx, cy + 20, isConv ? h.P.green : h.P.purple, 11);
      // Illuminated cross-section circle preview on right
      const cx2 = 595, cy2 = 152;
      h.text('光幕上亮圓截面', cx2, 34, h.P.accent, 12.5);
      const visR = clamp(rSpot * 5.2, 6, 76);
      h.ctx.beginPath(); h.ctx.arc(cx2, cy2, visR, 0, TAU);
      h.ctx.fillStyle = 'rgba(250,204,21,0.42)'; h.ctx.fill();
      h.ctx.strokeStyle = h.P.tir; h.ctx.lineWidth = 2.2; h.ctx.stroke();
      h.text(`r = ${rSpot.toFixed(1)} cm`, cx2, cy2, h.P.ink, 12);
      h.text(`面積 = ${(rSpot * rSpot).toFixed(1)}π cm²`, cx2, 258, h.P.green, 12.5);
    },
    readout(st) {
      const isConv = st.type === 'convex', q = isConv ? 60 : -12, L = st.screenD;
      const rSpot = isConv ? 3 * Math.abs(60 - L) / 60 : 3 * (12 + L) / 12;
      setHtml('ex20-readout', `<span>透鏡：${isConv ? '凸透鏡 (f=+20cm)' : '凹透鏡 (f=-20cm)'}</span><span>像距 q = ${q} cm</span><span>亮區半徑 r = ${rSpot.toFixed(2)} cm</span><span>幕上亮區面積 A = <strong>${(rSpot * rSpot).toFixed(2)}π cm²</strong></span>`);
    }
  });

  // ==================== UI & ANIMATION LOOP ====================
  let rafId = 0;

  function renderActive(now) {
    const sec = now / 1000;
    let anyOpen = false;
    sims.forEach((sim) => {
      if (!sim.panel.hidden && !sim.panel.closest('.problem-card')?.classList.contains('is-hidden')) {
        anyOpen = true;
        drawOne(sim, sec);
      }
    });
    if (anyOpen) {
      rafId = requestAnimationFrame(renderActive);
    } else {
      rafId = 0;
    }
  }

  function kickLoop() {
    if (!rafId) rafId = requestAnimationFrame(renderActive);
  }

  function renderMath(el) {
    if (typeof window.renderMathInElement === 'function') {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }
  }

  function setPanelOpen(btn, open) {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    btn.setAttribute('aria-expanded', String(open));
    const lbl = btn.querySelector('.btn-label');
    if (lbl) lbl.textContent = open ? '隱藏詳解' : '顯示詳解';
    panel.hidden = !open;
    panel.classList.toggle('open', open);
    if (open) {
      renderMath(panel);
      const id = Number(panel.id.replace('sol-ex', ''));
      const sim = sims.get(id);
      if (sim) drawOne(sim, performance.now() / 1000);
      kickLoop();
    }
  }

  document.querySelectorAll('.btn-reveal').forEach((btn) => {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      setPanelOpen(btn, open);
    });
  });

  const btnAll = document.getElementById('btn-toggle-all');
  if (btnAll) {
    btnAll.addEventListener('click', () => {
      const expand = btnAll.getAttribute('aria-pressed') !== 'true';
      btnAll.setAttribute('aria-pressed', String(expand));
      btnAll.textContent = expand ? '全部隱藏詳解' : '全部展開詳解';
      document.querySelectorAll('.btn-reveal').forEach((btn) => setPanelOpen(btn, expand));
    });
  }

  // Section filters
  document.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const target = pill.dataset.filter;
      document.querySelectorAll('.filter-pill').forEach(p => p.classList.toggle('active', p === pill));
      document.querySelectorAll('.problem-card').forEach(card => {
        const show = target === 'all' || card.dataset.sec === target;
        card.classList.toggle('is-hidden', !show);
      });
      kickLoop();
    });
  });

  // Theme toggle
  const btnTheme = document.getElementById('btn-theme');
  function syncThemeBtn() {
    if (!btnTheme) return;
    btnTheme.textContent = isDark() ? '☀️ 淺色模式' : '🌙 深色模式';
  }
  syncThemeBtn();
  btnTheme?.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncThemeBtn();
    sims.forEach(sim => { if (!sim.panel.hidden) drawOne(sim, performance.now() / 1000); });
  });

  window.addEventListener('resize', () => {
    sims.forEach(sim => { if (!sim.panel.hidden) drawOne(sim, performance.now() / 1000); });
  });

  window.addEventListener('DOMContentLoaded', () => {
    renderMath(document.body);
  });
})();
