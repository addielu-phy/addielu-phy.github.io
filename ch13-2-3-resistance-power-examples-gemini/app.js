/**
 * Chapter 13-2 & 13-3 Main UI Controller
 * Author: 盧政良 | Version Tag: Gemini 版
 */
(function () {
  'use strict';

  const simRegistry = {};
  let simsReady = false;

  function renderMath() {
    if (typeof window.renderMathInElement === 'function') {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false,
        strict: 'ignore'
      });
    }
  }

  function initSimulations() {
    if (simsReady || !window.Ch13_23Simulations) return;
    const S = window.Ch13_23Simulations;
    simRegistry['sol-ex5'] = S.createSim5();
    simRegistry['sol-ex6'] = S.createSim6();
    simRegistry['sol-ex7'] = S.createSim7();
    simRegistry['sol-ex8'] = S.createSim8();
    simRegistry['sol-ex9'] = S.createSim9();
    simRegistry['sol-ex10'] = S.createSim10();
    simRegistry['sol-ex11'] = S.createSim11();
    simRegistry['sol-ex12'] = S.createSim12();
    simsReady = true;
  }

  function setPanelState(btn, panel, open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    const lbl = btn.querySelector('.btn-label');
    if (lbl) lbl.textContent = open ? '隱藏詳解' : '顯示詳解';
    if (open) {
      panel.removeAttribute('hidden');
      initSimulations();
      const sim = simRegistry[panel.id];
      if (sim) requestAnimationFrame(() => sim.draw());
    } else {
      panel.setAttribute('hidden', '');
    }
    updateToggleAll();
  }

  function updateToggleAll() {
    const btn = document.getElementById('btn-toggle-all');
    if (!btn) return;
    const panels = Array.from(document.querySelectorAll('.solution-panel'));
    const allOpen = panels.length > 0 && panels.every((p) => !p.hasAttribute('hidden'));
    btn.textContent = allOpen ? '全部隱藏詳解' : '全部展開詳解';
    btn.setAttribute('aria-pressed', allOpen ? 'true' : 'false');
  }

  function setupToggles() {
    const buttons = document.querySelectorAll('.btn-toggle-solution');
    buttons.forEach((btn) => {
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;
      btn.addEventListener('click', () => {
        const isOpen = btn.getAttribute('aria-expanded') === 'true';
        setPanelState(btn, panel, !isOpen);
      });
    });

    const toggleAllBtn = document.getElementById('btn-toggle-all');
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', () => {
        const panels = Array.from(document.querySelectorAll('.solution-panel'));
        const allOpen = panels.every((p) => !p.hasAttribute('hidden'));
        buttons.forEach((btn) => {
          const panel = document.getElementById(btn.getAttribute('aria-controls'));
          if (panel) setPanelState(btn, panel, !allOpen);
        });
      });
    }
  }

  function setupTheme() {
    const btn = document.getElementById('btn-theme');
    if (!btn) return;
    if (localStorage.getItem('ch13-23-theme') === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      btn.textContent = '☀ 亮色模式';
    }
    btn.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('ch13-23-theme', 'light');
        btn.textContent = '🌙 深色模式';
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('ch13-23-theme', 'dark');
        btn.textContent = '☀ 亮色模式';
      }
    });
  }

  function startLoop() {
    let last = performance.now();
    function tick(ts) {
      const dt = Math.min(0.05, Math.max(0.001, (ts - last) / 1000));
      last = ts;
      if (simsReady) {
        Object.keys(simRegistry).forEach((id) => {
          const el = document.getElementById(id);
          if (el && !el.hasAttribute('hidden')) {
            simRegistry[id].step(dt);
            simRegistry[id].draw();
          }
        });
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderMath();
    setupToggles();
    setupTheme();
    startLoop();
  });
  window.addEventListener('load', renderMath);
}());
