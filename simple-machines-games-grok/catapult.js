(function () {
  'use strict';
  var B = window.SMGBallistics;
  var C = B.C;
  var Matter = window.Matter;
  var LEVELS = B.LEVELS;
  var cv = document.getElementById('cv');
  var ctx = cv.getContext('2d');
  var stars = window.SMG2.load('catapult-stars', {});
  var best = window.SMG2.load('catapult-best', 0);
  var combo = window.SMG2.load('catapult-combo', 0);
  var score = 0;
  var li = 0;
  var fx = 250;
  var rel = 24;
  var de = 140;
  var phase = 'map';
  var shots = 0;
  var engine = null;
  var stone = null;
  var dots = [];
  var swing = 0;
  var shake = 0;
  var particles = [];
  var message = '';
  var acc = 0;
  var last = 0;
  var NAMES = ['紅隊', '黃隊', '綠隊', '藍隊'];
  var ROUNDS = [0, 1, 3];
  var match = null;
  var minDist = 1e9;
  var maxX = 0;

  function level() { return LEVELS[li]; }
  function shotOf() {
    var L = level();
    if (!L) return { ok: false };
    if (L.mode === 'c3') return B.launch3(de, rel, L.F, L.Ws, -16);
    return B.launch1(fx, rel, L.Wc, L.Ws, L.Wb || 0);
  }
  function advText(a) { return a === 'force' ? '省力' : (a === 'speed' ? '省時' : '等臂'); }
  function clsText(k) { return k === 3 ? '第三種' : '第一種'; }

  function predict(shot) {
    if (!shot.ok) return [];
    var ghost = Matter.Engine.create();
    ghost.gravity.y = 1;
    ghost.gravity.scale = C.G / 1e6;
    var ball = Matter.Bodies.circle(shot.x, shot.y, 10, { frictionAir: 0, friction: 0, collisionFilter: { mask: 0 } });
    Matter.Body.setVelocity(ball, { x: shot.vx / 60, y: shot.vy / 60 });
    Matter.Composite.add(ghost.world, ball);
    var pts = [];
    for (var i = 0; i < 90; i++) {
      Matter.Engine.update(ghost, 1000 / 60);
      Matter.Engine.update(ghost, 1000 / 60);
      pts.push({ x: ball.position.x, y: ball.position.y });
      if (ball.position.y > C.GROUND) break;
    }
    return pts;
  }

  function makeEngine() {
    engine = Matter.Engine.create();
    engine.gravity.y = 1;
    engine.gravity.scale = C.G / 1e6;
    var ground = Matter.Bodies.rectangle(480, C.GROUND + 30, 1200, 60, { isStatic: true, friction: 0.4 });
    Matter.Composite.add(engine.world, ground);
    stone = null;
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = cv.clientWidth || 960;
    var h = w * 540 / 960;
    cv.style.height = h + 'px';
    cv.width = Math.round(960 * dpr);
    cv.height = Math.round(540 * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function enter(i) {
    li = i;
    var L = level();
    fx = L.mode === 'c3' ? C.RIGHT : 245;
    rel = L.lockRel ? L.rel : 20;
    de = 110;
    shots = 0;
    message = '';
    phase = 'aim';
    particles = [];
    makeEngine();
    syncControls();
    refreshDots();
    showPlay();
  }

  function syncControls() {
    var L = level();
    document.getElementById('fx-wrap').hidden = L.mode !== 'c1';
    document.getElementById('de-wrap').hidden = L.mode !== 'c3';
    document.getElementById('rel').disabled = !!L.lockRel;
    document.getElementById('fx').value = fx;
    document.getElementById('rel').value = rel;
    document.getElementById('de').value = de;
    paintReadout();
  }

  function paintReadout() {
    var s = shotOf();
    var box = document.getElementById('readout');
    if (!box) return;
    var arm = '施力臂 ' + Math.round(s.dc) + '　抗力臂 ' + Math.round(s.ds);
    var kind = clsText(s.klass) + ' · ' + advText(s.adv);
    var power = s.ok ? '轉得動' : '轉不起來';
    box.textContent = arm + '　' + kind + '　' + power;
  }

  function refreshDots() {
    dots = predict(shotOf());
    paintReadout();
  }

  function showMap() {
    phase = 'map';
    var html = '';
    LEVELS.forEach(function (L, i) {
      var open = i === 0 || stars[LEVELS[i - 1].id];
      var st = stars[L.id] || 0;
      html += '<button type="button" class="btn" data-lv="' + i + '"' + (open ? '' : ' disabled') + '>'
        + (i + 1) + '. ' + L.title + (st ? ' ' + '★'.repeat(st) : '') + '</button>';
    });
    document.getElementById('map').innerHTML = html;
    document.getElementById('map-panel').hidden = false;
    document.getElementById('play-panel').hidden = true;
    document.getElementById('best').textContent = best;
    document.getElementById('combo').textContent = combo;
    Array.prototype.forEach.call(document.querySelectorAll('[data-lv]'), function (b) {
      b.addEventListener('click', function () { if (!b.disabled) enter(Number(b.dataset.lv)); });
    });
  }

  function showPlay() {
    document.getElementById('map-panel').hidden = true;
    document.getElementById('play-panel').hidden = false;
    var L = level();
    document.getElementById('lv-title').textContent = (match ? ('第 ' + (match.round + 1) + ' 回合 · ' + NAMES[match.turn] + ' · ') : '') + L.title;
    document.getElementById('teach').textContent = L.teach;
    document.getElementById('banner').textContent = '';
    document.getElementById('banner').className = 'banner';
  }

  function fire() {
    if (phase !== 'aim') return;
    minDist = 1e9;
    maxX = 0;
    var s = shotOf();
    shots += 1;
    document.getElementById('shots').textContent = shots;
    if (!s.ok) {
      message = '轉不起來。配重側的力矩不夠，把支點挪近石頭，或把施力臂拉長。';
      window.SMG2.beep('bad');
      shake = 8;
      document.getElementById('banner').className = 'banner bad';
      document.getElementById('banner').textContent = message;
      return;
    }
    phase = 'swing';
    swing = 0;
    window.SMG2.beep('fire');
    document.getElementById('banner').textContent = '';
  }

  function releaseStone() {
    var s = shotOf();
    stone = Matter.Bodies.circle(s.x, s.y, 16, { frictionAir: 0, friction: 0.05, restitution: 0.2, density: 0.004 });
    Matter.Body.setVelocity(stone, { x: s.vx / 60, y: s.vy / 60 });
    Matter.Composite.add(engine.world, stone);
    phase = 'flight';
  }

  function burst(x, y, color) {
    for (var i = 0; i < 16; i++) {
      particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.8) * 8, life: 28, color: color });
    }
  }

  function boardHTML(turn) {
    if (!match) return '';
    var html = '';
    for (var i = 0; i < match.n; i++) {
      html += '<div class="p c' + i + (i === turn ? ' on' : '') + '">' + NAMES[i] + '<b>' + match.scores[i] + '</b></div>';
    }
    return html;
  }
  function paintBoard(turn) {
    var box = document.getElementById('board');
    if (box) box.innerHTML = boardHTML(turn);
  }
  function advanceMatch() {
    if (match.turn + 1 < match.n) { match.turn += 1; enter(ROUNDS[match.round]); return; }
    if (match.round + 1 < ROUNDS.length) { match.round += 1; match.turn = 0; enter(ROUNDS[match.round]); return; }
    var rank = [];
    for (var i = 0; i < match.n; i++) rank.push({ i: i, s: match.scores[i] });
    rank.sort(function (a, b) { return b.s - a.s; });
    window.SMG2.save('catapult-party', { scores: match.scores.slice(), winner: NAMES[rank[0].i] });
    phase = 'map';
    document.getElementById('play-panel').hidden = true;
    document.getElementById('map-panel').hidden = false;
    document.getElementById('board').innerHTML = '<p class="banner ok">冠軍是' + NAMES[rank[0].i] + '</p>' + boardHTML(-1);
    match = null;
    window.SMG2.beep('win');
  }
  function finish(hit) {
    phase = 'done';
    var L = level();
    var banner = document.getElementById('banner');
    if (match) {
      var accPts = hit ? Math.round(90 * (1 - Math.min(1, minDist / L.target.r))) : 0;
      var distPts = Math.round(Math.max(0, maxX - 80) / 28);
      var pts = accPts + distPts;
      match.scores[match.turn] += pts;
      paintBoard(match.turn);
      window.SMG2.beep(hit ? 'hit' : 'miss');
      banner.className = hit ? 'banner ok' : 'banner bad';
      banner.innerHTML = NAMES[match.turn] + (hit ? ' 命中' : ' 沒中') + '。準度 ' + accPts + '，距離 ' + distPts + '，本回合計 +' + pts
        + '<div class="board">' + boardHTML(match.turn) + '</div>'
        + '<button type="button" class="btn primary" id="pass">換下一位</button>';
      document.getElementById('pass').addEventListener('click', advanceMatch);
      return;
    }
    if (hit) {
      var star = shots === 1 ? 3 : (shots === 2 ? 2 : 1);
      var prev = stars[L.id] || 0;
      if (star > prev) stars[L.id] = star;
      if (star === 3) combo += 1; else combo = 0;
      var gain = star * 100 * Math.max(1, combo);
      score += gain;
      if (score > best) best = score;
      window.SMG2.save('catapult-stars', stars);
      window.SMG2.save('catapult-best', best);
      window.SMG2.save('catapult-combo', combo);
      window.SMG2.beep(combo >= 2 ? 'combo' : 'hit');
      shake = 10;
      if (stone) burst(stone.position.x, stone.position.y, '#f0a202');
      banner.className = 'banner ok';
      banner.innerHTML = '命中！' + '★'.repeat(star) + '　+' + gain + (combo >= 2 ? '　連擊 ×' + combo : '')
        + '<div class="row" style="margin-top:8px"><button type="button" class="btn primary" id="next">下一關</button><button type="button" class="btn" id="retry">再投一次</button></div>';
    } else {
      window.SMG2.beep('miss');
      banner.className = 'banner bad';
      banner.innerHTML = '沒打中。看預測彈道再調支點。'
        + '<div class="row" style="margin-top:8px"><button type="button" class="btn primary" id="again">再射</button></div>';
    }
    var again = document.getElementById('again');
    if (again) again.addEventListener('click', function () { phase = 'aim'; stone = null; makeEngine(); banner.textContent = ''; });
    var retry = document.getElementById('retry');
    if (retry) retry.addEventListener('click', function () { enter(li); });
    var next = document.getElementById('next');
    if (next) next.addEventListener('click', function () {
      if (li + 1 < LEVELS.length) enter(li + 1);
      else showMap();
    });
    document.getElementById('combo').textContent = combo;
    document.getElementById('best').textContent = best;
  }

  function stepFlight() {
    if (!stone) return;
    var t = level().target;
    var p = stone.position;
    var d = Math.hypot(p.x - t.x, p.y - t.y);
    if (d < minDist) minDist = d;
    if (p.x > maxX) maxX = p.x;
    if (d < t.r) { finish(true); return; }
    if (p.y > C.GROUND - 8 || p.x > 1000 || p.x < -30) finish(false);
  }

  function frame(now) {
    if (!last) last = now;
    var dt = Math.min(48, now - last);
    last = now;
    if (phase === 'flight' || phase === 'swing') {
      acc += dt;
      var n = 0;
      while (acc >= 1000 / 60 && n < 3) {
        if (phase === 'flight') Matter.Engine.update(engine, 1000 / 60);
        acc -= 1000 / 60;
        n++;
      }
    }
    if (phase === 'swing') {
      swing += dt / (window.SMG2.reduced() ? 180 : 420);
      if (swing >= 1) releaseStone();
    }
    if (phase === 'flight') stepFlight();
    if (shake > 0) shake *= 0.85;
    particles.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.life--; });
    particles = particles.filter(function (p) { return p.life > 0; });
    draw();
    requestAnimationFrame(frame);
  }

  function beamAngle() {
    var L = level();
    if (!L || phase === 'map') return C.START;
    var start = L.mode === 'c3' ? -16 : C.START;
    if (phase === 'swing') {
      var k = swing < 1 ? swing : 1;
      k = k * k * (3 - 2 * k);
      return start + (rel - start) * k;
    }
    if (phase === 'flight' || phase === 'done') return rel;
    return start;
  }

  function draw() {
    ctx.clearRect(0, 0, 960, 540);
    ctx.save();
    if (shake > 0.4) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    var g = ctx.createLinearGradient(0, 0, 0, 540);
    g.addColorStop(0, '#8ec8f5');
    g.addColorStop(1, '#e7f6d8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 960, 540);
    ctx.fillStyle = '#67a35a';
    ctx.fillRect(0, C.GROUND, 960, 40);
    ctx.fillStyle = '#4d7c43';
    ctx.fillRect(0, C.GROUND, 960, 8);
    if (phase !== 'map' && level()) drawTarget(level().target);
    ctx.fillStyle = 'rgba(23,32,51,.45)';
    dots.forEach(function (p) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    if (phase !== 'map' && level()) drawMachine(beamAngle());
    if (stone && (phase === 'flight' || phase === 'done')) {
      ctx.fillStyle = '#5b4636';
      ctx.beginPath();
      ctx.arc(stone.position.x, stone.position.y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1a2332';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    particles.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.life / 28);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 6, 6);
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  }

  function drawTarget(t) {
    if (t.kind === 'balloon') {
      ctx.fillStyle = '#e23d4a';
      ctx.beginPath();
      ctx.ellipse(t.x, t.y, t.r * 0.8, t.r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1a2332';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(t.x, t.y + t.r);
      ctx.lineTo(t.x, t.y + t.r + 28);
      ctx.stroke();
    } else if (t.kind === 'window') {
      ctx.fillStyle = '#6b4a32';
      ctx.fillRect(t.x - 46, t.y - 58, 92, 116);
      ctx.fillStyle = '#f7e27a';
      ctx.fillRect(t.x - t.r * 0.7, t.y - t.r * 0.8, t.r * 1.4, t.r * 1.5);
      ctx.strokeStyle = '#1a2332';
      ctx.strokeRect(t.x - 46, t.y - 58, 92, 116);
    } else if (t.kind === 'scare') {
      ctx.fillStyle = '#f0a202';
      ctx.beginPath();
      ctx.arc(t.x, t.y - 10, t.r * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(t.x - 6, t.y, 12, t.r);
      ctx.strokeStyle = '#1a2332';
      ctx.stroke();
    } else {
      ctx.fillStyle = '#c9853a';
      ctx.fillRect(t.x - t.r, t.y - t.r * 0.7, t.r * 2, t.r * 1.4);
      ctx.strokeStyle = '#1a2332';
      ctx.lineWidth = 3;
      ctx.strokeRect(t.x - t.r, t.y - t.r * 0.7, t.r * 2, t.r * 1.4);
    }
  }

  function drawMachine(angleDeg) {
    var L = level();
    var ang = angleDeg * Math.PI / 180;
    var pivot = L.mode === 'c3' ? C.RIGHT : fx;
    ctx.save();
    ctx.translate(pivot, C.BEAM_Y);
    ctx.rotate(-ang);
    ctx.fillStyle = '#c9853a';
    ctx.strokeStyle = '#1a2332';
    ctx.lineWidth = 3;
    var x0 = C.LEFT - pivot;
    var x1 = C.RIGHT - pivot;
    ctx.fillRect(x0, -10, x1 - x0, 20);
    ctx.strokeRect(x0, -10, x1 - x0, 20);
    if (L.mode === 'c1') {
      ctx.fillStyle = '#2a6fdb';
      ctx.fillRect(x1 - 22, -28, 36, 28);
      ctx.strokeRect(x1 - 22, -28, 36, 28);
      if (phase === 'aim' || phase === 'swing') {
        ctx.fillStyle = '#5b4636';
        ctx.beginPath();
        ctx.arc(x0 + 8, -18, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      if (phase === 'aim' || phase === 'swing') {
        ctx.fillStyle = '#5b4636';
        ctx.beginPath();
        ctx.arc(x0 + 10, -18, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      var hand = -de;
      ctx.fillStyle = '#e23d4a';
      ctx.beginPath();
      ctx.arc(hand, -16, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#1a2332';
    ctx.beginPath();
    ctx.moveTo(pivot - 22, C.BEAM_Y + 28);
    ctx.lineTo(pivot + 22, C.BEAM_Y + 28);
    ctx.lineTo(pivot, C.BEAM_Y + 4);
    ctx.fill();
  }

  document.getElementById('fx').addEventListener('input', function (e) {
    fx = Number(e.target.value);
    if (phase === 'aim') refreshDots();
  });
  document.getElementById('rel').addEventListener('input', function (e) {
    rel = Number(e.target.value);
    if (phase === 'aim') refreshDots();
  });
  document.getElementById('de').addEventListener('input', function (e) {
    de = Number(e.target.value);
    if (phase === 'aim') refreshDots();
  });
  document.getElementById('fire').addEventListener('click', fire);
  document.getElementById('hint').addEventListener('click', function () {
    if (phase === 'map') return;
    document.getElementById('banner').className = 'banner';
    document.getElementById('banner').textContent = level().hint;
  });
  document.getElementById('backmap').addEventListener('click', showMap);
  window.addEventListener('resize', resize);
  window.SMG2.bindMute();
  resize();
  showMap();
  requestAnimationFrame(frame);
  document.getElementById('start-match').addEventListener('click', function () {
    var n = Number((document.querySelector('#count-pick .gold') || { dataset: { n: '2' } }).dataset.n);
    match = { n: n, round: 0, turn: 0, scores: [0, 0, 0, 0].slice(0, n) };
    paintBoard(0);
    enter(ROUNDS[0]);
  });
  Array.prototype.forEach.call(document.querySelectorAll('#count-pick [data-n]'), function (b) {
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(document.querySelectorAll('#count-pick [data-n]'), function (el) { el.classList.remove('gold'); });
      b.classList.add('gold');
    });
  });
  document.querySelector('#count-pick [data-n="2"]').classList.add('gold');
  window.__catapult = {
    startMatch: function (n) {
      match = { n: n, round: 0, turn: 0, scores: [0, 0, 0, 0].slice(0, n) };
      paintBoard(0);
      enter(ROUNDS[0]);
    },
    scores: function () { return match ? match.scores.slice() : null; },
    enter: enter,
    set: function (o) {
      if (o.fx != null) { fx = o.fx; document.getElementById('fx').value = fx; }
      if (o.rel != null) { rel = o.rel; document.getElementById('rel').value = rel; document.getElementById('rel').disabled = false; }
      if (o.de != null) { de = o.de; document.getElementById('de').value = de; }
      refreshDots();
    },
    fire: fire,
    phase: function () { return phase; }
  };
})();
