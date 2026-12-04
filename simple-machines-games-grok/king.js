(function () {
  'use strict';

  var STAGES = window.SMG_STAGES;
  var QUESTIONS = window.SMG_QUESTIONS;
  var app = document.getElementById('app');
  var si = 0;
  var qi = 0;
  var hearts = 3;
  var score = 0;
  var stagePoints = 0;
  var combo = 0;
  var disabled = {};
  var solved = false;
  var qMiss = 0;
  var failed = false;

  function list(stageIndex) {
    return QUESTIONS.filter(function (q) { return q.stage === stageIndex; });
  }
  function qNow() { return list(si)[qi]; }
  function add(n) { score += n; stagePoints += n; }

  function showStart() {
    app.innerHTML = '<section class="panel"><h2>四關闖過去</h2>'
      + '<p>斜面、螺旋、輪軸，最後是功的原理魔王。算式可以隨時打開下面的公式卡。答錯會掉一顆心，三顆心用完就重打這一關。</p>'
      + '<p>理想機械不計摩擦。有摩擦的題目會在題幹寫明。</p>'
      + '<button class="btn primary" id="start" type="button">進入峽谷</button></section>';
    document.getElementById('start').addEventListener('click', function () {
      si = 0; score = 0;
      window.SMG.beep('go');
      showIntro();
    });
  }

  function showIntro() {
    var stage = STAGES[si];
    var qs = list(si);
    solved = false; failed = false; disabled = {}; qMiss = 0; hearts = 3; combo = 0; qi = 0; stagePoints = 0;
    app.innerHTML = '<section class="panel" id="intro"><p class="tag">' + (stage.final ? 'Boss' : '第 ' + (si + 1) + ' 關') + '</p>'
      + '<h2>' + stage.title + '</h2><p class="cardname">' + stage.boss + '</p><p>' + stage.blurb + '</p>'
      + '<p>這一關 ' + qs.length + ' 題，心 × 3。</p>'
      + '<button class="btn primary" id="stage-go" type="button">開始挑戰</button></section>';
    document.getElementById('stage-go').addEventListener('click', function () {
      window.SMG.beep('go');
      renderQ();
    });
  }

  function renderQ() {
    var stage = STAGES[si];
    var qs = list(si);
    var q = qNow();
    var hp = (qs.length - qi) / qs.length;
    var html = '<div class="hud"><span class="pill">分數 <b>' + score + '</b></span>'
      + '<span class="pill">連擊 <b>' + combo + '</b></span>'
      + '<span class="hearts" aria-label="剩下' + hearts + '顆心">' + heartText() + '</span></div>'
      + '<section class="panel"><p class="tag">' + stage.boss + ' · ' + (qi + 1) + ' / ' + qs.length + '</p>'
      + '<div class="hp" aria-hidden="true"><i style="width:' + Math.round(hp * 100) + '%"></i></div>'
      + '<p class="qtext" id="qtext">' + q.q + '</p><div class="choices" id="choices"></div>'
      + '<div class="speech" id="explain"' + (solved || failed || qMiss ? '' : ' hidden') + '></div>'
      + '<div class="row" id="next-row" style="margin-top:10px"></div></section>';
    app.innerHTML = html;
    var box = document.getElementById('choices');
    q.options.forEach(function (text, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.dataset.opt = String(i);
      b.textContent = text;
      if (disabled[i]) b.classList.add('bad');
      if (solved && i === q.answer) b.classList.add('good');
      if (solved || failed || disabled[i]) b.disabled = true;
      b.addEventListener('click', function () { pick(i); });
      box.appendChild(b);
    });
    var explain = document.getElementById('explain');
    if (solved) {
      explain.hidden = false;
      explain.innerHTML = '<p>' + q.why + '</p>';
      document.getElementById('next-row').innerHTML = '<button class="btn primary" id="next" type="button">'
        + (qi === qs.length - 1 ? '結算這關' : '下一題') + '</button>';
      document.getElementById('next').addEventListener('click', nextQ);
    } else if (failed) {
      explain.hidden = false;
      explain.innerHTML = '<p>' + q.why + '</p><p>心跳用完了。看完說明，再打這一關。</p>';
      document.getElementById('next-row').innerHTML = '<button class="btn primary" id="retry" type="button">再戰本關</button>';
      document.getElementById('retry').addEventListener('click', function () {
        score -= stagePoints;
        if (score < 0) score = 0;
        showIntro();
      });
    } else if (qMiss) {
      explain.hidden = false;
      explain.textContent = '還不是這一個。' + (hearts === 1 ? '只剩一顆心。' : '');
    }
  }

  function heartText() {
    var s = '';
    for (var i = 0; i < 3; i++) s += i < hearts ? '♥' : '♡';
    return s;
  }

  function pick(i) {
    if (solved || failed || disabled[i]) return;
    var q = qNow();
    if (i === q.answer) {
      if (qMiss === 0) {
        combo += 1;
        add(120 * Math.min(combo, 4));
        window.SMG.beep(combo >= 3 ? 'combo' : 'ok');
      } else {
        combo = 0;
        add(40);
        window.SMG.beep('ok');
      }
      solved = true;
      renderQ();
      return;
    }
    disabled[i] = true;
    qMiss += 1;
    combo = 0;
    hearts -= 1;
    window.SMG.beep('bad');
    if (hearts <= 0) failed = true;
    renderQ();
  }

  function nextQ() {
    var qs = list(si);
    if (qi >= qs.length - 1) { showClear(); return; }
    qi += 1;
    solved = false;
    disabled = {};
    qMiss = 0;
    renderQ();
  }

  function showClear() {
    var stage = STAGES[si];
    window.SMG.beep('win');
    var last = si === STAGES.length - 1;
    app.innerHTML = '<section class="panel" id="stage-clear"><h2>' + stage.boss + '被你說服了</h2>'
      + '<p>這一關分數進帳 ' + stagePoints + '。總分 ' + score + '。</p>'
      + '<button class="btn primary" id="stage-next" type="button">' + (last ? '看結局' : '前往下一關') + '</button></section>';
    document.getElementById('stage-next').addEventListener('click', function () {
      if (last) showVictory();
      else { si += 1; showIntro(); }
    });
  }

  function showVictory() {
    var rank = score >= 2800 ? '機械王者' : (score >= 1800 ? '簡單機械高手' : '見習機械士');
    app.innerHTML = '<section class="panel" id="victory"><h2>魔王關通過</h2>'
      + '<p class="cardname">' + rank + '</p><p id="end-score">總分 ' + score + '</p>'
      + '<p>斜面和螺旋都是用較長的距離換較小的力。輪軸看施力在輪上還是在軸上：在輪上省力，在軸上省時。任何理想機械都不能省功；有摩擦時，施力做的功還會更大。</p>'
      + '<div class="row"><button class="btn primary" id="again" type="button">再闖一次</button><a class="btn" href="./">回任務選擇</a></div></section>';
    document.getElementById('again').addEventListener('click', showStart);
  }

  window.SMG.bindMute();
  showStart();
})();
