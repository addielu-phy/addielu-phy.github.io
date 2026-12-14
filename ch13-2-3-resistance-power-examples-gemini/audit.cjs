'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const P = require('./physics-core.js');

let checks = 0;
function approx(a, b, tol = 1e-12, msg = '') {
  checks++;
  assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg}: got ${a}, expected ${b}`);
}
function check(cond, msg) {
  checks++;
  assert.ok(cond, msg);
}

// Ex5: m 1:2, D 3:2, L 1:1, rho 2:1 => R = 6:1
const ex5 = P.calcExample5(1 / 2, 3 / 2, 1, 2);
approx(ex5.areaRatio, 1 / 3, 1e-12, 'Ex5 area ratio');
approx(ex5.rRatio, 6, 1e-12, 'Ex5 R ratio = 6');
approx(ex5.rRatioDirect, 6, 1e-12, 'Ex5 direct formula');
for (let m = 0.25; m <= 3; m += 0.25) {
  for (let d = 0.5; d <= 3; d += 0.5) {
    const r = P.calcExample5(m, d, 1, 2);
    approx(r.rRatio, r.rRatioDirect, 1e-12, `Ex5 consistency m=${m},d=${d}`);
  }
}

// Ex6: r 1:2, L 2:1 => V 1:1, E 1:2, R 8:1, I 1:8
const ex6 = P.calcExample6(1 / 2, 2);
approx(ex6.vRatio, 1, 1e-12, 'Ex6 V 1:1');
approx(ex6.eRatio, 0.5, 1e-12, 'Ex6 E 1:2');
approx(ex6.resRatio, 8, 1e-12, 'Ex6 R 8:1');
approx(ex6.iRatio, 1 / 8, 1e-12, 'Ex6 I 1:8');

// Ex7: (1) 5 Ohm, (2) 2 Ohm
const ex7 = P.calcExample7();
approx(ex7.c1.total, 5, 1e-12, 'Ex7(1) = 5 Ohm');
approx(ex7.c2.total, 2, 1e-12, 'Ex7(2) = 2 Ohm');

// Ex8: Infinite ladder R = (sqrt(3)+1) r & monotonic convergence
const ex8 = P.calcExample8(1, 15);
approx(ex8.exact, Math.sqrt(3) + 1, 1e-12, 'Ex8 exact (sqrt(3)+1)r');
approx(ex8.finite, ex8.exact, 1e-10, 'Ex8 15-stage converges to exact');
for (let k = 1; k < ex8.history.length; k++) {
  check(ex8.history[k] <= ex8.history[k - 1] + 1e-15, `Ex8 monotonic decrease step ${k}`);
}
// Verify quadratic equation R^2 - 2rR - 2r^2 = 0 across r
for (let r = 1; r <= 20; r++) {
  const R = P.calcExample8(r, 10).exact;
  approx(R * R - 2 * r * R - 2 * r * r, 0, 1e-11, `Ex8 quadratic r=${r}`);
}

// Ex9: Bridge open => 6A, closed => 5A
const ex9 = P.calcExample9(30, 2, 3, 2, 6);
approx(ex9.open.iD, 6, 1e-12, 'Ex9 open I_D = 6A');
approx(ex9.open.vA, 18, 1e-12, 'Ex9 open V_A = 18V');
approx(ex9.open.vB, 22.5, 1e-12, 'Ex9 open V_B = 22.5V');
approx(ex9.closed.rEq, 3, 1e-12, 'Ex9 closed R_eq = 3 Ohm');
approx(ex9.closed.iTotal, 10, 1e-12, 'Ex9 closed I_total = 10A');
approx(ex9.closed.iD, 5, 1e-12, 'Ex9 closed I_D = 5A');
approx(ex9.closed.iBtoA, 5 / 3, 1e-12, 'Ex9 closed I_{B->A} = 5/3 A');
// KCL verification at node A-B
approx(ex9.closed.iD + ex9.closed.iBotL, ex9.closed.iTopR + ex9.closed.iBotR, 1e-12, 'Ex9 KCL');

// Ex10: When R3 decreases, ONLY I2 decreases; Vab, P, I1, I3 all increase
const base10 = P.calcExample10(12, 2, 6, 6);
for (let r3 = 0.5; r3 < 6; r3 += 0.25) {
  const cur = P.calcExample10(12, 2, 6, r3);
  check(cur.vAb > base10.vAb, `Ex10 (A) Vab increases when R3=${r3}`);
  check(cur.pSource > base10.pSource, `Ex10 (B) P increases when R3=${r3}`);
  check(cur.i1 > base10.i1, `Ex10 (C) I1 increases when R3=${r3}`);
  check(cur.i2 < base10.i2, `Ex10 (D) I2 DECREASES when R3=${r3}`);
  check(cur.i3 > base10.i3, `Ex10 (E) I3 increases when R3=${r3}`);
  approx(cur.i1, cur.i2 + cur.i3, 1e-12, `Ex10 KCL R3=${r3}`);
}

// Ex11: Escalator 55kg, 0.4 m/s, 30 deg, 220V => Delta P = 110 W, Delta I = 0.50 A
const ex11 = P.calcExample11(55, 10, 0.4, 30, 220);
approx(ex11.vy, 0.2, 1e-12, 'Ex11 vy = 0.2 m/s');
approx(ex11.deltaP, 110, 1e-12, 'Ex11 Delta P = 110 W');
approx(ex11.deltaI, 0.5, 1e-12, 'Ex11 Delta I = 0.50 A');

// Ex12: Dual battery + motor => I = 2A, P_motor_mech = 28W, P_e2_chem = 20W
const ex12 = P.calcExample12(40, 10, 1, 1, 4, 8, 2);
approx(ex12.I, 2, 1e-12, 'Ex12 I = 2A');
approx(ex12.pE1Supply, 80, 1e-12, 'Ex12 P_e1 = 80W');
approx(ex12.pE2Chem, 20, 1e-12, 'Ex12 (2) P_e2_chem = 20W');
approx(ex12.pHeatTotal, 32, 1e-12, 'Ex12 P_heat_total = 32W');
approx(ex12.pMotorMech, 28, 1e-12, 'Ex12 (1) P_motor_mech = 28W');
approx(ex12.pMotorInput - ex12.pHeatM, ex12.pMotorMech, 1e-12, 'Ex12 voltage cross-check');

// File encoding (zero U+FFFD) & HTML structural sanity
const dir = __dirname;
const files = ['index.html', 'style.css', 'physics-core.js', 'simulations.js', 'app.js', 'audit.cjs'];
for (const f of files) {
  const txt = fs.readFileSync(path.join(dir, f), 'utf8');
  check(!txt.includes('\uFFFD'), `No U+FFFD in ${f}`);
}
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
for (let i = 5; i <= 12; i++) {
  check(html.includes(`id="ex${i}"`), `Example ${i} card present`);
  check(html.includes(`aria-controls="sol-ex${i}"`), `Example ${i} toggle button present`);
  check(html.includes(`id="sol-ex${i}" class="solution-panel" hidden`), `Example ${i} hidden by default`);
  check(html.includes(`id="canvas-ex${i}"`), `Example ${i} canvas present`);
}
check(html.includes('Gemini 版'), 'Gemini badge present');
check(!html.includes('GPT 版') && !html.includes('GPT版'), 'No stale GPT label');
check(html.includes('盧政良'), 'Author 盧政良 present');

console.log(`AUDIT PASSED: ${checks} checks verified with 0 failures.`);
