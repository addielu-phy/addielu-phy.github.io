(() => {
  'use strict';

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const statusEl = document.querySelector('#status');
  const hotspotToggle = document.querySelector('#toggle-hotspots');

  let active = null;
  let rafId = 0;

  function stop() {
    if (!active) return;
    cancelAnimationFrame(rafId);
    active.setAttribute('aria-pressed', 'false');
    canvas.remove();
    active = null;
  }

  function resizeCanvas(button) {
    const rect = button.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.max(2, Math.ceil(rect.width * scale));
    canvas.height = Math.max(2, Math.ceil(rect.height * scale));
  }

  function toggle(button) {
    if (active === button) {
      stop();
      return;
    }
    stop();
    if (!ctx || !window.OpticsMotion) return;

    active = button;
    resizeCanvas(button);
    const { model, variant } = button.dataset;
    const still = reduce.matches;
    const cycleMs = Number(button.dataset.cycle) || 5600;
    const start = performance.now();

    button.setAttribute('aria-pressed', 'true');
    if (statusEl) {
      statusEl.textContent = '正在播放動態概念圖：' + (button.getAttribute('aria-label') || '');
    }
    canvas.style.opacity = '0';
    button.append(canvas);

    const frame = (now) => {
      if (active !== button) return;
      const elapsed = now - start;
      const fadeIn = Math.min(1, elapsed / 180);
      canvas.style.opacity = still ? '1' : String(fadeIn);
      const t = still ? 0.56 : ((elapsed % cycleMs) / cycleMs);
      window.OpticsMotion.draw(ctx, canvas.width, canvas.height, model, variant, t, elapsed / 1000);
      if (!still) {
        rafId = requestAnimationFrame(frame);
      }
    };
    rafId = requestAnimationFrame(frame);
  }

  const article = document.querySelector('article');
  if (article) {
    article.addEventListener('click', (event) => {
      const figure = event.target.closest('.figure');
      if (figure) toggle(figure);
    });
  }

  if (hotspotToggle) {
    hotspotToggle.addEventListener('click', () => {
      const next = !document.body.classList.contains('show-hotspots');
      document.body.classList.toggle('show-hotspots', next);
      hotspotToggle.setAttribute('aria-pressed', String(next));
      hotspotToggle.textContent = next ? '隱藏互動圖框' : '標示互動圖框';
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') stop();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  window.addEventListener('resize', () => {
    if (active) resizeCanvas(active);
  });
  window.addEventListener('beforeprint', () => {
    stop();
    for (const page of document.querySelectorAll('.paper')) {
      page.loading = 'eager';
    }
  });
})();
