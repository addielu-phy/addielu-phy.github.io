/* 滑輪任務。理想情況：不計摩擦、不計滑輪重。拉力 = 物重 / n，拉繩 = n × 高度。 */
(function () {
  'use strict';
  window.SMG_MISSIONS = [
    {
      id: 'm1', title: '改個方向就好',
      story: '補給箱 40 kgw，要升上 2 m 的平台。你拉得動 60 kgw，繩子只剩 3 m，而且手必須往下拉。',
      weight: 40, height: 2, maxForce: 60, maxRope: 3, pullDir: 'down',
      choices: [
        { id: 'fixed', name: '定滑輪', n: 1, dir: 'down' },
        { id: 'movable', name: '動滑輪', n: 2, dir: 'up' },
        { id: 'n2', name: '滑輪組', n: 2, dir: 'down' }
      ]
    },
    {
      id: 'm2', title: '只能往上拉',
      story: '工具箱 80 kgw，要升高 2 m。天花板只有一個綁繩的鉤，沒有滑輪座，所以只能往上拉。你最多出力 50 kgw，繩子有 8 m。',
      weight: 80, height: 2, maxForce: 50, maxRope: 8, pullDir: 'up',
      choices: [
        { id: 'fixed', name: '定滑輪', n: 1, dir: 'down' },
        { id: 'movable', name: '動滑輪', n: 2, dir: 'up' },
        { id: 'n2', name: '滑輪組', n: 2, dir: 'down' }
      ]
    },
    {
      id: 'm3', title: '往下拉才站得穩',
      story: '木箱 100 kgw，升高 2 m。要往下拉，人站在地面才站得穩。拉力上限 60 kgw，繩子 6 m。',
      weight: 100, height: 2, maxForce: 60, maxRope: 6, pullDir: 'down',
      choices: [
        { id: 'fixed', name: '定滑輪', n: 1, dir: 'down' },
        { id: 'movable', name: '動滑輪', n: 2, dir: 'up' },
        { id: 'n2', name: '滑輪組', n: 2, dir: 'down' }
      ]
    },
    {
      id: 'm4', title: '又要省力又要省繩',
      story: '器材箱 120 kgw，升高 2 m，必須往下拉。你只能出力 50 kgw，繩子只剩 7 m。段數太少拉不動，段數太多繩子不夠。',
      weight: 120, height: 2, maxForce: 50, maxRope: 7, pullDir: 'down',
      choices: [
        { id: 'n2', name: '2 段滑輪組', n: 2, dir: 'down' },
        { id: 'n3', name: '3 段滑輪組', n: 3, dir: 'down' },
        { id: 'n4', name: '4 段滑輪組', n: 4, dir: 'down' }
      ]
    },
    {
      id: 'm5', title: '倉庫最終箱',
      story: '最終箱 240 kgw，要一次升高 3 m，必須往下拉。拉力上限 70 kgw，繩長上限 13 m。選一套拉得動、繩子又夠的。',
      weight: 240, height: 3, maxForce: 70, maxRope: 13, pullDir: 'down',
      choices: [
        { id: 'n3', name: '3 段滑輪組', n: 3, dir: 'down' },
        { id: 'n4', name: '4 段滑輪組', n: 4, dir: 'down' },
        { id: 'n5', name: '5 段滑輪組', n: 5, dir: 'down' }
      ]
    }
  ];
})();
