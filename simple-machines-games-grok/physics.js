/* 3-4 簡單機械：共用物理計算。不計摩擦、不計滑輪重。 */
(function () {
  'use strict';

  function roundInt(x) {
    return Math.round(x);
  }

  /* 力矩單位 gw·cm。cm 以支點為 0，向右為正；正力矩 = 順時針（右側向下）。 */
  function contributions(level, placed) {
    var parts = [];
    if (level.barWeight) {
      parts.push({ name: '桿重', w: level.barWeight, cm: level.barArmCm, bar: true });
    }
    (level.fixed || []).forEach(function (p) {
      parts.push({ name: '固定砝碼', w: p.w, cm: p.cm, fixed: true });
    });
    (placed || []).forEach(function (p) {
      parts.push({ name: '砝碼', w: p.w, cm: p.cm });
    });
    var cw = 0;
    var ccw = 0;
    var support = 0;
    parts.forEach(function (p) {
      var t = p.w * p.cm;
      if (t > 0) cw += t;
      else if (t < 0) ccw += -t;
      support += p.w;
    });
    return { cw: cw, ccw: ccw, net: cw - ccw, support: support, parts: parts };
  }

  function pulleyNumbers(weight, n, height) {
    return {
      n: n,
      F: weight / n,
      s: n * height,
      work: weight * height
    };
  }

  /* 理想滑輪：拉力 = 物重 / 承重繩段數，拉繩長度 = 段數 × 上升高度。 */
  function pulleyFit(mission, choice) {
    var num = pulleyNumbers(mission.weight, choice.n, mission.height);
    var reasons = [];
    if (mission.pullDir && mission.pullDir !== 'any' && choice.dir !== mission.pullDir) {
      reasons.push(choice.dir === 'up'
        ? '這組要往上拉，可是任務規定往下拉。'
        : '這組要往下拉，可是任務規定往上拉。');
    }
    if (num.F - mission.maxForce > 1e-6) {
      reasons.push('拉力是 ' + trimNum(num.F) + ' kgw，超過上限 ' + trimNum(mission.maxForce) + ' kgw。');
    }
    if (num.s - mission.maxRope > 1e-6) {
      reasons.push('拉繩要 ' + trimNum(num.s) + ' m，繩子只有 ' + trimNum(mission.maxRope) + ' m。');
    }
    return {
      ok: reasons.length === 0,
      n: choice.n,
      F: num.F,
      s: num.s,
      work: num.work,
      reasons: reasons
    };
  }

  function trimNum(n) {
    if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
    return String(Math.round(n * 100) / 100);
  }

  function advantageOf(effort, load) {
    if (effort > load) return 'force';
    if (effort < load) return 'speed';
    return 'equal';
  }

  window.SMGPhysics = {
    contributions: contributions,
    pulleyFit: pulleyFit,
    pulleyNumbers: pulleyNumbers,
    advantageOf: advantageOf,
    trimNum: trimNum,
    roundInt: roundInt
  };
})();
