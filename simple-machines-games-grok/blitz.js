(function () {
  'use strict';

  var CARDS = window.SMG_CARDS;
  var ROUND = 8;
  var LIMIT = 16000;
  var app = document.getElementById('app');
  var score = 0;
  var combo = 0;
  var deck = [];
  var index = 0;
  var phase = 'class';
  var locked = false;
  var misses = [];
  var raf = 0;
  var deadline = 0;
  var cardStarted = 0;

  var ICONS = {
    hammer: '<rect x="8" y="38" width="78" height="16" rx="3" fill="#9aa7b3" stroke="#1a2332" stroke-width="3"/><rect x="70" y="30" width="74" height="12" rx="4" transform="rotate(-28 70 36)" fill="#d89a55" stroke="#1a2332" stroke-width="3"/><rect x="18" y="62" width="6" height="20" fill="#1a2332"/>',
    pliers: '<path d="M30 70 L70 28 L86 36 L50 78 Z" fill="#8d98a5" stroke="#1a2332" stroke-width="3"/><path d="M50 70 L90 28 L106 36 L70 78 Z" fill="#c5ced6" stroke="#1a2332" stroke-width="3"/><circle cx="78" cy="40" r="6" fill="#f0a202" stroke="#1a2332" stroke-width="3"/>',
    crowbar: '<path d="M24 64 L120 24 L132 40 L40 76 Z" fill="#8d98a5" stroke="#1a2332" stroke-width="3"/><circle cx="36" cy="66" r="8" fill="#f0a202" stroke="#1a2332" stroke-width="3"/>',
    scissors: '<path d="M20 22 L108 70" stroke="#1a2332" stroke-width="8" stroke-linecap="round"/><path d="M20 70 L108 22" stroke="#c0c7d0" stroke-width="8" stroke-linecap="round"/><circle cx="64" cy="46" r="7" fill="#e23d4a" stroke="#1a2332" stroke-width="3"/>',
    balance: '<polygon points="80,18 68,36 92,36" fill="#f0a202" stroke="#1a2332" stroke-width="2"/><rect x="76" y="30" width="8" height="40" fill="#1a2332"/><rect x="20" y="28" width="120" height="8" rx="3" fill="#d89a55" stroke="#1a2332" stroke-width="3"/><circle cx="28" cy="52" r="12" fill="#2a6fdb"/><circle cx="132" cy="52" r="12" fill="#e23d4a"/>',
    seesaw: '<rect x="24" y="40" width="112" height="10" rx="4" fill="#e23d4a" stroke="#1a2332" stroke-width="3"/><polygon points="80,50 64,74 96,74" fill="#1a2332"/>',
    opener: '<path d="M28 58 L124 24 L136 40 L44 72 Z" fill="#3d8bfd" stroke="#1a2332" stroke-width="3"/><circle cx="30" cy="34" r="14" fill="#f0a202" stroke="#1a2332" stroke-width="3"/>',
    barrow: '<circle cx="36" cy="64" r="16" fill="#1a2332"/><circle cx="36" cy="64" r="6" fill="#f0a202"/><path d="M36 64 L120 40 L120 58 L52 72 Z" fill="#0c8f7a" stroke="#1a2332" stroke-width="3"/><rect x="70" y="36" width="28" height="16" fill="#f0a202" stroke="#1a2332" stroke-width="3"/>',
    nut: '<path d="M24 28 L80 70 L40 70 Z" fill="#d89a55" stroke="#1a2332" stroke-width="3"/><path d="M136 28 L80 70 L120 70 Z" fill="#e7b56a" stroke="#1a2332" stroke-width="3"/><circle cx="80" cy="48" r="10" fill="#6c4bd1" stroke="#1a2332" stroke-width="3"/>',
    cutter: '<rect x="18" y="58" width="124" height="12" fill="#8d98a5" stroke="#1a2332" stroke-width="3"/><path d="M28 58 L120 18" stroke="#c0c7d0" stroke-width="8" stroke-linecap="round"/><circle cx="26" cy="58" r="7" fill="#e23d4a" stroke="#1a2332" stroke-width="3"/>',
    chopsticks: '<path d="M40 16 L70 78" stroke="#d89a55" stroke-width="6" stroke-linecap="round"/><path d="M78 16 L96 78" stroke="#e7b56a" stroke-width="6" stroke-linecap="round"/>',
    tweezers: '<path d="M50 16 C40 40 36 60 48 78" fill="none" stroke="#8d98a5" stroke-width="6" stroke-linecap="round"/><path d="M70 16 C100 40 108 60 90 78" fill="none" stroke="#8d98a5" stroke-width="6" stroke-linecap="round"/>',
    stapler: '<path d="M24 48 L120 28 L124 44 L36 62 Z" fill="#e23d4a" stroke="#1a2332" stroke-width="3"/><rect x="24" y="60" width="108" height="10" fill="#1a2332"/><circle cx="30" cy="54" r="5" fill="#f0a202"/>',
    rod: '<path d="M20 70 Q80 60 140 16" fill="none" stroke="#0c8f7a" stroke-width="6" stroke-linecap="round"/><circle cx="140" cy="16" r="6" fill="#2a6fdb"/>',
    broom: '<path d="M78 10 L108 48" stroke="#d89a55" stroke-width="6" stroke-linecap="round"/><path d="M96 58 L70 82 M108 54 L86 84 M120 56 L104 84" stroke="#0c8f7a" stroke-width="4" stroke-linecap="round"/>',
    tongs: '<path d="M46 20 L70 76" stroke="#e23d4a" stroke-width="6" stroke-linecap="round"/><path d="M90 20 L78 76" stroke="#e23d4a" stroke-width="6" stroke-linecap="round"/><path d="M46 20 Q68 8 90 20" fill="none" stroke="#1a2332" stroke-width="4"/>',
    arm: '<path d="M28 40 Q70 28 112 58" fill="none" stroke="#e7b59a" stroke-width="14" stroke-linecap="round"/><circle cx="28" cy="40" r="8" fill="#f0a202" stroke="#1a2332" stroke-width="3"/><rect x="104" y="50" width="22" height="18" rx="3" fill="#2a6fdb" stroke="#1a2332" stroke-width="3"/>'
  };

  function clsName(n) {
    return ['', '第一種', '第二種', '第三種'][n];
  }
  function advName(a) {
    return a === 'force' ? '省力' : (a === 'speed' ? '省時' : '等臂');
  }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function icon(name) {
    return '<svg class="icon" viewBox="0 0 160 90" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }
  function diagram(card) {
    var e = card.effort, l = card.load, sum = e + l;
    var x0 = 36, x1 = 324;
    function X(u) { return Math.round(x0 + (x1 - x0) * u); }
    var xE, xF, xL;
    if (card.cls === 1) { xE = X(0); xF = X(e / sum); xL = X(1); }
    else if (card.cls === 2) { xF = X(0); xL = X(l / sum); xE = X(1); }
    else { xF = X(0); xE = X(e / sum); xL = X(1); }
    function force(x, color, label) {
      return '<text x="' + x + '" y="22" text-anchor="middle" font-size="15" font-weight="800" fill="' + color + '">' + label + '</text>'
        + '<line x1="' + x + '" y1="28" x2="' + x + '" y2="78" stroke="' + color + '" stroke-width="4"/>';
    }
    var max = Math.max(e, l);
    var be = Math.round(100 * e / max);
    var bl = Math.round(100 * l / max);
    return '<svg class="diagram" viewBox="0 0 360 120" role="img" aria-label="支點、施力、抗力的位置">'
      + '<line x1="' + x0 + '" y1="84" x2="' + x1 + '" y2="84" stroke="#1a2332" stroke-width="8" stroke-linecap="round"/>'
      + '<polygon points="' + (xF - 14) + ',102 ' + (xF + 14) + ',102 ' + xF + ',76" fill="#f0a202" stroke="#1a2332" stroke-width="2"/>'
      + '<text x="' + xF + '" y="118" text-anchor="middle" font-size="14" font-weight="800">支點</text>'
      + force(xE, '#2a6fdb', '施力')
      + force(xL, '#e23d4a', '抗力')
      + '</svg>'
      + '<div class="bars"><div class="barline"><span>施力臂</span><b style="width:' + be + '%;background:#2a6fdb"></b></div>'
      + '<div class="barline"><span>抗力臂</span><b style="width:' + bl + '%;background:#e23d4a"></b></div></div>';
  }

  function stopTimer() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  function startTimer() {
    stopTimer();
    cardStarted = performance.now();
    deadline = cardStarted + LIMIT;
    var bar = document.getElementById('timebar');
    function tick(now) {
      var left = Math.max(0, deadline - now);
      if (bar) bar.style.transform = 'scaleX(' + (left / LIMIT) + ')';
      if (left <= 0) { onTimeout(); return; }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }

  function showStart() {
    stopTimer();
    var best = 0;
    try { best = Number(localStorage.getItem('smg-best-blitz') || 0); } catch (e) {}
    app.innerHTML = ''
      + '<section class="panel"><h2>30 秒就能看懂的規則</h2>'
      + '<p>看工具上哪一個點在中間。</p><ul>'
      + '<li><b>第一種</b>：支點在中間。比手臂：施力臂較長就省力，較短就省時，一樣長就是等臂。</li>'
      + '<li><b>第二種</b>：抗力在中間，一定省力。</li>'
      + '<li><b>第三種</b>：施力在中間，一定費力、省時。</li></ul>'
      + '<p>省時的意思是：施力點移動的距離比較短，動作可以比較快。</p>'
      + (best ? '<p>最高分 <b>' + best + '</b></p>' : '')
      + '<button class="btn primary" id="start" type="button">開始快打</button></section>';
    document.getElementById('start').addEventListener('click', startRound);
  }

  function startRound() {
    score = 0;
    combo = 0;
    misses = [];
    deck = shuffle(CARDS).slice(0, ROUND);
    index = 0;
    window.SMG.beep('go');
    showCard();
  }

  function showCard() {
    locked = false;
    phase = 'class';
    if (index >= deck.length) { showEnd(); return; }
    var card = deck[index];
    app.innerHTML = ''
      + '<div class="hud"><span class="pill">分數 <b id="score">' + score + '</b></span>'
      + '<span class="pill">連擊 <b id="combo">' + combo + '</b></span>'
      + '<span class="pill">第 ' + (index + 1) + ' / ' + ROUND + ' 張</span>'
      + '<div class="timer" aria-hidden="true"><i id="timebar"></i></div></div>'
      + '<section class="panel" id="card">'
      + icon(card.icon)
      + '<h2 class="cardname" id="card-name">' + card.name + '</h2>'
      + '<p class="roles" id="roles">' + card.roles + '</p>'
      + '<div id="figure">' + diagram(card) + '</div>'
      + '<p id="ask"><b>這是第幾種槓桿？</b></p>'
      + '<div class="choices three" id="choices"></div>'
      + '<p class="feedback" id="feedback" role="status"></p>'
      + '</section>'
      + '<p class="legend"><span><i style="background:#f0a202"></i>支點</span><span><i style="background:#2a6fdb"></i>施力</span><span><i style="background:#e23d4a"></i>抗力</span></p>';
    paintChoices();
    startTimer();
  }

  function paintChoices() {
    var box = document.getElementById('choices');
    var ask = document.getElementById('ask');
    if (!box) return;
    box.innerHTML = '';
    if (phase === 'class') {
      ask.innerHTML = '<b>這是第幾種槓桿？</b>';
      [1, 2, 3].forEach(function (n) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn';
        b.dataset.cls = String(n);
        b.textContent = clsName(n);
        b.addEventListener('click', function () { chooseCls(n); });
        box.appendChild(b);
      });
    } else {
      ask.innerHTML = '<b>它是省力、省時，還是等臂？</b>';
      [['force', '省力'], ['speed', '省時'], ['equal', '等臂']].forEach(function (pair) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn';
        b.dataset.adv = pair[0];
        b.textContent = pair[1];
        b.addEventListener('click', function () { chooseAdv(pair[0]); });
        box.appendChild(b);
      });
    }
  }

  function card() { return deck[index]; }

  function chooseCls(n) {
    if (locked || phase !== 'class') return;
    if (n === card().cls) {
      phase = 'adv';
      window.SMG.beep('ok');
      var fb = document.getElementById('feedback');
      fb.className = 'feedback ok';
      fb.textContent = '分類正確，接著看力臂。';
      paintChoices();
      return;
    }
    locked = true;
    stopTimer();
    combo = 0;
    misses.push(card());
    window.SMG.beep('bad');
    var fb2 = document.getElementById('feedback');
    fb2.className = 'feedback bad';
    fb2.textContent = '是' + clsName(card().cls) + '，而且' + advName(card().adv) + '。' + card().why;
    markButtons('cls', card().cls);
    setTimeout(nextCard, 1500);
  }

  function chooseAdv(a) {
    if (locked || phase !== 'adv') return;
    locked = true;
    stopTimer();
    var left = Math.max(0, deadline - performance.now());
    var fb = document.getElementById('feedback');
    if (a === card().adv) {
      combo += 1;
      var bonus = Math.round(40 * left / LIMIT);
      var gain = (160 + bonus) * Math.min(combo, 6);
      score += gain;
      window.SMG.beep(combo >= 3 ? 'combo' : 'ok');
      fb.className = 'feedback ok pop';
      fb.textContent = advName(a) + '正確！' + (combo >= 2 ? ' 連擊 ×' + combo : '') + ' +' + gain;
      markButtons('adv', a);
      setTimeout(nextCard, 700);
    } else {
      combo = 0;
      score += 60;
      misses.push(card());
      window.SMG.beep('bad');
      fb.className = 'feedback bad';
      fb.textContent = '分類對了，但這張是' + advName(card().adv) + '。' + card().why;
      markButtons('adv', card().adv);
      setTimeout(nextCard, 1500);
    }
  }

  function markButtons(kind, correct) {
    var buttons = document.querySelectorAll('#choices button');
    Array.prototype.forEach.call(buttons, function (b) {
      var val = kind === 'cls' ? Number(b.dataset.cls) : b.dataset.adv;
      if (val === correct) b.classList.add('good');
      else b.classList.add('bad');
      b.disabled = true;
    });
  }

  function onTimeout() {
    if (locked) return;
    locked = true;
    stopTimer();
    combo = 0;
    misses.push(card());
    window.SMG.beep('bad');
    var fb = document.getElementById('feedback');
    if (fb) {
      fb.className = 'feedback bad';
      fb.textContent = '時間到。正確是' + clsName(card().cls) + '、' + advName(card().adv) + '。' + card().why;
    }
    setTimeout(nextCard, 1500);
  }

  function nextCard() {
    index += 1;
    showCard();
  }

  function showEnd() {
    stopTimer();
    window.SMG.beep('win');
    var record = window.SMG.best('blitz', score);
    var both = ROUND - misses.length;
    var html = '<section class="panel" id="end"><h2>本輪結束</h2>'
      + '<p class="cardname" id="end-score">' + score + ' 分</p>'
      + '<p>8 張裡完全正確 ' + both + ' 張。' + (record.fresh ? ' 新的最高分！' : ' 最高分 ' + record.best + '。') + '</p>';
    if (!misses.length) html += '<p>全部正確，槓桿三種你分得很穩。</p>';
    else {
      html += '<div>';
      var seen = {};
      misses.forEach(function (c) {
        if (seen[c.id]) return;
        seen[c.id] = 1;
        html += '<div class="miss"><b>' + c.name + '</b>：' + clsName(c.cls) + '、' + advName(c.adv) + '。' + c.why + '</div>';
      });
      html += '</div>';
    }
    html += '<div class="row" style="margin-top:12px"><button class="btn primary" id="again" type="button">再玩一輪</button>'
      + '<a class="btn" href="./">回任務選擇</a></div></section>';
    app.innerHTML = html;
    document.getElementById('again').addEventListener('click', startRound);
  }

  document.addEventListener('keydown', function (e) {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    var map = { '1': 0, '2': 1, '3': 2 };
    if (map[e.key] == null) return;
    var buttons = document.querySelectorAll('#choices button');
    if (buttons[map[e.key]] && !buttons[map[e.key]].disabled) buttons[map[e.key]].click();
  });

  window.SMG.bindMute();
  showStart();
})();
