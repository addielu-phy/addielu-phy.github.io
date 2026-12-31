/* =========================================================
   首頁改版輔助（grok 製作，2026-12-31）
   手機版選單、快速找作品入口（數量自動計算）、精選作品先顯示一部分、回到頂端
   ========================================================= */
(function () {
  'use strict';
  var META = (typeof WORKS_META !== 'undefined') ? WORKS_META : {};

  /* ---------- 手機版選單 ---------- */
  var toggle = document.getElementById('nav-toggle');
  var nav = document.querySelector('nav.mainnav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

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

  /* ---------- 快速找作品 ---------- */
  if (typeof WORKS !== 'undefined') {
    var DIMS = [
      { key: 'type', box: 'browse-type', order: ['動態講義', '例題詳解', '互動模擬', '自學評量', '錯題詳解', '講義與複習', '探究教材', '遊戲化學習', '平台工具', '資源彙整', '簡報', '總目錄'] },
      { key: 'ai', box: 'browse-ai', order: ['GPT', 'Gemini', 'Grok', 'Claude', '小沐'] },
      { key: 'level', box: 'browse-level', order: ['國中', '高中', '大學／師培', '教師研習／共備', '競賽'] },
      { key: 'grade', box: 'browse-grade', order: ['國一', '國二', '國三', '高一', '高二', '高三', '大一'] },
      { key: 'subject', box: 'browse-subject', order: ['物理', '理化', '自然', '生物', '地科', '數學', '英文', '國文', '公民', '歷史', 'AI／資訊科學', '跨領域'] },
      { key: 'topic', box: 'browse-topic', order: [], top: 14 }
    ];
    var TAIL = ['未分類', '未標示'];
    DIMS.forEach(function (d) {
      var box = document.getElementById(d.box);
      if (!box) return;
      var counts = {};
      WORKS.forEach(function (w) { vals(w, d.key).forEach(function (v) { counts[v] = (counts[v] || 0) + 1; }); });
      var keys = Object.keys(counts).sort(function (a, b) {
        var ta = TAIL.indexOf(a) >= 0, tb = TAIL.indexOf(b) >= 0;
        if (ta !== tb) return ta ? 1 : -1;
        var ia = d.order.indexOf(a), ib = d.order.indexOf(b);
        if (ia >= 0 && ib >= 0) return ia - ib;
        if (ia >= 0) return -1;
        if (ib >= 0) return 1;
        if (counts[b] !== counts[a]) return counts[b] - counts[a];
        return a.localeCompare(b, 'zh-Hant');
      });
      if (d.top) keys = keys.filter(function (k) { return TAIL.indexOf(k) < 0; }).slice(0, d.top);
      keys.forEach(function (k) {
        var a = el('a', k === '動態講義' ? 'hl' : null, k);
        a.href = 'works.html?' + d.key + '=' + encodeURIComponent(k);
        a.appendChild(el('span', 'n', String(counts[k])));
        box.appendChild(a);
      });
      if (d.top) {
        var more = el('a', null, '看全部主題 →');
        more.href = 'works.html?view=group&group=topic';
        box.appendChild(more);
      }
    });
    var total = document.getElementById('browse-total');
    if (total) total.textContent = String(WORKS.length);

    /* 原分類入口 */
    var tiles = document.getElementById('cat-tiles');
    if (tiles && typeof CATS !== 'undefined') {
      CATS.forEach(function (c, i) {
        var n = WORKS.filter(function (w) { return w.cat === c; }).length;
        var a = el('a', 'cat-tile c' + i);
        a.href = 'works.html?cat=' + encodeURIComponent(c);
        a.appendChild(el('span', 't', c));
        a.appendChild(el('span', 'n', n + ' 件作品'));
        tiles.appendChild(a);
      });
    }
  }

  /* ---------- 精選作品：先顯示一部分 ---------- */
  var grid = document.getElementById('featured-grid');
  var moreBtn = document.getElementById('featured-toggle');
  if (grid && moreBtn) {
    var LIMIT = 9;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
    if (cards.length > LIMIT) {
      var expanded = false;
      var apply = function () {
        cards.forEach(function (c, i) {
          c.hidden = !expanded && i >= LIMIT;
          if (!c.hidden) c.classList.add('in');
        });
        moreBtn.textContent = expanded ? '收合精選作品' : '展開全部精選作品（共 ' + cards.length + ' 件）';
        moreBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      };
      moreBtn.hidden = false;
      moreBtn.addEventListener('click', function () {
        expanded = !expanded;
        apply();
        if (!expanded) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      apply();
    }
  }

  /* ---------- 回到頂端 ---------- */
  var top = document.getElementById('to-top');
  if (top) {
    var onScroll = function () { top.classList.toggle('show', window.scrollY > 900); };
    window.addEventListener('scroll', onScroll, { passive: true });
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    onScroll();
  }
})();
