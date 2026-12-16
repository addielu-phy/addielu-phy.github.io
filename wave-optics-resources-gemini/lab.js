/* ==========================================================================
   波動光學即時互動微實驗室 (lab.js)
   4 大模式：雙狹縫×繞射包絡、單狹縫繞射、薄膜干涉與半波損失、偏振與馬呂斯定律
   ========================================================================== */

(function () {
  'use strict';

  function wavelengthToRGB(nm) {
    let r = 0, g = 0, b = 0;
    if (nm >= 380 && nm < 440) {
      r = -(nm - 440) / (440 - 380);
      b = 1;
    } else if (nm >= 440 && nm < 490) {
      g = (nm - 440) / (490 - 440);
      b = 1;
    } else if (nm >= 490 && nm < 510) {
      g = 1;
      b = -(nm - 510) / (510 - 490);
    } else if (nm >= 510 && nm < 580) {
      r = (nm - 510) / (580 - 510);
      g = 1;
    } else if (nm >= 580 && nm < 645) {
      r = 1;
      g = -(nm - 645) / (645 - 580);
    } else if (nm >= 645 && nm <= 750) {
      r = 1;
    }
    let factor = 1;
    if (nm >= 380 && nm < 420) factor = 0.35 + 0.65 * (nm - 380) / (420 - 380);
    else if (nm > 700 && nm <= 750) factor = 0.35 + 0.65 * (750 - nm) / (750 - 700);
    const gamma = 0.8;
    const to255 = (c) => (c <= 0 ? 0 : Math.round(255 * Math.pow(c * factor, gamma)));
    return [to255(r), to255(g), to255(b)];
  }

  function sinc(x) {
    return Math.abs(x) < 1e-6 ? 1 : Math.sin(x) / x;
  }

  class WaveOpticsLab {
    constructor(canvasId, controlsId, readoutId) {
      this.canvas = document.getElementById(canvasId);
      this.controlsEl = document.getElementById(controlsId);
      this.readoutEl = document.getElementById(readoutId);
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.mode = 'double-slit';
      this.phaseAnim = 0;

      this.state = {
        // Double-slit
        dsLambda: 550, // nm
        dsD: 0.25,     // mm
        dsA: 0.05,     // mm
        dsL: 1.5,      // m
        dsN: 1.0,      // refractive index
        // Single-slit
        ssLambda: 632, // nm (He-Ne laser)
        ssA: 0.08,     // mm
        ssL: 1.5,      // m
        // Thin-film
        tfN1: 1.0,
        tfN2: 1.33,
        tfN3: 1.0,
        tfT: 250,      // nm
        tfLambda: 550, // nm
        // Polarization
        polThree: true,
        polTheta2: 45, // deg
        polTheta3: 90, // deg
      };

      if (this.canvas && this.ctx) {
        this.bindResize();
        this.setMode('double-slit');
      }
    }

    bindResize() {
      let timer = null;
      window.addEventListener('resize', () => {
        clearTimeout(timer);
        timer = setTimeout(() => this.draw(), 80);
      });
    }

    setMode(mode) {
      this.mode = mode;
      document.querySelectorAll('.lab-mode-btn').forEach((btn) => {
        const active = btn.dataset.mode === mode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      this.renderControls();
      this.draw();
    }

    renderControls() {
      const s = this.state;
      let html = '';

      if (this.mode === 'double-slit') {
        html = `
          <div class="control-row">
            <label class="control-label" for="ctrl-dsLambda"><span>光波長 λ</span><span class="control-val" id="val-dsLambda">${s.dsLambda} nm</span></label>
            <input id="ctrl-dsLambda" type="range" min="400" max="700" step="5" value="${s.dsLambda}">
          </div>
          <div class="control-row">
            <label class="control-label" for="ctrl-dsD"><span>雙狹縫中心距 d</span><span class="control-val" id="val-dsD">${s.dsD.toFixed(2)} mm</span></label>
            <input id="ctrl-dsD" type="range" min="0.10" max="0.60" step="0.01" value="${s.dsD}">
          </div>
          <div class="control-row">
            <label class="control-label" for="ctrl-dsA"><span>單縫寬度 a（繞射包絡）</span><span class="control-val" id="val-dsA">${s.dsA.toFixed(3)} mm</span></label>
            <input id="ctrl-dsA" type="range" min="0.010" max="0.150" step="0.005" value="${s.dsA}">
          </div>
          <div class="control-row">
            <label class="control-label" for="ctrl-dsL"><span>狹縫至屏幕距離 L</span><span class="control-val" id="val-dsL">${s.dsL.toFixed(1)} m</span></label>
            <input id="ctrl-dsL" type="range" min="0.5" max="3.0" step="0.1" value="${s.dsL}">
          </div>
          <div class="control-row">
            <label class="control-label" for="ctrl-dsN"><span>所在介質折射率 n</span><span class="control-val" id="val-dsN">${s.dsN.toFixed(2)}</span></label>
            <select id="ctrl-dsN">
              <option value="1.00" ${s.dsN === 1.0 ? 'selected' : ''}>空氣 (n = 1.00)</option>
              <option value="1.33" ${Math.abs(s.dsN - 1.33) < 0.01 ? 'selected' : ''}>清水 (n = 1.33)</option>
              <option value="1.50" ${Math.abs(s.dsN - 1.50) < 0.01 ? 'selected' : ''}>玻璃／甘油 (n = 1.50)</option>
            </select>
          </div>
          <p class="lab-note"><strong>觀察重點：</strong>虛線為單狹縫繞射包絡線。當 <code>d / a</code> 接近整數時，對應級次的雙狹縫亮紋會被單狹縫暗紋抵銷而消失（缺級 Missing Order）；切換至水介質時波長變短，條紋變密。</p>
        `;
      } else if (this.mode === 'single-slit') {
        html = `
          <div class="control-row">
            <label class="control-label" for="ctrl-ssLambda"><span>雷射波長 λ</span><span class="control-val" id="val-ssLambda">${s.ssLambda} nm</span></label>
            <input id="ctrl-ssLambda" type="range" min="400" max="700" step="2" value="${s.ssLambda}">
          </div>
          <div class="control-row">
            <label class="control-label" for="ctrl-ssA"><span>單狹縫寬度 a</span><span class="control-val" id="val-ssA">${s.ssA.toFixed(3)} mm</span></label>
            <input id="ctrl-ssA" type="range" min="0.030" max="0.220" step="0.005" value="${s.ssA}">
          </div>
          <div class="control-row">
            <label class="control-label" for="ctrl-ssL"><span>狹縫至屏幕距離 L</span><span class="control-val" id="val-ssL">${s.ssL.toFixed(1)} m</span></label>
            <input id="ctrl-ssL" type="range" min="0.5" max="3.0" step="0.1" value="${s.ssL}">
          </div>
          <p class="lab-note"><strong>觀察重點：</strong>將狹縫寬度 <code>a</code> 調窄，會看到中央亮帶反而變寬（<code>W₀ = 2Lλ / a</code>），且第一側亮紋峰值僅約中央亮紋的 <code>4.7%</code>，位置在 <code>1.4303 Lλ / a</code>（課本常近似為 <code>1.5</code>）。</p>
        `;
      } else if (this.mode === 'thin-film') {
        html = `
          <div class="control-row">
            <label class="control-label" for="ctrl-tfPreset"><span>經典薄膜組合預設</span><span class="control-val">n₁ / n₂ / n₃</span></label>
            <select id="ctrl-tfPreset">
              <option value="soap" ${s.tfN1 === 1.0 && Math.abs(s.tfN2 - 1.33) < 0.01 && s.tfN3 === 1.0 ? 'selected' : ''}>肥皂泡：空氣(1.00) / 水膜(1.33) / 空氣(1.00)（單次半波損失）</option>
              <option value="ar" ${s.tfN1 === 1.0 && Math.abs(s.tfN2 - 1.38) < 0.01 && Math.abs(s.tfN3 - 1.52) < 0.01 ? 'selected' : ''}>抗反射鍍膜：空氣(1.00) / MgF₂(1.38) / 玻璃(1.52)（雙次半波損失）</option>
              <option value="oil" ${s.tfN1 === 1.0 && Math.abs(s.tfN2 - 1.45) < 0.01 && Math.abs(s.tfN3 - 1.33) < 0.01 ? 'selected' : ''}>水面油膜：空氣(1.00) / 油(1.45) / 水(1.33)（單次半波損失）</option>
            </select>
          </div>
          <div class="control-row">
            <label class="control-label" for="ctrl-tfT"><span>薄膜厚度 t</span><span class="control-val" id="val-tfT">${s.tfT} nm</span></label>
            <input id="ctrl-tfT" type="range" min="10" max="700" step="5" value="${s.tfT}">
          </div>
          <div class="control-row">
            <label class="control-label" for="ctrl-tfLambda"><span>檢驗單色波長 λ</span><span class="control-val" id="val-tfLambda">${s.tfLambda} nm</span></label>
            <input id="ctrl-tfLambda" type="range" min="400" max="700" step="5" value="${s.tfLambda}">
          </div>
          <p class="lab-note"><strong>觀察重點：</strong>注意兩介面是否發生疏→密反射（半波損失 π）。試將抗反射鍍膜厚度調至 <code>t = λ / (4n₂) ≈ 100 nm</code>，可見 550 nm 綠光反射率降至 0%！</p>
        `;
      } else if (this.mode === 'polarization') {
        html = `
          <div class="control-row">
            <label class="control-label" for="ctrl-polMode"><span>偏振片組態</span><span class="control-val">${s.polThree ? '3 片偏振片' : '2 片偏振片'}</span></label>
            <select id="ctrl-polMode">
              <option value="three" ${s.polThree ? 'selected' : ''}>三片偏振片（P1 固定 0° → 中間 P2 → P3）</option>
              <option value="two" ${!s.polThree ? 'selected' : ''}>兩片偏振片（P1 固定 0° → 直接過 P3）</option>
            </select>
          </div>
          <div class="control-row" ${!s.polThree ? 'style="opacity:0.45;"' : ''}>
            <label class="control-label" for="ctrl-polTheta2"><span>中間偏振片 P2 角度 θ₂</span><span class="control-val" id="val-polTheta2">${s.polTheta2}°</span></label>
            <input id="ctrl-polTheta2" type="range" min="0" max="180" step="1" value="${s.polTheta2}" ${!s.polThree ? 'disabled' : ''}>
          </div>
          <div class="control-row">
            <label class="control-label" for="ctrl-polTheta3"><span>檢偏片 P3 角度 θ₃</span><span class="control-val" id="val-polTheta3">${s.polTheta3}°</span></label>
            <input id="ctrl-polTheta3" type="range" min="0" max="180" step="1" value="${s.polTheta3}">
          </div>
          <p class="lab-note"><strong>觀察重點：</strong>當 P1 = 0°、P3 = 90° 正交時，兩片透光率為 0%；但插入 45° 的中間偏振片 P2 後，出射光強度反而回升至 <code>I₀/8 = 12.5%</code>！</p>
        `;
      }

      this.controlsEl.innerHTML = html;
      this.bindControlEvents();
    }

    bindControlEvents() {
      const bindRange = (id, key, fmt) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', () => {
          this.state[key] = parseFloat(el.value);
          const valEl = document.getElementById(id.replace('ctrl-', 'val-'));
          if (valEl) valEl.textContent = fmt(this.state[key]);
          this.draw();
        });
      };

      if (this.mode === 'double-slit') {
        bindRange('ctrl-dsLambda', 'dsLambda', (v) => `${v} nm`);
        bindRange('ctrl-dsD', 'dsD', (v) => `${v.toFixed(2)} mm`);
        bindRange('ctrl-dsA', 'dsA', (v) => `${v.toFixed(3)} mm`);
        bindRange('ctrl-dsL', 'dsL', (v) => `${v.toFixed(1)} m`);
        const selN = document.getElementById('ctrl-dsN');
        if (selN) {
          selN.addEventListener('change', () => {
            this.state.dsN = parseFloat(selN.value);
            const valEl = document.getElementById('val-dsN');
            if (valEl) valEl.textContent = this.state.dsN.toFixed(2);
            this.draw();
          });
        }
      } else if (this.mode === 'single-slit') {
        bindRange('ctrl-ssLambda', 'ssLambda', (v) => `${v} nm`);
        bindRange('ctrl-ssA', 'ssA', (v) => `${v.toFixed(3)} mm`);
        bindRange('ctrl-ssL', 'ssL', (v) => `${v.toFixed(1)} m`);
      } else if (this.mode === 'thin-film') {
        bindRange('ctrl-tfT', 'tfT', (v) => `${v} nm`);
        bindRange('ctrl-tfLambda', 'tfLambda', (v) => `${v} nm`);
        const preset = document.getElementById('ctrl-tfPreset');
        if (preset) {
          preset.addEventListener('change', () => {
            if (preset.value === 'soap') {
              this.state.tfN1 = 1.0; this.state.tfN2 = 1.33; this.state.tfN3 = 1.0;
            } else if (preset.value === 'ar') {
              this.state.tfN1 = 1.0; this.state.tfN2 = 1.38; this.state.tfN3 = 1.52;
            } else {
              this.state.tfN1 = 1.0; this.state.tfN2 = 1.45; this.state.tfN3 = 1.33;
            }
            this.draw();
          });
        }
      } else if (this.mode === 'polarization') {
        bindRange('ctrl-polTheta2', 'polTheta2', (v) => `${v}°`);
        bindRange('ctrl-polTheta3', 'polTheta3', (v) => `${v}°`);
        const selPol = document.getElementById('ctrl-polMode');
        if (selPol) {
          selPol.addEventListener('change', () => {
            this.state.polThree = selPol.value === 'three';
            this.renderControls();
            this.draw();
          });
        }
      }
    }

    setupCanvas() {
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, Math.round(rect.width));
      const h = Math.max(260, Math.round(rect.height));
      if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    }

    draw() {
      const { w, h } = this.setupCanvas();
      const ctx = this.ctx;
      ctx.fillStyle = '#090f1d';
      ctx.fillRect(0, 0, w, h);

      if (this.mode === 'double-slit') this.drawDoubleSlit(ctx, w, h);
      else if (this.mode === 'single-slit') this.drawSingleSlit(ctx, w, h);
      else if (this.mode === 'thin-film') this.drawThinFilm(ctx, w, h);
      else if (this.mode === 'polarization') this.drawPolarization(ctx, w, h);
    }

    drawDoubleSlit(ctx, w, h) {
      const { dsLambda, dsD, dsA, dsL, dsN } = this.state;
      const lambdaMedM = (dsLambda * 1e-9) / dsN;
      const dM = dsD * 1e-3;
      const aM = Math.min(dsA, dsD * 0.95) * 1e-3;
      const yMaxMm = 25; // ±25 mm window
      const rgb = wavelengthToRGB(dsLambda);

      const padL = 48, padR = 20;
      const plotW = w - padL - padR;
      const fringeTop = 26, fringeH = 68;
      const graphTop = 122, graphBot = h - 38;
      const graphH = graphBot - graphTop;

      // Label
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 12px "Noto Sans TC", sans-serif';
      ctx.fillText('屏幕干涉條紋實況（含單狹縫繞射包絡調變）', padL, 18);

      // Fringe Strip
      for (let px = 0; px < plotW; px++) {
        const yMm = ((px / (plotW - 1)) * 2 - 1) * yMaxMm;
        const yM = yMm * 1e-3;
        const sinT = yM / Math.hypot(dsL, yM);
        const beta = (Math.PI * dM * sinT) / lambdaMedM;
        const alpha = (Math.PI * aM * sinT) / lambdaMedM;
        const env = Math.pow(sinc(alpha), 2);
        const I = Math.pow(Math.cos(beta), 2) * env;
        const vis = Math.pow(I, 0.55); // gentle visual gamma for visibility
        ctx.fillStyle = `rgb(${Math.round(rgb[0] * vis)}, ${Math.round(rgb[1] * vis)}, ${Math.round(rgb[2] * vis)})`;
        ctx.fillRect(padL + px, fringeTop, 1.5, fringeH);
      }
      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.strokeRect(padL, fringeTop, plotW, fringeH);

      // Axes for intensity curve
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillText('相對光強度 I / I₀（實線：雙縫干涉×包絡；虛線：單縫包絡）', padL, graphTop - 8);

      ctx.strokeStyle = 'rgba(148,163,184,0.22)';
      ctx.beginPath();
      ctx.moveTo(padL, graphBot);
      ctx.lineTo(padL + plotW, graphBot);
      ctx.moveTo(padL + plotW / 2, graphTop);
      ctx.lineTo(padL + plotW / 2, graphBot);
      ctx.stroke();

      // Tick marks
      for (let mm = -20; mm <= 20; mm += 5) {
        const x = padL + ((mm + yMaxMm) / (2 * yMaxMm)) * plotW;
        ctx.strokeStyle = 'rgba(148,163,184,0.16)';
        ctx.beginPath();
        ctx.moveTo(x, graphTop);
        ctx.lineTo(x, graphBot);
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        ctx.fillText(`${mm > 0 ? '+' : ''}${mm}mm`, x, graphBot + 16);
      }
      ctx.textAlign = 'left';

      // Envelope dashed curve
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let px = 0; px <= plotW; px += 2) {
        const yMm = ((px / plotW) * 2 - 1) * yMaxMm;
        const yM = yMm * 1e-3;
        const sinT = yM / Math.hypot(dsL, yM);
        const alpha = (Math.PI * aM * sinT) / lambdaMedM;
        const env = Math.pow(sinc(alpha), 2);
        const py = graphBot - env * graphH;
        if (px === 0) ctx.moveTo(padL + px, py);
        else ctx.lineTo(padL + px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Combined intensity curve
      ctx.strokeStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let px = 0; px <= plotW; px++) {
        const yMm = ((px / plotW) * 2 - 1) * yMaxMm;
        const yM = yMm * 1e-3;
        const sinT = yM / Math.hypot(dsL, yM);
        const beta = (Math.PI * dM * sinT) / lambdaMedM;
        const alpha = (Math.PI * aM * sinT) / lambdaMedM;
        const I = Math.pow(Math.cos(beta), 2) * Math.pow(sinc(alpha), 2);
        const py = graphBot - I * graphH;
        if (px === 0) ctx.moveTo(padL + px, py);
        else ctx.lineTo(padL + px, py);
      }
      ctx.stroke();

      // Readout
      const dyMm = ((dsL * lambdaMedM) / dM) * 1e3;
      const ratio = dsD / Math.min(dsA, dsD * 0.95);
      const nearestInt = Math.round(ratio);
      const missingText =
        Math.abs(ratio - nearestInt) < 0.08 && nearestInt >= 2
          ? `m = ±${nearestInt}（缺級！）`
          : `d/a = ${ratio.toFixed(2)}`;
      this.readoutEl.innerHTML = `
        <span>介質內波長 <strong>λₙ = ${(dsLambda / dsN).toFixed(1)} nm</strong></span>
        <span>相鄰亮紋間距 <strong>Δy = ${dyMm.toFixed(2)} mm</strong></span>
        <span>繞射包絡第一暗紋 <strong>y₁ = ${(((dsL * lambdaMedM) / aM) * 1e3).toFixed(2)} mm</strong></span>
        <span>缺級判別 <strong>${missingText}</strong></span>
      `;
    }

    drawSingleSlit(ctx, w, h) {
      const { ssLambda, ssA, ssL } = this.state;
      const lambdaM = ssLambda * 1e-9;
      const aM = ssA * 1e-3;
      const yMaxMm = 35;
      const rgb = wavelengthToRGB(ssLambda);

      const padL = 48, padR = 20;
      const plotW = w - padL - padR;
      const fringeTop = 26, fringeH = 68;
      const graphTop = 122, graphBot = h - 38;
      const graphH = graphBot - graphTop;

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 12px "Noto Sans TC", sans-serif';
      ctx.fillText('單狹縫夫朗和斐繞射條紋（含中央亮紋全寬與第 1、2 暗紋標示）', padL, 18);

      for (let px = 0; px < plotW; px++) {
        const yMm = ((px / (plotW - 1)) * 2 - 1) * yMaxMm;
        const yM = yMm * 1e-3;
        const sinT = yM / Math.hypot(ssL, yM);
        const alpha = (Math.PI * aM * sinT) / lambdaM;
        const I = Math.pow(sinc(alpha), 2);
        const vis = Math.pow(I, 0.45);
        ctx.fillStyle = `rgb(${Math.round(rgb[0] * vis)}, ${Math.round(rgb[1] * vis)}, ${Math.round(rgb[2] * vis)})`;
        ctx.fillRect(padL + px, fringeTop, 1.5, fringeH);
      }
      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.strokeRect(padL, fringeTop, plotW, fringeH);

      // Mark first dark fringes
      const y1Mm = ((ssL * lambdaM) / aM) * 1e3;
      const xDarkL = padL + ((-y1Mm + yMaxMm) / (2 * yMaxMm)) * plotW;
      const xDarkR = padL + ((y1Mm + yMaxMm) / (2 * yMaxMm)) * plotW;

      // Axes
      ctx.strokeStyle = 'rgba(148,163,184,0.22)';
      ctx.beginPath();
      ctx.moveTo(padL, graphBot);
      ctx.lineTo(padL + plotW, graphBot);
      ctx.moveTo(padL + plotW / 2, graphTop);
      ctx.lineTo(padL + plotW / 2, graphBot);
      ctx.stroke();

      // Highlight central maximum region
      if (y1Mm < yMaxMm) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.11)';
        ctx.fillRect(xDarkL, graphTop, xDarkR - xDarkL, graphH);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(xDarkL, fringeTop);
        ctx.lineTo(xDarkL, graphBot);
        ctx.moveTo(xDarkR, fringeTop);
        ctx.lineTo(xDarkR, graphBot);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#7dd3fc';
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`中央亮紋全寬 W₀ = ${(2 * y1Mm).toFixed(2)} mm`, (xDarkL + xDarkR) / 2, graphTop - 8);
        ctx.textAlign = 'left';
      }

      for (let mm = -30; mm <= 30; mm += 10) {
        const x = padL + ((mm + yMaxMm) / (2 * yMaxMm)) * plotW;
        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${mm > 0 ? '+' : ''}${mm}mm`, x, graphBot + 16);
      }
      ctx.textAlign = 'left';

      // Curve
      ctx.strokeStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let px = 0; px <= plotW; px++) {
        const yMm = ((px / plotW) * 2 - 1) * yMaxMm;
        const yM = yMm * 1e-3;
        const sinT = yM / Math.hypot(ssL, yM);
        const alpha = (Math.PI * aM * sinT) / lambdaM;
        const I = Math.pow(sinc(alpha), 2);
        const py = graphBot - I * graphH;
        if (px === 0) ctx.moveTo(padL + px, py);
        else ctx.lineTo(padL + px, py);
      }
      ctx.stroke();

      const theta1Deg = (Math.asin(Math.min(1, lambdaM / aM)) * 180) / Math.PI;
      this.readoutEl.innerHTML = `
        <span>第一暗紋位置 <strong>y₁ = ${y1Mm.toFixed(2)} mm</strong></span>
        <span>中央亮紋全寬 <strong>W₀ = ${(2 * y1Mm).toFixed(2)} mm</strong></span>
        <span>第一暗紋偏折角 <strong>θ₁ = ${theta1Deg.toFixed(2)}°</strong></span>
        <span>第一側亮紋精確峰 <strong>1.4303 y₁ = ${(1.4303 * y1Mm).toFixed(2)} mm</strong></span>
      `;
    }

    drawThinFilm(ctx, w, h) {
      const { tfN1, tfN2, tfN3, tfT, tfLambda } = this.state;
      const shift1 = tfN2 > tfN1; // half-wave loss at top interface
      const shift2 = tfN3 > tfN2; // half-wave loss at bottom interface
      const netHalfWave = shift1 !== shift2;

      // Left panel: 3-layer optical diagram
      const leftW = Math.min(300, w * 0.44);
      const yTop = 58, yMid1 = 132, yMid2 = 228, yBot = h - 26;

      // Layers
      ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.fillRect(16, yTop, leftW - 24, yMid1 - yTop);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.fillRect(16, yMid1, leftW - 24, yMid2 - yMid1);
      ctx.fillStyle = 'rgba(100, 116, 139, 0.30)';
      ctx.fillRect(16, yMid2, leftW - 24, yBot - yMid2);

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(16, yMid1); ctx.lineTo(leftW - 8, yMid1);
      ctx.moveTo(16, yMid2); ctx.lineTo(leftW - 8, yMid2);
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 12px "Noto Sans TC", sans-serif';
      ctx.fillText('三層介質反射與半波損失示意', 16, 24);
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(`n₁ = ${tfN1.toFixed(2)}`, 22, yTop + 18);
      ctx.fillText(`n₂ = ${tfN2.toFixed(2)}`, 22, yMid1 + 20);
      ctx.fillText(`t = ${tfT} nm`, 22, yMid1 + 36);
      ctx.fillText(`n₃ = ${tfN3.toFixed(2)}`, 22, yMid2 + 20);

      // Rays placed cleanly to the right of the layer labels
      const rgb = wavelengthToRGB(tfLambda);
      const rayCol = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
      const xIn = Math.max(106, leftW * 0.39);
      const xHit1 = xIn + 38;
      const xHit2 = xHit1 + 30;
      const xOut1 = xHit1 + 38;
      const xOut2 = xHit2 + 30;
      ctx.strokeStyle = rayCol;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(xIn, yTop + 8);
      ctx.lineTo(xHit1, yMid1);
      ctx.lineTo(xOut1, yTop + 8);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(xHit1, yMid1);
      ctx.lineTo(xHit2, yMid2);
      ctx.lineTo(xOut2, yMid1);
      ctx.lineTo(Math.min(leftW - 14, xOut2 + 34), yTop + 8);
      ctx.stroke();

      // Phase shift badges placed cleanly away from rays
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = shift1 ? '#fb923c' : '#4ade80';
      ctx.fillText(shift1 ? '反射1: +π' : '反射1: 0', 22, yMid1 - 10);
      ctx.fillStyle = shift2 ? '#fb923c' : '#4ade80';
      ctx.fillText(shift2 ? '反射2: +π' : '反射2: 0', xHit2 - 24, yMid2 + 18);

      // Right panel: Visible Spectrum Reflectance Curve
      const rx = leftW + 24;
      const rw = w - rx - 20;
      const rTop = 58, rBot = h - 54, rH = rBot - rTop;

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 12px "Noto Sans TC", sans-serif';
      ctx.fillText('可見光譜反射干涉增強率 R(λ)（380–750 nm）', rx, 24);

      // Spectral background bars weighted by R(λ)
      for (let px = 0; px < rw; px++) {
        const lam = 380 + (px / (rw - 1)) * 370;
        const dPhi = (4 * Math.PI * tfN2 * tfT) / lam + (netHalfWave ? Math.PI : 0);
        const R = Math.pow(Math.cos(dPhi / 2), 2);
        const c = wavelengthToRGB(lam);
        ctx.fillStyle = `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${(0.12 + 0.55 * R).toFixed(2)})`;
        ctx.fillRect(rx + px, rBot - R * rH, 1.5, R * rH);
      }

      // Curve outline
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let px = 0; px <= rw; px++) {
        const lam = 380 + (px / rw) * 370;
        const dPhi = (4 * Math.PI * tfN2 * tfT) / lam + (netHalfWave ? Math.PI : 0);
        const R = Math.pow(Math.cos(dPhi / 2), 2);
        const py = rBot - R * rH;
        if (px === 0) ctx.moveTo(rx + px, py);
        else ctx.lineTo(rx + px, py);
      }
      ctx.stroke();

      // Selected lambda marker
      const selX = rx + ((tfLambda - 380) / 370) * rw;
      const selPhi = (4 * Math.PI * tfN2 * tfT) / tfLambda + (netHalfWave ? Math.PI : 0);
      const selR = Math.pow(Math.cos(selPhi / 2), 2);
      const selY = rBot - selR * rH;
      ctx.strokeStyle = '#fde047';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(selX, rTop);
      ctx.lineTo(selX, rBot);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(selX, selY, 5, 0, Math.PI * 2);
      ctx.fill();

      // X ticks
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      for (let lam = 400; lam <= 700; lam += 50) {
        const tx = rx + ((lam - 380) / 370) * rw;
        ctx.fillText(`${lam}`, tx, rBot + 18);
      }
      ctx.textAlign = 'left';

      const status = selR > 0.8 ? '建設性干涉（亮／強反射）' : selR < 0.2 ? '破壞性干涉（暗／減反）' : '部分干涉';
      this.readoutEl.innerHTML = `
        <span>淨半波損失 <strong>${netHalfWave ? '1 次（+π）' : '0 或 2 次（同相）'}</strong></span>
        <span>幾何光程差 <strong>2n₂t = ${(2 * tfN2 * tfT).toFixed(0)} nm</strong></span>
        <span>在 λ = ${tfLambda} nm 相對反射強度 <strong>${(selR * 100).toFixed(1)}%</strong></span>
        <span>判定 <strong>${status}</strong></span>
      `;
    }

    drawPolarization(ctx, w, h) {
      const { polThree, polTheta2, polTheta3 } = this.state;
      const rad = (deg) => (deg * Math.PI) / 180;

      const I0 = 1.0;
      const I1 = 0.5;
      const I2 = polThree ? I1 * Math.pow(Math.cos(rad(polTheta2)), 2) : I1;
      const I3 = polThree
        ? I2 * Math.pow(Math.cos(rad(polTheta3 - polTheta2)), 2)
        : I1 * Math.pow(Math.cos(rad(polTheta3)), 2);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 12px "Noto Sans TC", sans-serif';
      ctx.fillText('偏振片透射軸與馬呂斯定律向量投影模擬（入射自然光 I₀ = 100%）', 20, 24);

      const cy = h * 0.52;
      const stages = polThree
        ? [
            { x: w * 0.14, title: '自然光 I₀', sub: '100.0%', type: 'unpol', amp: 1, ang: 0 },
            { x: w * 0.36, title: 'P1 (0°)', sub: `${(I1 * 100).toFixed(1)}%`, type: 'pol', amp: Math.sqrt(I1), ang: 0 },
            { x: w * 0.59, title: `P2 (${polTheta2}°)`, sub: `${(I2 * 100).toFixed(1)}%`, type: 'pol', amp: Math.sqrt(I2), ang: polTheta2 },
            { x: w * 0.83, title: `P3 (${polTheta3}°)`, sub: `${(I3 * 100).toFixed(1)}%`, type: 'pol', amp: Math.sqrt(I3), ang: polTheta3 },
          ]
        : [
            { x: w * 0.18, title: '自然光 I₀', sub: '100.0%', type: 'unpol', amp: 1, ang: 0 },
            { x: w * 0.48, title: 'P1 (0°)', sub: `${(I1 * 100).toFixed(1)}%`, type: 'pol', amp: Math.sqrt(I1), ang: 0 },
            { x: w * 0.80, title: `P3 (${polTheta3}°)`, sub: `${(I3 * 100).toFixed(1)}%`, type: 'pol', amp: Math.sqrt(I3), ang: polTheta3 },
          ];

      // Optical axis beam
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(stages[0].x, cy);
      ctx.lineTo(stages[stages.length - 1].x + 36, cy);
      ctx.stroke();

      const R = Math.min(54, w * 0.085);
      stages.forEach((st) => {
        // Circle housing
        ctx.fillStyle = st.type === 'unpol' ? 'rgba(250, 204, 21, 0.10)' : 'rgba(56, 189, 248, 0.12)';
        ctx.strokeStyle = st.type === 'unpol' ? '#facc15' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(st.x, cy, R, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (st.type === 'unpol') {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 1.6;
          for (let a = 0; a < 180; a += 30) {
            const dx = Math.sin(rad(a)) * R * 0.72;
            const dy = -Math.cos(rad(a)) * R * 0.72;
            ctx.beginPath();
            ctx.moveTo(st.x - dx, cy - dy);
            ctx.lineTo(st.x + dx, cy + dy);
            ctx.stroke();
          }
        } else {
          // Transmission axis dashed line
          const ax = Math.sin(rad(st.ang)) * R * 0.92;
          const ay = -Math.cos(rad(st.ang)) * R * 0.92;
          ctx.save();
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(st.x - ax, cy - ay);
          ctx.lineTo(st.x + ax, cy + ay);
          ctx.stroke();
          ctx.restore();

          // E-field transmitted amplitude vector
          const len = Math.max(2, st.amp * R * 1.15);
          const vx = Math.sin(rad(st.ang)) * len;
          const vy = -Math.cos(rad(st.ang)) * len;
          ctx.strokeStyle = st.amp > 0.03 ? '#38bdf8' : '#64748b';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(st.x - vx, cy - vy);
          ctx.lineTo(st.x + vx, cy + vy);
          ctx.stroke();
        }

        // Labels
        ctx.fillStyle = '#f1f5f9';
        ctx.font = '700 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(st.title, st.x, cy - R - 14);
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText(`I = ${st.sub}`, st.x, cy + R + 22);
      });
      ctx.textAlign = 'left';

      // Bottom Intensity Bar
      const barX = 24, barY = h - 34, barW = w - 48, barH = 12;
      ctx.fillStyle = 'rgba(148,163,184,0.18)';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(barX, barY, barW * (I3 / I0), barH);

      const formulaStr = polThree
        ? `½ · cos²(${polTheta2}°) · cos²(${Math.abs(polTheta3 - polTheta2)}°)`
        : `½ · cos²(${polTheta3}°)`;
      this.readoutEl.innerHTML = `
        <span>透射公式 <strong>I / I₀ = ${formulaStr}</strong></span>
        <span>最終出射光強度 <strong>${(I3 * 100).toFixed(2)}% I₀</strong></span>
        <span>相對第一片後透光率 <strong>${((I3 / I1) * 100).toFixed(2)}% I₁</strong></span>
      `;
    }
  }

  window.WaveOpticsLab = WaveOpticsLab;
})();
