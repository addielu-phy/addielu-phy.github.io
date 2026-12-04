/* 新版遊戲共用：音效、存檔、連擊。不記錄姓名。 */
(function () {
  'use strict';
  var KEY = 'smg-mute';
  var ctx = null;

  function muted() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function setMuted(v) {
    try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {}
    var b = document.getElementById('mute');
    if (b) {
      b.textContent = v ? '音效關' : '音效開';
      b.setAttribute('aria-pressed', v ? 'true' : 'false');
    }
  }
  function bindMute() {
    var b = document.getElementById('mute');
    if (!b) return;
    setMuted(muted());
    b.addEventListener('click', function () { setMuted(!muted()); });
  }
  function tone(freq, t, dur, type, gain) {
    if (muted()) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!ctx) ctx = new Ctx();
      if (ctx.state === 'suspended') ctx.resume();
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = type || 'square';
      o.frequency.value = freq;
      o.connect(g);
      g.connect(ctx.destination);
      var now = ctx.currentTime + t;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gain || 0.05, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.start(now);
      o.stop(now + dur + 0.02);
    } catch (e) {}
  }
  function beep(kind) {
    if (kind === 'fire') { tone(180, 0, 0.12, 'sawtooth', 0.06); tone(420, 0.08, 0.18, 'square', 0.04); }
    else if (kind === 'hit') { tone(523, 0, 0.1, 'square', 0.05); tone(784, 0.08, 0.14, 'square', 0.05); tone(1046, 0.16, 0.2, 'square', 0.04); }
    else if (kind === 'miss') { tone(140, 0, 0.2, 'triangle', 0.06); tone(90, 0.12, 0.24, 'triangle', 0.05); }
    else if (kind === 'snap') { tone(90, 0, 0.08, 'square', 0.07); tone(240, 0.05, 0.1, 'sawtooth', 0.04); }
    else if (kind === 'buzz') { tone(660, 0, 0.08, 'square', 0.05); }
    else if (kind === 'combo') { tone(880, 0, 0.08, 'square', 0.05); tone(1320, 0.07, 0.12, 'square', 0.04); }
    else if (kind === 'win') { tone(523, 0, 0.1, 'square', 0.05); tone(659, 0.1, 0.1, 'square', 0.05); tone(784, 0.2, 0.16, 'square', 0.05); }
    else if (kind === 'ok') tone(620, 0, 0.09, 'square', 0.045);
    else if (kind === 'bad') tone(160, 0, 0.16, 'triangle', 0.06);
  }
  function load(key, fallback) {
    try {
      var raw = localStorage.getItem('smg2-' + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, val) {
    try { localStorage.setItem('smg2-' + key, JSON.stringify(val)); } catch (e) {}
  }
  function reduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  window.SMG2 = { beep: beep, bindMute: bindMute, load: load, save: save, reduced: reduced, muted: muted };
})();
