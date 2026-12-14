/**
 * Chapter 13-2 & 13-3 Interactive Simulations (Canvas 2D)
 * 8 dedicated interactive diagrams, circuit analyzers, force diagrams & animations
 * Covers Examples 5 through 12
 * Author: 盧政良 | Version Tag: Gemini 版
 */
(function (global) {
  'use strict';

  const P = global.Ch13_23Physics;

  function setupCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width || 680));
    const h = Math.max(230, Math.round(rect.height || 320));
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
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

  function drawArrow(ctx, x1, y1, x2, y2, color, lw = 2.3, head = 8) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;
    const a = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(a) * head * 0.6, y2 - Math.sin(a) * head * 0.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(a - Math.PI / 6), y2 - head * Math.sin(a - Math.PI / 6));
    ctx.lineTo(x2 - head * Math.cos(a + Math.PI / 6), y2 - head * Math.sin(a + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Draw a crisp zigzag resistor between (x1,y1) and (x2,y2)
  function drawResistor(ctx, x1, y1, x2, y2, label, color = '#38bdf8', labelSide = -1) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;
    const zigLen = Math.min(len * 0.56, 46);
    const lead = (len - zigLen) * 0.5;
    const peaks = 6;
    const amp = 7;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + ux * lead, y1 + uy * lead);
    for (let i = 0; i < peaks; i++) {
      const t = lead + ((i + 0.5) / peaks) * zigLen;
      const sign = i % 2 === 0 ? 1 : -1;
      ctx.lineTo(x1 + ux * t + nx * amp * sign, y1 + uy * t + ny * amp * sign);
    }
    ctx.lineTo(x1 + ux * (lead + zigLen), y1 + uy * (lead + zigLen));
    ctx.lineTo(x2, y2);
    ctx.stroke();

    if (label) {
      const isVertical = Math.abs(dy) > Math.abs(dx);
      const offset = isVertical ? (amp + 26) : (amp + 14);
      const mx = (x1 + x2) * 0.5 + nx * offset * labelSide;
      const my = (y1 + y2) * 0.5 + ny * offset * labelSide;
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 12px "IBM Plex Mono", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, mx, my);
    }
    ctx.restore();
  }

  function drawBattery(ctx, cx, cy, horizontal, posDir, label) {
    // posDir = +1 means positive plate is on right (if horizontal) or top (if vertical)
    ctx.save();
    ctx.lineCap = 'round';
    if (horizontal) {
      const px = cx + posDir * 5;
      const nx = cx - posDir * 5;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(px, cy - 14); ctx.lineTo(px, cy + 14); ctx.stroke();
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(nx, cy - 7); ctx.lineTo(nx, cy + 7); ctx.stroke();
      if (label) {
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 12px "IBM Plex Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, cx, cy + 27);
      }
    } else {
      const py = cy - posDir * 5;
      const ny = cy + posDir * 5;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(cx - 14, py); ctx.lineTo(cx + 14, py); ctx.stroke();
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(cx - 7, ny); ctx.lineTo(cx + 7, ny); ctx.stroke();
      if (label) {
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 12px "IBM Plex Mono", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(label, cx - 18, cy + 4);
      }
    }
    ctx.restore();
  }

  function drawFlowDots(ctx, x1, y1, x2, y2, phase, count, color = '#2dd4bf') {
    if (count <= 0) return;
    ctx.save();
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const t = ((i / count) + phase) % 1;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /* =========================================================================
     SIM 5: Two Wires Resistance Comparison via Mass, Density & Resistivity
     ========================================================================= */
  function createSim5() {
    const canvas = document.getElementById('canvas-ex5');
    const mSlider = document.getElementById('ex5-m');
    const dSlider = document.getElementById('ex5-d');
    const rhoSlider = document.getElementById('ex5-rho');
    const resetBtn = document.getElementById('ex5-reset');

    const mVal = document.getElementById('ex5-m-val');
    const dVal = document.getElementById('ex5-d-val');
    const rhoVal = document.getElementById('ex5-rho-val');
    const rArea = document.getElementById('ex5-r-area');
    const rRatio = document.getElementById('ex5-r-ratio');

    const state = { m: 0.5, d: 1.5, rho: 2.0, phase: 0 };

    function update() {
      mVal.textContent = `${state.m.toFixed(2)} (原題 1/2)`;
      dVal.textContent = `${state.d.toFixed(2)} (原題 3/2)`;
      rhoVal.textContent = `${state.rho.toFixed(2)} (原題 2/1)`;
      const res = P.calcExample5(state.m, state.d, 1, state.rho);
      rArea.textContent = `${res.areaRatio.toFixed(3)} : 1`;
      rRatio.textContent = `${res.rRatio.toFixed(2)} : 1`;
    }

    mSlider.addEventListener('input', () => { state.m = parseFloat(mSlider.value); update(); });
    dSlider.addEventListener('input', () => { state.d = parseFloat(dSlider.value); update(); });
    rhoSlider.addEventListener('input', () => { state.rho = parseFloat(rhoSlider.value); update(); });
    resetBtn.addEventListener('click', () => {
      state.m = 0.5; state.d = 1.5; state.rho = 2.0;
      mSlider.value = '0.5'; dSlider.value = '1.5'; rhoSlider.value = '2.0';
      update();
    });
    update();

    function step(dt) { state.phase = (state.phase + dt * 0.4) % 1; }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const compact = w < 520;
      ctx.fillStyle = '#0c1522';
      ctx.fillRect(0, 0, w, h);

      const res = P.calcExample5(state.m, state.d, 1, state.rho);
      const wx = compact ? 24 : 52;
      const ww = w - wx * 2;

      // Normalize wire heights visually based on areaRatio (A_A / A_B = m/(D*L))
      const hB = 54;
      const hA = Math.max(16, Math.min(82, hB * Math.sqrt(res.areaRatio)));

      const drawWireRow = (label, cy, wh, rhoFactor, color, isA) => {
        // Cylinder body
        const grad = ctx.createLinearGradient(0, cy - wh / 2, 0, cy + wh / 2);
        grad.addColorStop(0, isA ? 'rgba(249,115,22,0.45)' : 'rgba(56,189,248,0.45)');
        grad.addColorStop(0.5, isA ? 'rgba(249,115,22,0.16)' : 'rgba(56,189,248,0.16)');
        grad.addColorStop(1, isA ? 'rgba(249,115,22,0.45)' : 'rgba(56,189,248,0.45)');
        ctx.fillStyle = grad;
        drawRoundRect(ctx, wx, cy - wh / 2, ww, wh, 8);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Lattice scattering dots representing resistivity rho
        const scatterCount = Math.round(Math.min(36, 10 * rhoFactor));
        ctx.fillStyle = isA ? 'rgba(253,186,116,0.55)' : 'rgba(186,230,253,0.45)';
        for (let k = 0; k < scatterCount; k++) {
          const sx = wx + 18 + ((k * 73) % Math.max(40, ww - 36));
          const sy = cy - wh * 0.34 + (((k * 37) % 100) / 100) * wh * 0.68;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Animated drift charges (faster when resistance is lower)
        const speedMul = isA ? Math.max(0.25, 1 / Math.sqrt(res.rRatio)) : 1;
        drawFlowDots(ctx, wx + 10, cy, wx + ww - 10, cy, (state.phase * speedMul) % 1, 6, '#5eead4');

        ctx.fillStyle = '#f8fafc';
        ctx.font = `700 ${compact ? 11.5 : 13}px "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText(label, wx, cy - wh / 2 - 10);
      };

      drawWireRow(`導線 A（等長 L，截面積 A_A = ${res.areaRatio.toFixed(2)} A_B，電阻率 ρ_A = ${state.rho.toFixed(1)} ρ_B）`, 92, hA, state.rho, '#fb923c', true);
      drawWireRow(`導線 B（基準：截面積 A_B、電阻率 ρ_B、長度 L）`, 204, hB, 1.0, '#38bdf8', false);

      // Summary banner
      ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
      drawRoundRect(ctx, wx, h - 46, ww, 34, 8);
      ctx.fill();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#5eead4';
      ctx.font = `700 ${compact ? 11.5 : 13}px "IBM Plex Mono", "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`R_A : R_B = (ρ_A/ρ_B)·(D_A/D_B)·(m_B/m_A) = ${res.rRatio.toFixed(2)} : 1`, w / 2, h - 25);
    }
    return { step, draw };
  }

  /* =========================================================================
     SIM 6: Two Parallel Wires of Same Material (V, E, R, I Ratios)
     ========================================================================= */
  function createSim6() {
    const canvas = document.getElementById('canvas-ex6');
    const rSlider = document.getElementById('ex6-r');
    const lSlider = document.getElementById('ex6-l');
    const resetBtn = document.getElementById('ex6-reset');

    const rVal = document.getElementById('ex6-r-val');
    const lVal = document.getElementById('ex6-l-val');
    const oV = document.getElementById('ex6-r-v');
    const oE = document.getElementById('ex6-r-e');
    const oR = document.getElementById('ex6-r-res');
    const oI = document.getElementById('ex6-r-i');

    const state = { rRatio: 0.5, lRatio: 2.0, phase: 0 };

    function fmtRatio(val) {
      if (Math.abs(val - 1) < 1e-6) return '1 : 1';
      if (val >= 1) return `${val.toFixed(2).replace(/\.00$/, '')} : 1`;
      return `1 : ${(1 / val).toFixed(2).replace(/\.00$/, '')}`;
    }

    function update() {
      rVal.textContent = fmtRatio(state.rRatio);
      lVal.textContent = fmtRatio(state.lRatio);
      const res = P.calcExample6(state.rRatio, state.lRatio);
      oV.textContent = fmtRatio(res.vRatio);
      oE.textContent = fmtRatio(res.eRatio);
      oR.textContent = fmtRatio(res.resRatio);
      oI.textContent = fmtRatio(res.iRatio);
    }

    rSlider.addEventListener('input', () => { state.rRatio = parseFloat(rSlider.value); update(); });
    lSlider.addEventListener('input', () => { state.lRatio = parseFloat(lSlider.value); update(); });
    resetBtn.addEventListener('click', () => {
      state.rRatio = 0.5; state.lRatio = 2.0;
      rSlider.value = '0.5'; lSlider.value = '2.0';
      update();
    });
    update();

    function step(dt) { state.phase = (state.phase + dt * 0.65) % 1; }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const compact = w < 520;
      ctx.fillStyle = '#0c1522';
      ctx.fillRect(0, 0, w, h);

      const res = P.calcExample6(state.rRatio, state.lRatio);
      const bx = compact ? 38 : 66;
      const rx = w - (compact ? 26 : 54);
      const y1 = 88;
      const y2 = 205;

      // Parallel bus wires & battery
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(bx, y1); ctx.lineTo(bx, y2);
      ctx.moveTo(rx, y1); ctx.lineTo(rx, y2);
      ctx.moveTo(bx, y1); ctx.lineTo(bx + 26, y1);
      ctx.moveTo(bx, y2); ctx.lineTo(bx + 26, y2);
      ctx.moveTo(rx, y1); ctx.lineTo(rx - 26, y1);
      ctx.moveTo(rx, y2); ctx.lineTo(rx - 26, y2);
      ctx.stroke();

      drawBattery(ctx, bx, (y1 + y2) * 0.5, false, 1, 'V');

      const maxWireW = rx - bx - 72;
      const maxL = Math.max(state.lRatio, 1);
      const w1 = maxWireW * (state.lRatio / maxL);
      const w2 = maxWireW * (1 / maxL);
      const maxR = Math.max(state.rRatio, 1);
      const t1 = Math.max(12, 42 * (state.rRatio / maxR));
      const t2 = Math.max(12, 42 * (1 / maxR));

      const drawBranch = (y, wireW, thick, label, eTag, iFlowCount, speedFactor, color) => {
        const xStart = bx + 36 + (maxWireW - wireW) * 0.5;
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(bx + 26, y); ctx.lineTo(xStart, y);
        ctx.moveTo(xStart + wireW, y); ctx.lineTo(rx - 26, y);
        ctx.stroke();

        ctx.fillStyle = color;
        drawRoundRect(ctx, xStart, y - thick / 2, wireW, thick, 6);
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Electric field arrow above wire
        drawArrow(ctx, xStart + 12, y - thick / 2 - 14, xStart + Math.min(wireW - 12, 65), y - thick / 2 - 14, '#fbbf24', 2, 6);
        ctx.fillStyle = '#fde68a';
        ctx.font = '600 11px "IBM Plex Mono", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(eTag, xStart + Math.min(wireW - 12, 70), y - thick / 2 - 10);

        drawFlowDots(ctx, xStart + 6, y, xStart + wireW - 6, y, (state.phase * speedFactor) % 1, iFlowCount, '#2dd4bf');

        ctx.fillStyle = '#e2e8f0';
        ctx.font = `700 ${compact ? 11 : 12}px "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(label, (bx + rx) * 0.5, y + thick / 2 + 18);
      };

      const i1Count = Math.max(2, Math.min(12, Math.round(4 * Math.min(2, res.iRatio))));
      const i2Count = Math.max(2, Math.min(12, Math.round(4 * Math.min(2.5, 1 / Math.max(0.1, res.iRatio)))));

      drawBranch(y1, w1, t1, `導線 1（較細長，R₁ : R₂ = ${fmtRatio(res.resRatio)}）`, `E₁ = V/L₁`, i1Count, 0.55, 'rgba(249,115,22,0.38)');
      drawBranch(y2, w2, t2, `導線 2（較粗短，I₁ : I₂ = ${fmtRatio(res.iRatio)}）`, `E₂ = V/L₂`, i2Count, 1.35, 'rgba(56,189,248,0.38)');

      ctx.fillStyle = '#5eead4';
      ctx.font = `700 ${compact ? 11 : 12.5}px "Noto Sans TC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('並聯必等壓 (V₁ = V₂) → 較短者電場較強 (E = V/L)、較粗短者電阻小故電流大', w / 2, h - 18);
    }
    return { step, draw };
  }

  /* =========================================================================
     SIM 7: Circuit Reduction Stepper for Example 7 (1) 5Ω & (2) 2Ω
     ========================================================================= */
  function createSim7() {
    const canvas = document.getElementById('canvas-ex7');
    const tab1 = document.getElementById('ex7-tab1');
    const tab2 = document.getElementById('ex7-tab2');
    const prevBtn = document.getElementById('ex7-prev');
    const nextBtn = document.getElementById('ex7-next');
    const eqCheck = document.getElementById('ex7-equipot');
    const stepText = document.getElementById('ex7-step-desc');

    const state = { circuit: 1, stepIdx: 0, showEquipot: true, phase: 0 };

    const DESCRIPTIONS = {
      1: [
        '原圖 (1)：a 到 b 分上下兩大支路；上支路為 4Ω 串聯「10Ω 並聯 (5Ω+10Ω)」，下支路為 10Ω。',
        '步驟 1：先合併內圈串聯 5Ω + 10Ω = 15Ω。',
        '步驟 2：再合併內圈並聯 10Ω // 15Ω = (10×15)/(10+15) = 6Ω，與 4Ω 串聯得上支路 10Ω。',
        '步驟 3：最後上下兩條 10Ω 並聯：R_ab = 10Ω // 10Ω = 5Ω！'
      ],
      2: [
        '原圖 (2)：開啟「等電位著色」可立刻看出左外導線全屬節點 a（紅）、右外導線全屬節點 b（藍）！',
        '步驟 1：3Ω 與 6Ω 兩端都接在 a 與中間點 c，故並聯得 R_ac = 3Ω // 6Ω = 2Ω。',
        '步驟 2：下支路為 2Ω + 1Ω = 3Ω；上外支路為 4Ω + 2Ω = 6Ω，兩者均跨接 a、b。',
        '步驟 3：兩支路並聯：R_ab = 3Ω // 6Ω = (3×6)/(3+6) = 2Ω！'
      ]
    };

    function syncUI() {
      tab1.classList.toggle('active-tab', state.circuit === 1);
      tab2.classList.toggle('active-tab', state.circuit === 2);
      stepText.textContent = DESCRIPTIONS[state.circuit][state.stepIdx];
      prevBtn.disabled = state.stepIdx === 0;
      nextBtn.disabled = state.stepIdx === 3;
    }

    tab1.addEventListener('click', () => { state.circuit = 1; state.stepIdx = 0; syncUI(); });
    tab2.addEventListener('click', () => { state.circuit = 2; state.stepIdx = 0; syncUI(); });
    prevBtn.addEventListener('click', () => { if (state.stepIdx > 0) { state.stepIdx--; syncUI(); } });
    nextBtn.addEventListener('click', () => { if (state.stepIdx < 3) { state.stepIdx++; syncUI(); } });
    eqCheck.addEventListener('change', () => { state.showEquipot = eqCheck.checked; });
    syncUI();

    function step(dt) { state.phase = (state.phase + dt * 0.5) % 1; }

    function drawNode(ctx, x, y, label, color) {
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      if (label) {
        ctx.fillStyle = '#fff';
        ctx.font = '700 13px "IBM Plex Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y - 12);
      }
    }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      ctx.fillStyle = '#0c1522';
      ctx.fillRect(0, 0, w, h);

      const colA = state.showEquipot ? '#f87171' : '#94a3b8';
      const colB = state.showEquipot ? '#60a5fa' : '#94a3b8';
      const colC = state.showEquipot ? '#fbbf24' : '#94a3b8';

      const cx = w * 0.5;
      const cy = h * 0.52;
      const span = Math.min(w * 0.38, 220);
      const ax = cx - span;
      const bx = cx + span;

      // Step progress badge
      ctx.fillStyle = 'rgba(99, 102, 241, 0.2)';
      drawRoundRect(ctx, 14, 12, 172, 28, 7);
      ctx.fill();
      ctx.fillStyle = '#c7d2fe';
      ctx.font = '700 12px "IBM Plex Mono", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`電路 (${state.circuit}) ｜ 步驟 ${state.stepIdx} / 3`, 24, 30);

      if (state.circuit === 1) {
        if (state.stepIdx === 3) {
          // Final 5 Ohm
          ctx.strokeStyle = colA; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(ax, cy); ctx.lineTo(cx - 55, cy); ctx.stroke();
          ctx.strokeStyle = colB;
          ctx.beginPath(); ctx.moveTo(cx + 55, cy); ctx.lineTo(bx, cy); ctx.stroke();
          drawResistor(ctx, cx - 55, cy, cx + 55, cy, 'R_ab = 5 Ω', '#10b981', -1);
          drawFlowDots(ctx, ax, cy, bx, cy, state.phase, 6);
        } else if (state.stepIdx === 2) {
          // Two parallel 10 Ohm branches
          const topY = cy - 48, botY = cy + 48;
          ctx.strokeStyle = colA; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(ax, cy); ctx.lineTo(ax + 36, cy);
          ctx.moveTo(ax + 36, topY); ctx.lineTo(ax + 36, botY);
          ctx.moveTo(ax + 36, topY); ctx.lineTo(cx - 60, topY);
          ctx.moveTo(ax + 36, botY); ctx.lineTo(cx - 60, botY); ctx.stroke();
          ctx.strokeStyle = colB;
          ctx.beginPath(); ctx.moveTo(cx + 60, topY); ctx.lineTo(bx - 36, topY);
          ctx.moveTo(cx + 60, botY); ctx.lineTo(bx - 36, botY);
          ctx.moveTo(bx - 36, topY); ctx.lineTo(bx - 36, botY);
          ctx.moveTo(bx - 36, cy); ctx.lineTo(bx, cy); ctx.stroke();
          drawResistor(ctx, cx - 60, topY, cx + 60, topY, '上支路 = 4 + 6 = 10 Ω', '#f59e0b', -1);
          drawResistor(ctx, cx - 60, botY, cx + 60, botY, '下支路 = 10 Ω', '#38bdf8', 1);
          drawFlowDots(ctx, ax + 36, topY, bx - 36, topY, state.phase, 4);
          drawFlowDots(ctx, ax + 36, botY, bx - 36, botY, state.phase, 4);
        } else {
          // Step 0 or Step 1
          const splitX = ax + 34;
          const joinX = bx - 34;
          const topY = cy - 42;
          const botY = cy + 68;
          const midLeft = splitX + (joinX - splitX) * 0.34;
          const innerTop = topY - 34;
          const innerBot = topY + 26;
          const innerRight = joinX - 20;

          ctx.strokeStyle = colA; ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(ax, cy); ctx.lineTo(splitX, cy);
          ctx.moveTo(splitX, topY); ctx.lineTo(splitX, botY);
          ctx.moveTo(splitX, botY); ctx.lineTo(cx - 48, botY);
          ctx.stroke();

          ctx.strokeStyle = colB;
          ctx.beginPath();
          ctx.moveTo(cx + 48, botY); ctx.lineTo(joinX, botY);
          ctx.moveTo(joinX, topY); ctx.lineTo(joinX, botY);
          ctx.moveTo(innerRight, topY); ctx.lineTo(joinX, topY);
          ctx.moveTo(joinX, cy); ctx.lineTo(bx, cy);
          ctx.stroke();

          // 4 Ohm resistor
          drawResistor(ctx, splitX, topY, midLeft, topY, '4Ω', '#38bdf8', -1);

          // Inner parallel box wires
          ctx.strokeStyle = colC;
          ctx.beginPath();
          ctx.moveTo(midLeft, innerTop); ctx.lineTo(midLeft, innerBot);
          ctx.stroke();
          ctx.strokeStyle = colB;
          ctx.beginPath();
          ctx.moveTo(innerRight, innerTop); ctx.lineTo(innerRight, innerBot);
          ctx.stroke();

          drawResistor(ctx, midLeft, innerTop, innerRight, innerTop, '10Ω', '#38bdf8', -1);
          if (state.stepIdx === 0) {
            const halfX = (midLeft + innerRight) * 0.5;
            drawResistor(ctx, midLeft, innerBot, halfX, innerBot, '5Ω', '#f97316', 1);
            drawResistor(ctx, halfX, innerBot, innerRight, innerBot, '10Ω', '#f97316', 1);
          } else {
            drawResistor(ctx, midLeft, innerBot, innerRight, innerBot, '5+10 = 15Ω', '#10b981', 1);
          }
          drawResistor(ctx, cx - 48, botY, cx + 48, botY, '10Ω', '#38bdf8', 1);
          drawNode(ctx, midLeft, topY, 'c', colC);
        }
      } else {
        // Circuit (2)
        if (state.stepIdx === 3) {
          ctx.strokeStyle = colA; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(ax, cy); ctx.lineTo(cx - 55, cy); ctx.stroke();
          ctx.strokeStyle = colB;
          ctx.beginPath(); ctx.moveTo(cx + 55, cy); ctx.lineTo(bx, cy); ctx.stroke();
          drawResistor(ctx, cx - 55, cy, cx + 55, cy, 'R_ab = 2 Ω', '#10b981', -1);
          drawFlowDots(ctx, ax, cy, bx, cy, state.phase, 6);
        } else if (state.stepIdx === 2) {
          const topY = cy - 48, botY = cy + 48;
          ctx.strokeStyle = colA; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(ax, cy); ctx.lineTo(ax + 36, cy);
          ctx.moveTo(ax + 36, topY); ctx.lineTo(ax + 36, botY);
          ctx.moveTo(ax + 36, topY); ctx.lineTo(cx - 60, topY);
          ctx.moveTo(ax + 36, botY); ctx.lineTo(cx - 60, botY); ctx.stroke();
          ctx.strokeStyle = colB;
          ctx.beginPath(); ctx.moveTo(cx + 60, topY); ctx.lineTo(bx - 36, topY);
          ctx.moveTo(cx + 60, botY); ctx.lineTo(bx - 36, botY);
          ctx.moveTo(bx - 36, topY); ctx.lineTo(bx - 36, botY);
          ctx.moveTo(bx - 36, cy); ctx.lineTo(bx, cy); ctx.stroke();
          drawResistor(ctx, cx - 60, topY, cx + 60, topY, '上支路 = 4 + 2 = 6 Ω', '#38bdf8', -1);
          drawResistor(ctx, cx - 60, botY, cx + 60, botY, '下支路 = 2 + 1 = 3 Ω', '#10b981', 1);
          drawFlowDots(ctx, ax + 36, topY, bx - 36, topY, state.phase, 3);
          drawFlowDots(ctx, ax + 36, botY, bx - 36, botY, state.phase, 6);
        } else {
          // Exact topology of PDF diagram (2)
          const leftX = cx - span * 0.72;
          const midX = cx - span * 0.05;
          const rightX = cx + span * 0.72;
          const topY = cy - 66;
          const midY = cy + 16;
          const termY = cy + 74;

          // Node a wire (red): bottom terminal a -> leftX -> topY -> midX
          ctx.strokeStyle = colA; ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(midX - 24, termY);
          ctx.lineTo(leftX, termY);
          ctx.lineTo(leftX, topY);
          ctx.lineTo(midX, topY);
          ctx.stroke();

          // Node b wire (blue): bottom terminal b -> rightX -> midY
          ctx.strokeStyle = colB; ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(midX + 24, termY);
          ctx.lineTo(rightX, termY);
          ctx.lineTo(rightX, midY);
          ctx.stroke();

          if (state.stepIdx === 0) {
            drawResistor(ctx, leftX, midY, midX, midY, '3Ω', '#f97316', 1);
            drawResistor(ctx, midX, topY, midX, midY, '6Ω', '#f97316', -1);
          } else {
            // Merged 3 || 6 = 2 Ohm between a (leftX) and c (midX)
            drawResistor(ctx, leftX, midY, midX, midY, '3//6 = 2Ω', '#10b981', 1);
          }
          drawResistor(ctx, midX, topY, rightX, topY, '4Ω', '#38bdf8', -1);
          drawResistor(ctx, rightX, topY, rightX, midY, '2Ω', '#38bdf8', 1);
          drawResistor(ctx, midX, midY, rightX, midY, '1Ω', '#38bdf8', 1);

          drawNode(ctx, midX - 24, termY, 'a', colA);
          drawNode(ctx, midX + 24, termY, 'b', colB);
          drawNode(ctx, midX, midY, 'c', colC);
          return; // Skip default a,b nodes at ends
        }
      }

      drawNode(ctx, ax, cy, 'a', colA);
      drawNode(ctx, bx, cy, 'b', colB);
    }

    return { step, draw };
  }

  /* =========================================================================
     SIM 8: Infinite r-r-r Ladder Network Self-Similarity & Convergence
     ========================================================================= */
  function createSim8() {
    const canvas = document.getElementById('canvas-ex8');
    const nSlider = document.getElementById('ex8-n');
    const rSlider = document.getElementById('ex8-r');
    const resetBtn = document.getElementById('ex8-reset');

    const nVal = document.getElementById('ex8-n-val');
    const rVal = document.getElementById('ex8-r-val');
    const oFin = document.getElementById('ex8-r-fin');
    const oExact = document.getElementById('ex8-r-exact');
    const oErr = document.getElementById('ex8-r-err');

    const state = { stages: 6, r: 10 };

    function update() {
      nVal.textContent = `${state.stages} 節有限網路`;
      rVal.textContent = `r = ${state.r} Ω`;
      const res = P.calcExample8(state.r, state.stages);
      oFin.textContent = `${res.finite.toFixed(4)} Ω`;
      oExact.textContent = `${res.exact.toFixed(4)} Ω`;
      oErr.textContent = `${(res.relError * 100).toFixed(4)} %`;
    }

    nSlider.addEventListener('input', () => { state.stages = parseInt(nSlider.value, 10); update(); });
    rSlider.addEventListener('input', () => { state.r = parseInt(rSlider.value, 10); update(); });
    resetBtn.addEventListener('click', () => {
      state.stages = 6; state.r = 10;
      nSlider.value = '6'; rSlider.value = '10';
      update();
    });
    update();

    function step() {}

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const compact = w < 540;
      ctx.fillStyle = '#0c1522';
      ctx.fillRect(0, 0, w, h);

      // Top: Infinite ladder schematic with self-similar cut box
      const topY = 48;
      const botY = 128;
      const startX = compact ? 28 : 48;
      const cellW = Math.min(compact ? 72 : 96, (w - startX * 2 - 40) / 3.2);

      // Terminals x, y
      ctx.fillStyle = '#fde68a';
      ctx.font = '700 13px "IBM Plex Mono", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('x', startX - 8, topY + 4);
      ctx.fillText('y', startX - 8, botY + 4);

      for (let i = 0; i < 3; i++) {
        const x1 = startX + i * cellW;
        const x2 = x1 + cellW;
        drawResistor(ctx, x1, topY, x2, topY, 'r', i === 0 ? '#f97316' : '#38bdf8', -1);
        drawResistor(ctx, x1, botY, x2, botY, 'r', i === 0 ? '#f97316' : '#38bdf8', 1);
        drawResistor(ctx, x2, topY, x2, botY, 'r', i === 0 ? '#f97316' : '#38bdf8', 1);
      }

      // Dashed infinity continuation
      const endX = startX + 3 * cellW;
      ctx.save();
      ctx.strokeStyle = '#94a3b8';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(endX, topY); ctx.lineTo(endX + 38, topY);
      ctx.moveTo(endX, botY); ctx.lineTo(endX + 38, botY);
      ctx.stroke();
      ctx.restore();

      // Self-similar dashed box around cells 2..infinity
      const cutX = startX + cellW;
      ctx.save();
      ctx.fillStyle = 'rgba(45, 212, 191, 0.10)';
      ctx.strokeStyle = '#2dd4bf';
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.8;
      drawRoundRect(ctx, cutX + 10, topY - 24, endX - cutX + 34, botY - topY + 48, 10);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#5eead4';
      ctx.font = '700 11.5px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('右側仍為相同無限網路：等效電阻 = R', cutX + (endX - cutX + 34) * 0.5 + 8, topY - 30);
      ctx.restore();

      // Label a, b
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 12px "IBM Plex Mono", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('a', cutX, topY - 12);
      ctx.fillText('b', cutX, botY + 20);

      // Bottom: Convergence plot R_N / r vs N
      const res = P.calcExample8(1, Math.max(state.stages, 8));
      const gx = 54, gy = 178, gw = w - 82, gh = h - gy - 34;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      drawRoundRect(ctx, gx - 10, gy - 12, gw + 20, gh + 32, 8);
      ctx.fill();

      const minY = 2.65, maxY = 3.05;
      const toX = (k) => gx + ((k - 1) / (res.history.length - 1)) * gw;
      const toY = (val) => gy + gh - ((val - minY) / (maxY - minY)) * gh;

      // Exact asymptote line (sqrt(3)+1)
      const exactY = toY(res.exact);
      ctx.save();
      ctx.strokeStyle = '#10b981';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(gx, exactY); ctx.lineTo(gx + gw, exactY); ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#34d399';
      ctx.font = '600 11px "IBM Plex Mono", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('極限 (√3+1)r ≈ 2.7321r', gx + gw - 4, exactY - 6);

      // Plot points
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      res.history.forEach((v, idx) => {
        const px = toX(idx + 1);
        const py = toY(v);
        if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();

      res.history.forEach((v, idx) => {
        const k = idx + 1;
        const px = toX(k);
        const py = toY(v);
        ctx.beginPath();
        ctx.arc(px, py, k === state.stages ? 5.5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = k === state.stages ? '#f97316' : '#38bdf8';
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 10px "IBM Plex Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`N=${k}`, px, gy + gh + 14);
      });
    }
    return { step, draw };
  }

  /* =========================================================================
     SIM 9: Bridge Circuit (A-B Open vs Closed Switch)
     ========================================================================= */
  function createSim9() {
    const canvas = document.getElementById('canvas-ex9');
    const swBtn = document.getElementById('ex9-switch');
    const rId = document.getElementById('ex9-r-id');
    const rVaVb = document.getElementById('ex9-r-vavb');
    const rIab = document.getElementById('ex9-r-iab');

    const state = { closed: false, phase: 0 };

    function update() {
      const res = P.calcExample9(30, 2, 3, 2, 6);
      swBtn.textContent = state.closed ? '🔌 目前：A、B 已相連（點擊改為斷開）' : '⚡ 目前：A、B 未相連（點擊接通 A、B）';
      swBtn.classList.toggle('active-tab', state.closed);
      if (!state.closed) {
        rId.textContent = `${res.open.iD.toFixed(2)} A`;
        rVaVb.textContent = `V_A=${res.open.vA.toFixed(1)}V, V_B=${res.open.vB.toFixed(1)}V`;
        rIab.textContent = `0.00 A（斷路）`;
      } else {
        rId.textContent = `${res.closed.iD.toFixed(2)} A`;
        rVaVb.textContent = `V_A = V_B = ${res.closed.vNode.toFixed(1)} V`;
        rIab.textContent = `${res.closed.iBtoA.toFixed(2)} A (B → A)`;
      }
    }

    swBtn.addEventListener('click', () => { state.closed = !state.closed; update(); });
    update();

    function step(dt) { state.phase = (state.phase + dt * 0.7) % 1; }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      ctx.fillStyle = '#0c1522';
      ctx.fillRect(0, 0, w, h);

      const res = P.calcExample9(30, 2, 3, 2, 6);
      const cx = w * 0.5;
      const span = Math.min(w * 0.34, 195);
      const px = cx - span;
      const qx = cx + span;
      const topY = 72;
      const botY = 176;
      const batY = 256;

      // Outer bus & battery
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px, topY); ctx.lineTo(px, batY); ctx.lineTo(cx - 10, batY);
      ctx.moveTo(cx + 10, batY); ctx.lineTo(qx, batY); ctx.lineTo(qx, topY);
      ctx.stroke();

      drawBattery(ctx, cx, batY, true, -1, '30 V（左正右負）');

      // Resistors (place labels inside loop so outer current tags never collide)
      drawResistor(ctx, px, topY, cx, topY, '2Ω', '#38bdf8', 1);
      drawResistor(ctx, cx, topY, qx, topY, '3Ω', '#38bdf8', 1);
      drawResistor(ctx, px, botY, cx, botY, '2Ω', '#38bdf8', -1);
      drawResistor(ctx, cx, botY, qx, botY, '6Ω', '#38bdf8', -1);

      // Node D highlight
      const dx = px + 26;
      ctx.beginPath(); ctx.arc(dx, topY, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#f97316'; ctx.fill();
      ctx.fillStyle = '#fdba74';
      ctx.font = '700 12px "IBM Plex Mono", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('D', dx, topY - 12);

      // Nodes P, Q, A, B
      const drawTag = (x, y, txt, ox, oy, col = '#f8fafc') => {
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = col; ctx.fill();
        ctx.fillStyle = col;
        ctx.font = '700 12px "IBM Plex Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(txt, x + ox, y + oy);
      };
      drawTag(px, (topY + botY) * 0.5, 'P (30V)', -30, 4, '#fca5a5');
      drawTag(qx, (topY + botY) * 0.5, 'Q (0V)', 28, 4, '#93c5fd');
      drawTag(cx, topY, state.closed ? 'A (20V)' : 'A (18V)', 0, -14, '#fde68a');
      drawTag(cx, botY, state.closed ? 'B (20V)' : 'B (22.5V)', 0, 22, '#fde68a');

      // A-B connecting wire / switch
      if (state.closed) {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(cx, botY); ctx.stroke();
        drawFlowDots(ctx, cx, botY, cx, topY, state.phase * 0.8, 3, '#34d399');
        drawArrow(ctx, cx + 14, botY - 24, cx + 14, topY + 24, '#34d399', 2, 7);
        ctx.fillStyle = '#5eead4';
        ctx.font = '700 11px "IBM Plex Mono", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('1.67A (B→A)', cx + 22, (topY + botY) * 0.5 + 4);
      } else {
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(cx, topY + 8); ctx.lineTo(cx, botY - 8); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 11px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('（A、B 未接通）', cx, (topY + botY) * 0.5 + 4);
      }

      // Animated branch currents
      const iTL = state.closed ? res.closed.iD : res.open.iD;
      const iTR = state.closed ? res.closed.iTopR : res.open.iD;
      const iBL = state.closed ? res.closed.iBotL : res.open.iBot;
      const iBR = state.closed ? res.closed.iBotR : res.open.iBot;

      drawFlowDots(ctx, px, topY, cx, topY, (state.phase * iTL * 0.18) % 1, 3, '#fb923c');
      drawFlowDots(ctx, cx, topY, qx, topY, (state.phase * iTR * 0.18) % 1, 3, '#2dd4bf');
      drawFlowDots(ctx, px, botY, cx, botY, (state.phase * iBL * 0.18) % 1, 3, '#2dd4bf');
      drawFlowDots(ctx, cx, botY, qx, botY, (state.phase * iBR * 0.18) % 1, 3, '#2dd4bf');

      // Branch current tags
      ctx.fillStyle = '#fdba74';
      ctx.font = '700 12px "IBM Plex Mono", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`I_D = ${iTL.toFixed(2)} A →`, (px + cx) * 0.5, topY - 26);
      ctx.fillStyle = '#5eead4';
      ctx.fillText(`${iTR.toFixed(2)} A →`, (cx + qx) * 0.5, topY - 26);
      ctx.fillText(`${iBL.toFixed(2)} A →`, (px + cx) * 0.5, botY + 32);
      ctx.fillText(`${iBR.toFixed(2)} A →`, (cx + qx) * 0.5, botY + 32);
    }
    return { step, draw };
  }

  /* =========================================================================
     SIM 10: Dynamic Circuit Response as R3 Decreases (Options A-E Live)
     ========================================================================= */
  function createSim10() {
    const canvas = document.getElementById('canvas-ex10');
    const r3Slider = document.getElementById('ex10-r3');
    const decBtn = document.getElementById('ex10-dec');
    const resetBtn = document.getElementById('ex10-reset');
    const r3Val = document.getElementById('ex10-r3-val');

    const base = P.calcExample10(12, 2, 6, 6);
    const state = { r3: 6.0, phase: 0 };

    function trendTag(curr, ref) {
      const diff = curr - ref;
      if (Math.abs(diff) < 1e-4) return '— (基準)';
      return diff > 0 ? '↑ 增加' : '↓ 減少';
    }

    function updateReadouts() {
      r3Val.textContent = `${state.r3.toFixed(1)} Ω (基準 6.0 Ω)`;
      const c = P.calcExample10(12, 2, 6, state.r3);
      document.getElementById('ex10-r-vab').textContent = `${c.vAb.toFixed(2)} V ${trendTag(c.vAb, base.vAb)}`;
      document.getElementById('ex10-r-p').textContent = `${c.pSource.toFixed(1)} W ${trendTag(c.pSource, base.pSource)}`;
      document.getElementById('ex10-r-i1').textContent = `${c.i1.toFixed(2)} A ${trendTag(c.i1, base.i1)}`;
      document.getElementById('ex10-r-i2').textContent = `${c.i2.toFixed(2)} A ${trendTag(c.i2, base.i2)}`;
      document.getElementById('ex10-r-i3').textContent = `${c.i3.toFixed(2)} A ${trendTag(c.i3, base.i3)}`;
    }

    r3Slider.addEventListener('input', () => { state.r3 = parseFloat(r3Slider.value); updateReadouts(); });
    decBtn.addEventListener('click', () => {
      state.r3 = 2.0; r3Slider.value = '2.0'; updateReadouts();
    });
    resetBtn.addEventListener('click', () => {
      state.r3 = 6.0; r3Slider.value = '6.0'; updateReadouts();
    });
    updateReadouts();

    function step(dt) { state.phase = (state.phase + dt * 0.6) % 1; }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const compact = w < 540;
      ctx.fillStyle = '#0c1522';
      ctx.fillRect(0, 0, w, h);

      const c = P.calcExample10(12, 2, 6, state.r3);
      const leftX = compact ? 52 : 68;
      const bX = compact ? w * 0.56 : w * 0.36;
      const r3X = compact ? w * 0.84 : w * 0.52;
      const topY = 58;
      const botY = 232;

      // Circuit wires matching PDF diagram (a -- R1 -- b, b -- (R2 || R3) -- c, source between a and c)
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(leftX, topY); ctx.lineTo(leftX, (topY + botY) * 0.5 - 10);
      ctx.moveTo(leftX, (topY + botY) * 0.5 + 10); ctx.lineTo(leftX, botY); ctx.lineTo(r3X, botY);
      ctx.moveTo(bX, topY); ctx.lineTo(r3X, topY);
      ctx.stroke();

      drawBattery(ctx, leftX, (topY + botY) * 0.5, false, 1, 'ε=12V');
      drawResistor(ctx, leftX, topY, bX, topY, 'R₁=2Ω', '#38bdf8', -1);
      drawResistor(ctx, bX, topY, bX, botY, 'R₂=6Ω', '#10b981', 1);
      drawResistor(ctx, r3X, topY, r3X, botY, `R₃=${state.r3.toFixed(1)}Ω`, '#f97316', -1);

      // Animated flows
      drawFlowDots(ctx, leftX, topY, bX, topY, (state.phase * c.i1 * 0.25) % 1, 3, '#38bdf8');
      drawFlowDots(ctx, bX, topY, bX, botY, (state.phase * c.i2 * 0.35) % 1, 3, '#34d399');
      drawFlowDots(ctx, r3X, topY, r3X, botY, (state.phase * c.i3 * 0.25) % 1, 4, '#fb923c');

      ctx.fillStyle = '#fde68a';
      ctx.font = '700 12px "IBM Plex Mono", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('a', leftX - 14, topY + 4);
      ctx.fillText('b', bX, topY - 12);
      ctx.fillText('c', (bX + r3X) * 0.5, botY + 18);

      // Right Live Options Comparison Panel (desktop/tablet)
      if (!compact) {
        const px = Math.round(w * 0.6);
        const pw = w - px - 18;
        ctx.fillStyle = 'rgba(23, 35, 54, 0.92)';
        drawRoundRect(ctx, px, 22, pw, h - 44, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(100, 140, 185, 0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 13px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('當 R₃ 減小時，五選項實測對照', px + 14, 46);

        const items = [
          { opt: '(A) V_ab', val: c.vAb, ref: base.vAb, unit: 'V', expectDown: true },
          { opt: '(B) 電源功率 P', val: c.pSource, ref: base.pSource, unit: 'W', expectDown: true },
          { opt: '(C) 電流 I₁', val: c.i1, ref: base.i1, unit: 'A', expectDown: true },
          { opt: '(D) 電流 I₂ ★', val: c.i2, ref: base.i2, unit: 'A', expectDown: true },
          { opt: '(E) 電流 I₃', val: c.i3, ref: base.i3, unit: 'A', expectDown: true }
        ];

        items.forEach((it, idx) => {
          const y = 78 + idx * 42;
          const isDown = it.val < it.ref - 1e-4;
          const isUp = it.val > it.ref + 1e-4;
          const isD = idx === 3;

          ctx.fillStyle = isD ? 'rgba(16, 185, 129, 0.18)' : 'rgba(30, 41, 59, 0.7)';
          drawRoundRect(ctx, px + 12, y - 16, pw - 24, 34, 7);
          ctx.fill();
          if (isD) {
            ctx.strokeStyle = '#10b981'; ctx.lineWidth = 1.4; ctx.stroke();
          }

          ctx.fillStyle = isD ? '#5eead4' : '#e2e8f0';
          ctx.font = '700 12px "Noto Sans TC", sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(it.opt, px + 22, y + 5);

          ctx.textAlign = 'right';
          ctx.font = '700 12px "IBM Plex Mono", sans-serif';
          ctx.fillStyle = isDown ? '#34d399' : (isUp ? '#f87171' : '#94a3b8');
          const arrow = isDown ? '↓減少' : (isUp ? '↑增加' : '基準');
          ctx.fillText(`${it.val.toFixed(2)} ${it.unit} (${arrow})`, px + pw - 20, y + 5);
        });
      }
    }
    return { step, draw };
  }

  /* =========================================================================
     SIM 11: Escalator Force Diagram & Extra Motor Current
     ========================================================================= */
  function createSim11() {
    const canvas = document.getElementById('canvas-ex11');
    const riderBtn = document.getElementById('ex11-rider');
    const mSlider = document.getElementById('ex11-m');
    const angSlider = document.getElementById('ex11-ang');
    const resetBtn = document.getElementById('ex11-reset');

    const mVal = document.getElementById('ex11-m-val');
    const angVal = document.getElementById('ex11-ang-val');
    const rVy = document.getElementById('ex11-r-vy');
    const rDp = document.getElementById('ex11-r-dp');
    const rDi = document.getElementById('ex11-r-di');

    const state = { hasRider: true, mass: 55, angle: 30, pos: 0.35 };

    function update() {
      mVal.textContent = `${state.mass} kg`;
      angVal.textContent = `${state.angle}°`;
      riderBtn.textContent = state.hasRider ? '🧍 顧客已在扶梯上（點擊讓顧客離開）' : '空載運轉中（點擊讓顧客站上扶梯）';
      riderBtn.classList.toggle('active-tab', state.hasRider);
      const effMass = state.hasRider ? state.mass : 0;
      const res = P.calcExample11(effMass, 10, 0.4, state.angle, 220);
      rVy.textContent = `${res.vy.toFixed(2)} m/s`;
      rDp.textContent = `+${res.deltaP.toFixed(1)} W`;
      rDi.textContent = `+${res.deltaI.toFixed(2)} A`;
    }

    riderBtn.addEventListener('click', () => { state.hasRider = !state.hasRider; update(); });
    mSlider.addEventListener('input', () => { state.mass = parseInt(mSlider.value, 10); update(); });
    angSlider.addEventListener('input', () => { state.angle = parseInt(angSlider.value, 10); update(); });
    resetBtn.addEventListener('click', () => {
      state.hasRider = true; state.mass = 55; state.angle = 30;
      mSlider.value = '55'; angSlider.value = '30';
      update();
    });
    update();

    function step(dt) {
      state.pos = (state.pos + dt * 0.18) % 1;
    }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const compact = w < 520;
      ctx.fillStyle = '#0c1522';
      ctx.fillRect(0, 0, w, h);

      const rad = (state.angle * Math.PI) / 180;
      const x0 = compact ? 36 : 56;
      const y0 = h - 54;
      const len = compact ? w - 90 : Math.min(w * 0.56, 360);
      const x1 = x0 + len * Math.cos(rad);
      const y1 = y0 - len * Math.sin(rad);

      // Floor & horizontal reference
      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 + 16, y0); ctx.stroke();
      ctx.setLineDash([]);

      // Angle arc
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(x0, y0, 40, -rad, 0); ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = '700 12px "IBM Plex Mono", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`θ = ${state.angle}°`, x0 + 46, y0 - 8);

      // Escalator truss
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();

      // Moving escalator steps
      for (let i = 0; i < 8; i++) {
        const t = ((i / 8) + state.pos) % 1;
        const sx = x0 + t * (x1 - x0);
        const sy = y0 + t * (y1 - y0);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(sx - 10, sy); ctx.lineTo(sx + 10, sy); ctx.stroke();
      }

      // Customer + Free-Body Force Diagram!
      if (state.hasRider) {
        const t = 0.2 + state.pos * 0.62;
        const px = x0 + t * (x1 - x0);
        const py = y0 + t * (y1 - y0);

        // Simple person silhouette
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.arc(px, py - 42, 8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(px, py - 34); ctx.lineTo(px, py - 14);
        ctx.moveTo(px, py - 14); ctx.lineTo(px - 6, py);
        ctx.moveTo(px, py - 14); ctx.lineTo(px + 6, py);
        ctx.stroke();

        // Force vectors at center of mass (px, py - 24)
        const cmY = py - 24;
        // Gravity mg downward
        drawArrow(ctx, px, cmY, px, cmY + 52, '#ef4444', 2.6, 8);
        ctx.fillStyle = '#fca5a5';
        ctx.font = '700 11.5px "IBM Plex Mono", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`mg=${state.mass * 10}N`, px + 8, cmY + 46);

        // Upward normal force N = mg (since constant velocity -> net force = 0!)
        drawArrow(ctx, px, cmY, px, cmY - 52, '#10b981', 2.6, 8);
        ctx.fillStyle = '#5eead4';
        ctx.fillText(`N=mg`, px + 8, cmY - 40);

        // Velocity vector along incline + vertical component vy
        const vx = Math.cos(rad) * 44;
        const vy = -Math.sin(rad) * 44;
        drawArrow(ctx, px + 14, py - 50, px + 14 + vx, py - 50 + vy, '#60a5fa', 2.2, 7);
        ctx.fillStyle = '#93c5fd';
        ctx.fillText(`v=0.4m/s`, px + 18 + vx, py - 50 + vy);
      }

      // Right Motor Power & Ammeter HUD (desktop/tablet)
      if (!compact) {
        const effM = state.hasRider ? state.mass : 0;
        const res = P.calcExample11(effM, 10, 0.4, state.angle, 220);
        const mx = Math.round(w * 0.65);
        const mw = w - mx - 18;
        ctx.fillStyle = 'rgba(23, 35, 54, 0.92)';
        drawRoundRect(ctx, mx, 24, mw, h - 48, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(100, 140, 185, 0.4)';
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 13px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('220V 馬達即時負載變化', mx + mw / 2, 48);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 11.5px "Noto Sans TC", sans-serif';
        ctx.fillText('額外機械功率 ΔP = mg·v·sinθ', mx + mw / 2, 82);
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 20px "IBM Plex Mono", sans-serif';
        ctx.fillText(`+${res.deltaP.toFixed(1)} W`, mx + mw / 2, 112);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 11.5px "Noto Sans TC", sans-serif';
        ctx.fillText('馬達電流增量 ΔI = ΔP / 220V', mx + mw / 2, 152);

        ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
        drawRoundRect(ctx, mx + 18, 166, mw - 36, 48, 9);
        ctx.fill();
        ctx.strokeStyle = '#10b981'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#5eead4';
        ctx.font = '700 22px "IBM Plex Mono", sans-serif';
        ctx.fillText(`+${res.deltaI.toFixed(2)} A`, mx + mw / 2, 198);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '500 11px "Noto Sans TC", sans-serif';
        ctx.fillText('等速上升合力為零，故 N = mg', mx + mw / 2, 244);
        ctx.fillText('（無須靜摩擦力，正向力作正功）', mx + mw / 2, 262);
      }
    }
    return { step, draw };
  }

  /* =========================================================================
     SIM 12: Dual-Battery + Resistor + Motor Energy Flow Loop
     ========================================================================= */
  function createSim12() {
    const canvas = document.getElementById('canvas-ex12');
    const e1Slider = document.getElementById('ex12-e1');
    const vrSlider = document.getElementById('ex12-vr');
    const resetBtn = document.getElementById('ex12-reset');

    const e1Val = document.getElementById('ex12-e1-val');
    const vrVal = document.getElementById('ex12-vr-val');
    const oI = document.getElementById('ex12-r-i');
    const oPm = document.getElementById('ex12-r-pm');
    const oP2 = document.getElementById('ex12-r-p2');
    const oPh = document.getElementById('ex12-r-ph');

    const state = { e1: 40, vR: 8, phase: 0, lift: 0 };

    function update() {
      e1Val.textContent = `${state.e1} V`;
      vrVal.textContent = `${state.vR.toFixed(1)} V`;
      const res = P.calcExample12(state.e1, 10, 1, 1, 4, state.vR, 2);
      oI.textContent = `${res.I.toFixed(2)} A (逆時針)`;
      oPm.textContent = `${res.pMotorMech.toFixed(1)} W`;
      oP2.textContent = `${res.pE2Chem.toFixed(1)} W`;
      oPh.textContent = `${res.pHeatTotal.toFixed(1)} W`;
    }

    e1Slider.addEventListener('input', () => { state.e1 = parseInt(e1Slider.value, 10); update(); });
    vrSlider.addEventListener('input', () => { state.vR = parseFloat(vrSlider.value); update(); });
    resetBtn.addEventListener('click', () => {
      state.e1 = 40; state.vR = 8;
      e1Slider.value = '40'; vrSlider.value = '8';
      update();
    });
    update();

    function step(dt) {
      const res = P.calcExample12(state.e1, 10, 1, 1, 4, state.vR, 2);
      state.phase = (state.phase + dt * Math.max(0.2, res.I * 0.25)) % 1;
      if (res.pMotorMech > 0) {
        state.lift = (state.lift + dt * 0.22) % 1;
      }
    }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const compact = w < 540;
      ctx.fillStyle = '#0c1522';
      ctx.fillRect(0, 0, w, h);

      const res = P.calcExample12(state.e1, 10, 1, 1, 4, state.vR, 2);

      // Left: Series loop matching PDF page 8 (e1 top left+, R left, e2 bottom left+, Motor right lifting weight)
      const lx = compact ? 52 : 66;
      const rx = compact ? w - 82 : Math.round(w * 0.44);
      const topY = 56;
      const botY = 200;
      const mx = (lx + rx) * 0.5;
      const my = (topY + botY) * 0.5;

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(lx, topY); ctx.lineTo(mx - 10, topY);
      ctx.moveTo(mx + 10, topY); ctx.lineTo(rx, topY); ctx.lineTo(rx, my - 22);
      ctx.moveTo(rx, my + 22); ctx.lineTo(rx, botY); ctx.lineTo(mx + 10, botY);
      ctx.moveTo(mx - 10, botY); ctx.lineTo(lx, botY);
      ctx.stroke();

      // Top discharging battery e1 (left positive, right negative -> CCW current!)
      drawBattery(ctx, mx, topY, true, -1, `ε₁=${state.e1}V (放電)`);
      // Bottom charging battery e2 (left positive -> CCW current enters + plate -> CHARGING!)
      drawBattery(ctx, mx, botY, true, -1, `ε₂=10V (充電)`);
      // Left resistor R=4 Ohm
      drawResistor(ctx, lx, topY, lx, botY, 'R=4Ω', '#38bdf8', -1);

      // Motor M on right + lifting load animation
      ctx.fillStyle = '#1e293b';
      drawRoundRect(ctx, rx - 22, my - 22, 44, 44, 10);
      ctx.fill();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = '#5eead4';
      ctx.font = '700 16px "IBM Plex Mono", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('M', rx, my + 6);

      // Pulley shaft & lifted weight
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(rx + 22, my); ctx.lineTo(rx + 46, my); ctx.stroke();
      const loadY = my + 64 - state.lift * 34;
      ctx.beginPath(); ctx.moveTo(rx + 40, my); ctx.lineTo(rx + 40, loadY); ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      drawRoundRect(ctx, rx + 28, loadY, 24, 18, 3);
      ctx.fill();

      // Counterclockwise current flow dots
      drawFlowDots(ctx, rx, topY, lx, topY, state.phase, 3, '#2dd4bf');
      drawFlowDots(ctx, lx, topY, lx, botY, state.phase, 3, '#2dd4bf');
      drawFlowDots(ctx, lx, botY, rx, botY, state.phase, 3, '#2dd4bf');

      ctx.fillStyle = '#5eead4';
      ctx.font = '700 11.5px "IBM Plex Mono", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`I = ${res.I.toFixed(1)} A（逆時針）`, mx, my + 4);

      // Bottom/Right Power Balance Bar (Energy Conservation Breakdown)
      const barX = compact ? 18 : Math.round(w * 0.56);
      const barW = compact ? w - 36 : w - barX - 18;
      const barY = compact ? 250 : 30;
      const barBoxH = compact ? 58 : h - 60;

      ctx.fillStyle = 'rgba(23, 35, 54, 0.92)';
      drawRoundRect(ctx, barX, barY, barW, barBoxH, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(100, 140, 185, 0.4)';
      ctx.stroke();

      if (!compact) {
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 13px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`能量守恆功率分配（總供電 ${res.pE1Supply.toFixed(1)} W）`, barX + 14, barY + 26);

        const total = Math.max(1, res.pE1Supply);
        const rows = [
          { label: '馬達對外作功 P_機械', val: Math.max(0, res.pMotorMech), col: '#10b981' },
          { label: '電池 ε₂ 充電化學能 P_化', val: res.pE2Chem, col: '#6366f1' },
          { label: '電阻 R 發熱 (I²R)', val: res.pHeatR, col: '#f97316' },
          { label: '馬達內阻發熱 (I²r_M)', val: res.pHeatM, col: '#fb923c' },
          { label: '兩電池內阻發熱 I²(r₁+r₂)', val: res.pHeatR1 + res.pHeatR2, col: '#ef4444' }
        ];

        rows.forEach((row, i) => {
          const ry = barY + 56 + i * 38;
          ctx.fillStyle = '#cbd5e1';
          ctx.font = '600 11.5px "Noto Sans TC", sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(row.label, barX + 14, ry);
          ctx.textAlign = 'right';
          ctx.font = '700 11.5px "IBM Plex Mono", sans-serif';
          ctx.fillStyle = '#f8fafc';
          ctx.fillText(`${row.val.toFixed(1)} W`, barX + barW - 14, ry);

          const bw = barW - 28;
          ctx.fillStyle = 'rgba(148,163,184,0.16)';
          drawRoundRect(ctx, barX + 14, ry + 6, bw, 11, 5);
          ctx.fill();
          const fw = Math.min(bw, (row.val / total) * bw);
          if (fw > 2) {
            ctx.fillStyle = row.col;
            drawRoundRect(ctx, barX + 14, ry + 6, fw, 11, 5);
            ctx.fill();
          }
        });
      } else {
        ctx.fillStyle = '#5eead4';
        ctx.font = '700 11px "IBM Plex Mono", "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`供電 ${res.pE1Supply.toFixed(0)}W = 馬達 ${res.pMotorMech.toFixed(0)}W + 充電 ${res.pE2Chem.toFixed(0)}W + 總熱 ${res.pHeatTotal.toFixed(0)}W`, w / 2, barY + 34);
      }
    }
    return { step, draw };
  }

  global.Ch13_23Simulations = {
    createSim5, createSim6, createSim7, createSim8,
    createSim9, createSim10, createSim11, createSim12
  };
}(window));
