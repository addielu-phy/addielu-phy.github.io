(function () {
  'use strict';
  var FONT = '"Noto Sans TC","WenQuanYi Micro Hei","Microsoft JhengHei",sans-serif';
  var NAMES = ['紅隊', '黃隊', '綠隊', '藍隊'];
  var COLORS = [0xe23d4a, 0xf0a202, 0x1f9d6a, 0x3d7eff];
  var KEYS = ['KeyA', 'KeyL', 'KeyZ', 'KeyM'];
  var TOPICS = { lever: '槓桿重擊', pulley: '滑輪鉤索', wheel: '輪軸旋風', incline: '斜面衝刺', screw: '螺旋鑽', work: '功的爆發' };

  function style(size, color, wrap) {
    var s = { fontFamily: FONT, fontSize: size + 'px', color: color || '#172033', fontStyle: '700' };
    if (wrap) s.wordWrap = { width: wrap };
    return s;
  }

  function paintBox(g, w, h, fill, line) {
    g.clear();
    g.fillStyle(fill, 1);
    g.lineStyle(4, line == null ? 0x1a2332 : line, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
  }

  function makeHero(scene, color, kind) {
    var c = scene.add.container(0, 0);
    var shadow = scene.add.ellipse(0, 58, 78, 16, 0x000000, 0.28);
    var weapon;
    if (kind === 'lever') weapon = scene.add.rectangle(34, 6, 54, 10, 0xc9853a).setStrokeStyle(3, 0x1a2332);
    else if (kind === 'pulley') weapon = scene.add.circle(36, 0, 14, 0xf7fbff).setStrokeStyle(4, 0x1a2332);
    else if (kind === 'incline') weapon = scene.add.triangle(36, 8, 0, 28, 36, 0, 36, 28, 0xd7dde6).setStrokeStyle(3, 0x1a2332);
    else weapon = scene.add.circle(36, 4, 16, 0xdbe7ff).setStrokeStyle(4, 0x1a2332);
    var body = scene.add.rectangle(0, 16, 48, 56, color).setStrokeStyle(4, 0x1a2332);
    var head = scene.add.circle(0, -28, 20, color).setStrokeStyle(4, 0x1a2332);
    var e1 = scene.add.circle(-7, -30, 3.2, 0x172033);
    var e2 = scene.add.circle(7, -30, 3.2, 0x172033);
    c.add([shadow, weapon, body, head, e1, e2]);
    c.weapon = weapon;
    return c;
  }

  function makeBoss(scene, index) {
    var c = scene.add.container(0, 0);
    var shadow = scene.add.ellipse(0, 92, 150, 22, 0x000000, 0.3);
    var bodyColor = [0x8a3d32, 0x31507a, 0x4a2d6b][index];
    var body = scene.add.ellipse(0, 28, index === 1 ? 150 : 132, index === 1 ? 150 : 128, bodyColor).setStrokeStyle(6, 0x1a2332);
    var head = scene.add.circle(0, -62, index === 2 ? 48 : 42, bodyColor).setStrokeStyle(6, 0x1a2332);
    var e1 = scene.add.circle(-14, -66, 6, 0xfff4c2);
    var e2 = scene.add.circle(16, -66, 6, 0xfff4c2);
    var p1 = scene.add.circle(-14, -66, 2.4, 0x172033);
    var p2 = scene.add.circle(16, -66, 2.4, 0x172033);
    var prop;
    if (index === 0) {
      prop = scene.add.container(0, -112);
      prop.add(scene.add.rectangle(0, 0, 156, 16, 0xf0a202).setStrokeStyle(4, 0x1a2332));
      prop.add(scene.add.triangle(0, 18, -18, 2, 18, 2, 0, 22, 0x172033));
      prop.add(scene.add.rectangle(-70, -2, 20, 24, 0xc9853a).setStrokeStyle(3, 0x1a2332));
      prop.add(scene.add.rectangle(70, -2, 20, 24, 0xe23d4a).setStrokeStyle(3, 0x1a2332));
    }
    else if (index === 1) {
      prop = scene.add.container(0, -8);
      prop.add(scene.add.circle(-58, -20, 18, 0xf7fbff).setStrokeStyle(4, 0x1a2332));
      prop.add(scene.add.circle(58, -20, 18, 0xf7fbff).setStrokeStyle(4, 0x1a2332));
    } else {
      prop = scene.add.circle(0, -118, 16, 0xf0a202).setStrokeStyle(4, 0x1a2332);
    }
    var arm = scene.add.rectangle(78, 24, 70, 16, 0x172033).setStrokeStyle(3, 0x1a2332);
    var armL = scene.add.rectangle(-78, 24, 70, 16, 0x172033).setStrokeStyle(3, 0x1a2332);
    var brow = scene.add.rectangle(0, -80, 36, 6, 0x1a2332);
    var mouth = scene.add.rectangle(0, -46, 18, 6, 0x1a2332);
    c.add([shadow, arm, armL, body, head, brow, mouth, e1, e2, p1, p2, prop]);
    c.prop = prop;
    c.arm = arm;
    c.eyes = [p1, p2];
    return c;
  }

  function Battle() { Phaser.Scene.call(this, 'battle'); }
  Battle.prototype = Object.create(Phaser.Scene.prototype);
  Battle.prototype.constructor = Battle;

  Battle.prototype.create = function () {
    var self = this;
    this.bg = this.add.graphics();
    this.bars = this.add.graphics().setDepth(4);
    this.flash = this.add.rectangle(0, 0, 10, 10, 0xffffff).setDepth(30).setAlpha(0);
    this.bossRoot = makeBoss(this, 0).setDepth(3);
    this.heroes = [0, 1, 2, 3].map(function (i) {
      var kind = ['lever', 'pulley', 'incline', 'wheel'][i];
      var h = makeHero(self, COLORS[i], kind).setDepth(3);
      h.homeX = 0;
      h.homeY = 0;
      return h;
    });
    this.qText = this.add.text(0, 0, '', style(28, '#f7f1e4', 520)).setDepth(6);
    this.whyText = this.add.text(0, 0, '', style(18, '#ffe08a', 520)).setDepth(6);
    this.phaseLabel = this.add.text(0, 0, '', style(18, '#9ecbff')).setDepth(6);
    this.titleText = this.add.text(36, 36, '格鬥打魔王', style(64, '#fffdf8')).setDepth(6);
    this.subText = this.add.text(40, 112, 'grok 版  ·  盧政良\n搶答鍵  A   L   Z   M\n作答鍵  1   2   3   4', style(22, '#d5def0')).setDepth(6);
    this.comboText = this.add.text(0, 0, '', style(40, '#ffe14a')).setDepth(8).setStroke('#1a2332', 6);
    this.clockText = this.add.text(0, 0, '', style(26, '#ffe14a')).setDepth(8).setStroke('#1a2332', 5);
    this.options = [];
    this.buzzes = [];
    for (var i = 0; i < 4; i++) {
      this.options.push(this.makeBtn(320, 72, function (idx) { return function () { self.tryAnswer(idx); }; }(i)));
      this.buzzes.push(this.makeBtn(200, 64, function (idx) { return function () { self.tryBuzz(idx); }; }(i)));
    }
    this.nextBtn = this.makeBtn(220, 58, function () { self.confirm(); });
    this.titleBtns = [2, 3, 4].map(function (n) {
      return self.makeBtn(180, 74, function () { self.startMatch(n, false); });
    });
    this.turnBtn = this.makeBtn(220, 52, function () { self.turnMode = !self.turnMode; self.layout(); });
    this.particles = [];
    this.floats = [];
    this.panel = this.add.graphics().setDepth(5);
    this.phase = 'title';
    this.turnMode = false;
    this.teamCount = 2;
    this.input.keyboard.on('keydown', function (ev) { self.onKey(ev); });
    this.scale.on('resize', function () { self.layout(); });
    this.layout();
    window.__boss = {
      start: function (n) { self.startMatch(n, false); },
      state: function () { return self.exportState(); },
      clickBuzz: function (i) { self.tryBuzz(i); },
      clickAnswer: function (i) { self.tryAnswer(i); },
      next: function () { self.confirm(); }
    };
  };

  Battle.prototype.makeBtn = function (w, h, fn) {
    var c = this.add.container(0, 0).setDepth(7);
    c.g = this.add.graphics();
    c.label = this.add.text(0, 0, '', style(20, '#172033', w - 24)).setOrigin(0.5);
    c.add([c.g, c.label]);
    c.boxW = w;
    c.boxH = h;
    paintBox(c.g, w, h, 0xfffdf8);
    c.setSize(w, h);
    c.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);
    c.on('pointerdown', fn);
    return c;
  };

  Battle.prototype.resizeBtn = function (c, w, h, fill) {
    c.boxW = w;
    c.boxH = h;
    paintBox(c.g, w, h, fill == null ? 0xfffdf8 : fill);
    c.label.setWordWrapWidth(Math.max(40, w - 28), true);
    c.label.setFontSize(h < 60 ? 16 : 20);
    c.setSize(w, h);
    c.removeInteractive();
    c.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);
  };

  Battle.prototype.layout = function () {
    var w = this.scale.width || window.innerWidth;
    var h = this.scale.height || window.innerHeight;
    var P = h > w * 1.05;
    this.P = P;
    this.bg.clear();
    this.bg.fillGradientStyle(0x24365c, 0x1a2744, 0x12182b, 0x0c101c, 1);
    this.bg.fillRect(0, 0, w, h);
    var floorY = P ? (this.phase === 'title' ? 372 : 248) : h * 0.72;
    this.bg.fillStyle(0x2a3b52, 1);
    this.bg.fillRect(0, floorY, w, P ? 64 : 86);
    this.bg.fillStyle(0x1b2838, 1);
    this.bg.fillRect(0, floorY, w, 8);
    this.flash.setPosition(w / 2, h / 2);
    this.flash.setSize(w, h);
    if (this.bossRoot) {
      var titleBoss = P && this.phase === 'title';
      this.bossRoot.setPosition(P ? w * 0.5 : w * 0.78, titleBoss ? 230 : (P ? 104 : floorY - 86));
      this.bossRoot.setScale(titleBoss ? 0.52 : (P ? 0.4 : 0.92));
      if (this.bossRoot.fallen) {
        this.bossRoot.setAngle(76);
        this.bossRoot.y += P ? 18 : 36;
      } else {
        this.bossRoot.setAngle(0);
      }
    }
    if (this.titleText) {
      this.titleText.setFontSize(P ? 34 : 64);
      this.titleText.setPosition(16, P ? 48 : 28);
      this.subText.setFontSize(P ? 16 : 22);
      this.subText.setPosition(16, P ? 96 : 108);
    }
    var n = this.phase === 'title' ? 4 : (this.teamCount || 2);
    var gap = P ? Math.min(this.phase === 'title' ? 86 : 78, (w - 48) / Math.max(1, n - 1)) : 120;
    var hx = P ? (w - gap * (n - 1)) / 2 : w * 0.22;
    var hy = P ? (this.phase === 'title' ? 348 : 214) : floorY - 52;
    for (var i = 0; i < 4; i++) {
      var hero = this.heroes[i];
      hero.setVisible(this.phase === 'title' ? true : i < n);
      hero.homeX = hx + i * gap;
      hero.homeY = hy;
      if (this.phase !== 'attack' && this.phase !== 'counter') hero.setPosition(hero.homeX, hero.homeY);
      hero.setScale(P ? 0.55 : 0.78);
    }
    var qw = P ? w - 28 : Math.min(620, w * 0.5);
    var qx = P ? 14 : 28;
    var qy = P ? 328 : 78;
    var reportTop = P ? 328 : 64;
    var rx = this.phase === 'result' ? 28 : qx;
    this.phaseLabel.setPosition(qx, P ? 300 : 48);
    this.qText.setPosition(rx, this.phase === 'result' ? reportTop : qy);
    this.qText.setWordWrapWidth(this.phase === 'result' ? (P ? w - 64 : Math.min(480, w * 0.4)) : qw, true);
    this.qText.setFontSize(this.phase === 'result' ? (P ? 24 : 30) : (P ? 20 : 26));
    this.whyText.setPosition(rx, this.phase === 'result' ? reportTop + 44 : qy + (P ? 78 : 92));
    this.whyText.setWordWrapWidth(this.phase === 'result' ? (P ? w - 64 : Math.min(460, w * 0.38)) : qw, true);
    this.whyText.setFontSize(P ? 16 : 18);
    this.panel.clear();
    if (this.phase === 'result') {
      var pw = P ? w - 20 : Math.min(540, w * 0.44);
      var ph = P ? 340 : 240;
      this.panel.fillStyle(0x12182b, 0.92);
      this.panel.fillRoundedRect(10, reportTop - 16, pw, ph, 18);
      this.panel.lineStyle(3, 0xf0a202, 1);
      this.panel.strokeRoundedRect(10, reportTop - 16, pw, ph, 18);
    }
    this.comboText.setPosition(P ? w * 0.5 : w * 0.42, P ? h * 0.2 : h * 0.18);
    var barW = Math.min(520, w - 200);
    this.clockText.setPosition(22 + barW, 6);
    this.clockText.setVisible(this.phase === 'buzz' || this.phase === 'answer');
    this.placeButtons(w, h, P, qx, qw);
    this.drawBars();
    this.applyVisibility();
  };

  Battle.prototype.placeButtons = function (w, h, P, qx, qw) {
    var self = this;
    var n = this.teamCount || 2;
    if (this.phase === 'title') {
      this.titleBtns.forEach(function (b, i) {
        var bw = P ? w - 48 : 220;
        var bh = P ? 64 : 78;
        self.resizeBtn(b, bw, bh, 0xfffdf8);
        b.label.setText((i + 2) + ' 隊開打');
        b.label.setColor('#172033');
        b.setPosition(P ? w / 2 : 150 + i * 230, P ? 470 + i * 74 : h - 118);
        b.setVisible(true);
      });
      this.resizeBtn(this.turnBtn, P ? w - 48 : 280, 48, this.turnMode ? 0xf0a202 : 0xfffdf8);
      this.turnBtn.label.setText(this.turnMode ? '現在：輪流作答' : '現在：搶答（先按先答）');
      this.turnBtn.setPosition(P ? w / 2 : 150, P ? h * 0.86 : h - 42);
      this.turnBtn.setVisible(true);
    } else {
      this.titleBtns.forEach(function (b) { b.setVisible(false); });
      this.turnBtn.setVisible(false);
    }
    var showOpt = this.phase === 'answer' || this.phase === 'explain';
    var optTop = P ? 456 : 168;
    var optW = P ? w - 28 : Math.min(300, qw / 2 - 8);
    var optH = P ? 52 : 74;
    this.options.forEach(function (b, i) {
      b.setVisible(showOpt);
      if (!showOpt) return;
      var col = P ? 0 : i % 2;
      var row = P ? i : Math.floor(i / 2);
      self.resizeBtn(b, optW, optH, b.fillColor || 0xfffdf8);
      b.setPosition(P ? w / 2 : qx + optW / 2 + col * (optW + 12), optTop + optH / 2 + row * (optH + 10));
    });
    var showBuzz = this.phase === 'buzz' && !this.turnMode;
    this.buzzes.forEach(function (b, i) {
      b.setVisible(showBuzz && i < n);
      if (!b.visible) return;
      var bw = P ? (w - 36) / 2 : 150;
      var bh = P ? 70 : 64;
      self.resizeBtn(b, bw, bh, COLORS[i]);
      b.label.setText(NAMES[i] + '  ' + ['A', 'L', 'Z', 'M'][i]);
      b.label.setColor('#fffdf8');
      var col = i % 2;
      var row = Math.floor(i / 2);
      b.setPosition(P ? w * 0.27 + col * (bw + 12) : qx + bw / 2 + i * (bw + 12), P ? 520 + row * 78 : 230);
    });
    var showNext = this.phase === 'explain' || this.phase === 'result';
    this.resizeBtn(this.nextBtn, P ? w - 36 : 240, 56, 0x0c8f7a);
    this.nextBtn.label.setColor('#fffdf8');
    this.nextBtn.label.setText(this.phase === 'result' ? '再打一場' : '下一題');
    this.nextBtn.setPosition(P ? w / 2 : w * 0.28, P ? h - 78 : h - 48);
    this.nextBtn.setVisible(showNext);
  };

  Battle.prototype.applyVisibility = function () {
    var battle = this.phase !== 'title';
    this.qText.setVisible(battle);
    this.whyText.setVisible(this.phase === 'explain' || this.phase === 'result');
    this.phaseLabel.setVisible(battle && this.phase !== 'result');
    if (this.titleText) this.titleText.setVisible(this.phase === 'title');
    if (this.subText) this.subText.setVisible(this.phase === 'title');
    if (this.bossRoot) this.bossRoot.setVisible(battle || this.phase === 'title');
  };

  Battle.prototype.drawBars = function () {
    if (!this.bars) return;
    var w = this.scale.width || 800;
    this.bars.clear();
    if (this.phase === 'title' || this.phase === 'result') return;
    var bw = Math.min(520, w - 200);
    var x = 16;
    this.bars.fillStyle(0x1a2332, 1);
    this.bars.fillRoundedRect(x, 14, bw, 18, 8);
    var ratio = this.bossMax ? Math.max(0, this.bossHp / this.bossMax) : 1;
    this.bars.fillStyle(0xe23d4a, 1);
    this.bars.fillRoundedRect(x + 2, 16, Math.max(0, (bw - 4) * ratio), 14, 7);
    var n = this.teamCount || 0;
    if (this.phase === 'title') n = 0;
    for (var i = 0; i < n; i++) {
      var hero = this.heroes[i];
      if (!hero || !hero.visible) continue;
      var hx = hero.homeX - 22;
      var hy = hero.homeY + (this.P ? 38 : 48);
      this.bars.fillStyle(0x1a2332, 1);
      this.bars.fillRoundedRect(hx, hy, 44, 8, 4);
      this.bars.fillStyle(COLORS[i], 1);
      this.bars.fillRoundedRect(hx + 1, hy + 1, Math.max(0, 42 * (this.teamHp[i] / 100)), 6, 3);
    }
  };

  Battle.prototype.exportState = function () {
    return {
      phase: this.phase,
      boss: this.bossIndex || 0,
      bossHp: this.bossHp || 0,
      bossesDown: this.down || 0,
      qi: this.qi || 0,
      over: this.phase === 'result'
    };
  };

  Battle.prototype.onKey = function (ev) {
    if (!ev || ev.repeat) return;
    var code = ev.code;
    if (this.phase === 'title') {
      if (code === 'Digit2') this.startMatch(2, false);
      if (code === 'Digit3') this.startMatch(3, false);
      if (code === 'Digit4') this.startMatch(4, false);
      if (code === 'KeyT') { this.turnMode = !this.turnMode; this.layout(); }
      return;
    }
    if (this.phase === 'explain' && (code === 'Enter' || code === 'Space')) { this.confirm(); return; }
    if (this.phase === 'result' && code === 'Enter') { this.confirm(); return; }
    var buzz = { KeyA: 0, KeyL: 1, KeyZ: 2, KeyM: 3, Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 };
    if (this.phase === 'buzz' && buzz[code] != null && buzz[code] < this.teamCount && code.indexOf('Digit') !== 0) {
      this.tryBuzz(buzz[code]);
      return;
    }
    if (this.phase === 'buzz' && !this.turnMode && buzz[code] != null && code.indexOf('Digit') === 0 && buzz[code] < this.teamCount) {
      this.tryBuzz(buzz[code]);
      return;
    }
    if ((this.phase === 'answer' || (this.phase === 'buzz' && this.turnMode)) && code.indexOf('Digit') === 0) {
      var n = Number(code.replace('Digit', '')) - 1;
      if (n >= 0 && n < 4) {
        if (this.phase === 'buzz' && this.turnMode) this.tryBuzz(this.whose);
        this.tryAnswer(n);
      }
    }
  };

  Battle.prototype.startMatch = function (n) {
    this.teamCount = n;
    this.scores = [0, 0, 0, 0];
    this.teamHp = [100, 100, 100, 100];
    this.streak = 0;
    this.qi = 0;
    this.bossIndex = 0;
    this.down = 0;
    this.log = [];
    this.whose = 0;
    this.spawnBoss(0);
    this.heroes.forEach(function (h, i) { h.setAlpha(1); h.angle = 0; });
    this.phase = 'intro';
    this.phaseLabel.setText(window.BOSS_STAGES[0].title);
    this.qText.setText(window.BOSS_STAGES[0].name + '  ' + window.BOSS_STAGES[0].line);
    this.whyText.setText('');
    this.layout();
    var self = this;
    this.time.delayedCall(700, function () { self.showBuzz(); });
  };

  Battle.prototype.spawnBoss = function (index) {
    if (this.bossRoot) this.bossRoot.destroy();
    this.bossRoot = makeBoss(this, index).setDepth(3);
    this.bossIndex = index;
    this.bossMax = [168, 150, 156][index];
    this.bossHp = this.bossMax;
    this.tweens.add({ targets: this.bossRoot, y: '+=10', duration: 700, yoyo: true, repeat: -1 });
    if (index === 1 && this.bossRoot.prop && this.bossRoot.prop.list) {
      this.tweens.add({ targets: this.bossRoot.prop, angle: 360, duration: 2400, repeat: -1 });
    }
    this.layout();
  };

  Battle.prototype.current = function () {
    return window.BOSS_QUESTIONS[this.qi];
  };

  Battle.prototype.showBuzz = function () {
    if (this.qi >= window.BOSS_QUESTIONS.length) { this.finishMatch(false); return; }
    var q = this.current();
    if (q.stage !== this.bossIndex) {
      if (this.bossHp > 0) { this.finishMatch(false); return; }
    }
    this.phase = 'buzz';
    this.buzzTeam = -1;
    var stage = window.BOSS_STAGES[this.bossIndex];
    this.phaseLabel.setText(stage.name + '  ·  第 ' + (this.qi + 1) + ' / ' + window.BOSS_QUESTIONS.length + ' 題');
    this.qText.setText(this.turnMode ? (NAMES[this.whose] + ' 輪到你') : '搶答！  A  L  Z  M');
    this.whyText.setText('');
    this.armClock(20000);
    this.layout();
    var self = this;
    if (this.turnMode) this.time.delayedCall(350, function () { if (self.phase === 'buzz') self.tryBuzz(self.whose); });
  };

  Battle.prototype.armClock = function (ms) {
    this.deadline = this.time.now + ms;
    this.ticked = false;
  };

  Battle.prototype.tryBuzz = function (i) {
    if (this.phase !== 'buzz' || i < 0 || i >= this.teamCount) return;
    if (this.teamHp[i] <= 0) return;
    this.buzzTeam = i;
    this.phase = 'answer';
    this.armClock(12000);
    if (window.SMG2) window.SMG2.beep('buzz');
    var q = this.current();
    this.qText.setText(q.q);
    this.whyText.setText(NAMES[i] + ' 作答');
    var self = this;
    this.options.forEach(function (b, idx) {
      b.label.setText(q.options[idx]);
      b.label.setColor('#172033');
      b.fillColor = 0xfffdf8;
      self.resizeBtn(b, b.boxW, b.boxH, 0xfffdf8);
    });
    this.layout();
  };

  Battle.prototype.timeUp = function () {
    this.deadline = 0;
    if (this.phase === 'answer') { this.wrong(); return; }
    if (this.phase !== 'buzz') return;
    var q = this.current();
    this.streak = 0;
    this.log.push({ i: this.qi, ok: false, team: -1, q: q.q, why: q.why, answer: q.options[q.answer] });
    this.qText.setText(q.q);
    this.whyText.setText('時間到，沒有人搶答。' + q.why);
    this.options.forEach(function (b, i) {
      b.label.setText(q.options[i]);
      b.fillColor = i === q.answer ? 0xb6f0c2 : 0xfffdf8;
    });
    this.phase = 'explain';
    this.layout();
  };

  Battle.prototype.tryAnswer = function (idx) {
    if (this.phase !== 'answer') return;
    this.deadline = 0;
    var q = this.current();
    var ok = idx === q.answer;
    this.options.forEach(function (b, i) {
      b.fillColor = i === q.answer ? 0xb6f0c2 : (i === idx ? 0xffc9cf : 0xfffdf8);
    });
    this.layout();
    if (ok) this.correct();
    else this.wrong();
  };

  Battle.prototype.damageOf = function () {
    return 12 + (this.streak >= 2 ? 4 : 0);
  };

  Battle.prototype.correct = function () {
    var q = this.current();
    this.streak += 1;
    var dmg = this.damageOf();
    this.bossHp = Math.max(0, this.bossHp - dmg);
    this.scores[this.buzzTeam] += 100 * Math.min(this.streak, 5);
    this.log.push({ i: this.qi, ok: true, team: this.buzzTeam, q: q.q, why: q.why, answer: q.options[q.answer] });
    this.phase = 'attack';
    this.layout();
    this.comboText.setText(this.streak >= 2 ? this.streak + ' HIT' : '');
    if (window.SMG2) window.SMG2.beep(this.streak >= 2 ? 'combo' : 'hit');
    this.lunge(this.buzzTeam, q.topic, dmg);
  };

  Battle.prototype.wrong = function () {
    var q = this.current();
    this.streak = 0;
    this.comboText.setText('');
    this.teamHp[this.buzzTeam] = Math.max(0, this.teamHp[this.buzzTeam] - 22);
    this.scores[this.buzzTeam] = Math.max(0, this.scores[this.buzzTeam] - 10);
    this.log.push({ i: this.qi, ok: false, team: this.buzzTeam, q: q.q, why: q.why, answer: q.options[q.answer] });
    this.phase = 'counter';
    this.layout();
    if (window.SMG2) window.SMG2.beep('bad');
    this.bossCounter(this.buzzTeam);
  };

  Battle.prototype.lunge = function (team, topic, dmg) {
    var self = this;
    var hero = this.heroes[team];
    var dir = this.bossRoot.x > hero.x ? 1 : -1;
    this.tweens.add({
      targets: hero,
      x: hero.homeX + dir * 36,
      y: hero.homeY - 28,
      duration: 140,
      onComplete: function () {
        self.castMove(topic, hero.x, hero.y);
        self.impact(topic, dmg);
        self.time.delayedCall(120, function () {
          self.tweens.add({ targets: hero, x: hero.homeX, y: hero.homeY, duration: 160, onComplete: function () { self.afterHit(true); } });
        });
      }
    });
  };

  Battle.prototype.castMove = function (topic, x, y) {
    var color = { lever: 0xc9853a, pulley: 0x7eb6ff, wheel: 0xdbe7ff, incline: 0xb7f0c8, screw: 0xff9ec8, work: 0xffe14a }[topic] || 0xffe14a;
    var obj = topic === 'lever'
      ? this.add.rectangle(x, y, 78, 12, color).setStrokeStyle(3, 0x1a2332)
      : this.add.circle(x, y, 16, color).setStrokeStyle(3, 0x1a2332);
    obj.setDepth(12);
    this.tweens.add({
      targets: obj,
      x: this.bossRoot.x - 20,
      y: this.bossRoot.y - 30,
      angle: topic === 'screw' || topic === 'wheel' ? 540 : 40,
      duration: 180,
      onComplete: function () { obj.destroy(); }
    });
  };

  Battle.prototype.impact = function (topic, dmg) {
    var self = this;
    this.cameras.main.shake(160, 0.007);
    this.flash.setFillStyle(0xfff1a8);
    this.flash.setAlpha(0.22);
    this.tweens.add({ targets: this.flash, alpha: 0, duration: 90 });
    var bx = this.bossRoot.x;
    var by = this.bossRoot.y;
    this.bossRoot.x = bx + 22;
    this.time.delayedCall(90, function () { if (self.bossRoot) self.bossRoot.x = bx; });
    this.floatText('-' + dmg, this.P ? this.scale.width - 64 : bx - 30, this.P ? 168 : by - 150, '#ffe14a', this.P ? 30 : 42);
    this.burst(bx, by, topic);
    if (this.bossHp <= 0 && this.bossRoot) {
      this.tweens.killTweensOf(this.bossRoot);
      this.bossRoot.fallen = true;
    }
    if (topic === 'lever' && this.bossRoot.arm) {
      this.tweens.add({ targets: this.bossRoot.arm, angle: 70, yoyo: true, duration: 120 });
    }
    if (topic === 'wheel') {
      this.tweens.add({ targets: this.heroes[this.buzzTeam].weapon, angle: 360, duration: 280 });
    }
  };

  Battle.prototype.bossCounter = function (team) {
    var self = this;
    var hero = this.heroes[team];
    this.cameras.main.shake(200, 0.01);
    this.flash.setFillStyle(0xff4455);
    this.flash.setAlpha(0.22);
    this.tweens.add({ targets: this.flash, alpha: 0, duration: 100 });
    if (this.bossRoot.arm) this.tweens.add({ targets: this.bossRoot.arm, angle: -50, yoyo: true, duration: 140 });
    this.tweens.add({
      targets: this.bossRoot,
      x: this.bossRoot.x - 36,
      duration: 120,
      yoyo: true
    });
    this.tweens.add({ targets: hero, x: hero.homeX - 24, duration: 80, yoyo: true });
    this.floatText('-22', this.P ? 46 : hero.homeX, this.P ? 172 : hero.homeY - 110, '#ff8d97', this.P ? 30 : 42);
    if (this.teamHp[team] <= 0) hero.setAlpha(0.35);
    this.time.delayedCall(520, function () { self.afterHit(false); });
  };

  Battle.prototype.floatText = function (str, x, y, color, size) {
    var t = this.add.text(x, y, str, style(size || 42, color)).setOrigin(0.5).setStroke('#1a2332', 6).setDepth(12);
    this.floats.push(t);
    this.tweens.add({
      targets: t,
      y: y - 64,
      alpha: 0,
      duration: 650,
      onComplete: function () { t.destroy(); }
    });
  };

  Battle.prototype.burst = function (x, y, topic) {
    var palette = { lever: 0xf0a202, pulley: 0x7eb6ff, wheel: 0xd6e4ff, incline: 0xb7f0c8, screw: 0xffd0e8, work: 0xffe14a };
    var col = palette[topic] || 0xffe14a;
    for (var i = 0; i < 14; i++) {
      var p = this.add.circle(x, y, 4 + Math.random() * 4, col).setDepth(11);
      this.particles.push(p);
      this.tweens.add({
        targets: p,
        x: x + (Math.random() - 0.5) * 160,
        y: y + (Math.random() - 0.7) * 140,
        alpha: 0,
        duration: 420 + Math.random() * 200,
        onComplete: function () { p.destroy(); }
      });
    }
  };

  Battle.prototype.clearFloats = function () {
    this.floats.forEach(function (t) { if (t && t.active) t.destroy(); });
    this.floats = [];
    this.comboText.setText('');
  };

  Battle.prototype.afterHit = function () {
    this.clearFloats();
    this.whyText.setText(this.current().why);
    this.phase = 'explain';
    this.drawBars();
    this.layout();
    if (this.bossHp <= 0) this.comboText.setText('KO');
  };

  Battle.prototype.confirm = function () {
    if (this.phase === 'result') { this.phase = 'title'; this.layout(); return; }
    if (this.phase !== 'explain') return;
    var deadBoss = this.bossHp <= 0;
    this.qi += 1;
    if (deadBoss) {
      this.down += 1;
      if (this.bossIndex >= 2) { this.finishMatch(true); return; }
      this.bossIndex += 1;
      while (this.qi < window.BOSS_QUESTIONS.length && window.BOSS_QUESTIONS[this.qi].stage < this.bossIndex) this.qi += 1;
      this.spawnBoss(this.bossIndex);
      this.phase = 'intro';
      var self = this;
      this.qText.setText(window.BOSS_STAGES[this.bossIndex].name + ' 登場');
      this.layout();
      this.time.delayedCall(800, function () { self.showBuzz(); });
      return;
    }
    if (this.teamHp.slice(0, this.teamCount).every(function (hp) { return hp <= 0; })) {
      this.finishMatch(false);
      return;
    }
    this.whose = (this.whose + 1) % this.teamCount;
    this.showBuzz();
  };

  Battle.prototype.finishMatch = function (won) {
    this.clearFloats();
    this.phase = 'result';
    this.won = won;
    var best = 0;
    for (var i = 1; i < this.teamCount; i++) if (this.scores[i] > this.scores[best]) best = i;
    this.mvp = best;
    var missed = this.log.filter(function (row) { return !row.ok; });
    this.qText.setText(won ? '三魔王倒下' : '這一場結束');
    this.whyText.setText('MVP ' + NAMES[best] + '  ' + this.scores[best] + ' 分'
      + (missed.length ? '  ·  沒答對 ' + missed.length + ' 題' : '  ·  全部答對'));
    this.phaseLabel.setText(won ? '勝利' : '再挑戰');
    if (window.SMG2) {
      window.SMG2.beep(won ? 'win' : 'miss');
      window.SMG2.save('boss-battle', { mvp: NAMES[best], scores: this.scores.slice(0, this.teamCount), won: won, missed: missed.length });
    }
    this.layout();
    var lines = missed.slice(0, 6).map(function (row, n) { return (n + 1) + '. ' + row.answer + ' — ' + row.why; });
    if (missed.length > 6) lines.push('還有 ' + (missed.length - 6) + ' 題，請再打一場複習。');
    if (!lines.length) lines = ['沒有全隊漏掉的題。'];
    var wrap = this.P ? (this.scale.width - 64) : Math.min(460, this.scale.width * 0.38);
    this.whyText.setWordWrapWidth(wrap, true);
    this.whyText.setText(this.whyText.text + '\n' + lines.join('\n'));
  };

  Battle.prototype.update = function () {
    if ((this.phase === 'buzz' || this.phase === 'answer') && this.deadline) {
      var left = Math.max(0, this.deadline - this.time.now);
      var sec = Math.ceil(left / 1000);
      this.clockText.setText(sec + ' 秒');
      this.clockText.setColor(sec <= 3 ? '#ff8d97' : '#ffe14a');
      if (sec <= 3 && !this.ticked && window.SMG2) { this.ticked = true; window.SMG2.beep('buzz'); }
      if (left <= 0) this.timeUp();
    }
    if (this.bossRoot && this.bossRoot.eyes && this.phase !== 'title') {
      var blink = Math.floor(this.time.now / 180) % 18 === 0;
      this.bossRoot.eyes.forEach(function (e) { e.setScale(1, blink ? 0.2 : 1); });
    }
  };

  function boot() {
    if (window.__bossGame) return;
    window.__bossGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game',
      backgroundColor: '#12182b',
      banner: false,
      scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
      scene: [Battle]
    });
  }
  window.SMG2.bindMute();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot);
  else boot();
  setTimeout(boot, 1500);
})();
