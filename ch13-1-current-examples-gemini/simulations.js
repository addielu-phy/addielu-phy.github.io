/**
 * Chapter 13-1 Interactive Simulations (Canvas 2D)
 * 4 dedicated interactive diagrams / force diagrams / physics animations
 * Author: 盧政良 | Version Tag: Gemini 版
 */
(function (global) {
  'use strict';

  const P = global.Ch13_1Physics;

  function setupCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width || 680));
    const h = Math.max(220, Math.round(rect.height || 310));
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, lineWidth = 2.4, headSize = 9) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;
    const angle = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(angle) * (headSize * 0.65), y2 - Math.sin(angle) * (headSize * 0.65));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headSize * Math.cos(angle - Math.PI / 6), y2 - headSize * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - headSize * Math.cos(angle + Math.PI / 6), y2 - headSize * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* =========================================================================
     SIM 1: Hydrogen Discharge Tube (Opposite-moving e- and p+ crossing A)
     ========================================================================= */
  function createSim1() {
    const canvas = document.getElementById('canvas-ex1');
    const neSlider = document.getElementById('ex1-ne');
    const npSlider = document.getElementById('ex1-np');
    const vecCheck = document.getElementById('ex1-vectors');
    const playBtn = document.getElementById('ex1-play');
    const resetBtn = document.getElementById('ex1-reset');

    const neValEl = document.getElementById('ex1-ne-val');
    const npValEl = document.getElementById('ex1-np-val');
    const rIPlus = document.getElementById('ex1-r-iplus');
    const rIMinus = document.getElementById('ex1-r-iminus');
    const rITotal = document.getElementById('ex1-r-itotal');

    const state = {
      running: true,
      ne: 4.0,
      np: 3.5,
      showVectors: true,
      protons: [],
      electrons: [],
      flash: 0
    };

    function seedParticles() {
      state.protons = [];
      state.electrons = [];
      const pCount = Math.round(state.np * 4);
      const eCount = Math.round(state.ne * 4);
      for (let i = 0; i < pCount; i++) {
        state.protons.push({
          x: Math.random(),
          y: 0.22 + Math.random() * 0.56,
          speed: 0.14 + Math.random() * 0.05
        });
      }
      for (let i = 0; i < eCount; i++) {
        state.electrons.push({
          x: Math.random(),
          y: 0.22 + Math.random() * 0.56,
          speed: 0.18 + Math.random() * 0.06
        });
      }
    }

    function updateReadouts() {
      neValEl.textContent = `${state.ne.toFixed(1)} × 10¹⁸ /s`;
      npValEl.textContent = `${state.np.toFixed(1)} × 10¹⁸ /s`;
      const res = P.calcExample1(state.ne * 1e18, state.np * 1e18, 1);
      rIPlus.textContent = `${res.iPlus.toFixed(2)} A (→)`;
      rIMinus.textContent = `${res.iMinus.toFixed(2)} A (→)`;
      rITotal.textContent = `${res.iTotal.toFixed(2)} A (→)`;
    }

    neSlider.addEventListener('input', () => {
      state.ne = parseFloat(neSlider.value);
      seedParticles();
      updateReadouts();
    });
    npSlider.addEventListener('input', () => {
      state.np = parseFloat(npSlider.value);
      seedParticles();
      updateReadouts();
    });
    vecCheck.addEventListener('change', () => {
      state.showVectors = vecCheck.checked;
    });
    playBtn.addEventListener('click', () => {
      state.running = !state.running;
      playBtn.textContent = state.running ? '暫停模擬' : '繼續播放';
    });
    resetBtn.addEventListener('click', () => {
      state.ne = 4.0;
      state.np = 3.5;
      state.showVectors = true;
      state.running = true;
      neSlider.value = '4.0';
      npSlider.value = '3.5';
      vecCheck.checked = true;
      playBtn.textContent = '暫停模擬';
      seedParticles();
      updateReadouts();
    });

    seedParticles();
    updateReadouts();

    function step(dt) {
      if (state.running) {
        const crossX = 0.5;
        for (const p of state.protons) {
          const prev = p.x;
          p.x += p.speed * dt;
          if (prev < crossX && p.x >= crossX) state.flash = Math.min(1, state.flash + 0.35);
          if (p.x > 1) p.x -= 1;
        }
        for (const e of state.electrons) {
          const prev = e.x;
          e.x -= e.speed * dt;
          if (prev > crossX && e.x <= crossX) state.flash = Math.min(1, state.flash + 0.35);
          if (e.x < 0) e.x += 1;
        }
      }
      state.flash = Math.max(0, state.flash - dt * 2.2);
    }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const compact = w < 520;

      // Dark physics lab background
      ctx.fillStyle = '#0c1522';
      ctx.fillRect(0, 0, w, h);

      const tubeX = compact ? 34 : 56;
      const tubeW = w - tubeX * 2;
      const tubeY = state.showVectors ? 58 : 74;
      const tubeH = state.showVectors ? h - 148 : h - 134;

      // Electric field banner at top
      const bannerX = compact ? 14 : tubeX + 20;
      const bannerW = compact ? w - 28 : tubeW - 40;
      ctx.fillStyle = 'rgba(251, 191, 36, 0.12)';
      drawRoundRect(ctx, bannerX, 10, bannerW, 30, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();

      drawArrow(ctx, bannerX + 14, 25, bannerX + (compact ? 64 : 135), 25, '#fbbf24', 2.4, 8);
      ctx.fillStyle = '#fde68a';
      ctx.font = `600 ${compact ? 11.5 : 13}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'left';
      const fieldText = compact ? '電場 E (＋ → －)' : '外加電場 E (高電位 ＋ → 低電位 －)';
      ctx.fillText(fieldText, bannerX + (compact ? 74 : 148), 30);

      // Discharge glass tube
      const tubeGrad = ctx.createLinearGradient(0, tubeY, 0, tubeY + tubeH);
      tubeGrad.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
      tubeGrad.addColorStop(0.5, 'rgba(30, 58, 95, 0.22)');
      tubeGrad.addColorStop(1, 'rgba(56, 189, 248, 0.14)');
      ctx.fillStyle = tubeGrad;
      drawRoundRect(ctx, tubeX, tubeY, tubeW, tubeH, 24);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 197, 255, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Electrodes (+ left, - right)
      ctx.fillStyle = '#dc2626';
      drawRoundRect(ctx, tubeX - 16, tubeY + 18, 18, tubeH - 36, 4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '700 16px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('+', tubeX - 7, tubeY + tubeH / 2 + 5);

      ctx.fillStyle = '#2563eb';
      drawRoundRect(ctx, tubeX + tubeW - 2, tubeY + 18, 18, tubeH - 36, 4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText('−', tubeX + tubeW + 7, tubeY + tubeH / 2 + 5);

      // Faint electric field arrows inside tube
      ctx.save();
      ctx.globalAlpha = 0.24;
      for (let row = 0; row < 3; row++) {
        const fy = tubeY + tubeH * (0.25 + row * 0.25);
        for (let col = 0; col < 4; col++) {
          const fx = tubeX + tubeW * (0.14 + col * 0.22);
          drawArrow(ctx, fx, fy, fx + 34, fy, '#fbbf24', 1.6, 6);
        }
      }
      ctx.restore();

      // Cross-section plane A at center
      const midX = tubeX + tubeW * 0.5;
      ctx.save();
      ctx.fillStyle = `rgba(45, 212, 191, ${0.14 + state.flash * 0.26})`;
      ctx.fillRect(midX - 5, tubeY + 2, 10, tubeH - 4);
      ctx.strokeStyle = `rgba(45, 212, 191, ${0.7 + state.flash * 0.3})`;
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(midX, tubeY - 6);
      ctx.lineTo(midX, tubeY + tubeH + 6);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#5eead4';
      ctx.font = '700 12px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('觀測截面 A', midX, tubeY - 10);
      ctx.restore();

      // Draw protons (p+, moving RIGHT)
      for (const p of state.protons) {
        const px = tubeX + 18 + p.x * (tubeW - 36);
        const py = tubeY + p.y * tubeH;
        ctx.beginPath();
        ctx.arc(px, py, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
        ctx.fill();
        ctx.strokeStyle = '#fecaca';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = '700 10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('+', px, py + 3.5);
        if (state.showVectors) {
          drawArrow(ctx, px + 9, py, px + 24, py, '#fca5a5', 1.6, 5);
        }
      }

      // Draw electrons (e-, moving LEFT)
      for (const e of state.electrons) {
        const ex = tubeX + 18 + e.x * (tubeW - 36);
        const ey = tubeY + e.y * tubeH;
        ctx.beginPath();
        ctx.arc(ex, ey, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = '#3b82f6';
        ctx.fill();
        ctx.strokeStyle = '#bfdbfe';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = '700 10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('−', ex, ey + 3.5);
        if (state.showVectors) {
          drawArrow(ctx, ex - 8, ey, ex - 24, ey, '#93c5fd', 1.6, 5);
        }
      }

      // Bottom Force & Current Direction Legend / Diagram
      const footY = tubeY + tubeH + 14;
      const footH = h - footY - 10;
      if (state.showVectors && footH >= 50) {
        const legX = compact ? 12 : tubeX;
        const legW = compact ? w - 24 : tubeW;
        ctx.fillStyle = 'rgba(15, 28, 46, 0.92)';
        drawRoundRect(ctx, legX, footY, legW, footH, 10);
        ctx.fill();
        ctx.strokeStyle = 'rgba(100, 140, 185, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();

        const res = P.calcExample1(state.ne * 1e18, state.np * 1e18, 1);
        if (compact) {
          ctx.font = '600 10.5px "Noto Sans TC", sans-serif';
          ctx.textAlign = 'left';
          ctx.fillStyle = '#fca5a5';
          ctx.fillText('p⁺(→) 產生 I₊(→)', legX + 10, footY + 20);
          ctx.fillStyle = '#93c5fd';
          ctx.fillText('e⁻(←) 亦產生 I₋(→)', legX + legW * 0.48, footY + 20);
          ctx.fillStyle = '#5eead4';
          ctx.font = '700 11.5px "IBM Plex Mono", monospace';
          ctx.fillText(`同向相加：I = I₊ + I₋ = ${res.iTotal.toFixed(2)} A (→)`, legX + 10, footY + 44);
        } else {
          const colW = legW / 3;
          const cy1 = footY + 22;
          const cy2 = footY + 46;
          ctx.font = '600 12px "Noto Sans TC", sans-serif';
          ctx.textAlign = 'left';

          // Column 1: Proton
          ctx.fillStyle = '#fca5a5';
          ctx.fillText('質子 p⁺ (+e)：F₊、v₊ 均向右', legX + 12, cy1);
          drawArrow(ctx, legX + 12, cy2 - 4, legX + 54, cy2 - 4, '#2dd4bf', 2.4, 7);
          ctx.fillStyle = '#5eead4';
          ctx.fillText('電流 I₊ 向右', legX + 62, cy2);

          // Column 2: Electron
          ctx.fillStyle = '#93c5fd';
          ctx.fillText('電子 e⁻ (−e)：F₋、v₋ 均向左', legX + colW + 8, cy1);
          drawArrow(ctx, legX + colW + 8, cy2 - 4, legX + colW + 50, cy2 - 4, '#2dd4bf', 2.4, 7);
          ctx.fillStyle = '#5eead4';
          ctx.fillText('電流 I₋ 亦向右！', legX + colW + 58, cy2);

          // Column 3: Sum
          ctx.fillStyle = '#fef08a';
          ctx.fillText('同向疊加（不可相減）', legX + colW * 2 + 8, cy1);
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 13px "IBM Plex Mono", monospace';
          ctx.fillText(`I = I₊ + I₋ = ${res.iTotal.toFixed(2)} A`, legX + colW * 2 + 8, cy2);
        }
      }
    }

    return { step, draw, isRunning: () => state.running };
  }

  /* =========================================================================
     SIM 2: Linearly Varying Current I(t) = (4 + t) / 5 & Area under I-t graph
     ========================================================================= */
  function createSim2() {
    const canvas = document.getElementById('canvas-ex2');
    const tEndSlider = document.getElementById('ex2-tend');
    const slicesSlider = document.getElementById('ex2-slices');
    const riemannCheck = document.getElementById('ex2-riemann');
    const playBtn = document.getElementById('ex2-play');
    const resetBtn = document.getElementById('ex2-reset');

    const tEndVal = document.getElementById('ex2-tend-val');
    const slicesVal = document.getElementById('ex2-slices-val');
    const rIt = document.getElementById('ex2-r-it');
    const rQt = document.getElementById('ex2-r-qt');
    const rIavg = document.getElementById('ex2-r-iavg');

    const state = {
      running: true,
      tTarget: 5.0,
      tCurr: 5.0,
      showRiemann: false,
      slices: 10,
      wirePhase: 0
    };

    function updateReadouts() {
      tEndVal.textContent = `0 → ${state.tTarget.toFixed(1)} s`;
      slicesVal.textContent = `${state.slices} 等分`;
      const res = P.calcExample2(0, state.tCurr, state.slices);
      rIt.textContent = `${res.i2.toFixed(2)} A`;
      rQt.textContent = `${res.qIntegral.toFixed(2)} C`;
      rIavg.textContent = `${res.iAvg.toFixed(2)} A`;
    }

    tEndSlider.addEventListener('input', () => {
      state.tTarget = parseFloat(tEndSlider.value);
      state.tCurr = state.tTarget;
      updateReadouts();
    });
    slicesSlider.addEventListener('input', () => {
      state.slices = parseInt(slicesSlider.value, 10);
      updateReadouts();
    });
    riemannCheck.addEventListener('change', () => {
      state.showRiemann = riemannCheck.checked;
    });
    playBtn.addEventListener('click', () => {
      state.running = !state.running;
      if (state.running && state.tCurr >= state.tTarget - 0.02) {
        state.tCurr = 0;
      }
      playBtn.textContent = state.running ? '暫停掃描' : '播放掃描';
    });
    resetBtn.addEventListener('click', () => {
      state.tTarget = 5.0;
      state.tCurr = 0.0;
      state.slices = 10;
      state.showRiemann = false;
      state.running = true;
      tEndSlider.value = '5.0';
      slicesSlider.value = '10';
      riemannCheck.checked = false;
      playBtn.textContent = '暫停掃描';
      updateReadouts();
    });

    // Start animation sweeping from 0
    state.tCurr = 0;
    updateReadouts();

    function step(dt) {
      const currI = P.currentEx2(state.tCurr);
      state.wirePhase = (state.wirePhase + currI * dt * 0.45) % 1;
      if (state.running) {
        state.tCurr += dt * 1.15;
        if (state.tCurr >= state.tTarget) {
          state.tCurr = state.tTarget;
          // Pause briefly via wrap-around or stay? Loop cleanly after short dwell:
          state._dwell = (state._dwell || 0) + dt;
          if (state._dwell > 1.6) {
            state.tCurr = 0;
            state._dwell = 0;
          }
        } else {
          state._dwell = 0;
        }
        updateReadouts();
      }
    }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const compact = w < 540;
      ctx.fillStyle = '#0c1522';
      ctx.fillRect(0, 0, w, h);

      // Left: I-t graph, Right: Wire flow & Charge collector
      const splitX = compact ? w : Math.round(w * 0.64);
      const padL = 52;
      const padR = 24;
      const padT = 32;
      const padB = 46;
      const gx = padL;
      const gy = padT;
      const gw = splitX - padL - padR;
      const gh = h - padT - padB;

      const tMax = 6.0;
      const iMax = 2.2;
      const toX = (t) => gx + (t / tMax) * gw;
      const toY = (I) => gy + gh - (I / iMax) * gh;

      // Grid lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      for (let t = 0; t <= 6; t++) {
        const x = toX(t);
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x, gy + gh);
        ctx.stroke();
      }
      for (let iv = 0; iv <= 2.01; iv += 0.4) {
        const y = toY(iv);
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx + gw, y);
        ctx.stroke();
      }

      // Shaded trapezoid area [0, tCurr]
      const tC = state.tCurr;
      if (tC > 0.001) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(toX(0), toY(0));
        ctx.lineTo(toX(0), toY(P.currentEx2(0)));
        ctx.lineTo(toX(tC), toY(P.currentEx2(tC)));
        ctx.lineTo(toX(tC), toY(0));
        ctx.closePath();
        const areaGrad = ctx.createLinearGradient(0, toY(1.8), 0, toY(0));
        areaGrad.addColorStop(0, 'rgba(45, 212, 191, 0.48)');
        areaGrad.addColorStop(1, 'rgba(14, 165, 233, 0.18)');
        ctx.fillStyle = areaGrad;
        ctx.fill();
        ctx.restore();
      }

      // Optional Riemann midpoint slices
      if (state.showRiemann && tC > 0.05) {
        const n = state.slices;
        const hStep = tC / n;
        ctx.save();
        ctx.fillStyle = 'rgba(251, 191, 36, 0.20)';
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
        ctx.lineWidth = 1.2;
        for (let j = 0; j < n; j++) {
          const a = j * hStep;
          const midI = P.currentEx2(a + 0.5 * hStep);
          const rx = toX(a);
          const rw = toX(a + hStep) - rx;
          const ry = toY(midI);
          const rh = toY(0) - ry;
          ctx.fillRect(rx, ry, rw, rh);
          ctx.strokeRect(rx, ry, rw, rh);
        }
        ctx.restore();
      }

      // Axes
      drawArrow(ctx, gx, toY(0), gx + gw + 14, toY(0), '#cbd5e1', 2, 7);
      drawArrow(ctx, gx, toY(0), gx, gy - 14, '#cbd5e1', 2, 7);

      // Axis labels & ticks
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      for (let t = 0; t <= 6; t++) {
        ctx.fillText(String(t), toX(t), toY(0) + 17);
      }
      ctx.font = '600 12px "Noto Sans TC", sans-serif';
      ctx.fillText('時間 t (s)', gx + gw * 0.5, toY(0) + 35);

      ctx.textAlign = 'right';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      for (let iv = 0; iv <= 2.01; iv += 0.4) {
        ctx.fillText(iv.toFixed(1), gx - 8, toY(iv) + 4);
      }
      ctx.textAlign = 'left';
      ctx.font = '600 12px "Noto Sans TC", sans-serif';
      ctx.fillText('電流 I (A)', gx + 6, gy - 10);

      // Main line I(t) = (4 + t) / 5
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(P.currentEx2(0)));
      ctx.lineTo(toX(6), toY(P.currentEx2(6)));
      ctx.stroke();

      // Target marker dashed line
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(toX(state.tTarget), toY(0));
      ctx.lineTo(toX(state.tTarget), toY(P.currentEx2(state.tTarget)));
      ctx.stroke();
      ctx.restore();

      // Active sweep point
      const iC = P.currentEx2(tC);
      ctx.beginPath();
      ctx.arc(toX(tC), toY(iC), 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#2dd4bf';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Key point annotations (0, 0.8) and (tC, iC)
      ctx.fillStyle = '#bae6fd';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('(0, 0.8 A)', toX(0) + 6, toY(0.8) - 14);
      if (tC > 0.6) {
        ctx.fillStyle = '#5eead4';
        ctx.fillText(`(${tC.toFixed(1)}s, ${iC.toFixed(2)}A)`, Math.min(toX(tC) - 34, gx + gw - 96), toY(iC) - 12);
      }

      // Area label inside trapezoid
      const res = P.calcExample2(0, tC, state.slices);
      if (tC > 1.2) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 13px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`Q = 面積 = ${res.qIntegral.toFixed(2)} C`, toX(tC * 0.5), toY(0.42));
      }

      // Right side: Live wire cutaway & Coulomb charge gauge (on desktop/tablet)
      if (!compact) {
        const rx = splitX + 10;
        const rw = w - rx - 16;

        // Wire section panel
        ctx.fillStyle = 'rgba(30, 41, 59, 0.78)';
        drawRoundRect(ctx, rx, 24, rw, 110, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 12px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('導線截面即時電荷流動', rx + 12, 46);

        // Wire cylinder
        const wy = 66;
        const wh = 42;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        drawRoundRect(ctx, rx + 12, wy, rw - 24, wh, 12);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Moving charge beads (speed proportional to I(t))
        const beadCount = 6;
        for (let b = 0; b < beadCount; b++) {
          const frac = (b / beadCount + state.wirePhase) % 1;
          const bx = rx + 20 + frac * (rw - 40);
          const by = wy + wh * (0.35 + (b % 2) * 0.3);
          ctx.beginPath();
          ctx.arc(bx, by, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#f59e0b';
          ctx.fill();
        }
        ctx.fillStyle = '#fde68a';
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.fillText(`I(t) = ${iC.toFixed(2)} A`, rx + 14, 124);

        // Charge Collector Tank
        const tankY = 148;
        const tankH = h - tankY - 22;
        ctx.fillStyle = 'rgba(30, 41, 59, 0.78)';
        drawRoundRect(ctx, rx, tankY, rw, tankH, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.stroke();

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 12px "Noto Sans TC", sans-serif';
        ctx.fillText('累積通過電量 Q(t)', rx + 12, tankY + 22);

        const barX = rx + 16;
        const barY = tankY + 38;
        const barW = rw - 32;
        const barH = Math.max(36, tankH - 72);
        ctx.fillStyle = '#0f172a';
        drawRoundRect(ctx, barX, barY, barW, barH, 8);
        ctx.fill();

        const maxQ = P.calcExample2(0, 6).qIntegral; // 8.4 C
        const fillRatio = Math.min(1, res.qIntegral / maxQ);
        const fillW = barW * fillRatio;
        if (fillW > 2) {
          const fillGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
          fillGrad.addColorStop(0, '#0ea5e9');
          fillGrad.addColorStop(1, '#10b981');
          ctx.fillStyle = fillGrad;
          drawRoundRect(ctx, barX, barY, fillW, barH, 8);
          ctx.fill();
        }

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 15px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${res.qIntegral.toFixed(2)} C`, barX + barW / 2, barY + barH / 2 + 5);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 11px "Noto Sans TC", sans-serif';
        ctx.fillText('梯形面積 = ½(I₀ + Iₜ)·t', barX + barW / 2, tankY + tankH - 10);
      }
    }

    return { step, draw, isRunning: () => state.running };
  }

  /* =========================================================================
     SIM 3: Hydrogen Atom Orbiting Electron Force Diagram & Equivalent Current
     ========================================================================= */
  function createSim3() {
    const canvas = document.getElementById('canvas-ex3');
    const rSlider = document.getElementById('ex3-r');
    const vecCheck = document.getElementById('ex3-vectors');
    const ringCheck = document.getElementById('ex3-ring');
    const playBtn = document.getElementById('ex3-play');
    const resetBtn = document.getElementById('ex3-reset');

    const rValEl = document.getElementById('ex3-r-val');
    const rSpeed = document.getElementById('ex3-r-v');
    const rPeriod = document.getElementById('ex3-r-T');
    const rCurrent = document.getElementById('ex3-r-I');

    const state = {
      running: true,
      rRatio: 1.0,
      showVectors: true,
      showRing: true,
      theta: 0.4,
      gateFlash: 0,
      turns: 0
    };

    function updateReadouts() {
      rValEl.textContent = `${state.rRatio.toFixed(2)} r₁`;
      const r = state.rRatio * P.CONSTANTS.a0;
      const res = P.calcExample3(r);
      rSpeed.textContent = `${(res.speed / 1e6).toFixed(2)} × 10⁶ m/s`;
      rPeriod.textContent = `${(res.period * 1e16).toFixed(2)} × 10⁻¹⁶ s`;
      rCurrent.textContent = `${(res.currentDirect * 1e3).toFixed(3)} mA`;
    }

    rSlider.addEventListener('input', () => {
      state.rRatio = parseFloat(rSlider.value);
      updateReadouts();
    });
    vecCheck.addEventListener('change', () => {
      state.showVectors = vecCheck.checked;
    });
    ringCheck.addEventListener('change', () => {
      state.showRing = ringCheck.checked;
    });
    playBtn.addEventListener('click', () => {
      state.running = !state.running;
      playBtn.textContent = state.running ? '暫停運轉' : '繼續運轉';
    });
    resetBtn.addEventListener('click', () => {
      state.rRatio = 1.0;
      state.showVectors = true;
      state.showRing = true;
      state.running = true;
      state.turns = 0;
      rSlider.value = '1.0';
      vecCheck.checked = true;
      ringCheck.checked = true;
      playBtn.textContent = '暫停運轉';
      updateReadouts();
    });

    updateReadouts();

    function step(dt) {
      if (state.running) {
        // Angular velocity omega proportional to r^(-3/2)
        const omegaVis = 2.6 * Math.pow(state.rRatio, -1.5);
        const prev = state.theta;
        state.theta = (state.theta + omegaVis * dt) % (Math.PI * 2);
        if (state.theta < prev) {
          state.gateFlash = 1.0;
          state.turns += 1;
        }
      }
      state.gateFlash = Math.max(0, state.gateFlash - dt * 2.5);
    }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const compact = w < 540;
      ctx.fillStyle = '#0c1522';
      ctx.fillRect(0, 0, w, h);

      const cx = compact ? w * 0.5 : w * 0.34;
      const cy = h * 0.52;
      const maxVisualR = Math.min(compact ? w * 0.34 : w * 0.25, h * 0.37);
      // Map rRatio [0.5 .. 2.5] to visual radius
      const visualR = maxVisualR * (0.42 + 0.58 * ((state.rRatio - 0.5) / 2.0));

      // Orbit path
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, visualR, 0, Math.PI * 2);
      ctx.stroke();

      // Equivalent clockwise conventional current ring (opposite to CCW electron!)
      if (state.showRing) {
        ctx.save();
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.65)';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 7]);
        ctx.beginPath();
        ctx.arc(cx, cy, visualR + 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw 4 clockwise directional arrows on the current ring
        for (let k = 0; k < 4; k++) {
          const ang = k * (Math.PI / 2) + 0.35;
          const rx = cx + (visualR + 12) * Math.cos(ang);
          const ry = cy + (visualR + 12) * Math.sin(ang);
          // Clockwise tangent in canvas coords (y down): (-sin(ang), cos(ang)) is CW!
          // Wait: let's verify! In canvas (x right, y down):
          // angle increases clockwise if y = cy + R sin(ang).
          // We draw electron at (cx + R cos(theta), cy - R sin(theta)) so theta increasing = CCW!
          // Thus clockwise tangent at standard angle ang (y = cy - R sin(ang)) is (+sin(ang), +cos(ang)).
          const px = cx + (visualR + 12) * Math.cos(ang);
          const py = cy - (visualR + 12) * Math.sin(ang);
          const tx = Math.sin(ang);
          const ty = Math.cos(ang);
          drawArrow(ctx, px - tx * 10, py - ty * 10, px + tx * 10, py + ty * 10, '#2dd4bf', 2.2, 7);
        }
        ctx.fillStyle = '#5eead4';
        ctx.font = '700 11px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('等效電流 I（順時針）', cx, cy - visualR - 20);
        ctx.restore();
      }

      // Virtual cross-section gate at theta = 0 (rightmost point)
      const gx = cx + visualR;
      const gy = cy;
      ctx.save();
      ctx.strokeStyle = `rgba(251, 191, 36, ${0.55 + state.gateFlash * 0.45})`;
      ctx.lineWidth = 2.5 + state.gateFlash * 2;
      ctx.beginPath();
      ctx.moveTo(gx - 12, gy);
      ctx.lineTo(gx + 16, gy);
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = '600 10.5px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`截面 (每週期 T 過 1e)`, gx + 18, gy + 4);
      ctx.restore();

      // Radius dashed line
      const ex = cx + visualR * Math.cos(state.theta);
      const ey = cy - visualR * Math.sin(state.theta);
      ctx.save();
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.restore();

      // Label radius r
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'italic 700 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('r', (cx + ex) * 0.5 + 8, (cy + ey) * 0.5 - 6);

      // Central Proton (+e)
      const pGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
      pGlow.addColorStop(0, 'rgba(239, 68, 68, 0.85)');
      pGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = pGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.strokeStyle = '#fecaca';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('+e', cx, cy + 4);

      // Force & Velocity Vectors on Electron
      if (state.showVectors) {
        // Inward radial unit vector from electron to nucleus
        const ux = (cx - ex) / visualR;
        const uy = (cy - ey) / visualR;
        // Force magnitude scales visually with 1/r^2 (clamped nicely)
        const fLen = Math.max(24, Math.min(visualR - 18, 46 / Math.pow(state.rRatio, 0.85)));
        drawArrow(ctx, ex, ey, ex + ux * fLen, ey + uy * fLen, '#f97316', 2.8, 8);
        ctx.fillStyle = '#fdba74';
        ctx.font = '700 11.5px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Fe = Fc', ex + ux * (fLen * 0.55) + uy * 18, ey + uy * (fLen * 0.55) - ux * 14);

        // CCW tangential velocity unit vector: (-sin(theta), -cos(theta))
        const vx = -Math.sin(state.theta);
        const vy = -Math.cos(state.theta);
        const vLen = Math.max(28, 46 / Math.sqrt(state.rRatio));
        drawArrow(ctx, ex, ey, ex + vx * vLen, ey + vy * vLen, '#60a5fa', 2.6, 8);
        ctx.fillStyle = '#93c5fd';
        ctx.fillText('v (e⁻)', ex + vx * (vLen + 14), ey + vy * (vLen + 12));
      }

      // Orbiting Electron (-e)
      ctx.beginPath();
      ctx.arc(ex, ey, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#2563eb';
      ctx.fill();
      ctx.strokeStyle = '#dbeafe';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '700 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('−', ex, ey + 3.5);

      // Right Panel: Force-Balance & Scaling Law Summary (desktop/tablet)
      if (!compact) {
        const px = Math.round(w * 0.63);
        const pw = w - px - 18;
        ctx.fillStyle = 'rgba(23, 35, 54, 0.9)';
        drawRoundRect(ctx, px, 22, pw, h - 44, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(100, 140, 185, 0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 13px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('力學平衡與標度關係', px + 14, 46);

        ctx.fillStyle = '#fdba74';
        ctx.font = '600 11.5px "IBM Plex Mono", monospace';
        ctx.fillText('Fe = ke²/r² = m(4π²r/T²)', px + 14, 72);

        ctx.fillStyle = '#93c5fd';
        ctx.fillText(`v ∝ r⁻¹/²  (${(1 / Math.sqrt(state.rRatio)).toFixed(2)}×)`, px + 14, 98);
        ctx.fillStyle = '#fde68a';
        ctx.fillText(`T ∝ r⁺³/²  (${Math.pow(state.rRatio, 1.5).toFixed(2)}×)`, px + 14, 122);
        ctx.fillStyle = '#5eead4';
        ctx.fillText(`I = e/T ∝ r⁻³/² (${Math.pow(state.rRatio, -1.5).toFixed(2)}×)`, px + 14, 146);

        // Mini bar chart comparing I / I_1
        const barBaseY = 236;
        const barMaxH = 68;
        const iRel = Math.min(2.8, Math.pow(state.rRatio, -1.5));
        const bH = (iRel / 2.8) * barMaxH;

        ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
        drawRoundRect(ctx, px + 16, barBaseY - barMaxH, pw - 32, barMaxH, 6);
        ctx.fill();

        // Reference line for r = r1 (iRel = 1.0)
        const refY = barBaseY - (1.0 / 2.8) * barMaxH;
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(px + 16, refY);
        ctx.lineTo(px + pw - 16, refY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#14b8a6';
        drawRoundRect(ctx, px + 36, barBaseY - bH, pw - 72, bH, 6);
        ctx.fill();

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '600 11px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`目前電流比值 I / I₁ = ${Math.pow(state.rRatio, -1.5).toFixed(2)}`, px + pw / 2, barBaseY + 18);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 10.5px "Noto Sans TC", sans-serif';
        ctx.fillText(`截面計數：已通過 ${state.turns} 圈`, px + pw / 2, barBaseY + 36);
      }
    }

    return { step, draw, isRunning: () => state.running };
  }

  /* =========================================================================
     SIM 4: Alpha-ray Beam Current (I = lambda_N * v * 2e) + Mass Distractor Test
     ========================================================================= */
  function createSim4() {
    const canvas = document.getElementById('canvas-ex4');
    const vSlider = document.getElementById('ex4-v');
    const lamSlider = document.getElementById('ex4-lam');
    const mSlider = document.getElementById('ex4-mass');
    const playBtn = document.getElementById('ex4-play');
    const resetBtn = document.getElementById('ex4-reset');

    const vValEl = document.getElementById('ex4-v-val');
    const lamValEl = document.getElementById('ex4-lam-val');
    const mValEl = document.getElementById('ex4-mass-val');
    const rRate = document.getElementById('ex4-r-rate');
    const rCurrent = document.getElementById('ex4-r-I');
    const rKE = document.getElementById('ex4-r-ke');

    const state = {
      running: true,
      v1e7: 1.2,      // x 10^7 m/s
      lam1e7: 2.5,    // x 10^7 m^-1
      massScale: 1.0, // multiple of (20/3)*10^-27 kg
      offset: 0
    };

    function updateReadouts() {
      vValEl.textContent = `${state.v1e7.toFixed(1)} × 10⁷ m/s`;
      lamValEl.textContent = `${state.lam1e7.toFixed(1)} × 10⁷ 個/m`;
      const mActual = state.massScale * P.CONSTANTS.m_alpha_handout;
      mValEl.textContent = `${state.massScale.toFixed(1)}× (${(mActual * 1e27).toFixed(2)}×10⁻²⁷ kg)`;

      const res = P.calcExample4(state.v1e7 * 1e7, state.lam1e7 * 1e7, 2, P.CONSTANTS.e, mActual);
      rRate.textContent = `${(res.particleRate / 1e14).toFixed(2)} × 10¹⁴ 個/s`;
      rCurrent.textContent = `${res.currentMicroA.toFixed(1)} μA`;
      rKE.textContent = `${res.kineticEnergyMeV.toFixed(2)} MeV (不影響 I)`;
    }

    vSlider.addEventListener('input', () => {
      state.v1e7 = parseFloat(vSlider.value);
      updateReadouts();
    });
    lamSlider.addEventListener('input', () => {
      state.lam1e7 = parseFloat(lamSlider.value);
      updateReadouts();
    });
    mSlider.addEventListener('input', () => {
      state.massScale = parseFloat(mSlider.value);
      updateReadouts();
    });
    playBtn.addEventListener('click', () => {
      state.running = !state.running;
      playBtn.textContent = state.running ? '暫停粒子束' : '繼續播放';
    });
    resetBtn.addEventListener('click', () => {
      state.v1e7 = 1.2;
      state.lam1e7 = 2.5;
      state.massScale = 1.0;
      state.running = true;
      vSlider.value = '1.2';
      lamSlider.value = '2.5';
      mSlider.value = '1.0';
      playBtn.textContent = '暫停粒子束';
      updateReadouts();
    });

    updateReadouts();

    function step(dt) {
      if (state.running) {
        state.offset = (state.offset + dt * state.v1e7 * 0.24) % 1;
      }
    }

    function drawAlphaCluster(ctx, x, y, scale = 1) {
      const r = 4.3 * scale;
      // 2 neutrons (slate) + 2 protons (red) forming He-4 nucleus
      const offsets = [
        { dx: -r * 0.72, dy: -r * 0.65, color: '#94a3b8', stroke: '#e2e8f0' },
        { dx: r * 0.72, dy: r * 0.65, color: '#94a3b8', stroke: '#e2e8f0' },
        { dx: r * 0.72, dy: -r * 0.65, color: '#ef4444', stroke: '#fecaca' },
        { dx: -r * 0.72, dy: r * 0.65, color: '#ef4444', stroke: '#fecaca' }
      ];
      for (const n of offsets) {
        ctx.beginPath();
        ctx.arc(x + n.dx, y + n.dy, r, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.fill();
        ctx.strokeStyle = n.stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const compact = w < 540;
      ctx.fillStyle = '#0c1522';
      ctx.fillRect(0, 0, w, h);

      const beamX = 24;
      const beamW = compact ? w - 48 : Math.round(w * 0.64) - 24;
      const beamY = 76;
      const beamH = 122;

      // Beam channel
      const chGrad = ctx.createLinearGradient(beamX, 0, beamX + beamW, 0);
      chGrad.addColorStop(0, 'rgba(239, 68, 68, 0.14)');
      chGrad.addColorStop(1, 'rgba(251, 146, 60, 0.08)');
      ctx.fillStyle = chGrad;
      drawRoundRect(ctx, beamX, beamY, beamW, beamH, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Detector cross-section A at 76% of beam width
      const detX = beamX + beamW * 0.78;
      // Swept packet length L = v * dt highlighted just left of detector
      const sweptW = Math.min(detX - beamX - 18, Math.max(46, (state.v1e7 / 3.0) * (beamW * 0.62)));
      ctx.fillStyle = 'rgba(45, 212, 191, 0.17)';
      ctx.fillRect(detX - sweptW, beamY + 4, sweptW, beamH - 8);
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.72)';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.6;
      ctx.strokeRect(detX - sweptW, beamY + 4, sweptW, beamH - 8);
      ctx.setLineDash([]);

      // Dimension bracket for L = v * dt
      const brY = beamY - 14;
      ctx.strokeStyle = '#5eead4';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(detX - sweptW, brY - 5);
      ctx.lineTo(detX - sweptW, brY + 5);
      ctx.moveTo(detX - sweptW, brY);
      ctx.lineTo(detX, brY);
      ctx.moveTo(detX, brY - 5);
      ctx.lineTo(detX, brY + 5);
      ctx.stroke();

      ctx.fillStyle = '#5eead4';
      ctx.font = '700 12px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Δt 內掃過長度 L = v·Δt', detX - sweptW * 0.5, brY - 9);

      // Detector plane A
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(detX, beamY - 6);
      ctx.lineTo(detX, beamY + beamH + 6);
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = '700 12px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('截面 A', detX, beamY + beamH + 22);

      // Draw alpha particles spaced according to lambda_N
      const numVisible = Math.max(3, Math.round(state.lam1e7 * 3.2));
      const spacing = (beamW - 24) / numVisible;
      const pScale = 0.85 + (state.massScale - 0.5) * 0.12;
      for (let i = 0; i < numVisible + 1; i++) {
        const px = beamX + 12 + ((i * spacing + state.offset * spacing * 3) % (beamW - 24));
        const py = beamY + beamH * (0.34 + ((i % 3) * 0.16));
        drawAlphaCluster(ctx, px, py, pScale);
        drawArrow(ctx, px + 11, py, px + 26, py, '#fb923c', 1.6, 5);
      }

      // Legend at bottom of beam
      const legY = beamY + beamH + 40;
      drawAlphaCluster(ctx, beamX + 14, legY, 0.95);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 12px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('α 粒子 = ⁴₂He²⁺（2 質子 + 2 中子），帶電量 q = +2e', beamX + 32, legY + 4);

      ctx.fillStyle = '#fdba74';
      ctx.font = '600 11.5px "Noto Sans TC", sans-serif';
      ctx.fillText('公式：I = (N·q)/Δt = (λₙ·v·Δt·2e)/Δt = 2e·λₙ·v（與質量 m 無關！）', beamX + 4, legY + 28);

      // Right side: Analog/Digital Micro-Ammeter showing Mass Invariance (desktop/tablet)
      if (!compact) {
        const res = P.calcExample4(
          state.v1e7 * 1e7,
          state.lam1e7 * 1e7,
          2,
          P.CONSTANTS.e,
          state.massScale * P.CONSTANTS.m_alpha_handout
        );
        const mx = Math.round(w * 0.67);
        const mw = w - mx - 18;
        ctx.fillStyle = 'rgba(23, 35, 54, 0.92)';
        drawRoundRect(ctx, mx, 24, mw, h - 48, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(100, 140, 185, 0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 13px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('微安培計即時讀數', mx + mw / 2, 48);

        // Dial arc
        const dcx = mx + mw / 2;
        const dcy = 148;
        const dr = Math.min(mw * 0.39, 76);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(dcx, dcy, dr, Math.PI, 0);
        ctx.stroke();

        // Active arc up to 300 uA full-scale
        const maxScale = 300;
        const ratio = Math.min(1, res.currentMicroA / maxScale);
        ctx.strokeStyle = '#14b8a6';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(dcx, dcy, dr, Math.PI, Math.PI + ratio * Math.PI);
        ctx.stroke();

        // Needle
        const ang = Math.PI + ratio * Math.PI;
        drawArrow(ctx, dcx, dcy, dcx + Math.cos(ang) * (dr - 8), dcy + Math.sin(ang) * (dr - 8), '#f43f5e', 2.8, 7);
        ctx.beginPath();
        ctx.arc(dcx, dcy, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 10px "IBM Plex Mono", monospace';
        ctx.fillText('0', dcx - dr, dcy + 14);
        ctx.fillText('150', dcx, dcy - dr - 8);
        ctx.fillText('300 μA', dcx + dr - 8, dcy + 14);

        // Digital readout box
        ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
        drawRoundRect(ctx, mx + 16, 174, mw - 32, 42, 8);
        ctx.fill();
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#5eead4';
        ctx.font = '700 19px "IBM Plex Mono", monospace';
        ctx.fillText(`${res.currentMicroA.toFixed(1)} μA`, dcx, 202);

        // Distractor mass note
        ctx.fillStyle = '#fdba74';
        ctx.font = '600 11px "Noto Sans TC", sans-serif';
        ctx.fillText(`目前測試質量：${state.massScale.toFixed(1)}× m₀`, dcx, 238);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 10.5px "Noto Sans TC", sans-serif';
        ctx.fillText('改動質量只改變動能 K，', dcx, 256);
        ctx.fillText('電流 I 讀數完全不變！', dcx, 272);
      }
    }

    return { step, draw, isRunning: () => state.running };
  }

  global.Ch13_1Simulations = {
    createSim1,
    createSim2,
    createSim3,
    createSim4
  };
}(window));
