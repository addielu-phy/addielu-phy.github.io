(function () {
  'use strict';

  var MISSIONS = window.SMG_MISSIONS;
  var app = document.getElementById('app');
  var mi = 0;
  var chosen = null;
  var step = 'pick';
  var stepMiss = 0;
  var missionMiss = 0;
  var stars = [];
  var anim = 0;
  var animDone = false;

  function nums(correct, extras) {
    var list = [];
    function add(x) {
      if (typeof x !== 'number' || !isFinite(x)) return;
      if (Math.abs(x - Math.round(x)) > 1e-6) return;
      x = Math.round(x);
      if (x <= 0 || list.indexOf(x) >= 0) return;
      list.push(x);
    }
    add(correct);
    extras.forEach(add);
    var k = 1;
    while (list.length < 4 && k < 50) {
      add(correct + k);
      add(correct - k);
      k += 1;
    }
    return list.slice(0, 4).sort(function (a, b) { return a - b; });
  }

  function scene(kind, p, thumb) {
    var lift = Math.round(64 * p);
    var bits = [];
    function rope(x1, y1, x2, y2, pull) {
      bits.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (pull ? '#2a6fdb' : '#1a2332') + '" stroke-width="4" stroke-linecap="round"/>');
    }
    function wheel(x, y) {
      var spin = Math.round(p * 300);
      bits.push('<g transform="translate(' + x + ' ' + y + ') rotate(' + spin + ')"><circle r="18" fill="#fff" stroke="#1a2332" stroke-width="3"/><circle r="3" fill="#1a2332"/><line x1="-11" y1="0" x2="11" y2="0" stroke="#e23d4a" stroke-width="3"/></g>');
    }
    function cargo(x, y) {
      bits.push('<g id="cargo" transform="translate(' + x + ' ' + y + ')"><rect x="-32" y="0" width="64" height="44" rx="6" fill="#f0a202" stroke="#1a2332" stroke-width="3"/><text x="0" y="28" text-anchor="middle" font-size="16" font-weight="800">箱子</text></g>');
    }
    function hand(x, y, up) {
      bits.push('<g transform="translate(' + x + ' ' + y + ')"><circle r="12" fill="#e23d4a" stroke="#1a2332" stroke-width="3"/><text x="0" y="32" text-anchor="middle" font-size="13" font-weight="800">' + (up ? '往上拉' : '往下拉') + '</text></g>');
    }
    bits.push('<line x1="12" y1="28" x2="308" y2="28" stroke="#1a2332" stroke-width="8" stroke-linecap="round"/>');
    if (kind === 'fixed') {
      rope(134, 82, 96, 158 + lift, true);
      rope(166, 82, 196, 198 - lift, false);
      wheel(150, 68);
      hand(96, 158 + lift, false);
      cargo(196, 202 - lift);
    } else if (kind === 'movable') {
      var py = 214 - lift;
      var hy = Math.max(58, 116 - lift);
      rope(102, 28, 102, py, false);
      rope(138, py, 188, hy, false);
      wheel(120, py);
      cargo(120, py + 24);
      hand(188, hy, true);
    } else if (kind === 'n2') {
      var my = 214 - lift;
      var hy2 = 158 + Math.round(lift * 0.55);
      rope(92, 28, 92, my, false);
      rope(128, my, 170, 80, false);
      rope(206, 80, 248, hy2, true);
      wheel(110, my);
      wheel(188, 68);
      cargo(110, my + 24);
      hand(248, hy2, false);
    } else if (kind === 'n3') {
      var yb = 210 - lift;
      rope(92, yb, 92, 78, false);
      rope(136, 78, 136, yb, false);
      rope(180, yb, 180, 78, false);
      rope(214, 78, 248, 146 + Math.round(lift * 0.45), true);
      wheel(114, 64);
      wheel(158, 64);
      wheel(136, yb);
      cargo(136, yb + 24);
      hand(248, 146 + Math.round(lift * 0.45), false);
    } else if (kind === 'n4') {
      var y4 = 210 - lift;
      [72, 112, 152, 192].forEach(function (x) { rope(x, y4, x, 78, false); });
      rope(228, 78, 262, 146 + Math.round(lift * 0.4), true);
      wheel(92, 64); wheel(132, 64); wheel(172, 64);
      wheel(112, y4); wheel(152, y4);
      cargo(132, y4 + 24);
      hand(262, 146 + Math.round(lift * 0.4), false);
    } else {
      var y5 = 214 - lift;
      [64, 98, 132, 166, 200].forEach(function (x) { rope(x, y5, x, 78, false); });
      rope(232, 78, 268, 150, true);
      wheel(81, 64); wheel(115, 64); wheel(149, 64); wheel(183, 64);
      wheel(98, y5); wheel(166, y5);
      cargo(132, y5 + 22);
      hand(268, 150, false);
    }
    return '<svg class="scene' + (thumb ? ' thumb' : '') + '" viewBox="0 0 320 340" role="img" aria-label="滑輪裝置">' + bits.join('') + '</svg>';
  }

  function showStart() {
    app.innerHTML = '<section class="panel"><h2>怎麼起重</h2>'
      + '<p>先看限制：拉力上限、繩子長度和施力方向。選一套做得到的裝置，再數<b>黑色承重繩</b>有幾段。</p>'
      + '<p>拉力 = 物重 ÷ 承重繩段數。拉繩長度 = 段數 × 上升高度。藍色的繩是已經繞過定滑輪的施力端，<b>不要算進去</b>。往上拉的動滑輪，兩段黑繩都算。</p>'
      + '<p class="legend"><span><i style="background:#1a2332"></i>承重繩</span><span><i style="background:#2a6fdb"></i>施力端（不計段數）</span></p>'
      + '<button class="btn primary" id="start" type="button">開始任務</button></section>';
    document.getElementById('start').addEventListener('click', function () {
      mi = 0;
      window.SMG.beep('go');
      beginMission();
    });
  }

  function beginMission() {
    chosen = null;
    step = 'pick';
    stepMiss = 0;
    missionMiss = 0;
    animDone = false;
    if (anim) cancelAnimationFrame(anim);
    render();
  }

  function mission() { return MISSIONS[mi]; }

  function render() {
    var m = mission();
    var dir = m.pullDir === 'up' ? '要往上拉' : '要往下拉';
    var html = '<div class="hud"><span class="pill">任務 ' + (mi + 1) + ' / ' + MISSIONS.length + '</span><span class="pill">' + m.title + '</span></div>'
      + '<section class="panel"><p>' + m.story + '</p><div class="chips">'
      + '<span class="chip">物重 ' + m.weight + ' kgw</span>'
      + '<span class="chip">升高 ' + m.height + ' m</span>'
      + '<span class="chip">拉力上限 ' + m.maxForce + ' kgw</span>'
      + '<span class="chip">繩長 ' + m.maxRope + ' m</span>'
      + '<span class="chip">' + dir + '</span></div>';
    if (step === 'pick') {
      html += '<div class="choices three" id="choices" style="margin-top:12px">';
      m.choices.forEach(function (c) {
        var up = c.dir === 'up';
        html += '<button class="btn machine" type="button" data-choice="' + c.id + '"><b>' + c.name + '</b>'
          + scene(c.id, 0, true)
          + '<span>' + (up ? '往上拉' : '往下拉') + '</span></button>';
      });
      html += '</div><p class="feedback" id="status" role="status"></p>';
    } else if (step === 'n' || step === 'F' || step === 's') {
      html += '<div id="scene">' + scene(chosen.id, 0, false) + '</div>';
      html += '<p id="ask"></p><div class="choices nums" id="choices"></div><p class="feedback" id="status" role="status"></p>';
    } else if (step === 'anim' || step === 'done') {
      html += '<div id="scene" data-progress="0">' + scene(chosen.id, 0, false) + '</div>';
      html += '<p class="pill" id="lift-read">高度 0 m ／ 已拉繩 0 m ／ 拉力 ' + window.SMGPhysics.trimNum(m.weight / chosen.n) + ' kgw</p>';
      html += '<div class="row"><button class="btn" id="skip-anim" type="button">跳過動畫</button></div>';
      html += '<div id="mission-done" hidden></div>';
    }
    html += '</section>';
    app.innerHTML = html;
    bind();
    if (step === 'anim') runAnim();
  }

  function bind() {
    if (step === 'pick') {
      Array.prototype.forEach.call(app.querySelectorAll('[data-choice]'), function (b) {
        b.addEventListener('click', function () { pickMachine(b.dataset.choice); });
      });
    } else if (step === 'n' || step === 'F' || step === 's') {
      fillStep();
    } else if (step === 'anim' || step === 'done') {
      var skip = document.getElementById('skip-anim');
      if (skip) skip.addEventListener('click', function () { finishAnim(true); });
    }
  }

  function pickMachine(id) {
    var m = mission();
    var choice = null;
    m.choices.forEach(function (c) { if (c.id === id) choice = c; });
    var fit = window.SMGPhysics.pulleyFit(m, choice);
    var fb = document.getElementById('status');
    if (!fit.ok) {
      missionMiss += 1;
      window.SMG.beep('bad');
      fb.className = 'feedback bad';
      fb.textContent = fit.reasons.join('') + '它有 ' + choice.n + ' 段承重繩，拉力 ' + window.SMGPhysics.trimNum(fit.F) + ' kgw，拉繩要 ' + window.SMGPhysics.trimNum(fit.s) + ' m。';
      return;
    }
    chosen = choice;
    step = 'n';
    stepMiss = 0;
    window.SMG.beep('ok');
    render();
  }

  function fillStep() {
    var m = mission();
    var ask = document.getElementById('ask');
    var box = document.getElementById('choices');
    var correct, extras, unit, label;
    if (step === 'n') {
      correct = chosen.n;
      extras = m.choices.map(function (c) { return c.n; }).concat([1, 2, 3, 4]);
      unit = ' 段';
      label = '黑色承重繩有幾段？';
    } else if (step === 'F') {
      correct = m.weight / chosen.n;
      extras = [m.weight].concat(m.choices.map(function (c) { return m.weight / c.n; }));
      unit = ' kgw';
      label = '拉力是多少？物重 ÷ 段數。';
    } else {
      correct = chosen.n * m.height;
      extras = [m.height].concat(m.choices.map(function (c) { return c.n * m.height; }));
      unit = ' m';
      label = '箱子升高 ' + m.height + ' m，拉繩要拉多長？';
    }
    ask.innerHTML = '<b>' + label + '</b>';
    box.innerHTML = '';
    nums(correct, extras).forEach(function (n) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.dataset.value = String(n);
      b.textContent = n + unit;
      b.addEventListener('click', function () { answerStep(n, correct, unit); });
      box.appendChild(b);
    });
  }

  function answerStep(n, correct, unit) {
    var fb = document.getElementById('status');
    if (Math.abs(n - correct) < 1e-6) {
      window.SMG.beep('ok');
      stepMiss = 0;
      if (step === 'n') step = 'F';
      else if (step === 'F') step = 's';
      else {
        step = 'anim';
        render();
        return;
      }
      render();
      return;
    }
    stepMiss += 1;
    missionMiss += 1;
    window.SMG.beep('bad');
    fb.className = 'feedback bad';
    if (stepMiss >= 2) {
      fb.textContent = '先看公式。答案是 ' + window.SMGPhysics.trimNum(correct) + unit + '。';
    } else if (step === 'n') {
      fb.textContent = '再數一次黑色的繩。藍色施力端不要算。';
    } else if (step === 'F') {
      fb.textContent = '拉力 = 物重 ÷ 承重繩段數。';
    } else {
      fb.textContent = '拉繩長度 = 段數 × 上升高度。';
    }
  }

  function runAnim() {
    if (window.SMG.reduced()) { finishAnim(false); return; }
    var t0 = performance.now();
    function frame(now) {
      var p = Math.min(1, (now - t0) / 1700);
      paintProgress(p);
      if (p < 1) anim = requestAnimationFrame(frame);
      else finishAnim(false);
    }
    anim = requestAnimationFrame(frame);
  }

  function paintProgress(p) {
    var sceneBox = document.getElementById('scene');
    if (!sceneBox) return;
    sceneBox.dataset.progress = String(p);
    sceneBox.innerHTML = scene(chosen.id, p, false);
    var m = mission();
    var read = document.getElementById('lift-read');
    if (read) {
      var h = Math.round(m.height * p * 100) / 100;
      var s = Math.round(chosen.n * m.height * p * 100) / 100;
      read.textContent = '高度 ' + h + ' m ／ 已拉繩 ' + s + ' m ／ 拉力 ' + (m.weight / chosen.n) + ' kgw';
    }
  }

  function finishAnim() {
    if (animDone) return;
    animDone = true;
    if (anim) cancelAnimationFrame(anim);
    paintProgress(1);
    var skip = document.getElementById('skip-anim');
    if (skip) skip.hidden = true;
    var m = mission();
    var F = m.weight / chosen.n;
    var s = chosen.n * m.height;
    var work = m.weight * m.height;
    var star = missionMiss === 0 ? 3 : (missionMiss === 1 ? 2 : 1);
    stars[mi] = star;
    window.SMG.beep('win');
    var box = document.getElementById('mission-done');
    var last = mi === MISSIONS.length - 1;
    box.hidden = false;
    box.innerHTML = '<div class="speech" id="done-copy"><p><b>任務完成。</b> ' + F + ' kgw × ' + s + ' m = ' + m.weight + ' kgw × ' + m.height + ' m = ' + work + ' kgw·m。</p>'
      + '<p>拉力做的功等於把箱子抬高的功。滑輪可以省力，但不能省功。</p>'
      + '<button class="btn primary" id="next" type="button">' + (last ? '看成績' : '下一項任務') + '</button></div>';
    document.getElementById('next').addEventListener('click', function () {
      if (last) showVictory();
      else { mi += 1; beginMission(); }
    });
  }

  function showVictory() {
    if (anim) cancelAnimationFrame(anim);
    var total = stars.reduce(function (s, n) { return s + (n || 0); }, 0);
    app.innerHTML = '<section class="panel" id="victory"><h2>五個箱子都上去了</h2>'
      + '<p class="cardname">' + total + ' / 15 ★</p>'
      + '<p>段數 n：拉力 = 物重 / n，拉繩 = n × 高度。定滑輪 n = 1，只改方向。動滑輪通常 n = 2。理想情況不計摩擦、不計滑輪重，所以兩邊的功一樣大。</p>'
      + '<div class="row"><button class="btn primary" id="again" type="button">再吊一輪</button><a class="btn" href="./">回任務選擇</a></div></section>';
    document.getElementById('again').addEventListener('click', function () {
      mi = 0;
      stars = [];
      beginMission();
    });
  }

  window.SMG.bindMute();
  showStart();
})();
