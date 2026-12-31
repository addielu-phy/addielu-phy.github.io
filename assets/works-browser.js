/* =========================================================
   作品頁多維度瀏覽（grok 製作，2026-12-31）
   資料：assets/works.js 的 WORKS、CATS ＋ assets/works-data.js 的 WORKS_META
   功能：關鍵字搜尋、六個維度下拉選單（可同時篩選）、原分類按鈕、
        卡片牆／分組／清單／統計四種呈現、結果數、清除篩選、
        篩選狀態寫入網址 query（可直接分享）
   ========================================================= */
(function () {
  'use strict';
  if (typeof WORKS === 'undefined') return;
  var META = (typeof WORKS_META !== 'undefined') ? WORKS_META : {};
  var CATS_ = (typeof CATS !== 'undefined') ? CATS : [];

  var DIMS = [
    { key: 'ai', label: 'AI 種類', order: ['GPT', 'Gemini', 'Grok', 'Claude', '小沐'] },
    { key: 'level', label: '學制', order: ['國中', '高中', '大學／師培', '教師研習／共備', '競賽'] },
    { key: 'grade', label: '內容年級', order: ['國一', '國二', '國三', '高一', '高二', '高三', '大一'] },
    { key: 'subject', label: '學科', order: ['物理', '理化', '自然', '生物', '地科', '數學', '英文', '國文', '公民', '歷史', 'AI／資訊科學', '跨領域'] },
    { key: 'topic', label: '主題', order: [] },
    { key: 'type', label: '類型', order: ['動態講義', '例題詳解', '互動模擬', '自學評量', '錯題詳解', '講義與複習', '探究教材', '遊戲化學習', '平台工具', '資源彙整', '簡報', '總目錄'] }
  ];
  var DIM_KEYS = DIMS.map(function (d) { return d.key; });
  var VIEWS = ['cards', 'group', 'list', 'stats'];
  var VIEW_LABEL = { cards: '卡片牆', group: '分組', list: '清單', stats: '統計' };
  var SORTS = [['default', '預設順序（新的在前）'], ['date-desc', '日期：新到舊'], ['date-asc', '日期：舊到新'], ['title', '標題']];
  var TAIL = ['未分類', '未標示'];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function vals(w, key) {
    var m = META[w.id];
    var v = m && m[key];
    if (!v || !v.length) return [key === 'ai' ? '未標示' : '未分類'];
    return v;
  }
  function dimOf(key) { return DIMS.filter(function (d) { return d.key === key; })[0]; }

  /* ---------- 狀態 ---------- */
  var state = { q: '', cat: '', view: 'cards', group: 'ai', sort: 'default' };
  DIM_KEYS.forEach(function (k) { state[k] = ''; });

  function readURL() {
    var p = new URL(location.href).searchParams;
    state.q = p.get('q') || '';
    var cat = p.get('cat') || '';
    state.cat = CATS_.indexOf(cat) >= 0 ? cat : '';
    DIM_KEYS.forEach(function (k) { state[k] = p.get(k) || ''; });
    var v = p.get('view');
    state.view = VIEWS.indexOf(v) >= 0 ? v : 'cards';
    var g = p.get('group');
    state.group = (DIM_KEYS.indexOf(g) >= 0 || g === 'cat') ? g : 'ai';
    var s = p.get('sort');
    state.sort = SORTS.some(function (x) { return x[0] === s; }) ? s : 'default';
  }
  function writeURL() {
    var u = new URL(location.href);
    var p = u.searchParams;
    ['q', 'cat'].concat(DIM_KEYS, ['view', 'group', 'sort']).forEach(function (k) { p.delete(k); });
    if (state.q) p.set('q', state.q);
    if (state.cat) p.set('cat', state.cat);
    DIM_KEYS.forEach(function (k) { if (state[k]) p.set(k, state[k]); });
    if (state.view !== 'cards') p.set('view', state.view);
    if (state.view === 'group') p.set('group', state.group);
    if (state.sort !== 'default') p.set('sort', state.sort);
    history.replaceState(null, '', u.pathname + (p.toString() ? '?' + p.toString() : '') + u.hash);
  }

  /* ---------- 篩選 ---------- */
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function haystack(w) {
    var parts = [w.title, w.desc, w.cat, (w.tags || []).join(' '), w.id];
    DIM_KEYS.forEach(function (k) { parts.push(vals(w, k).join(' ')); });
    return norm(parts.join(' '));
  }
  var HAY = {};
  WORKS.forEach(function (w) { HAY[w.id] = haystack(w); });

  function matches(w, skip) {
    if (state.cat && w.cat !== state.cat) return false;
    for (var i = 0; i < DIM_KEYS.length; i++) {
      var k = DIM_KEYS[i];
      if (k === skip || !state[k]) continue;
      if (vals(w, k).indexOf(state[k]) < 0) return false;
    }
    if (state.q) {
      var terms = norm(state.q).split(' ').filter(Boolean);
      for (var j = 0; j < terms.length; j++) if (HAY[w.id].indexOf(terms[j]) < 0) return false;
    }
    return true;
  }
  function filtered() {
    var list = WORKS.filter(function (w) { return matches(w); });
    if (state.sort === 'date-desc') list.sort(function (a, b) { return b.date.localeCompare(a.date); });
    if (state.sort === 'date-asc') list.sort(function (a, b) { return a.date.localeCompare(b.date); });
    if (state.sort === 'title') list.sort(function (a, b) { return a.title.localeCompare(b.title, 'zh-Hant'); });
    return list;
  }
  function activeCount() {
    var n = (state.q ? 1 : 0) + (state.cat ? 1 : 0);
    DIM_KEYS.forEach(function (k) { if (state[k]) n++; });
    return n;
  }

  /* ---------- 元件 ---------- */
  var root = document.getElementById('works-browser');
  if (!root) return;

  function catClass(cat) {
    var i = CATS_.indexOf(cat);
    return 'c' + (i >= 0 ? i : 0);
  }
  function badges(w) {
    var box = el('div', 'wb-badges');
    function add(text, cls, key, value) {
      var b = el('button', 'wb-badge ' + cls, text);
      b.type = 'button';
      b.title = '只看「' + value + '」';
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        state[key] = (state[key] === value) ? '' : value;
        render();
      });
      box.appendChild(b);
    }
    vals(w, 'ai').forEach(function (v) { if (v !== '未標示') add(v, 'ai', 'ai', v); });
    vals(w, 'level').forEach(function (v) { add(v, 'level', 'level', v); });
    vals(w, 'grade').forEach(function (v) { if (v !== '未分類') add(v, 'grade', 'grade', v); });
    vals(w, 'subject').forEach(function (v) { add(v, 'subject', 'subject', v); });
    vals(w, 'type').forEach(function (v) { add(v, v === '動態講義' ? 'type handout' : 'type', 'type', v); });
    return box;
  }
  function cardOf(w) {
    var card = el('article', 'card wb-card');
    var meta = el('div', 'meta');
    meta.appendChild(el('span', 'cat ' + catClass(w.cat), w.cat));
    meta.appendChild(el('span', 'date', w.date));
    card.appendChild(meta);
    var h3 = el('h3');
    var a = el('a', null, w.title);
    a.href = w.url; a.target = '_blank'; a.rel = 'noopener';
    h3.appendChild(a);
    card.appendChild(h3);
    card.appendChild(el('p', 'desc', w.desc));
    var tags = el('div', 'tags wb-tags');
    (w.tags || []).forEach(function (t) { tags.appendChild(el('span', 'tag', t)); });
    card.appendChild(tags);
    card.appendChild(badges(w));
    var links = el('div', 'links');
    var open = el('a', null, '開啟網站 →');
    open.href = w.url; open.target = '_blank'; open.rel = 'noopener';
    links.appendChild(open);
    if (w.repo) {
      var gh = el('a', null, 'GitHub');
      gh.href = w.repo; gh.target = '_blank'; gh.rel = 'noopener';
      links.appendChild(gh);
    }
    if (w.note) links.appendChild(el('span', 'wb-note', w.note));
    card.appendChild(links);
    return card;
  }

  function renderCards(list, box) {
    var grid = el('div', 'grid wb-grid');
    list.forEach(function (w) { grid.appendChild(cardOf(w)); });
    box.appendChild(grid);
  }

  function groupLabel(key) {
    if (key === 'cat') return '原分類';
    return dimOf(key).label;
  }
  function groupValues(w, key) { return key === 'cat' ? [w.cat] : vals(w, key); }
  function sortGroupKeys(keys, key, counts) {
    var order = key === 'cat' ? CATS_ : dimOf(key).order;
    return keys.sort(function (a, b) {
      var ta = TAIL.indexOf(a) >= 0, tb = TAIL.indexOf(b) >= 0;
      if (ta !== tb) return ta ? 1 : -1;
      var ia = order.indexOf(a), ib = order.indexOf(b);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      if (counts[b] !== counts[a]) return counts[b] - counts[a];
      return a.localeCompare(b, 'zh-Hant');
    });
  }
  function renderGroups(list, box) {
    var key = state.group;
    var groups = {}, counts = {};
    list.forEach(function (w) {
      groupValues(w, key).forEach(function (v) {
        (groups[v] = groups[v] || []).push(w);
        counts[v] = (counts[v] || 0) + 1;
      });
    });
    var keys = sortGroupKeys(Object.keys(groups), key, counts);
    var nav = el('nav', 'wb-groupnav');
    nav.setAttribute('aria-label', '跳到分組');
    keys.forEach(function (k, i) {
      var a = el('a', 'wb-chip', k);
      a.href = '#wb-g' + i;
      a.appendChild(el('span', 'n', String(counts[k])));
      nav.appendChild(a);
    });
    box.appendChild(nav);
    keys.forEach(function (k, i) {
      var sec = el('section', 'wb-group');
      sec.id = 'wb-g' + i;
      var head = el('div', 'wb-group-head');
      var h = el('h3', null, k);
      head.appendChild(h);
      head.appendChild(el('span', 'wb-group-n', counts[k] + ' 件'));
      if (key !== 'cat') {
        var only = el('button', 'wb-linkbtn', '只看這一組');
        only.type = 'button';
        only.addEventListener('click', function () { state[key] = k; render(); window.scrollTo({ top: root.offsetTop - 70, behavior: 'smooth' }); });
        head.appendChild(only);
      }
      sec.appendChild(head);
      renderCards(groups[k], sec);
      box.appendChild(sec);
    });
  }

  function renderList(list, box) {
    var wrap = el('div', 'wb-tablewrap');
    var t = el('table', 'wb-table');
    var thead = el('thead');
    var tr = el('tr');
    ['作品', 'AI 種類', '學制與年級', '學科與主題', '類型'].forEach(function (h) {
      var th = el('th', null, h); th.scope = 'col'; tr.appendChild(th);
    });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = el('tbody');
    list.forEach(function (w) {
      var r = el('tr');
      var td = el('td', 'wb-td-title');
      td.setAttribute('data-label', '作品');
      var a = el('a', null, w.title);
      a.href = w.url; a.target = '_blank'; a.rel = 'noopener';
      td.appendChild(a);
      td.appendChild(el('span', 'wb-td-desc', w.desc));
      var info = el('span', 'wb-td-info', w.cat + ' · ' + w.date + ' ');
      if (w.repo) {
        var gh = el('a', 'wb-td-gh', 'GitHub');
        gh.href = w.repo; gh.target = '_blank'; gh.rel = 'noopener';
        info.appendChild(gh);
      }
      td.appendChild(info);
      r.appendChild(td);
      var grades = vals(w, 'grade').filter(function (v) { return v !== '未分類'; });
      var level = vals(w, 'level').join('、') + (grades.length ? ' · ' + grades.join('、') : '');
      var cells = [
        ['AI 種類', vals(w, 'ai').join('、')],
        ['學制與年級', level],
        ['學科與主題', vals(w, 'subject').join('、') + '：' + vals(w, 'topic').join('、')],
        ['類型', vals(w, 'type').join('、')]
      ];
      cells.forEach(function (d) {
        var c = el('td');
        c.setAttribute('data-label', d[0]);
        c.appendChild(el('span', null, d[1]));
        if (d[0] === '類型' && vals(w, 'type').indexOf('動態講義') >= 0) c.classList.add('handout');
        r.appendChild(c);
      });
      tb.appendChild(r);
    });
    t.appendChild(tb);
    wrap.appendChild(t);
    box.appendChild(wrap);
  }

  function renderStats(list, box) {
    var grid = el('div', 'wb-stats');
    var dims = DIMS.map(function (d) { return d.key; }).concat(['cat']);
    dims.forEach(function (key) {
      var counts = {};
      list.forEach(function (w) { groupValues(w, key).forEach(function (v) { counts[v] = (counts[v] || 0) + 1; }); });
      var keys = sortGroupKeys(Object.keys(counts), key, counts);
      var max = Math.max.apply(null, keys.map(function (k) { return counts[k]; }).concat([1]));
      var panel = el('section', 'wb-stat');
      var h = el('h3', null, '依' + groupLabel(key));
      panel.appendChild(h);
      if (!keys.length) panel.appendChild(el('p', 'wb-empty-small', '沒有資料'));
      keys.forEach(function (k) {
        var row = el('button', 'wb-bar');
        row.type = 'button';
        row.title = '篩選「' + k + '」並回到卡片牆';
        row.appendChild(el('span', 'wb-bar-label', k));
        var track = el('span', 'wb-bar-track');
        var fill = el('span', 'wb-bar-fill');
        fill.style.width = Math.max(3, Math.round(counts[k] / max * 100)) + '%';
        track.appendChild(fill);
        row.appendChild(track);
        row.appendChild(el('span', 'wb-bar-n', String(counts[k])));
        row.addEventListener('click', function () {
          if (key === 'cat') state.cat = k; else state[key] = k;
          state.view = 'cards';
          render();
          window.scrollTo({ top: root.offsetTop - 70, behavior: 'smooth' });
        });
        panel.appendChild(row);
      });
      grid.appendChild(panel);
    });
    box.appendChild(grid);
    box.appendChild(el('p', 'wb-stats-note', '一件作品可以同時屬於多個類別，所以各類數量加總可能大於作品數。點任一長條即可篩選該類別。'));
  }

  /* ---------- 控制列 ---------- */
  var ui = {};
  function buildControls() {
    root.textContent = '';
    var panel = el('div', 'wb-panel');

    var searchRow = el('div', 'wb-searchrow');
    var lab = el('label', 'wb-search');
    lab.appendChild(el('span', 'wb-sr', '搜尋作品'));
    var input = el('input');
    input.type = 'search';
    input.id = 'wb-q';
    input.placeholder = '搜尋標題、說明、標籤或分類';
    input.autocomplete = 'off';
    input.value = state.q;
    input.addEventListener('input', function () { state.q = input.value; render(true); });
    lab.appendChild(input);
    searchRow.appendChild(lab);
    var clear = el('button', 'btn wb-clear', '清除篩選');
    clear.type = 'button';
    clear.addEventListener('click', function () {
      state.q = ''; state.cat = '';
      DIM_KEYS.forEach(function (k) { state[k] = ''; });
      input.value = '';
      render();
    });
    searchRow.appendChild(clear);
    panel.appendChild(searchRow);
    ui.input = input; ui.clear = clear;

    var selRow = el('div', 'wb-selects');
    DIMS.forEach(function (d) {
      var wrap = el('div', 'wb-field');
      var l = el('label', null, d.label);
      l.htmlFor = 'wb-sel-' + d.key;
      var s = el('select');
      s.id = 'wb-sel-' + d.key;
      s.dataset.dim = d.key;
      s.addEventListener('change', function () { state[d.key] = s.value; render(); });
      wrap.appendChild(l); wrap.appendChild(s);
      selRow.appendChild(wrap);
      ui['sel_' + d.key] = s;
    });
    panel.appendChild(selRow);

    var catRow = el('div', 'wb-cats');
    catRow.setAttribute('role', 'group');
    catRow.setAttribute('aria-label', '依原分類篩選');
    catRow.appendChild(el('span', 'wb-cats-label', '原分類'));
    ui.catBtns = [];
    [''].concat(CATS_).forEach(function (c) {
      var b = el('button', 'filter', c || '全部');
      b.type = 'button';
      b.dataset.cat = c;
      b.appendChild(el('span', 'n', ''));
      b.addEventListener('click', function () { state.cat = c; render(); });
      catRow.appendChild(b);
      ui.catBtns.push(b);
    });
    panel.appendChild(catRow);
    root.appendChild(panel);

    var bar = el('div', 'wb-toolbar');
    var count = el('p', 'wb-count');
    count.id = 'wb-count';
    count.setAttribute('aria-live', 'polite');
    bar.appendChild(count);
    ui.count = count;

    var right = el('div', 'wb-tools');
    var views = el('div', 'wb-views');
    views.setAttribute('role', 'group');
    views.setAttribute('aria-label', '切換呈現方式');
    ui.viewBtns = {};
    VIEWS.forEach(function (v) {
      var b = el('button', 'wb-view', VIEW_LABEL[v]);
      b.type = 'button';
      b.dataset.view = v;
      b.addEventListener('click', function () { state.view = v; render(); });
      views.appendChild(b);
      ui.viewBtns[v] = b;
    });
    right.appendChild(views);

    var gWrap = el('label', 'wb-inline');
    gWrap.appendChild(el('span', null, '分組依據'));
    var gSel = el('select');
    gSel.id = 'wb-group';
    DIMS.forEach(function (d) { var o = el('option', null, d.label); o.value = d.key; gSel.appendChild(o); });
    var oc = el('option', null, '原分類'); oc.value = 'cat'; gSel.appendChild(oc);
    gSel.addEventListener('change', function () { state.group = gSel.value; state.view = 'group'; render(); });
    gWrap.appendChild(gSel);
    right.appendChild(gWrap);
    ui.groupWrap = gWrap; ui.groupSel = gSel;

    var sWrap = el('label', 'wb-inline');
    sWrap.appendChild(el('span', null, '排序'));
    var sSel = el('select');
    sSel.id = 'wb-sort';
    SORTS.forEach(function (s) { var o = el('option', null, s[1]); o.value = s[0]; sSel.appendChild(o); });
    sSel.addEventListener('change', function () { state.sort = sSel.value; render(); });
    sWrap.appendChild(sSel);
    right.appendChild(sWrap);
    ui.sortSel = sSel;
    bar.appendChild(right);
    root.appendChild(bar);

    var active = el('div', 'wb-active');
    active.id = 'wb-active';
    root.appendChild(active);
    ui.active = active;

    var results = el('div', 'wb-results');
    results.id = 'wb-results';
    root.appendChild(results);
    ui.results = results;
  }

  function fillSelect(key) {
    var s = ui['sel_' + key];
    var d = dimOf(key);
    var pool = WORKS.filter(function (w) { return matches(w, key); });
    var counts = {};
    pool.forEach(function (w) { vals(w, key).forEach(function (v) { counts[v] = (counts[v] || 0) + 1; }); });
    if (state[key] && !(state[key] in counts)) counts[state[key]] = 0;
    var keys = sortGroupKeys(Object.keys(counts), key, counts);
    s.textContent = '';
    var all = el('option', null, '全部（' + pool.length + '）');
    all.value = '';
    s.appendChild(all);
    keys.forEach(function (k) {
      var o = el('option', null, k + '（' + counts[k] + '）');
      o.value = k;
      s.appendChild(o);
    });
    s.value = state[key];
    s.classList.toggle('on', !!state[key]);
  }

  function renderActive() {
    var box = ui.active;
    box.textContent = '';
    function chip(label, value, clearFn) {
      var c = el('button', 'wb-active-chip');
      c.type = 'button';
      c.appendChild(el('span', null, label + '：' + value));
      c.appendChild(el('span', 'x', '✕'));
      c.setAttribute('aria-label', '移除條件 ' + label + ' ' + value);
      c.addEventListener('click', function () { clearFn(); render(); });
      box.appendChild(c);
    }
    if (state.q) chip('關鍵字', state.q, function () { state.q = ''; ui.input.value = ''; });
    if (state.cat) chip('原分類', state.cat, function () { state.cat = ''; });
    DIMS.forEach(function (d) { if (state[d.key]) chip(d.label, state[d.key], function () { state[d.key] = ''; }); });
    box.hidden = !box.children.length;
  }

  function render(keepFocus) {
    var list = filtered();
    DIM_KEYS.forEach(fillSelect);
    ui.catBtns.forEach(function (b) {
      var c = b.dataset.cat;
      var pool = WORKS.filter(function (w) {
        var save = state.cat; state.cat = '';
        var ok = matches(w); state.cat = save;
        return ok && (!c || w.cat === c);
      });
      b.querySelector('.n').textContent = String(pool.length);
      b.classList.toggle('active', state.cat === c);
      b.setAttribute('aria-pressed', state.cat === c ? 'true' : 'false');
    });
    ui.count.textContent = '顯示 ' + list.length + ' / ' + WORKS.length + ' 件作品';
    ui.clear.disabled = activeCount() === 0;
    VIEWS.forEach(function (v) {
      ui.viewBtns[v].classList.toggle('active', state.view === v);
      ui.viewBtns[v].setAttribute('aria-pressed', state.view === v ? 'true' : 'false');
    });
    ui.groupWrap.hidden = state.view !== 'group';
    ui.groupSel.value = state.group;
    ui.sortSel.value = state.sort;
    renderActive();

    var box = ui.results;
    box.textContent = '';
    box.dataset.view = state.view;
    if (!list.length) {
      var empty = el('div', 'wb-empty');
      empty.appendChild(el('p', null, '找不到符合條件的作品。'));
      var b = el('button', 'btn', '清除篩選');
      b.type = 'button';
      b.addEventListener('click', function () { ui.clear.click(); });
      empty.appendChild(b);
      box.appendChild(empty);
    } else if (state.view === 'group') renderGroups(list, box);
    else if (state.view === 'list') renderList(list, box);
    else if (state.view === 'stats') renderStats(list, box);
    else renderCards(list, box);
    writeURL();
  }

  readURL();
  buildControls();
  render();
  window.addEventListener('popstate', function () { readURL(); ui.input.value = state.q; render(); });
})();
