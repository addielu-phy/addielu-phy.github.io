/**
 * Chapter 13-1: Electromotive Force & Electric Current
 * Pure physics calculation core (shared between browser UI and Node.js audit.cjs)
 * Author: 盧政良 | Version Tag: Gemini 版
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Ch13_1Physics = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CONSTANTS = Object.freeze({
    e: 1.6e-19,                 // Elementary charge (C) - standard high-school value used in handout
    eExact: 1.602176634e-19,    // CODATA 2018 exact elementary charge (C)
    k: 8.9875517923e9,          // Coulomb constant (N·m^2/C^2)
    kApprox: 9.0e9,             // High-school Coulomb constant (N·m^2/C^2)
    m_e: 9.1093837015e-31,      // Electron mass (kg)
    a0: 5.29177210903e-11,      // Bohr ground-state radius (m)
    m_alpha_handout: (20 / 3) * 1e-27 // Mass given in Example 4 (kg)
  });

  /**
   * Example 1: Hydrogen discharge tube with opposite-moving electrons and protons
   * @param {number} nElectronPerSec - electrons crossing section per second (default 4e18)
   * @param {number} nProtonPerSec   - protons crossing section per second (default 3.5e18)
   * @param {number} dt              - time interval in seconds (default 1)
   * @param {number} elemCharge      - elementary charge (default 1.6e-19 C)
   */
  function calcExample1(nElectronPerSec = 4e18, nProtonPerSec = 3.5e18, dt = 1, elemCharge = CONSTANTS.e) {
    if (nElectronPerSec < 0 || nProtonPerSec < 0 || dt <= 0 || elemCharge <= 0) {
      throw new RangeError('Invalid physical parameters for Example 1');
    }
    const qPlus = nProtonPerSec * dt * elemCharge;
    const qMinus = nElectronPerSec * dt * elemCharge;
    const qTotal = qPlus + qMinus;
    const iPlus = qPlus / dt;
    const iMinus = qMinus / dt;
    const iTotal = qTotal / dt;
    return {
      qPlus,
      qMinus,
      qTotal,
      iPlus,
      iMinus,
      iTotal,
      nTotalPerSec: nElectronPerSec + nProtonPerSec
    };
  }

  /**
   * Example 2: Time-varying current I(t) = (4 + t) / 5
   * Computes instantaneous current, exact integral charge Q(t1 -> t2),
   * trapezoid area, and Riemann midpoint sum approximation.
   */
  function currentEx2(t) {
    return (4 + t) / 5;
  }

  function calcExample2(t1 = 0, t2 = 5, riemannSlices = 10) {
    if (t2 < t1) {
      throw new RangeError('t2 must be >= t1');
    }
    const i1 = currentEx2(t1);
    const i2 = currentEx2(t2);
    const dt = t2 - t1;
    // Analytic integral: \int (4/5 + t/5) dt = (4t + 0.5 t^2) / 5
    const antideriv = (t) => (4 * t + 0.5 * t * t) / 5;
    const qIntegral = antideriv(t2) - antideriv(t1);
    const qTrapezoid = 0.5 * (i1 + i2) * dt;
    const iAvg = dt > 0 ? qIntegral / dt : i1;

    // Left, Right, and Midpoint Riemann sums for pedagogy
    const n = Math.max(1, Math.floor(riemannSlices));
    const h = dt / n;
    let qLeft = 0;
    let qRight = 0;
    let qMid = 0;
    for (let j = 0; j < n; j++) {
      const a = t1 + j * h;
      qLeft += currentEx2(a) * h;
      qRight += currentEx2(a + h) * h;
      qMid += currentEx2(a + 0.5 * h) * h;
    }

    return {
      t1,
      t2,
      dt,
      i1,
      i2,
      iAvg,
      qIntegral,
      qTrapezoid,
      qLeft,
      qRight,
      qMid
    };
  }

  /**
   * Example 3: Hydrogen atom orbiting electron equivalent current
   * F_e = k e^2 / r^2 = m (4 pi^2 r / T^2)
   * T = sqrt(4 pi^2 m r^3 / (k e^2))
   * I = e / T = sqrt(k e^4 / (4 pi^2 m r^3))
   */
  function calcExample3(
    r = CONSTANTS.a0,
    e = CONSTANTS.eExact,
    m = CONSTANTS.m_e,
    k = CONSTANTS.k
  ) {
    if (r <= 0 || e <= 0 || m <= 0 || k <= 0) {
      throw new RangeError('Physical parameters must be strictly positive');
    }
    const force = (k * e * e) / (r * r);
    const speed = Math.sqrt((k * e * e) / (m * r));
    const period = (2 * Math.PI * r) / speed;
    const periodFormula = Math.sqrt((4 * Math.PI * Math.PI * m * Math.pow(r, 3)) / (k * e * e));
    const frequency = 1 / period;
    const currentFromPeriod = e / period;
    const currentDirect = Math.sqrt((k * Math.pow(e, 4)) / (4 * Math.PI * Math.PI * m * Math.pow(r, 3)));
    const angularVelocity = speed / r;

    return {
      r,
      force,
      speed,
      period,
      periodFormula,
      frequency,
      angularVelocity,
      currentFromPeriod,
      currentDirect
    };
  }

  /**
   * Example 4: Alpha-ray beam current
   * I = lambda_N * v * q_alpha, where q_alpha = 2e.
   * Mass m_alpha is accepted only to compute kinetic energy K = 1/2 m v^2
   * and demonstrate that I is completely independent of m_alpha.
   */
  function calcExample4(
    v = 1.2e7,
    lambdaN = 2.5e7,
    chargeFactor = 2,
    elemCharge = CONSTANTS.e,
    mAlpha = CONSTANTS.m_alpha_handout
  ) {
    if (v < 0 || lambdaN < 0 || chargeFactor <= 0 || elemCharge <= 0 || mAlpha <= 0) {
      throw new RangeError('Invalid physical parameters for Example 4');
    }
    const qAlpha = chargeFactor * elemCharge;
    const particleRate = lambdaN * v;          // particles passing per second (s^-1)
    const currentA = particleRate * qAlpha;    // Amperes
    const currentMicroA = currentA * 1e6;      // Microamperes (uA)
    const kineticEnergyJ = 0.5 * mAlpha * v * v;
    const kineticEnergyMeV = kineticEnergyJ / (elemCharge * 1e6);

    return {
      v,
      lambdaN,
      qAlpha,
      particleRate,
      currentA,
      currentMicroA,
      mAlpha,
      kineticEnergyJ,
      kineticEnergyMeV
    };
  }

  return {
    CONSTANTS,
    calcExample1,
    currentEx2,
    calcExample2,
    calcExample3,
    calcExample4
  };
}));
