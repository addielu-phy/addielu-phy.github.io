/* 理想槓桿投石。不計摩擦。配重落下的功變成石頭的動能。 */
(function (root) {
  'use strict';
  var C = {
    G: 700,
    GROUND: 500,
    BEAM_Y: 420,
    LEFT: 60,
    RIGHT: 430,
    START: -32
  };

  function launch1(fx, relDeg, Wc, Ws, Wb, startDeg) {
    var ds = fx - C.LEFT;
    var dc = C.RIGHT - fx;
    var a0 = (startDeg == null ? C.START : startDeg) * Math.PI / 180;
    var a1 = relDeg * Math.PI / 180;
    var dSin = Math.sin(a1) - Math.sin(a0);
    var center = (C.LEFT + C.RIGHT) / 2;
    var cm = center - fx;
    var cmDown = cm * dSin;
    var effort = Wc * dc + (Wb && cm < 0 ? Wb * -cm : 0);
    var load = Ws * ds + (Wb && cm > 0 ? Wb * cm : 0);
    var dPE = C.G * ((Wc * dc - Ws * ds) * dSin + Wb * cmDown);
    var I = Wc * dc * dc + Ws * ds * ds + (Wb ? Wb * Math.pow(C.RIGHT - C.LEFT, 2) / 12 + Wb * cm * cm : 0);
    var klass = 1;
    var adv = dc > ds + 1 ? 'force' : (dc < ds - 1 ? 'speed' : 'equal');
    if (dPE <= 1 || dc < 36 || ds < 36) {
      return { ok: false, dc: dc, ds: ds, effort: effort, load: load, klass: klass, adv: adv };
    }
    var w = Math.sqrt(2 * dPE / I);
    var sin = Math.sin(a1);
    var cos = Math.cos(a1);
    return {
      ok: true, dc: dc, ds: ds, effort: effort, load: load, klass: klass, adv: adv,
      x: fx - ds * cos, y: C.BEAM_Y - ds * sin,
      vx: ds * sin * w, vy: -ds * cos * w
    };
  }

  /* 第三種：支點在右端，石頭在左端，手在中間。施力 × 手的弧長 − 石頭升高。 */
  function launch3(de, relDeg, F, Ws, startDeg) {
    var ds = C.RIGHT - C.LEFT;
    var a0 = (startDeg == null ? -16 : startDeg) * Math.PI / 180;
    var a1 = relDeg * Math.PI / 180;
    var dSin = Math.sin(a1) - Math.sin(a0);
    var dAng = a1 - a0;
    var dE = F * de * dAng - Ws * ds * dSin;
    var adv = 'speed';
    if (dE <= 1 || de < 40 || de > ds - 40) {
      return { ok: false, dc: de, ds: ds, effort: F * de, load: Ws * ds, klass: 3, adv: adv };
    }
    var w = Math.sqrt(2 * dE * C.G / (Ws * ds * ds));
    var sin = Math.sin(a1);
    var cos = Math.cos(a1);
    return {
      ok: true, dc: de, ds: ds, effort: F * de, load: Ws * ds, klass: 3, adv: adv,
      x: C.RIGHT - ds * cos, y: C.BEAM_Y - ds * sin,
      vx: ds * sin * w, vy: -ds * cos * w
    };
  }

  var LEVELS = [
    { id: 'c1', title: '第一發', teach: '支點在配重和石頭中間，這是第一種槓桿。先按發射，看石頭怎麼飛。', mode: 'c1', fx: 250, rel: 30, lockRel: true, Wc: 90, Ws: 10, Wb: 0, target: { x: 360, y: 300, r: 58, kind: 'balloon' }, hint: '支點大約放在樑的中間偏左。' },
    { id: 'c2', title: '高處氣球', teach: '想飛得又高又遠，要把支點挪向配重，讓石頭的力臂變長。這是省時，比較費力。', mode: 'c1', fx: 330, rel: 28, lockRel: true, Wc: 90, Ws: 10, Wb: 0, target: { x: 500, y: 180, r: 48, kind: 'balloon' }, hint: '石頭力臂要比配重力臂長。支點往右。' },
    { id: 'c3', title: '重石頭', teach: '石頭很重。支點要靠近石頭，配重力臂才夠長，轉得動。這是省力，但飛不遠。', mode: 'c1', fx: 220, rel: 34, lockRel: true, Wc: 80, Ws: 32, Wb: 0, target: { x: 230, y: 340, r: 52, kind: 'crate' }, hint: '支點靠左，靠近石頭。太靠右會轉不起來。' },
    { id: 'c4', title: '遠方稻草人', teach: '放開時機也有差。放手時石頭還在往前上方衝，才丟得遠。', mode: 'c1', fx: 310, rel: 36, lockRel: false, Wc: 100, Ws: 8, Wb: 0, target: { x: 838, y: 350, r: 50, kind: 'scare' }, hint: '支點偏右、放手角度大約 36°。' },
    { id: 'c5', title: '偏低的燈籠', teach: '燈籠不高。放手太晚，石頭會往上衝過頭。', mode: 'c1', fx: 280, rel: 22, lockRel: false, Wc: 90, Ws: 12, Wb: 0, target: { x: 300, y: 250, r: 46, kind: 'balloon' }, hint: '放手角度大約 22°，支點比中心稍右。' },
    { id: 'c6', title: '樑自己有重量', teach: '這根樑重 40 gw，重心在樑的中點。支點不在重心時，樑的力矩也要算。', mode: 'c1', fx: 300, rel: 30, lockRel: false, Wc: 80, Ws: 12, Wb: 40, target: { x: 320, y: 280, r: 54, kind: 'crate' }, hint: '先看樑的重心在支點的哪一側，再調支點。' },
    { id: 'c7', title: '手在中間', teach: '支點固定在右端，石頭在左端，你的手在中間。這是第三種槓桿：一定費力、省時。手太靠近支點會推不動。', mode: 'c3', de: 160, rel: 22, lockRel: false, F: 55, Ws: 12, target: { x: 400, y: 210, r: 64, kind: 'balloon' }, hint: '施力臂大約 160。太短推不動，太長石頭會衝太高。' },
    { id: 'c8', title: '城堡窄窗', teach: '最後一擊。窗口很小，支點和放手時機都要準。', mode: 'c1', fx: 300, rel: 32, lockRel: false, Wc: 100, Ws: 10, Wb: 0, target: { x: 381, y: 95, r: 34, kind: 'window' }, hint: '支點約 300，放手約 32°。' }
  ];

  root.SMGBallistics = { C: C, launch1: launch1, launch3: launch3, LEVELS: LEVELS };
})(typeof window !== 'undefined' ? window : globalThis);
