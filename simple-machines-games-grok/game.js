/* 音效與共用小工具。音效失敗時遊戲仍可繼續。 */
(function () {
  'use strict';

  var KEY = 'smg-mute';
  var ctx = null;

  function muted() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }

  function setMuted(v) {
    try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {}
    paintMute();
  }

  function paintMute() {
    var b = document.getElementById('mute');
    if (!b) return;
    var off = muted();
    b.textContent = off ? '音效關' : '音效開';
    b.setAttribute('aria-pressed', off ? 'true' : 'false');
  }

  function bindMute() {
    var b = document.getElementById('mute');
    if (!b || b.dataset.bound) return;
    b.dataset.bound = '1';
    paintMute();
    b.addEventListener('click', function () { setMuted(!muted()); });
  }

  function beep(kind) {
    if (muted()) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!ctx) ctx = new Ctx();
      if (ctx.state === 'suspended') ctx.resume();
      var now = ctx.currentTime;
      var notes = {
        ok: [523, 784],
        bad: [196, 155],
        go: [392, 523, 659],
        win: [523, 659, 784, 1046],
        combo: [659, 880, 1174]
      }[kind] || [440];
      notes.forEach(function (freq, i) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = kind === 'bad' ? 'triangle' : 'square';
        o.frequency.value = freq;
        o.connect(g);
        g.connect(ctx.destination);
        var t = now + i * 0.07;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.05, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        o.start(t);
        o.stop(t + 0.13);
      });
    } catch (e) {}
  }

  function reduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function best(key, score) {
    var id = 'smg-best-' + key;
    var old = 0;
    try { old = Number(localStorage.getItem(id) || 0); } catch (e) {}
    if (score > old) {
      try { localStorage.setItem(id, String(score)); } catch (e) {}
      return { best: score, fresh: true };
    }
    return { best: old, fresh: false };
  }

  window.SMG = { beep: beep, bindMute: bindMute, reduced: reduced, muted: muted, best: best };
})();
