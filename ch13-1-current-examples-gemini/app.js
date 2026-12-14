/**
 * Chapter 13-1 Main UI Controller
 * Manages reveal/hide explanation toggles, KaTeX scientific typesetting,
 * theme toggle, and efficient 60fps requestAnimationFrame loop for open simulations.
 * Author: 盧政良 | Version Tag: Gemini 版
 */
(function () {
  'use strict';

  const simRegistry = {};
  let simFactoryReady = false;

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
    if (simFactoryReady || !window.Ch13_1Simulations) return;
    simRegistry['sol-ex1'] = window.Ch13_1Simulations.createSim1();
    simRegistry['sol-ex2'] = window.Ch13_1Simulations.createSim2();
    simRegistry['sol-ex3'] = window.Ch13_1Simulations.createSim3();
    simRegistry['sol-ex4'] = window.Ch13_1Simulations.createSim4();
    simFactoryReady = true;
  }

  function setPanelState(btn, panel, open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    const textSpan = btn.querySelector('.btn-label');
    if (textSpan) {
      textSpan.textContent = open ? '隱藏詳解' : '顯示詳解';
    }
    if (open) {
      panel.removeAttribute('hidden');
      initSimulations();
      const sim = simRegistry[panel.id];
      if (sim) {
        requestAnimationFrame(() => sim.draw());
      }
    } else {
      panel.setAttribute('hidden', '');
    }
    updateToggleAllButton();
  }

  function updateToggleAllButton() {
    const toggleAllBtn = document.getElementById('btn-toggle-all');
    if (!toggleAllBtn) return;
    const panels = Array.from(document.querySelectorAll('.solution-panel'));
    const allOpen = panels.length > 0 && panels.every((p) => !p.hasAttribute('hidden'));
    toggleAllBtn.textContent = allOpen ? '全部隱藏詳解' : '全部展開詳解';
    toggleAllBtn.setAttribute('aria-pressed', allOpen ? 'true' : 'false');
  }

  function setupToggles() {
    const buttons = document.querySelectorAll('.btn-toggle-solution');
    buttons.forEach((btn) => {
      const targetId = btn.getAttribute('aria-controls');
      const panel = document.getElementById(targetId);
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

  function setupThemeToggle() {
    const themeBtn = document.getElementById('btn-theme');
    if (!themeBtn) return;
    const saved = localStorage.getItem('ch13-1-theme');
    if (saved === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      themeBtn.textContent = '☀ 亮色模式';
    }
    themeBtn.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('ch13-1-theme', 'light');
        themeBtn.textContent = '🌙 深色模式';
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('ch13-1-theme', 'dark');
        themeBtn.textContent = '☀ 亮色模式';
      }
    });
  }

  function startAnimationLoop() {
    let lastTs = performance.now();
    function tick(ts) {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      if (simFactoryReady) {
        Object.keys(simRegistry).forEach((panelId) => {
          const panel = document.getElementById(panelId);
          if (panel && !panel.hasAttribute('hidden')) {
            const sim = simRegistry[panelId];
            sim.step(dt);
            sim.draw();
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
    setupThemeToggle();
    startAnimationLoop();
  });

  // In case KaTeX deferred script finishes after DOMContentLoaded
  window.addEventListener('load', () => {
    renderMath();
  });
}());
