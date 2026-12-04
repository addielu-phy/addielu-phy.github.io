/* 槓桿平衡關卡。力臂單位 cm，力單位 gw，力矩 gw·cm。正方向 = 右端向下 = 順時針。 */
(function () {
  'use strict';
  window.SMG_LEVELS = [
    {
      id: 'L1', title: '熱身蹺蹺板', star: 1,
      teach: '這根桿子很輕，不計重量。支點在中央。同樣重的砝碼，掛在離支點一樣遠的另一側。',
      barWeight: 0, barArmCm: 0,
      slots: [-40, -20, 20, 40],
      fixed: [{ cm: -20, w: 20 }],
      inventory: [20, 10, 40],
      sample: [{ cm: 20, w: 20 }],
      hint: '左右力臂相同時，砝碼也要一樣重。看左邊掛了多少。'
    },
    {
      id: 'L2', title: '力臂減半', star: 1,
      teach: '仍然不計桿重。力和力臂成反比：一邊力臂較長，需要的力就比較小。',
      barWeight: 0, barArmCm: 0,
      slots: [-40, -20, 20, 40],
      fixed: [{ cm: -40, w: 10 }],
      inventory: [20, 40, 10],
      sample: [{ cm: 20, w: 20 }],
      hint: '先把左邊的「力 × 力臂」算出來，再除以你想用的右邊力臂。'
    },
    {
      id: 'L3', title: '好幾個砝碼', star: 2,
      teach: '不計桿重。左邊有兩顆砝碼，把每一個的力矩加起來，右邊湊成同一個數。',
      barWeight: 0, barArmCm: 0,
      slots: [-40, -20, 20, 40],
      fixed: [{ cm: -40, w: 20 }, { cm: -20, w: 20 }],
      inventory: [40, 20, 20, 10],
      sample: [{ cm: 20, w: 40 }, { cm: 20, w: 20 }],
      hint: '左邊是 20×40 加上 20×20。先加總，再決定右邊怎麼掛。'
    },
    {
      id: 'L4', title: '重心正在支點', star: 2,
      teach: '桿子本身重 50 gw，可是重心剛好在支點上。通過支點的力，力臂是 0，不會使桿子轉動。',
      barWeight: 50, barArmCm: 0,
      slots: [-40, -20, 20, 40],
      fixed: [{ cm: -40, w: 20 }],
      inventory: [20, 40, 10],
      sample: [{ cm: 40, w: 20 }],
      hint: '桿重的力矩是 0。先當作沒有桿重，把左右砝碼配平。平衡之後，支點要多托這 50 gw。'
    },
    {
      id: 'L5', title: '重心偏到右邊', star: 3,
      teach: '均勻桿重 20 gw，重心在支點右側 10 cm。桿重自己就會產生順時針力矩，要用左邊的砝碼把它抵消。',
      barWeight: 20, barArmCm: 10,
      slots: [-40, -20, 20, 40],
      fixed: [],
      inventory: [10, 20, 40],
      sample: [{ cm: -20, w: 10 }],
      hint: '桿重 20 gw × 10 cm = 200 gw·cm，方向是順時針。左邊要做出同樣大的逆時針力矩。'
    },
    {
      id: 'L6', title: '桿重加砝碼', star: 3,
      teach: '均勻桿重 30 gw，重心在支點右側 20 cm；右側 40 cm 處已經固定一顆 20 gw 砝碼。兩份順時針力矩都要算進去。',
      barWeight: 30, barArmCm: 20,
      slots: [-40, -20, 20, 40],
      fixed: [{ cm: 40, w: 20 }],
      inventory: [40, 30, 20, 10],
      sample: [{ cm: -20, w: 40 }, { cm: -20, w: 30 }],
      hint: '順時針：桿重 30×20 = 600，固定砝碼 20×40 = 800，合計 1400 gw·cm。左 20 cm 處需要 70 gw。'
    }
  ];
})();
