(function () {
  'use strict';
  var NAMES = ['紅隊', '黃隊', '綠隊', '藍隊'];
  var PUZZLES = [
    {
      title: '兩隻貓一樣重',
      teach: '一樣重的動物，放到離支點一樣遠的兩邊，力矩就抵消。',
      slots: [-30, -15, 15, 30], bar: 0, barCm: 0,
      bag: [{ id: 'a', w: 20, name: '橘貓' }, { id: 'b', w: 20, name: '白貓' }, { id: 'c', w: 10, name: '倉鼠' }],
      hint: '兩隻 20 gw 的貓，放左 30 和右 30。'
    },
    {
      title: '樑會自己傾',
      teach: '均勻樑重 40 gw，重心在支點右側 10 cm，順時針力矩 400 gw·cm。要用左邊的動物抵掉。',
      slots: [-40, -20, 20, 40], bar: 40, barCm: 10,
      bag: [{ id: 'd', w: 20, name: '狗' }, { id: 'e', w: 20, name: '小狗' }, { id: 'f', w: 10, name: '鳥' }],
      hint: '左 20 cm 放 20 gw，剛好抵消樑的 400 gw·cm。'
    }
  ];
  var match = null;
  var pi = 0;
  var placed = [];
  var selected = null;
  var angle = 0;
  var stable = 0;
  var tStart = 0;
  var phase = 'lobby';
  var last = 0;

  function puzzle() { return PUZZLES[pi]; }
  function torque() {
    var P = puzzle();
    var t = P.bar * P.barCm;
    placed.forEach(function (p) { t += p.w * p.cm; });
    return t;
  }
  function boardHTML(turn) {
    if (!match) return '';
    var html = '';
    for (var i = 0; i < match.n; i++) html += '<div class="p c' + i + (i === turn ? ' on' : '') + '">' + NAMES[i] + '<b>' + match.scores[i] + '</b></div>';
    return html;
  }
  function showLobby() {
    phase = 'lobby';
    document.getElementById('play').hidden = true;
    document.getElementById('lobby').hidden = false;
  }
  function beginTurn() {
    pi = match.round;
    placed = [];
    selected = null;
    angle = 0;
    stable = 0;
    tStart = performance.now();
    phase = 'play';
    document.getElementById('lobby').hidden = true;
    document.getElementById('play').hidden = false;
    var P = puzzle();
    document.getElementById('title').textContent = NAMES[match.turn] + ' · 第 ' + (match.round + 1) + ' 題 · ' + P.title;
    document.getElementById('teach').textContent = P.teach;
    document.getElementById('banner').textContent = '';
    renderSlots();
    renderBag();
  }
  function renderBag() {
    var box = document.getElementById('bag');
    box.innerHTML = '';
    puzzle().bag.forEach(function (a) {
      if (placed.some(function (p) { return p.id === a.id; })) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn' + (selected === a.id ? ' gold' : '');
      b.dataset.bag = a.id;
      b.textContent = a.name + ' ' + a.w + ' gw';
      b.addEventListener('click', function () { selected = a.id; renderBag(); });
      box.appendChild(b);
    });
  }
  function renderSlots() {
    var box = document.getElementById('slots');
    box.innerHTML = '';
    puzzle().slots.forEach(function (cm) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.dataset.slot = String(cm);
      var here = placed.filter(function (p) { return p.cm === cm; });
      b.textContent = (cm < 0 ? '左' : '右') + Math.abs(cm) + (here.length ? ' · ' + here.map(function (p) { return p.name; }).join(' ') : '');
      b.addEventListener('click', function () {
        if (!selected) {
          var top = placed.filter(function (p) { return p.cm === cm; }).pop();
          if (top) placed = placed.filter(function (p) { return p !== top; });
        } else {
          var pet = puzzle().bag.filter(function (a) { return a.id === selected; })[0];
          placed.push({ id: pet.id, name: pet.name, w: pet.w, cm: cm });
          selected = null;
        }
        renderBag();
        renderSlots();
      });
      box.appendChild(b);
    });
    var tau = torque();
    document.getElementById('tau').textContent = '順時針 ' + Math.max(0, tau) + '　逆時針 ' + Math.max(0, -tau) + (puzzle().bar ? '　（含桿重）' : '');
  }
  function win() {
    phase = 'done';
    var ms = performance.now() - tStart;
    var pts = Math.max(30, Math.round(700 - ms / 15));
    match.scores[match.turn] += pts;
    window.SMG2.beep('win');
    document.getElementById('banner').className = 'banner ok';
    document.getElementById('banner').innerHTML = NAMES[match.turn] + ' 平衡了，' + (ms / 1000).toFixed(1) + ' 秒，+' + pts
      + '<div class="board">' + boardHTML(match.turn) + '</div><button type="button" class="btn primary" id="pass">換下一位</button>';
    document.getElementById('pass').addEventListener('click', advance);
  }
  function advance() {
    if (match.turn + 1 < match.n) { match.turn += 1; beginTurn(); return; }
    if (match.round + 1 < PUZZLES.length) { match.round += 1; match.turn = 0; beginTurn(); return; }
    var bestI = 0;
    for (var i = 1; i < match.n; i++) if (match.scores[i] > match.scores[bestI]) bestI = i;
    window.SMG2.save('seesaw-party', { scores: match.scores.slice(), winner: NAMES[bestI] });
    document.getElementById('play').hidden = true;
    document.getElementById('lobby').hidden = false;
    document.getElementById('board').innerHTML = '<p class="banner ok">最快的是' + NAMES[bestI] + '</p>' + boardHTML(-1);
    match = null;
    phase = 'lobby';
    window.SMG2.beep('win');
  }
  function frame(now) {
    if (!last) last = now;
    var dt = Math.min(40, now - last);
    last = now;
    if (phase === 'play') {
      var target = Math.max(-0.55, Math.min(0.55, torque() / 1800));
      angle += (target - angle) * 0.14;
      var beam = document.getElementById('beam');
      if (beam) beam.style.transform = 'rotate(' + (angle * 50) + 'deg)';
      if (torque() === 0 && Math.abs(angle) < 0.06 && placed.length) stable += dt;
      else stable = 0;
      if (stable > 700) win();
    }
    requestAnimationFrame(frame);
  }
  document.getElementById('start-match').addEventListener('click', function () {
    var n = Number((document.querySelector('#count-pick .gold') || { dataset: { n: '2' } }).dataset.n);
    match = { n: n, round: 0, turn: 0, scores: [0, 0, 0, 0].slice(0, n) };
    beginTurn();
  });
  Array.prototype.forEach.call(document.querySelectorAll('#count-pick [data-n]'), function (b) {
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(document.querySelectorAll('#count-pick [data-n]'), function (el) { el.classList.remove('gold'); });
      b.classList.add('gold');
    });
  });
  document.querySelector('#count-pick [data-n="2"]').classList.add('gold');
  document.getElementById('hint').addEventListener('click', function () {
    if (phase !== 'play') return;
    document.getElementById('banner').textContent = puzzle().hint;
  });
  window.SMG2.bindMute();
  requestAnimationFrame(frame);
  window.__seesaw = {
    startMatch: function (n) { match = { n: n, round: 0, turn: 0, scores: [0, 0, 0, 0].slice(0, n) }; beginTurn(); },
    place: function (id, cm) { selected = id; var btn = document.querySelector('[data-slot="' + cm + '"]'); if (btn) btn.click(); },
    phase: function () { return phase; },
    scores: function () { return match ? match.scores.slice() : null; }
  };
})();
