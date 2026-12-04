/* 3-4 簡單機械原創題。不計摩擦、不計滑輪重，除非題幹另寫。不是會考題。 */
(function (root) {
  'use strict';
  var Q = [
    { stage: 0, topic: 'lever', q: '支點在施力和抗力中間，這是第幾種槓桿？', options: ['第一種', '第二種', '第三種', '等臂才算一種'], answer: 0, why: '支點在中間就是第一種，可能省力，也可能省時。' },
    { stage: 0, topic: 'lever', q: '抗力在支點和施力中間的槓桿，一定是？', options: ['第二種，而且一定省力', '第三種，而且一定省時', '第一種，要再看力臂', '滑輪，不是槓桿'], answer: 0, why: '第二種的施力臂一定比抗力臂長，所以一定省力、費距離。' },
    { stage: 0, topic: 'lever', q: '筷子、鑷子、釣魚竿，施力點在支點和食物（或魚）中間。它們是？', options: ['第三種，費力但省時', '第二種，一定省力', '第一種，等臂', '定滑輪，只改方向'], answer: 0, why: '施力在中間是第三種。手移動得比較少，尖端移動得多，所以費力、省時。' },
    { stage: 0, topic: 'lever', q: '瓶蓋起子：頂端抵住瓶蓋當支點，瓶蓋邊緣是抗力，手在末端出力。它是？', options: ['第二種，省力', '第三種，省時', '第一種，等臂', '輪軸，省功'], answer: 0, why: '抗力在支點和施力中間，是第二種，一定省力。' },
    { stage: 0, topic: 'lever', q: '等臂天平的刀口在橫樑正中央，左右托盤一樣遠。它是？', options: ['第一種，既不省力也不省時', '第二種，一定省力', '第三種，一定省時', '第一種，而且一定省功'], answer: 0, why: '支點在中間，兩臂等長，施力和抗力一樣大，移動距離也一樣。' },
    { stage: 0, topic: 'lever', q: '用剪刀靠近鉚釘的刀口去剪厚紙。鉚釘是支點。這種用法比較接近？', options: ['第一種，而且省力', '第一種，而且省時', '第二種，一定省時', '第三種，一定省力'], answer: 0, why: '支點在中間。厚紙離支點近、手離支點遠，施力臂較長，所以省力。' },
    { stage: 0, topic: 'lever', formula: { type: 'balance', prod: 600, arm: 20, expect: 30 }, q: '輕桿不計重量。左邊 20 gw 掛在離支點 30 cm 處。右邊離支點 20 cm 的鉤子要掛幾 gw 才平衡？', options: ['30 gw', '20 gw', '40 gw', '13 gw'], answer: 0, why: '20×30 = 600 gw·cm。600÷20 = 30 gw。力臂變短，力要變大。' },
    { stage: 0, topic: 'lever', formula: { type: 'balance', prod: 400, arm: 20, expect: 20 }, q: '輕桿。左邊 10 gw 在 40 cm。右邊 20 cm 處要掛多少才平衡？', options: ['20 gw', '10 gw', '40 gw', '80 gw'], answer: 0, why: '10×40 = 400。400÷20 = 20 gw。力臂減半，力變成兩倍。' },
    { stage: 0, topic: 'lever', q: '一根均匀木桿重 40 gw，支點剛好在重心。桿重對支點的力矩是？', options: ['0，因為力臂是 0', '40 gw·cm', '400 gw·cm', '無法判斷，一定會傾倒'], answer: 0, why: '重心正在支點，力臂是 0，力矩是 0。支點仍要托住這 40 gw。' },
    { stage: 0, topic: 'lever', formula: { type: 'bar', w: 20, arm: 10, expect: 200 }, q: '均勻木桿重 20 gw，重心在支點右側 10 cm。桿重的力矩是？', options: ['順時針 200 gw·cm', '逆時針 20 gw·cm', '0', '順時針 30 gw·cm'], answer: 0, why: '20 gw×10 cm = 200 gw·cm。重心在右側，右邊往下，是順時針。' },
    { stage: 0, topic: 'lever', formula: { type: 'need', cw: 1400, arm: 20, expect: 70 }, q: '均勻桿重 30 gw，重心在支點右 20 cm；右側 40 cm 另掛 20 gw。左邊 20 cm 要掛多少才平衡？', options: ['70 gw', '50 gw', '140 gw', '20 gw'], answer: 0, why: '桿重 30×20 = 600，砝碼 20×40 = 800，順時針共 1400。1400÷20 = 70 gw。' },
    { stage: 0, topic: 'lever', q: '獨輪推車的輪軸是支點，貨物在中間，手在把手末端。它是？', options: ['第二種，省力', '第三種，省時', '第一種，等臂', '定滑輪，不省力'], answer: 0, why: '抗力在中間，施力臂比抗力臂長，所以省力，但手要移動較長距離。' },

    { stage: 1, topic: 'pulley', formula: { type: 'pulley', W: 40, h: 2, n: 1 }, q: '只用一個定滑輪，把 40 kgw 的箱子升高 2 m。不計摩擦與滑輪重。拉力和拉繩長度是？', options: ['40 kgw、2 m', '20 kgw、4 m', '40 kgw、4 m', '80 kgw、1 m'], answer: 0, why: '定滑輪只有 1 段繩承重，不省力，只改方向。拉繩長度等於上升高度。' },
    { stage: 1, topic: 'pulley', formula: { type: 'pulley', W: 80, h: 2, n: 2 }, q: '一個動滑輪把 80 kgw 的箱子升高 2 m，往上拉。不計摩擦與滑輪重。拉力和拉繩長度是？', options: ['40 kgw、4 m', '80 kgw、2 m', '40 kgw、2 m', '20 kgw、4 m'], answer: 0, why: '動滑輪有 2 段繩承重。拉力 = 80÷2 = 40 kgw，拉繩 = 2×2 = 4 m。' },
    { stage: 1, topic: 'pulley', formula: { type: 'pulley', W: 120, h: 2, n: 3 }, q: '滑輪組有 3 段繩子承重，把 120 kgw 升高 2 m，往下拉。拉力和拉繩長度是？', options: ['40 kgw、6 m', '60 kgw、4 m', '30 kgw、6 m', '120 kgw、2 m'], answer: 0, why: '拉力 = 120÷3 = 40 kgw，拉繩 = 3×2 = 6 m。功仍是 120×2 = 240 kgw·m。' },
    { stage: 1, topic: 'pulley', formula: { type: 'pulley', W: 240, h: 3, n: 4 }, q: '4 段承重的滑輪組，把 240 kgw 升高 3 m。拉力、拉繩長度和拉力做的功是？', options: ['60 kgw、12 m、720 kgw·m', '80 kgw、9 m、720 kgw·m', '60 kgw、3 m、180 kgw·m', '240 kgw、12 m、720 kgw·m'], answer: 0, why: '拉力 = 240÷4 = 60 kgw，拉繩 = 4×3 = 12 m，功 = 60×12 = 720 kgw·m。' },
    { stage: 1, topic: 'pulley', q: '數承重繩時，哪一段不要算進去？', options: ['已經繞過定滑輪、被你往下拉的那一段', '直接吊住動滑輪的每一段', '往上拉時、拉住動滑輪的那一段', '綁在天花板、又接到動滑輪的那一段'], answer: 0, why: '定滑輪只改方向。往下拉的施力端沒有再托住物體，所以不計入段數。' },
    { stage: 1, topic: 'pulley', q: '同樣 2 段繩承重，動滑輪往上拉，和「動滑輪加定滑輪、往下拉」，省力程度差在哪？', options: ['拉力一樣，差在施力方向', '往下拉會變成 4 段，更省力', '往上拉才能省功', '加了定滑輪就不省力'], answer: 0, why: '段數都是 2，拉力都是物重的一半。定滑輪只是讓人可以往下拉。' },
    { stage: 1, topic: 'wheel', formula: { type: 'wheel', W: 50, R: 20, r: 4, on: 'rim' }, q: '輪半徑 20 cm、軸半徑 4 cm。50 kgw 的水桶用繩捲在軸上，人拉輪緣。不計摩擦，拉力是多少？', options: ['10 kgw，省力', '50 kgw，只改方向', '250 kgw，省時', '4 kgw，省功'], answer: 0, why: '拉力×20 = 50×4，拉力 = 10 kgw。施力在輪上，力臂較長，所以省力。' },
    { stage: 1, topic: 'wheel', formula: { type: 'wheel', W: 50, R: 20, r: 4, on: 'axle' }, q: '同一組輪軸改成在軸上施力，讓輪緣去捲 50 kgw 的繩子。施力是多少？目的是？', options: ['250 kgw，省時', '10 kgw，省力', '50 kgw，等臂', '100 kgw，省功'], answer: 0, why: '施力×4 = 50×20，施力 = 250 kgw。施力點走的圓比較小，所以費力、省時。' },
    { stage: 1, topic: 'wheel', q: '方向盤、門把、螺絲起子的粗握把，設計目的是？', options: ['施力在輪上，為了省力', '施力在軸上，為了省時', '施力在輪上，為了省功', '施力在軸上，為了省力'], answer: 0, why: '外圈是輪、中間是軸。握在外圈，施力臂用輪半徑，所以省力。' },
    { stage: 1, topic: 'pulley', formula: { type: 'pulley', W: 40, h: 3, n: 2 }, q: '動滑輪把 40 kgw 升高 3 m，不計摩擦與滑輪重。拉力做的功是多少？', options: ['120 kgw·m', '60 kgw·m', '80 kgw·m', '40 kgw·m'], answer: 0, why: '拉力 20 kgw、拉繩 6 m，功 = 120 kgw·m，等於 40×3。沒有省功。' },

    { stage: 2, topic: 'incline', formula: { type: 'inclineF', W: 80, L: 4, h: 1 }, q: '斜面長 4 m、高 1 m。沿斜面把 80 kgw 的箱子等速推上去，不計摩擦，施力是多少？', options: ['20 kgw', '40 kgw', '80 kgw', '320 kgw'], answer: 0, why: '施力×4 = 80×1，施力 = 20 kgw。高度是長度的 1/4，施力也是物重的 1/4。' },
    { stage: 2, topic: 'work', formula: { type: 'work', F: 20, s: 4 }, q: '沿用上一題：施力 20 kgw，沿斜面推了 4 m。施力做的功是多少？', options: ['80 kgw·m', '20 kgw·m', '160 kgw·m', '320 kgw·m'], answer: 0, why: '功 = 20×4 = 80 kgw·m，也等於物重 80×高度 1。' },
    { stage: 2, topic: 'incline', formula: { type: 'inclineBoth', W: 80, L: 8, h: 1 }, q: '同一箱 80 kgw 仍升高 1 m，斜面改成 8 m 長，不計摩擦。施力和功變成？', options: ['施力 10 kgw，功仍是 80 kgw·m', '施力 10 kgw，功變成 40 kgw·m', '施力仍是 20 kgw，功變成 160 kgw·m', '施力 40 kgw，功變成 80 kgw·m'], answer: 0, why: '施力 = 80×1/8 = 10 kgw。功 = 10×8 = 80 kgw·m。更省力，但不省功。' },
    { stage: 2, topic: 'incline', q: '盤山公路繞很多彎慢慢爬高，最接近哪一種簡單機械？', options: ['斜面', '定滑輪', '等臂天平', '第三種槓桿'], answer: 0, why: '彎路把同樣高度拉成很長的坡，就像加長斜面，車子較省力，但路程變長。' },
    { stage: 2, topic: 'screw', q: '螺旋可以看成什麼繞在圓柱上？', options: ['斜面', '動滑輪', '輪軸', '第二種槓桿'], answer: 0, why: '螺紋展開就是斜面。轉一圈前進一個螺距，螺距相當於斜面的高度。' },
    { stage: 2, topic: 'screw', formula: { type: 'screw', W: 440, r: 7, p: 0.5, pi: 22 / 7 }, q: '不計摩擦。螺距 0.5 cm，把手半徑 7 cm，取 π＝22/7。轉一圈要克服 440 gw，施力是多少？', options: ['5 gw', '10 gw', '44 gw', '220 gw'], answer: 0, why: '轉一圈施力點走 2πr＝44 cm。5×44＝440×0.5。真實螺絲摩擦很大，本題只算理想情況。' },
    { stage: 2, topic: 'screw', q: '還是不計摩擦。想用更小的力轉動螺絲，哪一種做法有幫助？', options: ['換成更長的把手', '把螺距加大', '改抓更靠近螺絲的地方', '把螺絲轉得更快'], answer: 0, why: '把手愈長，轉一圈的施力距離愈長，同樣的功可以對應更小的施力。螺距加大會更費力。' },
    { stage: 2, topic: 'work', q: '理想機械（不計摩擦）一定遵守哪一件事？', options: ['施力做的功等於有用的功，不能省功', '又省力又省距離', '施力一定小於抗力', '施力距離一定等於物體移動距離'], answer: 0, why: '省力就一定費距離，省距離就一定費力。補充：抗力÷施力有時叫機械利益，解題直接比功即可。' },
    { stage: 2, topic: 'lever', formula: { type: 'leverS', W: 60, h: 0.2, F: 20 }, q: '不計重量的槓桿，用 20 kgw 把 60 kgw 的石頭抬高 0.2 m，不計摩擦。施力點至少要移動多少？', options: ['0.6 m', '0.2 m', '0.3 m', '1.2 m'], answer: 0, why: '20×距離＝60×0.2，距離＝0.6 m。力變成 1/3，距離就要變成 3 倍。' },
    { stage: 2, topic: 'incline', formula: { type: 'inclineBoth', W: 200, L: 6, h: 1.5 }, q: '斜面長 6 m、高 1.5 m，把 200 kgw 的木箱等速推上去，不計摩擦。施力和功是多少？改用理想輪軸，功可以更小嗎？', options: ['施力 50 kgw，功 300 kgw·m，不能更小', '施力 50 kgw，功 150 kgw·m，輪軸可以再減半', '施力 100 kgw，功 600 kgw·m', '施力 200 kgw，功 300 kgw·m，斜面只改方向'], answer: 0, why: '施力＝200×1.5/6＝50 kgw，功＝50×6＝300 kgw·m。理想機械都不能把這個功再變小。' }
  ];

  root.BOSS_QUESTIONS = Q;
  root.BOSS_STAGES = [
    { name: '槓桿魔王', title: '第一戰', line: '支點、施力、抗力，站好了再打。' },
    { name: '滑輪巨人', title: '第二戰', line: '數清楚承重的繩，再出手。' },
    { name: '不能省功魔王', title: '最終戰', line: '任何理想機械都偷不走功。' }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
