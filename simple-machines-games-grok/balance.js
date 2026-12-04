(function () {
  'use strict';

  var LEVELS = window.SMG_LEVELS;
  var app = document.getElementById('app');
  var levelIndex = 0;
  var pool = [];
  var seq = 1;
  var selected = null;
  var hinted = false;
  var tries = 0;
  var cleared = [];
  var stars = [];
  var drag = null;
  var suppressClick = false;

  function infoOf(level, tokens) {
    var placed = tokens.filter(function (t) { return t.cm !== null; }).map(function (t) {
      return { w: t.w, cm: t.cm };
    });
    return window.SMGPhysics.contributions(level, placed);
  }

  function pct(level, cm) {
    var xs = level.slots.concat([0, level.barArmCm]);
    var min = Math.min.apply(null, xs);
    var max = Math.max.apply(null, xs);
    var pad = Math.max(18, (max - min) * 0.28);
    min -= pad;
    max += pad;
    return ((cm - min) / (max - min)) * 100;
  }

  function tokenClass(w, extra) {
    return 'token w' + w + (extra ? ' ' + extra : '');
  }

  function showMap() {
    var done = cleared.filter(Boolean).length;
    var html = '<section class="panel"><h2>選擇關卡</h2><p>由易到難。後面的關卡，桿子自己的重量也會產生力矩。</p>'
      + '<div class="map" id="map">';
    LEVELS.forEach(function (lv, i) {
      var open = i === 0 || cleared[i - 1] || cleared[i];
      html += '<button class="btn ' + (cleared[i] ? 'good' : '') + '" type="button" data-level="' + i + '"'
        + (open ? '' : ' disabled') + '>' + (i + 1) + '. ' + lv.title
        + (cleared[i] ? ' ★'.repeat(stars[i] || 1) : (open ? '' : '（鎖定）')) + '</button>';
    });
    html += '</div></section>';
    if (done === LEVELS.length) {
      html += '<section class="panel" id="victory"><h2>六關都平衡了</h2>'
        + '<p>桿重通過重心。重心在支點上，力矩是 0；重心偏離支點，就要把桿重 × 力臂算進去。支點托住的力等於全部向下的力，但它通過支點，所以力矩是 0。</p>'
        + '<button class="btn primary" id="replay" type="button">從第一關再挑戰</button></section>';
    }
    app.innerHTML = html;
    Array.prototype.forEach.call(app.querySelectorAll('[data-level]'), function (b) {
      b.addEventListener('click', function () {
        if (b.disabled) return;
        enterLevel(Number(b.dataset.level));
      });
    });
    var replay = document.getElementById('replay');
    if (replay) replay.addEventListener('click', function () { enterLevel(0); });
  }

  function enterLevel(i) {
    levelIndex = i;
    var level = LEVELS[i];
    pool = level.inventory.map(function (w) {
      return { id: seq++, w: w, cm: null };
    });
    selected = null;
    hinted = false;
    tries = 0;
    window.SMG.beep('go');
    renderPlay();
  }

  function current() { return LEVELS[levelIndex]; }

  function renderPlay() {
    var level = current();
    var info = infoOf(level, pool);
    var ang = Math.max(-13, Math.min(13, info.net / 50));
    var ox = pct(level, 0);
    var html = '<div class="hud"><span class="pill">第 ' + (levelIndex + 1) + ' / ' + LEVELS.length + ' 關</span>'
      + '<span class="pill">' + level.title + '</span></div>'
      + '<section class="panel"><p>' + level.teach + '</p>'
      + '<div class="arena" id="arena"><div class="rot" id="rot" style="--ox:' + ox + '%;--tilt:' + ang + 'deg;transform:rotate(' + ang + 'deg)">';
    html += '<div class="beam"></div>';
    if (level.barWeight && level.barArmCm !== 0) {
      html += '<div class="cmflag" style="left:' + pct(level, level.barArmCm) + '%">桿重 ' + level.barWeight + ' gw</div>';
    }
    level.slots.forEach(function (cm) {
      html += '<div class="slot" data-cm="' + cm + '" style="left:' + pct(level, cm) + '%" role="button" tabindex="0">'
        + '<div class="stack">';
      level.fixed.forEach(function (f) {
        if (f.cm === cm) html += '<span class="' + tokenClass(f.w, 'fixed') + '">' + f.w + '</span>';
      });
      pool.forEach(function (t) {
        if (t.cm === cm) {
          html += '<button type="button" class="' + tokenClass(t.w, selected === t.id ? 'sel' : '') + '" data-token="' + t.id + '">' + t.w + '</button>';
        }
      });
      html += '</div><i class="peg"></i><span class="dist">' + (cm < 0 ? '左' + (-cm) : '右' + cm) + '</span></div>';
    });
    html += '</div><div class="tri" style="left:' + ox + '%"></div></div>';
    var barT = level.barWeight * level.barArmCm;
    var barLine = !level.barWeight
      ? '本題不計桿重'
      : (barT === 0 ? '桿重 ' + level.barWeight + ' gw，力矩 0（重心在支點）' : '桿重力矩 ' + (barT > 0 ? '順時針 ' : '逆時針 ') + Math.abs(barT) + ' gw·cm');
    html += '<p class="legend">' + barLine + '　·　掛鉤數字是力臂（cm）　·　灰色砝碼固定</p>';
    html += '<div class="readout"><div>順時針<div class="big" id="cw">' + info.cw + '</div>gw·cm</div>'
      + '<div>逆時針<div class="big" id="ccw">' + info.ccw + '</div>gw·cm</div></div>';
    html += '<p class="feedback" id="status" role="status">' + (info.net === 0 ? '左右力矩相等。' : (info.net > 0 ? '順時針還多 ' + info.net + ' gw·cm。' : '逆時針還多 ' + (-info.net) + ' gw·cm。')) + '</p>';
    html += '<p><b>砝碼</b>（點一顆，再點掛鉤；也可以拖）</p><div class="dock" id="dock">';
    pool.forEach(function (t) {
      if (t.cm === null) {
        html += '<button type="button" class="' + tokenClass(t.w, selected === t.id ? 'sel' : '') + '" data-token="' + t.id + '">' + t.w + ' gw</button>';
      }
    });
    html += '</div><div class="row" style="margin-top:10px">'
      + '<button class="btn primary" id="check" type="button">檢查平衡</button>'
      + '<button class="btn" id="hint" type="button">提示</button>'
      + '<button class="btn ghost" id="reset" type="button">清空</button>'
      + '<button class="btn ghost" id="back" type="button">關卡地圖</button></div>';
    html += '<div id="success" hidden></div></section>';
    app.innerHTML = html;
    bindPlay();
  }

  function bindPlay() {
    Array.prototype.forEach.call(app.querySelectorAll('[data-token]'), function (btn) {
      btn.addEventListener('pointerdown', onDown);
      btn.addEventListener('click', onTokenClick);
    });
    Array.prototype.forEach.call(app.querySelectorAll('.slot'), function (slot) {
      slot.addEventListener('click', function () {
        if (!selected) return;
        var token = findToken(selected);
        if (!token) return;
        token.cm = Number(slot.dataset.cm);
        selected = null;
        window.SMG.beep('ok');
        renderPlay();
      });
    });
    document.getElementById('check').addEventListener('click', onCheck);
    document.getElementById('hint').addEventListener('click', function () {
      hinted = true;
      var fb = document.getElementById('status');
      fb.className = 'feedback';
      fb.textContent = current().hint;
    });
    document.getElementById('reset').addEventListener('click', function () {
      pool.forEach(function (t) { t.cm = null; });
      selected = null;
      renderPlay();
    });
    document.getElementById('back').addEventListener('click', showMap);
  }

  function findToken(id) {
    for (var i = 0; i < pool.length; i++) if (pool[i].id === id) return pool[i];
    return null;
  }

  function onTokenClick(e) {
    if (suppressClick) { suppressClick = false; e.preventDefault(); e.stopPropagation(); return; }
    var token = findToken(Number(e.currentTarget.dataset.token));
    if (!token) return;
    e.stopPropagation();
    if (selected && selected !== token.id && token.cm !== null) {
      var moving = findToken(selected);
      if (moving) moving.cm = token.cm;
      selected = null;
      window.SMG.beep('ok');
      renderPlay();
      return;
    }
    if (token.cm !== null) {
      token.cm = null;
      selected = null;
      renderPlay();
      return;
    }
    selected = selected === token.id ? null : token.id;
    renderPlay();
  }

  function onDown(e) {
    if (e.button != null && e.button !== 0) return;
    var token = findToken(Number(e.currentTarget.dataset.token));
    if (!token) return;
    drag = {
      id: token.id,
      x: e.clientX,
      y: e.clientY,
      moved: false,
      pointer: e.pointerId
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.addEventListener('pointermove', onMove);
    e.currentTarget.addEventListener('pointerup', onUp);
    e.currentTarget.addEventListener('pointercancel', onUp);
  }

  function onMove(e) {
    if (!drag || e.pointerId !== drag.pointer) return;
    var dx = e.clientX - drag.x;
    var dy = e.clientY - drag.y;
    if (!drag.moved && (dx * dx + dy * dy) < 64) return;
    drag.moved = true;
    var token = findToken(drag.id);
    var floater = document.getElementById('floater');
    if (!floater) {
      floater = document.createElement('div');
      floater.id = 'floater';
      floater.className = 'floater ' + tokenClass(token.w);
      floater.textContent = token.w + ' gw';
      document.body.appendChild(floater);
    }
    floater.style.left = e.clientX + 'px';
    floater.style.top = e.clientY + 'px';
  }

  function onUp(e) {
    if (!drag || e.pointerId !== drag.pointer) return;
    e.currentTarget.removeEventListener('pointermove', onMove);
    e.currentTarget.removeEventListener('pointerup', onUp);
    e.currentTarget.removeEventListener('pointercancel', onUp);
    var moved = drag.moved;
    var id = drag.id;
    drag = null;
    var floater = document.getElementById('floater');
    if (floater) floater.remove();
    if (!moved) return;
    suppressClick = true;
    setTimeout(function () { suppressClick = false; }, 400);
    var token = findToken(id);
    var under = document.elementFromPoint(e.clientX, e.clientY);
    var slot = under && under.closest ? under.closest('.slot') : null;
    if (slot) token.cm = Number(slot.dataset.cm);
    else token.cm = null;
    selected = null;
    renderPlay();
  }

  function onCheck() {
    var level = current();
    var info = infoOf(level, pool);
    var fb = document.getElementById('status');
    if (info.net !== 0) {
      tries += 1;
      window.SMG.beep('bad');
      fb.className = 'feedback bad';
      fb.textContent = info.net > 0
        ? '還沒平衡。順時針多了 ' + info.net + ' gw·cm，把左邊加重力矩，或把右邊的砝碼拿掉一些。'
        : '還沒平衡。逆時針多了 ' + (-info.net) + ' gw·cm，把右邊加重力矩，或把左邊的砝碼拿掉一些。';
      return;
    }
    var star = 3;
    if (hinted) star -= 1;
    if (tries > 0) star -= 1;
    if (star < 1) star = 1;
    stars[levelIndex] = Math.max(stars[levelIndex] || 0, star);
    cleared[levelIndex] = true;
    window.SMG.beep('win');
    fb.className = 'feedback ok';
    fb.textContent = '平衡了！';
    var box = document.getElementById('success');
    var last = levelIndex === LEVELS.length - 1;
    box.hidden = false;
    box.innerHTML = '<div class="speech"><p><b>平衡了。</b>順時針 ' + info.cw + ' gw·cm = 逆時針 ' + info.ccw + ' gw·cm。</p>'
      + '<p>支點向上托住 ' + info.support + ' gw，等於全部向下的力。這個力通過支點，力矩是 0，列力矩式時不用把它寫進去。</p>'
      + '<button class="btn primary" id="next-level" type="button">' + (last ? '看通關結語' : '下一關') + '</button></div>';
    document.getElementById('next-level').addEventListener('click', function () {
      if (last) showMap();
      else enterLevel(levelIndex + 1);
    });
  }

  window.SMG.bindMute();
  showMap();
})();
