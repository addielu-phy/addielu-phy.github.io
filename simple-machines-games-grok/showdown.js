(function () {
  'use strict';
  var NAMES = ['紅隊', '黃隊', '綠隊', '藍隊'];
  var QUESTIONS = [
    { boss: false, q: '理想斜面長 5 m、高 1 m。沿斜面把 100 kgw 的箱子等速推上去，不計摩擦，施力是多少？', options: ['20 kgw', '25 kgw', '50 kgw', '100 kgw'], answer: 0, why: '施力 × 5 = 100 × 1，施力 = 20 kgw。' },
    { boss: false, q: '上一題施力 20 kgw，沿斜面推完全程 5 m。施力做的功是多少？', options: ['20 kgw·m', '100 kgw·m', '500 kgw·m', '25 kgw·m'], answer: 1, why: '功 = 20 × 5 = 100 kgw·m，也等於 100 kgw × 高度 1 m。' },
    { boss: false, q: '螺旋可以看成什麼繞在圓柱上？', options: ['斜面', '動滑輪', '天平', '第三種槓桿'], answer: 0, why: '螺紋展開就是斜面。螺距愈小、把手愈長，愈省力。' },
    { boss: false, q: '輪半徑 16 cm、軸半徑 4 cm。40 kgw 的水桶捲在軸上，人拉輪緣，不計摩擦，拉力是多少？', options: ['10 kgw', '16 kgw', '40 kgw', '160 kgw'], answer: 0, why: '拉力 × 16 = 40 × 4，拉力 = 10 kgw。施力在輪上，所以省力。' },
    { boss: false, q: '同一組輪軸改成在軸上施力、重物連在輪上，物重仍是 40 kgw。施力是多少？這是省力還是省時？', options: ['160 kgw，省時', '10 kgw，省力', '40 kgw，等臂', '64 kgw，省力'], answer: 0, why: '施力 × 4 = 40 × 16，施力 = 160 kgw。施力點移動距離較短，所以費力、省時。' },
    { boss: false, q: '方向盤和門把，是把施力加在哪裡？', options: ['輪上，為了省力', '軸上，為了省時', '輪上，為了省功', '軸上，為了省力'], answer: 0, why: '握把外緣是輪。施力臂用輪半徑，所以省力。' },
    { boss: true, q: '理想機械一定遵守哪一件事？', options: ['施力做的功等於有用的功，不能省功', '又省力又省距離', '施力一定比抗力小', '拉繩長度一定等於上升高度'], answer: 0, why: '省力就一定費距離。補充：抗力除以施力有時叫機械利益，這裡直接比功。' },
    { boss: true, q: '動滑輪把 30 kgw 的箱子升高 2 m，不計摩擦與滑輪重。拉力、拉繩長度、拉力做的功依序是？', options: ['15 kgw、4 m、60 kgw·m', '30 kgw、2 m、60 kgw·m', '15 kgw、2 m、30 kgw·m', '10 kgw、4 m、40 kgw·m'], answer: 0, why: '兩段繩承重。15 × 4 = 30 × 2 = 60 kgw·m。' },
    { boss: true, q: '斜面長 4 m、高 1 m，把 80 kgw 的木箱等速推上去，不計摩擦。施力和全程的功是多少？換成理想輪軸，功可以更小嗎？', options: ['施力 20 kgw，功 80 kgw·m，不能更小', '施力 20 kgw，功 40 kgw·m，輪軸可以再減半', '施力 40 kgw，功 160 kgw·m', '施力 80 kgw，功 80 kgw·m'], answer: 0, why: '施力 = 80 × 1/4 = 20 kgw，功 = 20 × 4 = 80 kgw·m。理想機械都不能再少。' }
  ];
  var match = null;
  var qi = 0;
  var buzz = -1;
  var streak = 0;
  var bossHp = 0;
  var bossMax = 0;
  var teamHp = 100;
  var locked = false;

  function boardHTML() {
    var html = '';
    for (var i = 0; i < match.n; i++) html += '<div class="p c' + i + (i === buzz ? ' on' : '') + '">' + NAMES[i] + '<b>' + match.scores[i] + '</b></div>';
    return html;
  }
  function paint() {
    document.getElementById('board').innerHTML = boardHTML();
    document.getElementById('boss').style.width = Math.max(0, bossHp / bossMax * 100) + '%';
    document.getElementById('team').textContent = teamHp;
    document.getElementById('streak').textContent = streak;
  }
  function start(n) {
    match = { n: n, scores: [0, 0, 0, 0].slice(0, n) };
    qi = 0; buzz = -1; streak = 0; teamHp = 100;
    bossMax = QUESTIONS.length * 16;
    bossHp = bossMax;
    document.getElementById('lobby').hidden = true;
    document.getElementById('play').hidden = false;
    showQ();
  }
  function showQ() {
    if (qi >= QUESTIONS.length || bossHp <= 0 || teamHp <= 0) { return finish(); }
    locked = false; buzz = -1;
    var q = QUESTIONS[qi];
    document.getElementById('who').textContent = (q.boss ? '魔王 · ' : '') + '第 ' + (qi + 1) + ' / ' + QUESTIONS.length + ' 題';
    document.getElementById('qtext').textContent = q.q;
    document.getElementById('why').textContent = '';
    var box = document.getElementById('zone');
    box.innerHTML = '';
    for (var i = 0; i < match.n; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn c' + i;
      b.textContent = NAMES[i] + '搶';
      b.dataset.buzz = String(i);
      b.addEventListener('click', onBuzz);
      box.appendChild(b);
    }
    paint();
  }
  function onBuzz(e) {
    if (locked) return;
    locked = true;
    buzz = Number(e.currentTarget.dataset.buzz);
    window.SMG2.beep('buzz');
    var q = QUESTIONS[qi];
    var box = document.getElementById('zone');
    box.innerHTML = '';
    q.options.forEach(function (text, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.dataset.opt = String(i);
      b.textContent = text;
      b.addEventListener('click', onAnswer);
      box.appendChild(b);
    });
    paint();
  }
  function onAnswer(e) {
    var q = QUESTIONS[qi];
    var pick = Number(e.currentTarget.dataset.opt);
    var ok = pick === q.answer;
    if (ok) {
      streak += 1;
      var dmg = 14 + (streak >= 2 ? 6 : 0);
      bossHp = Math.max(0, bossHp - dmg);
      match.scores[buzz] += 100 * Math.min(streak, 4);
      window.SMG2.beep(streak >= 2 ? 'combo' : 'hit');
    } else {
      streak = 0;
      teamHp = Math.max(0, teamHp - 18);
      match.scores[buzz] = Math.max(0, match.scores[buzz] - 20);
      window.SMG2.beep('bad');
    }
    document.getElementById('why').textContent = (ok ? '打中魔王。' : '魔王反擊。') + q.why;
    paint();
    var next = document.createElement('button');
    next.type = 'button';
    next.className = 'btn primary';
    next.id = 'next';
    next.textContent = '下一回合';
    next.addEventListener('click', function () { qi += 1; showQ(); });
    document.getElementById('zone').appendChild(next);
    Array.prototype.forEach.call(document.querySelectorAll('#zone [data-opt]'), function (b) { b.disabled = true; });
  }
  function finish() {
    var bestI = 0;
    for (var i = 1; i < match.n; i++) if (match.scores[i] > match.scores[bestI]) bestI = i;
    var won = bossHp <= 0 && teamHp > 0;
    window.SMG2.save('showdown-party', { scores: match.scores.slice(), winner: NAMES[bestI], boss: bossHp <= 0 });
    document.getElementById('qtext').textContent = won ? '魔王倒下了。' : '這一輪結束。';
    document.getElementById('why').textContent = '得分王是' + NAMES[bestI] + '。';
    document.getElementById('zone').innerHTML = '<button type="button" class="btn primary" id="again">再打一場</button>';
    document.getElementById('again').addEventListener('click', function () {
      document.getElementById('play').hidden = true;
      document.getElementById('lobby').hidden = false;
    });
    paint();
    window.SMG2.beep(won ? 'win' : 'miss');
    window.__showdown.over = true;
  }
  document.getElementById('start-match').addEventListener('click', function () {
    var n = Number((document.querySelector('#count-pick .gold') || { dataset: { n: '4' } }).dataset.n);
    start(n);
  });
  Array.prototype.forEach.call(document.querySelectorAll('#count-pick [data-n]'), function (b) {
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(document.querySelectorAll('#count-pick [data-n]'), function (el) { el.classList.remove('gold'); });
      b.classList.add('gold');
    });
  });
  document.querySelector('#count-pick [data-n="4"]').classList.add('gold');
  window.SMG2.bindMute();
  window.__showdown = { start: start, questions: QUESTIONS, over: false };
})();
