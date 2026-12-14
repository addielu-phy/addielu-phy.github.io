'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const P = require('./physics-core.js');

let checks = 0;
function approxEqual(actual, expected, tol = 1e-12, msg = '') {
  checks++;
  const diff = Math.abs(actual - expected);
  const scale = Math.max(1, Math.abs(expected));
  assert.ok(diff <= tol * scale, `${msg}: expected ${expected}, got ${actual} (diff=${diff})`);
}

function check(cond, msg) {
  checks++;
  assert.ok(cond, msg);
}

// 1. Example 1: Hydrogen discharge tube
const ex1 = P.calcExample1(4e18, 3.5e18, 1);
approxEqual(ex1.iPlus, 0.56, 1e-12, 'Ex1 I+');
approxEqual(ex1.iMinus, 0.64, 1e-12, 'Ex1 I-');
approxEqual(ex1.iTotal, 1.2, 1e-12, 'Ex1 I_total');
approxEqual(ex1.qTotal, 1.2, 1e-12, 'Ex1 Q_total (1s)');

// Grid check: superposition & linearity for Example 1
for (let ne = 0; ne <= 10; ne += 0.5) {
  for (let np = 0; np <= 10; np += 0.5) {
    const r = P.calcExample1(ne * 1e18, np * 1e18, 1);
    approxEqual(r.iTotal, r.iPlus + r.iMinus, 1e-12, `Ex1 superposition (${ne},${np})`);
    approxEqual(r.iTotal, (ne + np) * 0.16, 1e-12, `Ex1 analytic (${ne},${np})`);
  }
}

// 2. Example 2: Linear current I(t) = (4 + t) / 5
const ex2 = P.calcExample2(0, 5, 10);
approxEqual(ex2.i1, 0.8, 1e-12, 'Ex2 I(0)');
approxEqual(ex2.i2, 1.8, 1e-12, 'Ex2 I(5)');
approxEqual(ex2.iAvg, 1.3, 1e-12, 'Ex2 I_avg');
approxEqual(ex2.qIntegral, 6.5, 1e-12, 'Ex2 Q integral');
approxEqual(ex2.qTrapezoid, 6.5, 1e-12, 'Ex2 Q trapezoid');
approxEqual(ex2.qMid, 6.5, 1e-12, 'Ex2 midpoint Riemann sum exact for linear function');

// Interval sweep for Example 2
for (let t1 = 0; t1 <= 4; t1 += 0.5) {
  for (let t2 = t1 + 0.5; t2 <= 6; t2 += 0.5) {
    for (const n of [1, 5, 10, 25]) {
      const r = P.calcExample2(t1, t2, n);
      approxEqual(r.qIntegral, r.qTrapezoid, 1e-12, `Ex2 integral==trapezoid [${t1},${t2}]`);
      approxEqual(r.qMid, r.qIntegral, 1e-12, `Ex2 midpoint==integral [${t1},${t2}] n=${n}`);
      check(r.qLeft < r.qIntegral && r.qRight > r.qIntegral, `Ex2 left < exact < right [${t1},${t2}]`);
    }
  }
}

// 3. Example 3: Hydrogen atom orbiting electron equivalent current
const ex3Base = P.calcExample3();
approxEqual(ex3Base.currentFromPeriod, ex3Base.currentDirect, 1e-12, 'Ex3 e/T == sqrt formula');
approxEqual(ex3Base.period, ex3Base.periodFormula, 1e-12, 'Ex3 T == 2pi*r/v == formula');
// Bohr ground state current is ~1.054 mA
check(ex3Base.currentDirect > 1.05e-3 && ex3Base.currentDirect < 1.06e-3, 'Ex3 Bohr ground state ~1.054 mA');

// Scaling laws: I ~ r^(-3/2), T ~ r^(+3/2), v ~ r^(-1/2), F ~ r^(-2)
for (let kMul = 0.25; kMul <= 4.0; kMul += 0.125) {
  const rTest = P.calcExample3(kMul * P.CONSTANTS.a0);
  approxEqual(rTest.currentFromPeriod, rTest.currentDirect, 1e-12, `Ex3 consistency r=${kMul}a0`);
  approxEqual(rTest.currentDirect / ex3Base.currentDirect, Math.pow(kMul, -1.5), 1e-12, `Ex3 I~r^-3/2`);
  approxEqual(rTest.period / ex3Base.period, Math.pow(kMul, 1.5), 1e-12, `Ex3 T~r^3/2`);
  approxEqual(rTest.speed / ex3Base.speed, Math.pow(kMul, -0.5), 1e-12, `Ex3 v~r^-1/2`);
  approxEqual(rTest.force / ex3Base.force, Math.pow(kMul, -2), 1e-12, `Ex3 F~r^-2`);
}

// 4. Example 4: Alpha-ray beam current & mass distractor invariance
const ex4 = P.calcExample4(1.2e7, 2.5e7);
approxEqual(ex4.currentMicroA, 96.0, 1e-12, 'Ex4 I = 96 uA');
approxEqual(ex4.currentA, 9.6e-5, 1e-12, 'Ex4 I = 9.6e-5 A');
approxEqual(ex4.kineticEnergyMeV, 3.0, 1e-12, 'Ex4 KE = 3.0 MeV with handout mass');

// Mass invariance check across 50 masses
for (let s = 0.1; s <= 5.0; s += 0.1) {
  const r = P.calcExample4(1.2e7, 2.5e7, 2, P.CONSTANTS.e, s * P.CONSTANTS.m_alpha_handout);
  approxEqual(r.currentMicroA, 96.0, 1e-12, `Ex4 I invariant at mass scale ${s.toFixed(1)}`);
  approxEqual(r.kineticEnergyMeV, 3.0 * s, 1e-12, `Ex4 KE scales linearly with mass ${s.toFixed(1)}`);
}

// 5. File encoding (no U+FFFD) & HTML structural integrity checks
const dir = __dirname;
const filesToCheck = ['index.html', 'style.css', 'physics-core.js', 'simulations.js', 'app.js', 'audit.cjs'];
for (const fname of filesToCheck) {
  const txt = fs.readFileSync(path.join(dir, fname), 'utf8');
  check(!txt.includes('\uFFFD'), `No U+FFFD replacement char in ${fname}`);
}

const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
for (let i = 1; i <= 4; i++) {
  check(html.includes(`id="ex${i}"`), `Example ${i} card present`);
  check(html.includes(`aria-controls="sol-ex${i}"`), `Example ${i} toggle button wired`);
  check(html.includes(`id="sol-ex${i}" class="solution-panel" hidden`), `Example ${i} solution hidden by default`);
  check(html.includes(`id="canvas-ex${i}"`), `Example ${i} simulation canvas present`);
}
check(html.includes('Gemini 版'), 'Gemini version badge present');
check(!html.includes('GPT 版') && !html.includes('GPT版'), 'No stale GPT labels in index.html');
check(html.includes('盧政良'), 'Author attribution 盧政良 present');
check(html.includes('katex'), 'KaTeX scientific math typesetting included');

console.log(`AUDIT PASSED: ${checks} checks verified with 0 failures.`);
