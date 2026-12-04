/* 槓桿分類卡。cls 1/2/3；adv 由力臂決定，這裡寫明以便和圖一致。 */
(function () {
  'use strict';
  window.SMG_CARDS = [
    { id: 'hammer', name: '鐵鎚拔釘', icon: 'hammer', cls: 1, effort: 28, load: 6,
      roles: '鎚頭抵住木板的那一點是支點，手壓握柄，釘爪拉釘子。',
      why: '支點在施力和抗力中間，是第一種槓桿。施力臂比較長，所以省力。' },
    { id: 'pliers', name: '鉗子', icon: 'pliers', cls: 1, effort: 26, load: 5,
      roles: '鉚釘是支點，手握長柄，工件夾在短鉗口。',
      why: '支點在中間，是第一種槓桿。手離支點遠、工件離支點近，所以省力。' },
    { id: 'crowbar', name: '撬棒', icon: 'crowbar', cls: 1, effort: 30, load: 6,
      roles: '靠近重物的彎點抵地當支點，手握長柄往下壓，短端把重物撬起來。',
      why: '支點在施力和抗力中間，是第一種槓桿。施力臂比抗力臂長，所以省力。' },
    { id: 'scissors-hard', name: '剪刀剪厚紙', icon: 'scissors', cls: 1, effort: 22, load: 6,
      roles: '鉚釘是支點，手在握柄，厚紙靠近鉚釘被剪開。',
      why: '支點在中間，是第一種槓桿。紙靠近支點，抗力臂短，所以省力。' },
    { id: 'scissors-tip', name: '剪刀用刀尖', icon: 'scissors', cls: 1, effort: 12, load: 26,
      roles: '鉚釘是支點，手在握柄，布料放在離鉚釘較遠的刀尖。',
      why: '仍是第一種槓桿，但刀尖離支點比握柄遠，施力臂較短，所以費力、省時。' },
    { id: 'scale', name: '等臂天平', icon: 'balance', cls: 1, effort: 18, load: 18,
      roles: '刀口在橫樑中央當支點，左右托盤一樣遠。',
      why: '支點在中間，是第一種槓桿。兩臂等長，既不省力也不省時。' },
    { id: 'seesaw', name: '等臂蹺蹺板', icon: 'seesaw', cls: 1, effort: 20, load: 20,
      roles: '支架在板子正中央，左右座位離支架一樣遠。',
      why: '支點在中間，是第一種槓桿。兩臂等長，既不省力也不省時。' },
    { id: 'opener', name: '瓶蓋起子', icon: 'opener', cls: 2, effort: 24, load: 4,
      roles: '起子頂端抵住瓶蓋當支點，瓶蓋邊緣是抗力，手在把手末端出力。',
      why: '抗力在支點和施力中間，是第二種槓桿。施力臂一定比較長，所以一定省力。' },
    { id: 'barrow', name: '獨輪推車', icon: 'barrow', cls: 2, effort: 32, load: 12,
      roles: '輪軸是支點，貨物放在車斗，雙手握在把手末端。',
      why: '抗力在中間，是第二種槓桿。把手比重物離輪軸遠，所以省力。' },
    { id: 'nut', name: '核桃夾', icon: 'nut', cls: 2, effort: 22, load: 6,
      roles: '鉸鏈是支點，核桃放在中段，手握末端。',
      why: '抗力在中間，是第二種槓桿，一定省力。' },
    { id: 'cutter', name: '裁紙閘刀', icon: 'cutter', cls: 2, effort: 28, load: 10,
      roles: '刀軸是支點，紙張在刀身中段被切開，手壓刀柄末端。',
      why: '抗力在中間，是第二種槓桿，一定省力。' },
    { id: 'chopsticks', name: '筷子', icon: 'chopsticks', cls: 3, effort: 8, load: 22,
      roles: '上端被手指抵住當支點，中段的手指出力，食物在尖端。',
      why: '施力在支點和抗力中間，是第三種槓桿。施力臂較短，所以費力，但尖端移動距離大，可以省時。' },
    { id: 'tweezers', name: '鑷子', icon: 'tweezers', cls: 3, effort: 7, load: 18,
      roles: '根部相連處是支點，手指在中段捏，物體在尖端。',
      why: '施力在中間，是第三種槓桿，一定費力、省時。' },
    { id: 'stapler', name: '釘書機', icon: 'stapler', cls: 3, effort: 10, load: 20,
      roles: '後端鉸鏈是支點，手往下壓，釘針在前端作用在紙上。',
      why: '施力在支點和釘針中間，是第三種槓桿，費力但省時。' },
    { id: 'rod', name: '釣魚竿', icon: 'rod', cls: 3, effort: 8, load: 30,
      roles: '靠近身體的手把竿尾當支點，另一隻手出力，魚在竿尖。',
      why: '施力在中間，是第三種槓桿。竿尖移動距離大，所以費力、省時。' },
    { id: 'broom', name: '掃帚', icon: 'broom', cls: 3, effort: 10, load: 26,
      roles: '上方的手當支點，下方的手出力，帚頭推動地面。',
      why: '施力在中間，是第三種槓桿。帚頭掃過的距離比下手移動得遠，所以費力、省時。' },
    { id: 'tongs', name: '烤肉夾', icon: 'tongs', cls: 3, effort: 8, load: 18,
      roles: '夾子底部相連處是支點，手指施力，食物在尖端。',
      why: '施力在中間，是第三種槓桿，一定費力、省時。' },
    { id: 'forearm', name: '前臂提重', icon: 'arm', cls: 3, effort: 5, load: 28,
      roles: '手肘是支點，二頭肌靠近手肘出力，重物放在手掌。',
      why: '施力在中間，是第三種槓桿。手掌移動距離比肌肉附著點大，所以費力、省時。' }
  ];

  window.SMG_CARDS.forEach(function (c) {
    var adv = window.SMGPhysics.advantageOf(c.effort, c.load);
    if (c.cls === 2 && adv !== 'force') throw new Error('class2 ' + c.id);
    if (c.cls === 3 && adv !== 'speed') throw new Error('class3 ' + c.id);
    c.adv = adv;
  });
})();
