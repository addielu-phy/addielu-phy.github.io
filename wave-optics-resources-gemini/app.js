/* ==========================================================================
   物理光學（波動光學）教學資源脈絡庫（Gemini 版）— 互動主程式 (app.js)
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.WAVE_OPTICS_DATA;
  if (!DATA) return;

  const CAT_LABELS = Object.fromEntries(DATA.categories.map((c) => [c.id, c.label]));
  const LANG_LABELS = Object.fromEntries(DATA.languages.map((l) => [l.id, l.label]));
  const STAGE_MAP = Object.fromEntries(DATA.stages.map((s) => [s.id, s]));
  const RES_MAP = Object.fromEntries(DATA.resources.map((r) => [r.id, r]));

  const appState = {
    activeStage: 1,
    search: '',
    category: 'all',
    stageFilter: 'all',
    langFilter: 'all',
    levelFilter: 'all',
    viewMode: 'grouped', // 'grouped' | 'flat'
  };

  let opticsLab = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderMath(el) {
    if (typeof window.renderMathInElement === 'function' && el) {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
        ],
        throwOnError: false,
      });
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ---------------- KPI Strip ---------------- */
  function renderKPIs() {
    const total = DATA.resources.length;
    const countCat = (id) => DATA.resources.filter((r) => r.category === id).length;
    const kpis = [
      { num: total, label: '收錄資源總數' },
      { num: countCat('github'), label: 'GitHub 開源專案' },
      { num: countCat('sim'), label: '互動動畫與模擬' },
      { num: countCat('lesson'), label: '教案與開放講義' },
      { num: countCat('assessment'), label: '線上評量與題庫' },
      { num: countCat('apg') + countCat('lab'), label: 'APG 整合＋實作' },
    ];
    const strip = document.getElementById('kpi-strip');
    if (!strip) return;
    strip.innerHTML = kpis
      .map(
        (k) => `
      <div class="kpi-card">
        <span class="kpi-num">${k.num}</span>
        <span class="kpi-label">${escapeHtml(k.label)}</span>
      </div>`
      )
      .join('');
  }

  /* ---------------- 6-Stage Curriculum Pathway ---------------- */
  function renderPathwayTabs() {
    const container = document.getElementById('pathway-tabs');
    if (!container) return;
    container.innerHTML = DATA.stages
      .map((st) => {
        const count = DATA.resources.filter((r) => r.stages.includes(st.id)).length;
        const active = st.id === appState.activeStage;
        return `
          <button type="button" class="stage-tab ${active ? 'active' : ''}" data-stage="${st.id}" aria-pressed="${active}">
            <span class="stage-code">STAGE ${st.code}</span>
            <span class="stage-tab-title">${escapeHtml(st.title)}</span>
            <span class="stage-tab-count">對應 ${count} 項資源</span>
          </button>
        `;
      })
      .join('');

    container.querySelectorAll('.stage-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.activeStage = parseInt(btn.dataset.stage, 10);
        renderPathwayTabs();
        renderStageDetail();
      });
    });
  }

  function renderStageDetail() {
    const st = STAGE_MAP[appState.activeStage];
    const panel = document.getElementById('stage-detail');
    if (!st || !panel) return;

    const pairingRoles = [
      { key: 'lesson', label: '① 教案／講義' },
      { key: 'sim', label: '② 互動動畫' },
      { key: 'assessment', label: '③ 線上評量' },
      { key: 'github', label: '④ 開源延伸' },
    ];

    const pairingHtml = pairingRoles
      .map((role) => {
        const res = RES_MAP[st.recommendedIds[role.key]];
        if (!res) return '';
        return `
          <a class="pairing-card" href="${escapeHtml(res.url)}" target="_blank" rel="noopener">
            <span class="pairing-role">${role.label}</span>
            <span class="pairing-name">${escapeHtml(res.title)}</span>
            <span class="pairing-go">開啟資源 ↗</span>
          </a>
        `;
      })
      .join('');

    panel.innerHTML = `
      <div class="stage-detail-head">
        <div>
          <h3>階段 ${st.code}｜${escapeHtml(st.title)}</h3>
          <p class="stage-detail-subtitle">${escapeHtml(st.subtitle)}</p>
        </div>
        <div class="stage-detail-actions">
          <button type="button" class="btn-secondary" id="btn-stage-filter">篩選本階段全部資源 ↓</button>
          <button type="button" class="btn-primary" id="btn-stage-lab">開啟對應互動模擬</button>
        </div>
      </div>

      <div class="stage-grid">
        <div>
          <p class="stage-summary">${escapeHtml(st.summary)}</p>
          <div class="formula-list">
            ${st.formulas.map((f) => `<div class="formula-pill">$$${f}$$</div>`).join('')}
          </div>
          <div class="stage-box misconception-box">
            <h4>常見迷思概念提醒（PER 教學注意）</h4>
            <ul>${st.misconceptions.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}</ul>
          </div>
        </div>
        <div>
          <div class="stage-box">
            <h4>建議課堂教學脈絡（引發 → 探索 → 建構 → 評量）</h4>
            <ol>${st.flow.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
          </div>
        </div>
      </div>

      <div class="pairing-strip" aria-label="本階段四維核心資源配對">
        ${pairingHtml}
      </div>
    `;

    renderMath(panel);

    const btnFilter = document.getElementById('btn-stage-filter');
    if (btnFilter) {
      btnFilter.addEventListener('click', () => {
        appState.stageFilter = String(st.id);
        const sel = document.getElementById('filter-stage');
        if (sel) sel.value = appState.stageFilter;
        renderDirectory();
        document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' });
      });
    }

    const btnLab = document.getElementById('btn-stage-lab');
    if (btnLab) {
      btnLab.addEventListener('click', () => {
        if (opticsLab) opticsLab.setMode(st.labMode || 'double-slit');
        document.getElementById('interactive-lab')?.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  /* ---------------- Filterable Directory ---------------- */
  function initFilters() {
    const catWrap = document.getElementById('cat-pills');
    if (catWrap) {
      catWrap.innerHTML = DATA.categories
        .map((c) => {
          const cnt = c.id === 'all' ? DATA.resources.length : DATA.resources.filter((r) => r.category === c.id).length;
          return `<button type="button" class="cat-pill ${c.id === appState.category ? 'active' : ''}" data-cat="${c.id}" aria-pressed="${c.id === appState.category}">${escapeHtml(c.label)} (${cnt})</button>`;
        })
        .join('');

      catWrap.querySelectorAll('.cat-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          appState.category = btn.dataset.cat;
          catWrap.querySelectorAll('.cat-pill').forEach((b) => {
            const on = b.dataset.cat === appState.category;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', String(on));
          });
          renderDirectory();
        });
      });
    }

    const stageSel = document.getElementById('filter-stage');
    if (stageSel) {
      stageSel.innerHTML =
        `<option value="all">全部教學階段（01–06）</option>` +
        DATA.stages.map((s) => `<option value="${s.id}">階段 ${s.code}｜${escapeHtml(s.title)}</option>`).join('');
      stageSel.addEventListener('change', () => {
        appState.stageFilter = stageSel.value;
        renderDirectory();
      });
    }

    const langSel = document.getElementById('filter-lang');
    if (langSel) {
      langSel.innerHTML = DATA.languages
        .map((l) => `<option value="${l.id}">${escapeHtml(l.label)}</option>`)
        .join('');
      langSel.addEventListener('change', () => {
        appState.langFilter = langSel.value;
        renderDirectory();
      });
    }

    const levelSel = document.getElementById('filter-level');
    if (levelSel) {
      levelSel.innerHTML = DATA.levels
        .map((lv) => `<option value="${lv.id}">${escapeHtml(lv.label)}</option>`)
        .join('');
      levelSel.addEventListener('change', () => {
        appState.levelFilter = levelSel.value;
        renderDirectory();
      });
    }

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        appState.search = searchInput.value.trim().toLowerCase();
        renderDirectory();
      });
    }

    document.getElementById('btn-view-grouped')?.addEventListener('click', () => {
      appState.viewMode = 'grouped';
      updateViewButtons();
      renderDirectory();
    });

    document.getElementById('btn-view-flat')?.addEventListener('click', () => {
      appState.viewMode = 'flat';
      updateViewButtons();
      renderDirectory();
    });

    document.getElementById('btn-reset-filters')?.addEventListener('click', () => {
      appState.search = '';
      appState.category = 'all';
      appState.stageFilter = 'all';
      appState.langFilter = 'all';
      appState.levelFilter = 'all';
      if (searchInput) searchInput.value = '';
      if (stageSel) stageSel.value = 'all';
      if (langSel) langSel.value = 'all';
      if (levelSel) levelSel.value = 'all';
      catWrap?.querySelectorAll('.cat-pill').forEach((b) => {
        const on = b.dataset.cat === 'all';
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderDirectory();
    });

    document.getElementById('btn-copy-md')?.addEventListener('click', copyFilteredMarkdown);
    document.getElementById('btn-export-json')?.addEventListener('click', downloadFilteredJson);
  }

  function updateViewButtons() {
    const g = document.getElementById('btn-view-grouped');
    const f = document.getElementById('btn-view-flat');
    if (g) g.classList.toggle('active', appState.viewMode === 'grouped');
    if (f) f.classList.toggle('active', appState.viewMode === 'flat');
  }

  function getFilteredResources() {
    return DATA.resources.filter((r) => {
      if (appState.category !== 'all' && r.category !== appState.category) return false;
      if (appState.stageFilter !== 'all' && !r.stages.includes(parseInt(appState.stageFilter, 10))) return false;
      if (appState.langFilter !== 'all' && r.lang !== appState.langFilter) return false;
      if (appState.levelFilter !== 'all' && r.level !== appState.levelFilter) return false;
      if (appState.search) {
        const hay = [r.title, r.platform, r.desc, r.tip, r.tech || '', ...(r.tags || [])].join(' ').toLowerCase();
        if (!hay.includes(appState.search)) return false;
      }
      return true;
    });
  }

  function renderCard(r) {
    const catLabel = CAT_LABELS[r.category] || r.category;
    const langLabel = LANG_LABELS[r.lang] || r.lang;
    const stageStr = r.stages.map((n) => `S${String(n).padStart(2, '0')}`).join(' · ');
    const starsBadge =
      typeof r.stars === 'number'
        ? `<span class="badge badge-stars">★ ${r.stars.toLocaleString('en-US')}</span>`
        : '';
    const techNote = r.tech ? ` · ${escapeHtml(r.tech)}` : '';

    return `
      <article class="resource-card" id="res-${escapeHtml(r.id)}">
        <div class="card-badges">
          <span class="badge badge-${escapeHtml(r.category)}">${escapeHtml(catLabel)}</span>
          <span class="badge badge-lang">${escapeHtml(langLabel)}</span>
          ${starsBadge}
        </div>
        <h3 class="card-title">${escapeHtml(r.title)}</h3>
        <p class="card-platform">${escapeHtml(r.platform)}${techNote}</p>
        <p class="card-desc">${escapeHtml(r.desc)}</p>
        <p class="card-tip"><strong>教學切入：</strong>${escapeHtml(r.tip)}</p>
        <div class="card-tags">
          ${(r.tags || []).map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`).join('')}
        </div>
        <div class="card-footer">
          <div class="card-links">
            <a class="btn-link-primary" href="${escapeHtml(r.url)}" target="_blank" rel="noopener">前往資源 ↗</a>
            ${
              r.secondaryUrl
                ? `<a class="btn-link-secondary" href="${escapeHtml(r.secondaryUrl)}" target="_blank" rel="noopener">${escapeHtml(r.secondaryLabel || '延伸連結')} ↗</a>`
                : ''
            }
          </div>
          <span class="stage-mini-tags" title="對應教學脈絡階段">${stageStr}</span>
        </div>
      </article>
    `;
  }

  function renderDirectory() {
    const list = getFilteredResources();
    const statusEl = document.getElementById('result-status');
    const outEl = document.getElementById('directory-results');
    if (!outEl) return;

    if (statusEl) {
      statusEl.textContent = `顯示 ${list.length} / ${DATA.resources.length} 項已查核資源`;
    }

    if (list.length === 0) {
      outEl.innerHTML = `
        <div class="empty-state">
          <h3>沒有符合目前條件的資源</h3>
          <p>請嘗試縮短關鍵字，或點選上方「重設篩選」回到全部物理光學資源。</p>
        </div>
      `;
      return;
    }

    if (appState.viewMode === 'flat') {
      outEl.innerHTML = `<div class="resource-grid">${list.map(renderCard).join('')}</div>`;
      return;
    }

    // Grouped by primary curriculum stage (first stage in stages[] unless user filtered a specific stage)
    const targetStages =
      appState.stageFilter !== 'all'
        ? DATA.stages.filter((s) => String(s.id) === appState.stageFilter)
        : DATA.stages;

    const blocks = targetStages
      .map((st) => {
        const items =
          appState.stageFilter !== 'all'
            ? list
            : list.filter((r) => r.stages[0] === st.id);
        if (items.length === 0) return '';
        return `
          <div class="group-block">
            <h3 class="group-heading">
              <span class="group-code">STAGE ${st.code}</span>
              <span>${escapeHtml(st.title)}</span>
              <span class="group-count">${items.length} 項主要資源</span>
            </h3>
            <div class="resource-grid">${items.map(renderCard).join('')}</div>
          </div>
        `;
      })
      .filter(Boolean);

    outEl.innerHTML = blocks.join('');
  }

  /* ---------------- Export Helpers ---------------- */
  function copyFilteredMarkdown() {
    const list = getFilteredResources();
    const lines = [
      `# 物理光學（波動光學）教學資源清單（Gemini 版匯出）`,
      `共 ${list.length} 項資源｜來源：https://addielu-phy.github.io/wave-optics-resources-gemini/`,
      '',
    ];
    list.forEach((r, idx) => {
      const star = typeof r.stars === 'number' ? ` (★${r.stars})` : '';
      lines.push(`${idx + 1}. **[${CAT_LABELS[r.category]}] ${r.title}**${star}`);
      lines.push(`   - 連結：${r.url}`);
      if (r.secondaryUrl) lines.push(`   - 延伸：${r.secondaryLabel || '延伸連結'} (${r.secondaryUrl})`);
      lines.push(`   - 教學切入：${r.tip}`);
    });
    const text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(`已複製 ${list.length} 項資源 Markdown 清單！`));
    } else {
      showToast('瀏覽器不支援剪貼簿，請改用 JSON 匯出。');
    }
  }

  function downloadFilteredJson() {
    const list = getFilteredResources();
    const payload = {
      exportedAt: new Date().toISOString(),
      source: 'https://addielu-phy.github.io/wave-optics-resources-gemini/',
      curator: 'Gemini',
      count: list.length,
      resources: list,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'wave-optics-resources-gemini.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast(`已匯出 ${list.length} 項資源 JSON！`);
  }

  /* ---------------- Ready-to-Teach Bundles ---------------- */
  function renderBundles() {
    const grid = document.getElementById('bundle-grid');
    if (!grid) return;
    grid.innerHTML = DATA.bundles
      .map(
        (b) => `
      <article class="bundle-card">
        <span class="bundle-badge">${escapeHtml(b.badge)}</span>
        <h3>${escapeHtml(b.title)}</h3>
        <p class="bundle-audience">適用對象：${escapeHtml(b.audience)}</p>
        <p class="bundle-desc">${escapeHtml(b.desc)}</p>
        <ol class="bundle-steps">
          ${b.steps
            .map((st) => {
              const res = RES_MAP[st.refId];
              const linkHtml = res
                ? `<a href="${escapeHtml(res.url)}" target="_blank" rel="noopener">${escapeHtml(res.title)} ↗</a>`
                : '';
              return `
                <li class="bundle-step">
                  <div class="bundle-step-top">
                    <span class="bundle-step-label">${escapeHtml(st.label)}</span>
                  </div>
                  <div>${linkHtml}</div>
                  <p class="bundle-step-note">${escapeHtml(st.note)}</p>
                </li>
              `;
            })
            .join('')}
        </ol>
      </article>
    `
      )
      .join('');
  }

  /* ---------------- Theme Toggle ---------------- */
  function initThemeToggle() {
    const btn = document.getElementById('theme-toggle');
    const syncIcon = () => {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (btn) btn.textContent = dark ? '☀' : '☾';
    };
    syncIcon();
    btn?.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
      syncIcon();
      if (opticsLab) opticsLab.draw();
    });
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    renderKPIs();
    renderPathwayTabs();
    renderStageDetail();
    initFilters();
    updateViewButtons();
    renderDirectory();
    renderBundles();

    if (typeof window.WaveOpticsLab === 'function') {
      opticsLab = new window.WaveOpticsLab('optics-canvas', 'lab-controls', 'lab-readout');
      document.querySelectorAll('.lab-mode-btn').forEach((btn) => {
        btn.addEventListener('click', () => opticsLab.setMode(btn.dataset.mode));
      });
    }

    renderMath(document.body);
  });
})();
