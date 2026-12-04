(function () {
  'use strict';
  var Matter = window.Matter;
  var RIGS = {
    fixed: { id: 'fixed', name: '定滑輪', n: 1, dir: 'down' },
    mov: { id: 'mov', name: '動滑輪', n: 2, dir: 'up' },
    n2: { id: 'n2', name: '2 段滑輪組', n: 2, dir: 'down' },
    n3: { id: 'n3', name: '3 段滑輪組', n: 3, dir: 'down' },
    n4: { id: 'n4', name: '4 段滑輪組', n: 4, dir: 'down' },
    n5: { id: 'n5', name: '5 段滑輪組', n: 5, dir: 'down' }
  };
  var LEVELS = [
    { title: '改個方向', story: '箱子 40 kgw，要升 2 層。你拉得動 50 kgw，繩子只剩 3 m，而且要往下拉。', W: 40, h: 2, maxF: 50, rope: 3, dir: 'down', rigs: ['fixed', 'mov', 'n2'], answer: 'fixed' },
    { title: '往上才拉得動', story: '工具箱 80 kgw，升 2 層。你只有 50 kgw。天花板只能綁繩，所以要往上拉。繩子有 8 m。', W: 80, h: 2, maxF: 50, rope: 8, dir: 'up', rigs: ['fixed', 'mov', 'n2'], answer: 'mov' },
    { title: '人要站在地面', story: '木箱 100 kgw，升 2 層，必須往下拉。上限 60 kgw，繩子 6 m。', W: 100, h: 2, maxF: 60, rope: 6, dir: 'down', rigs: ['fixed', 'mov', 'n2'], answer: 'n2' },
    { title: '繩子很短', story: '器材 120 kgw，升 2 層，往下拉。上限 50 kgw，繩子只剩 7 m。段數太少拉不動，太多繩子不夠。', W: 120, h: 2, maxF: 50, rope: 7, dir: 'down', rigs: ['n2', 'n3', 'n4'], answer: 'n3' },
    { title: '倉庫鐵櫃', story: '鐵櫃 240 kgw，升 3 層，往下拉。上限 70 kgw，繩子 13 m。', W: 240, h: 3, maxF: 70, rope: 13, dir: 'down', rigs: ['n3', 'n4', 'n5'], answer: 'n4' },
    { title: '收工前最後一箱', story: '最後一箱 180 kgw，升 2 層，往下拉。你只剩 55 kgw 的力氣，繩子 9 m。', W: 180, h: 2, maxF: 55, rope: 9, dir: 'down', rigs: ['n2', 'n3', 'n4'], answer: 'n4' }
  ];
  var cv = document.getElementById('cv');
  var ctx = cv.getContext('2d');
  var stars = window.SMG2.load('crane-stars', {});
  var best = window.SMG2.load('crane-best', 0);
  var combo = 0;
  var score = 0;
  var NAMES = ['紅隊', '黃隊', '綠隊', '藍隊'];
  var CROUND = [0, 2];
  var match = null;
  var tStart = 0;
  var li = 0;
  var picked = null;
  var hearts = 3;
  var phase = 'map';
  var engine = null;
  var crate = null;
  var mode = 'idle';
  var riseT = 0;
  var spin = 0;
  var shake = 0;
  var reason = '';

  function level() { return LEVELS[li]; }
  function fit(rig, L) {
    var F = L.W / rig.n;
    var s = rig.n * L.h;
    var reasons = [];
    if (rig.dir !== L.dir) reasons.push(rig.dir === 'up' ? '這組要往上拉，任務要往下拉。' : '這組要往下拉，任務要往上拉。');
    if (F - L.maxF > 1e-6) reasons.push('拉力 ' + F + ' kgw，超過上限 ' + L.maxF + ' kgw。');
    if (s - L.rope > 1e-6) reasons.push('拉繩要 ' + s + ' m，繩子只有 ' + L.rope + ' m。');
    return { ok: !reasons.length, F: F, s: s, reasons: reasons, n: rig.n };
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = cv.clientWidth || 960;
    cv.style.height = (w * 540 / 960) + 'px';
    cv.width = Math.round(960 * dpr);
    cv.height = Math.round(540 * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function bootEngine(y) {
    engine = Matter.Engine.create();
    engine.gravity.y = 1;
    engine.gravity.scale = 0.0012;
    var ground = Matter.Bodies.rectangle(480, 520, 1400, 40, { isStatic: true, friction: 0.6, restitution: 0.15 });
    crate = Matter.Bodies.rectangle(640, y, 70, 54, { restitution: 0.25, friction: 0.4, density: 0.002 });
    Matter.Composite.add(engine.world, [ground, crate]);
  }

  function showMap() {
    phase = 'map';
    var html = '';
    LEVELS.forEach(function (L, i) {
      var open = i === 0 || stars[LEVELS[i - 1].title];
      var st = stars[L.title] || 0;
      html += '<button type="button" class="btn" data-lv="' + i + '"' + (open ? '' : ' disabled') + '>' + (i + 1) + '. ' + L.title + (st ? ' ' + '★'.repeat(st) : '') + '</button>';
    });
    document.getElementById('map').innerHTML = html;
    document.getElementById('map-panel').hidden = false;
    document.getElementById('play-panel').hidden = true;
    document.getElementById('best').textContent = best;
    Array.prototype.forEach.call(document.querySelectorAll('[data-lv]'), function (b) {
      b.addEventListener('click', function () { if (!b.disabled) enter(Number(b.dataset.lv)); });
    });
  }

  function enter(i) {
    li = i;
    picked = null;
    hearts = 3;
    mode = 'idle';
    reason = '';
    bootEngine(430);
    phase = 'build';
    document.getElementById('map-panel').hidden = true;
    document.getElementById('play-panel').hidden = false;
    var L = level();
    document.getElementById('lv-title').textContent = (match ? (NAMES[match.turn] + ' · 第 ' + (match.round + 1) + ' 回合 · ') : '') + L.title;
    if (match) tStart = performance.now();
    document.getElementById('story').textContent = L.story;
    document.getElementById('hearts').textContent = '♥'.repeat(hearts);
    document.getElementById('banner').textContent = '選一套滑輪，按吊上去。算錯繩子會斷，箱子會掉下來。';
    document.getElementById('banner').className = 'banner';
    var box = document.getElementById('rigs');
    box.innerHTML = '';
    L.rigs.forEach(function (id) {
      var r = RIGS[id];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.dataset.rig = id;
      b.textContent = r.name + ' · ' + (r.dir === 'up' ? '往上拉' : '往下拉');
      b.addEventListener('click', function () {
        picked = id;
        Array.prototype.forEach.call(box.children, function (el) { el.classList.toggle('gold', el.dataset.rig === id); });
      });
      box.appendChild(b);
    });
  }

  function hoist() {
    if (phase !== 'build' || !picked || mode !== 'idle') return;
    var L = level();
    var rig = RIGS[picked];
    var result = fit(rig, L);
    if (!result.ok) {
      reason = result.reasons.join('');
      mode = 'snap';
      riseT = 0;
      window.SMG2.beep('snap');
      Matter.Body.setVelocity(crate, { x: 0, y: -6 });
      return;
    }
    reason = '';
    mode = 'rise';
    riseT = 0;
    window.SMG2.beep('fire');
  }

  function boardHTML(turn) {
    if (!match) return '';
    var html = '';
    for (var i = 0; i < match.n; i++) html += '<div class="p c' + i + (i === turn ? ' on' : '') + '">' + NAMES[i] + '<b>' + match.scores[i] + '</b></div>';
    return html;
  }
  function advanceMatch() {
    if (match.turn + 1 < match.n) { match.turn += 1; enter(CROUND[match.round]); return; }
    if (match.round + 1 < CROUND.length) { match.round += 1; match.turn = 0; enter(CROUND[match.round]); return; }
    var bestI = 0;
    for (var i = 1; i < match.n; i++) if (match.scores[i] > match.scores[bestI]) bestI = i;
    window.SMG2.save('crane-party', { scores: match.scores.slice(), winner: NAMES[bestI] });
    document.getElementById('play-panel').hidden = true;
    document.getElementById('map-panel').hidden = false;
    document.getElementById('board').innerHTML = '<p class="banner ok">最快的是' + NAMES[bestI] + '</p>' + boardHTML(-1);
    match = null;
    phase = 'map';
    window.SMG2.beep('win');
  }
  function succeed() {
    mode = 'idle';
    phase = 'done';
    if (match) {
      var ms = performance.now() - tStart;
      var pts = Math.max(40, Math.round(640 - ms / 20));
      match.scores[match.turn] += pts;
      window.SMG2.beep('win');
      var L = level();
      var rig = RIGS[picked];
      document.getElementById('banner').className = 'banner ok';
      document.getElementById('banner').innerHTML = NAMES[match.turn] + ' 用了 ' + (ms / 1000).toFixed(1) + ' 秒，+' + pts
        + '<br>' + (L.W / rig.n) + ' kgw × ' + (rig.n * L.h) + ' m = ' + (L.W * L.h) + ' kgw·m。'
        + '<div class="board">' + boardHTML(match.turn) + '</div>'
        + '<button type="button" class="btn primary" id="pass">換下一位</button>';
      document.getElementById('pass').addEventListener('click', advanceMatch);
      return;
    }
    var star = hearts >= 3 ? 3 : (hearts === 2 ? 2 : 1);
    var prev = stars[level().title] || 0;
    if (star > prev) stars[level().title] = star;
    if (star === 3) combo += 1; else combo = 0;
    var gain = star * 120 * Math.max(1, combo);
    score += gain;
    if (score > best) best = score;
    window.SMG2.save('crane-stars', stars);
    window.SMG2.save('crane-best', best);
    window.SMG2.beep(combo >= 2 ? 'combo' : 'win');
    var L = level();
    var rig = RIGS[picked];
    var F = L.W / rig.n;
    var s = rig.n * L.h;
    document.getElementById('banner').className = 'banner ok';
    document.getElementById('banner').innerHTML = '送到了！' + '★'.repeat(star) + '　+' + gain
      + '<br>' + F + ' kgw × ' + s + ' m = ' + L.W + ' kgw × ' + L.h + ' m。滑輪沒有省功。'
      + '<div class="row" style="margin-top:8px"><button type="button" class="btn primary" id="next">下一關</button></div>';
    document.getElementById('best').textContent = best;
    document.getElementById('next').addEventListener('click', function () {
      if (li + 1 < LEVELS.length) enter(li + 1); else showMap();
    });
  }

  function fail() {
    if (match) {
      mode = 'idle';
      window.SMG2.beep('miss');
      shake = 12;
      document.getElementById('banner').className = 'banner bad';
      document.getElementById('banner').textContent = reason + ' 計時還在走，換一套再吊。';
      bootEngine(430);
      return;
    }
    hearts -= 1;
    mode = 'idle';
    document.getElementById('hearts').textContent = hearts > 0 ? '♥'.repeat(hearts) : '心碎了';
    window.SMG2.beep('miss');
    shake = 12;
    if (hearts <= 0) {
      combo = 0;
      document.getElementById('banner').className = 'banner bad';
      document.getElementById('banner').innerHTML = reason + ' 這關要重來。'
        + '<div class="row" style="margin-top:8px"><button type="button" class="btn primary" id="retry">重試</button></div>';
      document.getElementById('retry').addEventListener('click', function () { enter(li); });
      phase = 'done';
      return;
    }
    document.getElementById('banner').className = 'banner bad';
    document.getElementById('banner').textContent = reason + ' 還有 ' + hearts + ' 次機會。';
    bootEngine(430);
  }

  function frame(now) {
    if (mode === 'rise' || mode === 'snap' || mode === 'fall') {
      spin += 0.2;
      if (mode === 'rise') {
        riseT += 16;
        var goal = 150;
        var y = 430 + (goal - 430) * Math.min(1, riseT / 1100);
        Matter.Body.setPosition(crate, { x: 640, y: y });
        Matter.Body.setVelocity(crate, { x: 0, y: 0 });
        if (riseT >= 1100) succeed();
      } else {
        Matter.Engine.update(engine, 1000 / 60);
        if (mode === 'snap' && riseT++ > 18) mode = 'fall';
        if (mode === 'fall' && crate.position.y > 470 && Math.abs(crate.velocity.y) < 1.2) fail();
      }
    }
    if (shake > 0) shake *= 0.86;
    draw();
    requestAnimationFrame(frame);
  }

  function draw() {
    ctx.clearRect(0, 0, 960, 540);
    ctx.save();
    if (shake > 0.5) ctx.translate((Math.random() - 0.5) * shake, 0);
    var sky = ctx.createLinearGradient(0, 0, 0, 540);
    sky.addColorStop(0, '#f7d98b');
    sky.addColorStop(1, '#8ec8f5');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 960, 540);
    ctx.fillStyle = '#d7dde6';
    ctx.fillRect(700, 80, 200, 420);
    ctx.strokeStyle = '#1a2332';
    ctx.lineWidth = 4;
    ctx.strokeRect(700, 80, 200, 420);
    for (var f = 1; f <= 4; f++) {
      ctx.beginPath();
      ctx.moveTo(700, 80 + f * 84);
      ctx.lineTo(900, 80 + f * 84);
      ctx.stroke();
    }
    ctx.fillStyle = '#1a2332';
    ctx.fillRect(40, 70, 620, 14);
    var rig = picked ? RIGS[picked] : null;
    var n = rig ? rig.n : 0;
    ctx.strokeStyle = '#1a2332';
    ctx.lineWidth = 4;
    for (var i = 0; i < n; i++) {
      var x = 180 + i * 36;
      ctx.beginPath();
      ctx.moveTo(x, 84);
      ctx.lineTo(x, crate ? crate.position.y - 20 : 400);
      ctx.stroke();
      ctx.save();
      ctx.translate(x, 110);
      ctx.rotate(spin);
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      ctx.restore();
    }
    if (rig && rig.dir === 'down') {
      ctx.strokeStyle = '#2a6fdb';
      ctx.beginPath();
      ctx.moveTo(180 + n * 36, 110);
      ctx.lineTo(180 + n * 36 + 40, 220);
      ctx.stroke();
      ctx.fillStyle = '#e23d4a';
      ctx.beginPath();
      ctx.arc(220 + n * 36, 236, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    if (crate) {
      ctx.fillStyle = '#f0a202';
      ctx.strokeStyle = '#1a2332';
      ctx.lineWidth = 3;
      var w = 70, h = 54;
      ctx.fillRect(crate.position.x - w / 2, crate.position.y - h / 2, w, h);
      ctx.strokeRect(crate.position.x - w / 2, crate.position.y - h / 2, w, h);
      ctx.fillStyle = '#1a2332';
      ctx.font = '700 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('貨', crate.position.x, crate.position.y + 6);
    }
    ctx.restore();
  }

  document.getElementById('hoist').addEventListener('click', hoist);
  document.getElementById('backmap').addEventListener('click', showMap);
  window.addEventListener('resize', resize);
  window.SMG2.bindMute();
  resize();
  bootEngine(430);
  showMap();
  requestAnimationFrame(frame);
  document.getElementById('start-match').addEventListener('click', function () {
    var n = Number((document.querySelector('[data-n].gold') || { dataset: { n: '2' } }).dataset.n);
    match = { n: n, round: 0, turn: 0, scores: [0, 0, 0, 0].slice(0, n) };
    enter(CROUND[0]);
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-n]'), function (b) {
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(document.querySelectorAll('[data-n]'), function (el) { el.classList.remove('gold'); });
      b.classList.add('gold');
    });
  });
  document.querySelector('[data-n="2"]').classList.add('gold');
  window.__crane = {
    startMatch: function (n) { match = { n: n, round: 0, turn: 0, scores: [0, 0, 0, 0].slice(0, n) }; enter(CROUND[0]); },
    scores: function () { return match ? match.scores.slice() : null; },
    enter: enter, pick: function (id) { picked = id; }, hoist: hoist, phase: function () { return phase; }, mode: function () { return mode; }
  };
})();
