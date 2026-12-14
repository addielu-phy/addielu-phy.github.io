/**
 * Chapter 13-2 & 13-3: Resistance, Ohm's Law, Electric Power & Joule Heating
 * Pure physics calculation core (shared between browser UI and Node.js audit.cjs)
 * Covers Examples 5 through 12 from chap13 PDF (廖寶瑾老師編)
 * Author: 盧政良 | Version Tag: Gemini 版
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Ch13_23Physics = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function parallel(r1, r2) {
    if (r1 <= 0 || r2 <= 0) throw new RangeError('Resistances must be positive');
    return (r1 * r2) / (r1 + r2);
  }

  /**
   * Example 5: Resistance ratio from mass, density, length, resistivity ratios
   * R = rho * L / A = rho * D * L^2 / m
   */
  function calcExample5(mRatio = 1 / 2, dRatio = 3 / 2, lRatio = 1, rhoRatio = 2 / 1) {
    if (mRatio <= 0 || dRatio <= 0 || lRatio <= 0 || rhoRatio <= 0) {
      throw new RangeError('Ratios must be strictly positive');
    }
    const areaRatio = mRatio / (dRatio * lRatio);
    const rRatio = rhoRatio * (lRatio / areaRatio);
    const rRatioDirect = rhoRatio * dRatio * lRatio * lRatio / mRatio;
    return { areaRatio, rRatio, rRatioDirect };
  }

  /**
   * Example 6: Two parallel wires of same material
   * Given radius ratio r1/r2 = 1/2, length ratio L1/L2 = 2/1
   */
  function calcExample6(rRatio = 1 / 2, lRatio = 2 / 1) {
    if (rRatio <= 0 || lRatio <= 0) throw new RangeError('Ratios must be positive');
    const vRatio = 1; // parallel across same battery
    const eRatio = vRatio / lRatio;
    const areaRatio = rRatio * rRatio;
    const resRatio = lRatio / areaRatio;
    const iRatio = vRatio / resRatio;
    return { vRatio, eRatio, areaRatio, resRatio, iRatio };
  }

  /**
   * Example 7: Equivalent resistances of circuits (1) and (2)
   */
  function calcExample7() {
    // Circuit (1): [ 4 + (10 || (5 + 10)) ] || 10
    const c1Series = 5 + 10;                    // 15
    const c1InnerPar = parallel(10, c1Series);  // 6
    const c1Upper = 4 + c1InnerPar;             // 10
    const c1Total = parallel(c1Upper, 10);      // 5

    // Circuit (2): [ (3 || 6) + 1 ] || (4 + 2)
    const c2LeftPar = parallel(3, 6);           // 2
    const c2LowerPath = c2LeftPar + 1;          // 3
    const c2UpperPath = 4 + 2;                  // 6
    const c2Total = parallel(c2LowerPath, c2UpperPath); // 2

    return {
      c1: { series5_10: c1Series, innerParallel: c1InnerPar, upperBranch: c1Upper, total: c1Total },
      c2: { leftParallel: c2LeftPar, lowerBranch: c2LowerPath, upperBranch: c2UpperPath, total: c2Total }
    };
  }

  /**
   * Example 8: Infinite symmetric r-r-r ladder network
   * Exact: R = (sqrt(3) + 1) * r
   * Finite N-stage recurrence: R_1 = 3r, R_n = 2r + (r * R_{n-1}) / (r + R_{n-1})
   */
  function calcExample8(r = 1, stages = 10) {
    if (r <= 0 || stages < 1) throw new RangeError('Invalid parameters for Example 8');
    const exact = (Math.sqrt(3) + 1) * r;
    const history = [];
    let rn = 3 * r; // 1 cell: r (top) + r (shunt) + r (bottom)
    history.push(rn);
    for (let k = 2; k <= stages; k++) {
      rn = 2 * r + parallel(r, rn);
      history.push(rn);
    }
    return { r, exact, finite: rn, history, relError: Math.abs(rn - exact) / exact };
  }

  /**
   * Example 9: Bridge circuit (P-Q across 30V; upper 2Ω-A-3Ω, lower 2Ω-B-6Ω)
   * Compare A-B open vs A-B shorted
   */
  function calcExample9(emf = 30, rTopL = 2, rTopR = 3, rBotL = 2, rBotR = 6) {
    // Open switch (A, B disconnected)
    const iTopOpen = emf / (rTopL + rTopR);
    const iBotOpen = emf / (rBotL + rBotR);
    const iTotOpen = iTopOpen + iBotOpen;
    const vAOpen = emf - iTopOpen * rTopL;
    const vBOpen = emf - iBotOpen * rBotL;

    // Closed switch (A, B shorted together -> same node M)
    const rLeftPar = parallel(rTopL, rBotL);
    const rRightPar = parallel(rTopR, rBotR);
    const rEqClosed = rLeftPar + rRightPar;
    const iTotClosed = emf / rEqClosed;
    const vMClosed = emf - iTotClosed * rLeftPar;
    const iTopLClosed = (emf - vMClosed) / rTopL; // Current through D!
    const iBotLClosed = (emf - vMClosed) / rBotL;
    const iTopRClosed = vMClosed / rTopR;
    const iBotRClosed = vMClosed / rBotR;
    // Current from B to A through the shorting wire
    const iBtoA = iBotLClosed - iBotRClosed;

    return {
      open: {
        iD: iTopOpen,
        iBot: iBotOpen,
        iTotal: iTotOpen,
        vA: vAOpen,
        vB: vBOpen,
        rEq: parallel(rTopL + rTopR, rBotL + rBotR)
      },
      closed: {
        rLeftPar,
        rRightPar,
        rEq: rEqClosed,
        iTotal: iTotClosed,
        vNode: vMClosed,
        iD: iTopLClosed,
        iBotL: iBotLClosed,
        iTopR: iTopRClosed,
        iBotR: iBotRClosed,
        iBtoA
      }
    };
  }

  /**
   * Example 10: Series R1 with parallel (R2 || R3) across ideal source emf
   */
  function calcExample10(emf = 12, r1 = 2, r2 = 6, r3 = 6) {
    if (emf <= 0 || r1 <= 0 || r2 <= 0 || r3 <= 0) throw new RangeError('Positive values required');
    const rBc = parallel(r2, r3);
    const rTot = r1 + rBc;
    const i1 = emf / rTot;
    const vAb = i1 * r1;
    const vBc = emf - vAb;
    const i2 = vBc / r2;
    const i3 = vBc / r3;
    const pSource = emf * i1;
    return { rBc, rTot, i1, vAb, vBc, i2, i3, pSource };
  }

  /**
   * Example 11: Escalator lifting customer at constant speed v, angle deg
   * Delta P = m * g * v * sin(theta), Delta I = Delta P / V
   */
  function calcExample11(mass = 55, g = 10, v = 0.4, angleDeg = 30, voltage = 220) {
    if (mass < 0 || g <= 0 || v < 0 || voltage <= 0) throw new RangeError('Invalid parameters');
    const rad = (angleDeg * Math.PI) / 180;
    const vy = v * Math.sin(rad);
    const deltaP = mass * g * vy;
    const deltaI = deltaP / voltage;
    return { vy, deltaP, deltaI };
  }

  /**
   * Example 12: Series loop with discharging battery e1 (40V, r1=1),
   * charging battery e2 (10V, r2=1), resistor R=4 (V_R=8V), motor M (rM=2)
   */
  function calcExample12(e1 = 40, e2 = 10, r1 = 1, r2 = 1, R = 4, vR = 8, rM = 2) {
    if (R <= 0 || vR < 0) throw new RangeError('Invalid parameters');
    const I = vR / R;
    const pE1Supply = I * e1;
    const pE2Chem = I * e2;
    const pHeatR1 = I * I * r1;
    const pHeatR2 = I * I * r2;
    const pHeatR = I * I * R;
    const pHeatM = I * I * rM;
    const pHeatTotal = pHeatR1 + pHeatR2 + pHeatR + pHeatM;
    const vMotor = e1 - e2 - I * (r1 + r2 + R);
    const pMotorInput = I * vMotor;
    const pMotorMech = pE1Supply - pE2Chem - pHeatTotal;
    return {
      I,
      pE1Supply,
      pE2Chem,
      pHeatR1,
      pHeatR2,
      pHeatR,
      pHeatM,
      pHeatTotal,
      vMotor,
      pMotorInput,
      pMotorMech
    };
  }

  return {
    parallel,
    calcExample5,
    calcExample6,
    calcExample7,
    calcExample8,
    calcExample9,
    calcExample10,
    calcExample11,
    calcExample12
  };
}));
