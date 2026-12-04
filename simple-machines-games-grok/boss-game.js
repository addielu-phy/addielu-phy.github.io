(function () {
  'use strict';
  var FONT = '"Noto Sans TC","WenQuanYi Micro Hei","Microsoft JhengHei",sans-serif';
  var NAMES = ['紅隊', '黃隊', '綠隊', '藍隊'];
  var COLORS = [0xe23d4a, 0xf0a202, 0x1f9d6a, 0x3d7eff];
  var RGB = [[226, 61, 74], [240, 162, 2], [31, 157, 106], [61, 126, 255]];
  var TOPICS = { lever: '槓桿重槌', pulley: '滑輪鉤索', wheel: '輪軸旋風', incline: '斜面衝刺', screw: '螺旋鑽', work: '功的爆發' };
  var HERO_N = { idle: 4, run: 4, atk: 4, hurt: 3, dead: 4 };
  var BOSS_HP = [168, 140, 140];

  function style(size, color) {
    return { fontFamily: FONT, fontSize: size + 'px', color: color || '#172033', fontStyle: '700' };
  }

  function wrapKeep(text, width, fontPx) {
    var canvas = wrapKeep._c || (wrapKeep._c = document.createElement('canvas'));
    var ctx = canvas.getContext('2d');
    ctx.font = '700 ' + fontPx + 'px ' + FONT;
    var punct = '？?。！!，、；;：:）)」』';
    var lines = [];
    var line = '';
    var i;
    for (i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch === '\n') { lines.push(line); line = ''; continue; }
      var test = line + ch;
      if (line && ctx.measureText(test).width > width) { lines.push(line); line = ch; }
      else line = test;
    }
    if (line) lines.push(line);
    for (i = lines.length - 1; i > 0; i--) {
      if (lines[i].length === 1 && punct.indexOf(lines[i]) >= 0) {
        lines[i - 1] += lines[i];
        lines.splice(i, 1);
      }
    }
    return lines.join('\n');
  }

  function paintBox(g, w, h, fill) {
    g.clear();
    g.fillStyle(fill, 1);
    g.lineStyle(4, 0x1a140f, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
  }

  function recolor(scene, key, team) {
    var src = scene.textures.get(key).getSourceImage();
    var c = document.createElement('canvas');
    c.width = Math.round(src.width / 2);
    c.height = Math.round(src.height / 2);
    var ctx = c.getContext('2d');
    ctx.drawImage(src, 0, 0, c.width, c.height);
    var img = ctx.getImageData(0, 0, c.width, c.height);
    var d = img.data;
    var col = RGB[team];
    for (var i = 0; i < d.length; i += 4) {
      var r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
      if (a > 20 && b > r + 18 && b > g + 5 && b > 70) {
        var lum = (r + g + b) / 3 / 255;
        d[i] = Math.min(255, col[0] * lum * 1.35);
        d[i + 1] = Math.min(255, col[1] * lum * 1.35);
        d[i + 2] = Math.min(255, col[2] * lum * 1.35);
      }
    }
    ctx.putImageData(img, 0, 0);
    var nk = key + '_t' + team;
    if (scene.textures.exists(nk)) scene.textures.remove(nk);
    scene.textures.addCanvas(nk, c);
  }

  function gearPath(g, teeth, r) {
    g.beginPath();
    for (var i = 0; i < teeth * 2; i++) {
      var a = (i / (teeth * 2)) * Math.PI * 2 - Math.PI / 2;
      var rr = i % 2 === 0 ? r : r * 0.74;
      var x = Math.cos(a) * rr;
      var y = Math.sin(a) * rr;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath();
  }

  function body(g, x, y, w, h, c1, c2) {
    var grd = g.createLinearGradient(x - w / 2, y, x + w / 2, y);
    grd.addColorStop(0, c1);
    grd.addColorStop(0.42, c2);
    grd.addColorStop(1, c1);
    g.beginPath();
    g.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
    g.fillStyle = grd;
    g.fill();
    g.lineWidth = 12;
    g.strokeStyle = '#1a120c';
    g.stroke();
    g.beginPath();
    g.ellipse(x - w * 0.16, y - h * 0.18, w * 0.14, h * 0.1, -0.5, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,0.32)';
    g.fill();
  }

  function face(g, y) {
    g.fillStyle = '#1a120c';
    g.beginPath(); g.ellipse(-22, y, 9, 8, 0, 0, 6.3); g.fill();
    g.beginPath(); g.ellipse(22, y, 9, 8, 0, 0, 6.3); g.fill();
    g.fillStyle = '#fff8e8';
    g.fillRect(-26, y - 4, 6, 4);
    g.fillRect(16, y - 4, 6, 4);
    g.strokeStyle = '#1a120c';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(-38, y - 20); g.lineTo(-10, y - 12); g.stroke();
    g.beginPath(); g.moveTo(38, y - 20); g.lineTo(10, y - 12); g.stroke();
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(-14, y + 24); g.lineTo(0, y + 18); g.lineTo(16, y + 24); g.stroke();
  }

  function paintBoss(kind, pose, frame) {
    var c = document.createElement('canvas');
    c.width = 520;
    c.height = 560;
    var g = c.getContext('2d');
    g.translate(300, 520);
    if (pose === 'down') {
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(10, 8, 150, 16, 0, 0, 6.3); g.fill();
      drawFallenBoss(g, kind);
      return c;
    }
    if (pose === 'hurt') g.translate(18, 4);
    else if (pose === 'attack') g.translate(-12, 0);
    if (pose === 'idle' && frame === 1) g.translate(0, -12);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.beginPath(); g.ellipse(0, 18, 130, 20, 0, 0, 6.3); g.fill();
    if (kind === 0) drawLeverBoss(g, pose, frame);
    else if (kind === 1) drawPulleyBoss(g, pose, frame);
    else drawGearBoss(g, pose, frame);
    return c;
  }

  function plate(g, x, y, w, h, c1, c2) {
    var grd = g.createLinearGradient(x, y, x + w, y + h);
    grd.addColorStop(0, c2);
    grd.addColorStop(1, c1);
    g.beginPath();
    g.moveTo(x + 16, y);
    g.lineTo(x + w - 16, y);
    g.quadraticCurveTo(x + w, y, x + w, y + 16);
    g.lineTo(x + w - 8, y + h);
    g.lineTo(x + 8, y + h);
    g.lineTo(x, y + 16);
    g.quadraticCurveTo(x, y, x + 16, y);
    g.closePath();
    g.fillStyle = grd;
    g.fill();
    g.lineWidth = 12;
    g.strokeStyle = '#1a120c';
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.fillRect(x + 14, y + 10, w * 0.22, 8);
  }

  function drawLeverBoss(g, pose, frame) {
    body(g, -48, -36, 44, 64, '#4a241c', '#8a4034');
    body(g, 52, -36, 44, 64, '#4a241c', '#8a4034');
    plate(g, -110, -210, 220, 160, '#6a2c24', '#c45a48');
    body(g, 0, -248, 70, 70, '#e0b090', '#f3d0b0');
    body(g, -130, -160, 40, 64, '#3d241c', '#6a4030');
    body(g, 0, -300, 156, 120, '#efc09a', '#f6d7bc');
    g.fillStyle = '#5c241c';
    g.beginPath(); g.moveTo(-70, -360); g.lineTo(-20, -400); g.lineTo(-10, -340); g.fill();
    g.stroke();
    g.beginPath(); g.moveTo(70, -360); g.lineTo(20, -400); g.lineTo(10, -340); g.fill();
    g.stroke();
    face(g, -308);
    g.save();
    var ang = pose === 'attack' ? 2.15 : 2.55 - frame * 0.1;
    g.translate(-100, -190);
    g.rotate(ang);
    g.fillStyle = '#e0b15a';
    g.strokeStyle = '#1a120c';
    g.lineWidth = 9;
    g.beginPath();
    g.rect(0, -18, 280, 36);
    g.fill(); g.stroke();
    g.fillStyle = '#e8eef5';
    g.beginPath();
    g.rect(230, -40, 78, 80);
    g.fill(); g.stroke();
    g.fillStyle = '#8d5a2b';
    g.fillRect(8, -10, 18, 20);
    g.restore();
  }

  function drawPulleyBoss(g, pose, frame) {
    body(g, -46, -30, 40, 80, '#1b3358', '#3a6eae');
    body(g, 50, -30, 40, 80, '#1b3358', '#3a6eae');
    plate(g, -100, -250, 200, 200, '#163056', '#4c8ed0');
    body(g, 0, -340, 130, 120, '#f0c7a4', '#f8e0c8');
    face(g, -348);
    var rot = frame * 0.8 + (pose === 'attack' ? 1 : 0);
    [-120, 120].forEach(function (x, i) {
      g.save();
      g.translate(x, -230);
      g.rotate(i ? -rot : rot);
      g.fillStyle = '#f7fbff';
      g.strokeStyle = '#1a120c';
      g.lineWidth = 9;
      g.beginPath(); g.arc(0, 0, 48, 0, 6.3); g.fill(); g.stroke();
      g.beginPath(); g.arc(0, 0, 16, 0, 6.3); g.stroke();
      g.strokeStyle = '#c9853a';
      g.lineWidth = 7;
      g.beginPath(); g.moveTo(-28, 0); g.lineTo(28, 0); g.stroke();
      g.restore();
    });
    g.strokeStyle = '#f6f1e6';
    g.lineWidth = 9;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-120, -182);
    g.bezierCurveTo(-40, -80, 40, -80, 120, -182);
    g.stroke();
    g.beginPath();
    g.moveTo(-120, -278);
    g.quadraticCurveTo(0, -420, 120, -278);
    g.stroke();
    g.lineWidth = 6;
    g.strokeStyle = '#8d6a43';
    g.beginPath();
    g.moveTo(0, -420);
    g.lineTo(0, -250);
    g.stroke();
  }

  function drawFallenBoss(g, kind) {
    var armor = ['#c45a48', '#4c8ed0', '#8a56b8'][kind];
    var hx = -28;
    var hy = -50;
    var hr = 62;
    var br = 48;
    var xR = 132;
    var yb = hy + br;
    var yt = hy - br;
    var join = Math.sqrt(hr * hr - br * br);
    var xJoin = hx + join;
    var aB = Math.atan2(br, join);
    var aT = Math.atan2(-br, join);
    g.beginPath();
    g.arc(xR, hy, br, -Math.PI / 2, Math.PI / 2, false);
    g.lineTo(xJoin, yb);
    g.arc(hx, hy, hr, aB, aT, false);
    g.lineTo(xR, yt);
    g.closePath();
    g.fillStyle = '#f6d3b4';
    g.fill();
    g.lineWidth = 12;
    g.strokeStyle = '#1a120c';
    g.lineJoin = 'round';
    g.stroke();
    g.fillStyle = armor;
    g.beginPath();
    g.arc(xR, hy, br - 8, -Math.PI / 2, Math.PI / 2, false);
    g.lineTo(xJoin + 16, yb - 10);
    g.lineTo(xJoin + 16, yt + 10);
    g.closePath();
    g.fill();
    g.lineWidth = 8;
    g.stroke();
    if (kind === 0) {
      g.fillStyle = '#5c241c';
      g.lineWidth = 8;
      g.beginPath(); g.moveTo(hx - 36, hy - 28); g.lineTo(hx - 8, hy - hr - 18); g.lineTo(hx + 6, hy - 24); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(hx + 8, hy - 34); g.lineTo(hx + 34, hy - hr - 14); g.lineTo(hx + 40, hy - 22); g.fill(); g.stroke();
    } else if (kind === 1) {
      g.strokeStyle = '#f6f1e6';
      g.lineWidth = 8;
      g.lineCap = 'round';
      g.beginPath(); g.arc(hx, hy - 16, 36, 0.7, 5.5); g.stroke();
    } else {
      g.save();
      g.translate(70, hy);
      g.fillStyle = '#f0a202';
      g.strokeStyle = '#1a120c';
      g.lineWidth = 8;
      gearPath(g, 7, 30);
      g.fill(); g.stroke();
      g.restore();
    }
    g.save();
    g.translate(hx, 0);
    face(g, hy);
    g.restore();
  }

  function drawGearBoss(g, pose, frame) {
    body(g, -48, -32, 42, 70, '#3a2456', '#6a3d92');
    body(g, 52, -32, 42, 70, '#3a2456', '#6a3d92');
    plate(g, -115, -240, 230, 190, '#24143c', '#8a56b8');
    body(g, 0, -330, 140, 128, '#e7b48a', '#f6d3b4');
    face(g, -338);
    var rot = frame * 0.5 + (pose === 'attack' ? 0.7 : 0);
    g.save();
    g.translate(0, -150);
    g.rotate(rot);
    g.fillStyle = '#f0a202';
    g.strokeStyle = '#1a120c';
    g.lineWidth = 8;
    gearPath(g, 8, 72);
    g.fill(); g.stroke();
    g.fillStyle = '#24143c';
    g.beginPath(); g.arc(0, 0, 18, 0, 6.3); g.fill();
    g.restore();
    g.save();
    g.translate(130, -250);
    g.rotate(-rot * 1.4);
    g.fillStyle = '#d7dde8';
    g.strokeStyle = '#1a120c';
    g.lineWidth = 7;
    gearPath(g, 6, 36);
    g.fill(); g.stroke();
    g.restore();
    g.save();
    g.translate(-130, -90);
    g.rotate(rot * 1.2);
    g.fillStyle = '#c9853a';
    g.strokeStyle = '#1a120c';
    g.lineWidth = 7;
    gearPath(g, 6, 32);
    g.fill(); g.stroke();
    g.restore();
  }

  function Battle() { Phaser.Scene.call(this, 'battle'); }
  Battle.prototype = Object.create(Phaser.Scene.prototype);
  Battle.prototype.constructor = Battle;

  Battle.prototype.preload = function () {
    var self = this;
    ['idle', 'run', 'atk', 'hurt', 'dead'].forEach(function (name) {
      for (var i = 0; i < HERO_N[name]; i++) self.load.image(name + '_' + i, 'assets/hero/' + name + '_' + i + '.png');
    });
    this.load.spritesheet('factory', 'assets/factory/tilemap_packed.png', { frameWidth: 16, frameHeight: 16 });
    ['circle_05', 'flare_01', 'spark_04', 'smoke_05', 'star_01', 'slash_02', 'flame_01', 'magic_03', 'dirt_02'].forEach(function (n) {
      self.load.image('fx_' + n, 'assets/fx/' + n + '.png');
    });
  };

  Battle.prototype.create = function () {
    var self = this;
    if (this.textures.exists('factory')) this.textures.get('factory').setFilter(Phaser.Textures.FilterMode.NEAREST);
    for (var t = 0; t < 4; t++) {
      ['idle', 'run', 'atk', 'hurt', 'dead'].forEach(function (name) {
        for (var i = 0; i < HERO_N[name]; i++) recolor(self, name + '_' + i, t);
      });
    }
    for (var b = 0; b < 3; b++) {
      [['idle', 2], ['attack', 2], ['hurt', 1], ['down', 1]].forEach(function (pair) {
        for (var f = 0; f < pair[1]; f++) {
          var key = 'boss' + b + '_' + pair[0] + '_' + f;
          if (self.textures.exists(key)) self.textures.remove(key);
          self.textures.addCanvas(key, paintBoss(b, pair[0] === 'attack' ? 'attack' : pair[0], f));
        }
      });
    }
    this.bg = this.add.graphics().setDepth(0);
    this.decor = [];
    for (var d = 0; d < 18; d++) {
      this.decor.push(this.add.image(0, 0, 'factory', (d * 7 + 3) % 40).setDepth(1).setScale(4));
    }
    this.floorG = this.add.graphics().setDepth(2);
    this.boss = this.add.sprite(0, 0, 'boss0_idle_0').setDepth(5).setOrigin(0.5, 0.92);
    this.boss._anim = 'idle';
    this.boss._fi = 0;
    this.heroes = [];
    for (var h = 0; h < 4; h++) {
      var sp = this.add.sprite(0, 0, 'idle_0_t' + h).setDepth(6).setOrigin(0.5, 0.86).setFlipX(true);
      sp.team = h;
      sp._anim = 'idle';
      sp._fi = 0;
      sp._loop = true;
      this.heroes.push(sp);
    }
    this.fx = this.add.graphics().setDepth(12);
    this.bars = this.add.graphics().setDepth(20);
    this.vignette = this.add.rectangle(0, 0, 10, 10, 0x07060a).setDepth(30).setAlpha(0);
    this.letterT = this.add.rectangle(0, 0, 10, 36, 0x07060a).setDepth(31).setVisible(false);
    this.letterB = this.add.rectangle(0, 0, 10, 36, 0x07060a).setDepth(31).setVisible(false);
    this.flash = this.add.rectangle(0, 0, 10, 10, 0xffffff).setDepth(32).setAlpha(0);
    this.qText = this.add.text(0, 0, '', style(26, '#fffdf8')).setDepth(22);
    this.whyText = this.add.text(0, 0, '', style(18, '#ffe08a')).setDepth(22);
    this.phaseLabel = this.add.text(0, 0, '', style(18, '#9ecbff')).setDepth(22);
    this.bossName = this.add.text(0, 0, '', style(22, '#fffdf8')).setDepth(22);
    this.bossHpText = this.add.text(0, 0, '', style(18, '#ffe08a')).setDepth(22);
    this.clockText = this.add.text(0, 0, '', style(26, '#ffe14a')).setDepth(23).setStroke('#1a120c', 5);
    this.banner = this.add.text(0, 0, '', style(54, '#ffe14a')).setDepth(36).setOrigin(0.5).setStroke('#1a120c', 8).setAlpha(0);
    this.koText = this.add.text(0, 0, 'K.O.', style(92, '#ffe14a')).setDepth(37).setOrigin(0.5).setStroke('#1a120c', 12).setAlpha(0);
    this.titleText = this.add.text(0, 0, '格鬥打魔王', style(64, '#fffdf8')).setDepth(24);
    this.subText = this.add.text(0, 0, 'grok 版  ·  盧政良\n搶答鍵  A   L   Z   M\n作答鍵  1   2   3   4', style(22, '#d5def0')).setDepth(24);
    this.hudText = [];
    for (var ht = 0; ht < 4; ht++) this.hudText.push(this.add.text(0, 0, '', style(15, '#fffdf8')).setDepth(22));
    this.options = [];
    this.buzzes = [];
    for (var i = 0; i < 4; i++) {
      this.options.push(this.makeBtn(function (idx) { return function () { self.tryAnswer(idx); }; }(i)));
      this.buzzes.push(this.makeBtn(function (idx) { return function () { self.tryBuzz(idx); }; }(i)));
    }
    this.nextBtn = this.makeBtn(function () { self.confirm(); });
    this.titleBtns = [2, 3, 4].map(function (n) { return self.makeBtn(function () { self.startMatch(n); }); });
    this.turnBtn = this.makeBtn(function () { self.turnMode = !self.turnMode; self.layout(); });
    this.floats = [];
    this.phase = 'title';
    this.turnMode = false;
    this.teamCount = 2;
    this.bossIndex = 0;
    this.koPlayed = [false, false, false];
    this.input.keyboard.on('keydown', function (ev) { self.onKey(ev); });
    this.scale.on('resize', function () { self.layout(); });
    this.layout();
    window.__boss = {
      start: function (n) { self.startMatch(n); },
      state: function () { return self.exportState(); },
      clickBuzz: function (i) { self.tryBuzz(i); },
      clickAnswer: function (i) { self.tryAnswer(i); },
      next: function () { self.confirm(); }
    };
  };

  Battle.prototype.makeBtn = function (fn) {
    var c = this.add.container(0, 0).setDepth(25);
    c.g = this.add.graphics();
    c.label = this.add.text(0, 0, '', style(20, '#172033')).setOrigin(0.5);
    c.add([c.g, c.label]);
    c.boxW = 200;
    c.boxH = 64;
    paintBox(c.g, 200, 64, 0xfffdf8);
    c.setSize(200, 64);
    c.setInteractive(new Phaser.Geom.Rectangle(-100, -32, 200, 64), Phaser.Geom.Rectangle.Contains);
    c.on('pointerdown', fn);
    return c;
  };

  Battle.prototype.resizeBtn = function (c, w, h, fill) {
    c.boxW = w;
    c.boxH = h;
    paintBox(c.g, w, h, fill == null ? 0xfffdf8 : fill);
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
    this.bg.fillGradientStyle(0x3a2a22, 0x243044, 0x141018, 0x0c1016, 1);
    this.bg.fillRect(0, 0, w, h);
    this.bg.fillStyle(0xffe2a8, 0.09);
    this.bg.fillTriangle(w * 0.72, 0, w * 0.5, h * 0.72, w * 0.95, h * 0.72);
    this.bg.fillStyle(0xb7d4ff, 0.06);
    this.bg.fillTriangle(w * 0.18, 0, 0, h * 0.7, w * 0.4, h * 0.7);
    var teamH = P ? 58 : 64;
    var btnH = P ? 58 : 64;
    var qSize = P ? 18 : 24;
    var floorY = P ? Math.round(h * 0.40) : Math.round(h * 0.70);
    this.floorY = floorY;
    this.floorG.clear();
    this.floorG.fillStyle(0x2a2118, 1);
    this.floorG.fillRect(0, floorY, w, h - floorY);
    this.floorG.fillStyle(0xc9853a, 1);
    this.floorG.fillRect(0, floorY, w, 7);
    this.floorG.fillStyle(0x000000, 0.25);
    this.floorG.fillRect(0, floorY + 7, w, 18);
    var nDec = this.decor.length;
    for (var i = 0; i < nDec; i++) {
      var tile = this.decor[i];
      tile.setPosition(20 + (i % 18) * ((w - 20) / 18), floorY - 40);
      tile.setVisible(this.phase !== 'title' || i < 9);
      tile.setAlpha(0.9);
    }
    var n = this.phase === 'title' ? 4 : (this.teamCount || 2);
    var topLimit = P ? 78 : 56;
    var heroVis = P ? Math.min(100, (floorY - topLimit) / 3.2) : Math.min(h * 0.26, (floorY - topLimit) * 0.48);
    var bossVis = heroVis * 1.75;
    var spriteH = heroVis / 0.68;
    var heroW = spriteH * 1.23;
    var lane = P ? w - 20 : w * 0.46;
    if (n > 0 && heroW * n > lane) {
      heroW = (lane - 8) / n;
      spriteH = heroW / 1.23;
      heroVis = spriteH * 0.68;
    }
    bossVis = Math.max(bossVis, heroVis * 1.6);
    var gap = n <= 1 ? 0 : Math.min(heroW * 0.92, (lane - heroW) / Math.max(1, n - 1));
    var hx0 = P ? (w - gap * (n - 1)) / 2 : heroW / 2 + 18;
    hx0 = Math.max(heroW / 2 + 6, Math.min(hx0, w - heroW / 2 - 6 - gap * (n - 1)));
    var heroFoot = floorY;
    for (var hi = 0; hi < 4; hi++) {
      var hero = this.heroes[hi];
      hero.setVisible(this.phase === 'title' ? true : hi < n);
      hero.setDisplaySize(heroW, spriteH);
      hero.homeX = hx0 + hi * gap;
      hero.homeY = heroFoot - spriteH * 0.14;
      if (!this.animLock) hero.setPosition(hero.homeX, hero.homeY);
    }
    if (this.boss) {
      var bossH = bossVis / 0.78;
      var bossTop = (P ? heroFoot - spriteH - 8 : floorY) - bossH * 0.94;
      if (!P && bossTop < topLimit) bossH = (floorY - topLimit) / 0.94;
      if (P && bossH > floorY - topLimit - 8) bossH = Math.max(120, floorY - topLimit - 8);
      var bossW = bossH * 0.92;
      if (bossW > w - 24) { bossW = w - 24; bossH = bossW / 0.92; }
      this.boss.setDisplaySize(bossW, bossH);
      var bossHalf = bossW / 2;
      this.boss.homeX = P ? w / 2 : Math.min(w - bossHalf - 10, w * 0.78);
      this.boss.homeX = Math.max(bossHalf + 8, Math.min(w - bossHalf - 8, this.boss.homeX));
      this.boss.homeY = (P ? Math.min(floorY - 6, topLimit + bossH * 0.94) : floorY + 2) - bossH * 0.08;
      if (this.phase === 'title' && P) {
        var heroTop = heroFoot - spriteH * 0.82;
        var titleH = Math.min(bossH, (heroVis * 2) / 0.78, Math.max(96, (heroTop - 150) / 0.78));
        var titleW = titleH * 0.92;
        if (titleW > w - 36) { titleW = w - 36; titleH = titleW / 0.92; }
        this.boss.setDisplaySize(titleW, titleH);
        this.boss.homeX = w / 2;
        this.boss.homeY = heroTop - 10 - titleH * 0.08;
      }
      if (!this.animLock) this.boss.setPosition(this.boss.homeX, this.boss.homeY);
      this.boss.baseScaleY = this.boss.scaleY;
    }
    var qx = 16;
    var qy = P ? floorY + 12 : 58;
    var qw = w - 32;
    this.phaseLabel.setPosition(qx, P ? floorY + 14 : 40);
    this.phaseLabel.setFontSize(P ? 15 : 18);
    this.qText.setPosition(qx, P ? floorY + 36 : 64);
    this.qText.setFontSize(qSize);
    this._qw = qw;
    this._qSize = qSize;
    if (this.phase === 'result') qy = P ? Math.round(h * 0.46) : 78;
    if (this.phase === 'ko') { this.qText.setText(''); this.whyText.setText(''); this.phaseLabel.setText(''); }
    else if (this._qRaw) this.qText.setText(wrapKeep(this._qRaw, qw, qSize));
    if (this._whyRaw) {
      this.whyText.setText(wrapKeep(this._whyRaw, qw, P ? 15 : 18));
      this.whyText.setFontSize(P ? 15 : 18);
    }
    this.qText.setPosition(qx, this.phase === 'result' ? qy : (P ? floorY + 36 : 64));
    this.whyText.setPosition(qx, this.qText.y + this.qText.height + 4);
    this.bossName.setFontSize(P ? 16 : 22);
    this.bossName.setPosition(P ? 78 : 16, P ? 6 : 12);
    var barX = P ? 78 : 150;
    var barW = P ? Math.max(80, w - 170) : Math.min(340, w * 0.28);
    this._barW = barW;
    this._barX = barX;
    this.bossHpText.setOrigin(P ? 1 : 0, 0);
    this.bossHpText.setPosition(P ? barX + barW - 4 : barX + barW + 10, P ? 38 : 12);
    this.clockText.setOrigin(P ? 1 : 0, 0);
    this.clockText.setPosition(P ? w - 8 : barX + barW + 120, P ? 6 : 8);
    this.banner.setPosition(w / 2, P ? h * 0.22 : h * 0.28);
    this.koText.setPosition(w / 2, P ? h * 0.5 : h * 0.36);
    this.titleText.setFontSize(P ? 30 : 64);
    this.titleText.setPosition(16, P ? 42 : 36);
    this.subText.setFontSize(P ? 14 : 22);
    this.subText.setPosition(16, P ? 78 : 112);
    this.vignette.setPosition(w / 2, h / 2).setSize(w, h);
    this.flash.setPosition(w / 2, h / 2).setSize(w, h);
    this.letterT.setPosition(w / 2, 18).setSize(w, 36);
    this.letterB.setPosition(w / 2, h - 18).setSize(w, 36);
    this.placeButtons(w, h, P, floorY, teamH, btnH);
    this.drawHud();
    this.applyVisibility();
    if (document.body) document.body.dataset.phase = this.phase === 'title' ? 'menu' : 'battle';
  };

  Battle.prototype.placeButtons = function (w, h, P, floorY, teamH, btnH) {
    var self = this;
    var n = this.teamCount || 2;
    if (this.phase === 'title') {
      this.titleBtns.forEach(function (b, i) {
        var bw = P ? w - 36 : 240;
        var bh = P ? 64 : 78;
        self.resizeBtn(b, bw, bh, 0xfffdf8);
        b.label.setText((i + 2) + ' 隊開打');
        b.label.setColor('#172033');
        b.setPosition(P ? w / 2 : 160 + i * 260, P ? h * 0.48 + i * 78 : h - 150);
      });
      this.resizeBtn(this.turnBtn, P ? w - 36 : 280, 48, this.turnMode ? 0xf0a202 : 0xfffdf8);
      this.turnBtn.label.setText(this.turnMode ? '現在：輪流作答' : '現在：搶答（先按先答）');
      this.turnBtn.label.setColor('#172033');
      this.turnBtn.setPosition(P ? w / 2 : 160, P ? h * 0.48 + 250 : h - 64);
    }
    var showOpt = this.phase === 'answer' || this.phase === 'explain';
    var qBottom = this.whyText.visible ? this.whyText.y + this.whyText.height + 10 : this.qText.y + this.qText.height + 10;
    var optTop = P ? Math.max(qBottom, floorY + 78) : h - teamH - (btnH * 2 + 16);
    var optW = P ? w - 28 : Math.min(340, (w - 40) / 2);
    var optH = P ? Math.max(52, Math.min(64, (h - teamH - optTop - 16) / 4)) : btnH;
    this.options.forEach(function (b, i) {
      if (!showOpt) return;
      var col = P ? 0 : i % 2;
      var row = P ? i : Math.floor(i / 2);
      self.resizeBtn(b, optW, optH, b.fillColor || 0xfffdf8);
      var label = b._raw || '';
      b.label.setText(wrapKeep(label, optW - 28, optH < 58 ? 16 : 18));
      b.label.setFontSize(optH < 58 ? 16 : 18);
      b.label.setColor('#172033');
      b.setPosition(P ? w / 2 : 20 + optW / 2 + col * (optW + 12), optTop + optH / 2 + row * (optH + 8));
    });
    var showBuzz = this.phase === 'buzz' && !this.turnMode;
    this.buzzes.forEach(function (b, i) {
      if (!(showBuzz && i < n)) return;
      var bw = P ? (w - 36) / 2 : 160;
      var bh = P ? 70 : 64;
      self.resizeBtn(b, bw, bh, COLORS[i]);
      b.label.setText(NAMES[i] + '  ' + ['A', 'L', 'Z', 'M'][i]);
      b.label.setColor('#fffdf8');
      var col = i % 2;
      var row = Math.floor(i / 2);
      var y = P ? Math.max(floorY + 90, h - teamH - 160) + row * (bh + 8) : h - teamH - 80;
      b.setPosition(P ? w * 0.27 + col * (bw + 12) : 24 + bw / 2 + i * (bw + 12), y);
    });
    var showNext = this.phase === 'explain' || this.phase === 'result';
    this.resizeBtn(this.nextBtn, P ? w - 36 : 240, 52, 0x0c8f7a);
    this.nextBtn.label.setText(this.phase === 'result' ? '再打一場' : '下一題');
    this.nextBtn.label.setColor('#fffdf8');
    this.nextBtn.setPosition(P ? w / 2 : w * 0.5, h - teamH - 50);
  };

  Battle.prototype.applyVisibility = function () {
    var battle = this.phase !== 'title';
    var showQ = battle && this.phase !== 'result' && this.phase !== 'ko';
    this.qText.setVisible(showQ);
    this.whyText.setVisible(this.phase === 'explain' || this.phase === 'result');
    this.phaseLabel.setVisible(battle && this.phase !== 'result');
    this.bossName.setVisible(battle && this.phase !== 'result');
    this.bossHpText.setVisible(battle && this.phase !== 'result');
    this.clockText.setVisible(this.phase === 'buzz' || this.phase === 'answer');
    this.titleText.setVisible(this.phase === 'title');
    this.subText.setVisible(this.phase === 'title');
    this.titleBtns.forEach(function (b) { b.setVisible(false); });
    this.turnBtn.setVisible(this.phase === 'title');
    if (this.phase === 'title') this.titleBtns.forEach(function (b) { b.setVisible(true); });
    var showOpt = this.phase === 'answer' || this.phase === 'explain';
    this.options.forEach(function (b) { b.setVisible(showOpt); });
    var n = this.teamCount || 0;
    var showBuzz = this.phase === 'buzz' && !this.turnMode;
    this.buzzes.forEach(function (b, i) { b.setVisible(showBuzz && i < n); });
    this.nextBtn.setVisible(this.phase === 'explain' || this.phase === 'result');
    this.hudText.forEach(function (t, i) { t.setVisible(battle && i < n); });
    if (this.boss) this.boss.setVisible(true);
  };

  Battle.prototype.drawHud = function () {
    if (!this.bars) return;
    var w = this.scale.width || 800;
    var h = this.scale.height || 600;
    this.bars.clear();
    if (this.phase === 'title') return;
    var showBossBar = this.phase !== 'result';
    var x = this._barX || 200;
    var bw = this._barW || 400;
    if (showBossBar) {
      this.bars.fillStyle(0x1a120c, 1);
      this.bars.fillRoundedRect(x, 10, bw, 26, 8);
      var ratio = this.bossMax ? Math.max(0, this.bossHp / this.bossMax) : 1;
      this.bars.fillStyle(0xe23d4a, 1);
      this.bars.fillRoundedRect(x + 3, 13, Math.max(0, (bw - 6) * ratio), 20, 7);
    }
    var n = this.teamCount || 0;
    var teamH = this.P ? 58 : 64;
    var slot = w / Math.max(n, 1);
    for (var i = 0; i < n; i++) {
      var sx = 8 + i * slot;
      var sy = h - teamH + 6;
      this.bars.fillStyle(0x1a120c, 0.88);
      this.bars.fillRoundedRect(sx, sy, slot - 12, teamH - 12, 10);
      this.bars.fillStyle(COLORS[i], 1);
      this.bars.fillRoundedRect(sx + 8, sy + 28, Math.max(8, (slot - 36) * (this.teamHp[i] / 100)), 10, 4);
      var combo = (this.streak >= 2 && this.streakTeam === i) ? '  ' + this.streak + '連' : '';
      this.hudText[i].setText(NAMES[i] + '  ' + (this.scores ? this.scores[i] : 0) + '分' + combo + '\nHP ' + (this.teamHp ? this.teamHp[i] : 100));
      this.hudText[i].setPosition(sx + 8, sy + 4);
      this.hudText[i].setColor('#fffdf8');
    }
    if (this.bossName && window.BOSS_STAGES) {
      var st = window.BOSS_STAGES[this.bossIndex] || window.BOSS_STAGES[0];
      this.bossName.setText(st.name);
      this.bossHpText.setText(Math.max(0, this.bossHp | 0) + ' / ' + this.bossMax);
    }
  };

  Battle.prototype.setLine = function (which, raw) {
    if (which === 'q') {
      this._qRaw = raw;
      this.qText.setText(wrapKeep(raw, this._qw || 600, this._qSize || 24));
    } else {
      this._whyRaw = raw;
      this.whyText.setText(wrapKeep(raw, this._qw || 600, this.P ? 15 : 18));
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
      if (code === 'Digit2') this.startMatch(2);
      if (code === 'Digit3') this.startMatch(3);
      if (code === 'Digit4') this.startMatch(4);
      if (code === 'KeyT') { this.turnMode = !this.turnMode; this.layout(); }
      return;
    }
    if ((this.phase === 'explain' || this.phase === 'result') && (code === 'Enter' || code === 'Space')) { this.confirm(); return; }
    var buzz = { KeyA: 0, KeyL: 1, KeyZ: 2, KeyM: 3 };
    if (this.phase === 'buzz' && buzz[code] != null && buzz[code] < this.teamCount) { this.tryBuzz(buzz[code]); return; }
    if (this.phase === 'buzz' && !this.turnMode && code.indexOf('Digit') === 0) {
      var bi = Number(code.replace('Digit', '')) - 1;
      if (bi >= 0 && bi < this.teamCount) this.tryBuzz(bi);
      return;
    }
    if (this.phase === 'answer' && code.indexOf('Digit') === 0) {
      var n = Number(code.replace('Digit', '')) - 1;
      if (n >= 0 && n < 4) this.tryAnswer(n);
    }
  };

  Battle.prototype.startMatch = function (n) {
    this.teamCount = n;
    this.scores = [0, 0, 0, 0];
    this.teamHp = [100, 100, 100, 100];
    this.streak = 0;
    this.streakTeam = 0;
    this.qi = 0;
    this.bossIndex = 0;
    this.down = 0;
    this.log = [];
    this.whose = 0;
    this.koPlayed = [false, false, false];
    this.animLock = false;
    this.heroes.forEach(function (hero) { hero.setAlpha(1); hero._anim = 'idle'; hero._loop = true; });
    this.spawnBoss(0);
    this.phase = 'intro';
    this.phaseLabel.setText(window.BOSS_STAGES[0].title);
    this.setLine('q', window.BOSS_STAGES[0].name + '  ' + window.BOSS_STAGES[0].line);
    this.setLine('why', '');
    this.layout();
    var self = this;
    this.boss.x = this.scale.width + 180;
    this.animLock = true;
    this.tweens.add({
      targets: this.boss, x: this.boss.homeX, duration: 520, ease: 'Cubic.Out',
      onComplete: function () { self.animLock = false; }
    });
    this.time.delayedCall(780, function () { self.showBuzz(); });
  };

  Battle.prototype.spawnBoss = function (index) {
    this.bossIndex = index;
    this.bossMax = BOSS_HP[index];
    this.bossHp = this.bossMax;
    this.boss.setTexture('boss' + index + '_idle_0');
    this.boss._anim = 'idle';
    this.boss._fi = 0;
    this.boss._loop = true;
    this.boss.fallen = false;
    this.boss.setAlpha(1);
  };

  Battle.prototype.current = function () {
    return window.BOSS_QUESTIONS[this.qi];
  };

  Battle.prototype.showBuzz = function () {
    if (this.qi >= window.BOSS_QUESTIONS.length) { this.finishMatch(this.down >= 3); return; }
    var q = this.current();
    if (q.stage !== this.bossIndex) { this.beginNextBoss(); return; }
    this.phase = 'buzz';
    this.buzzTeam = -1;
    var stage = window.BOSS_STAGES[this.bossIndex];
    this.phaseLabel.setText(stage.name + '  ·  第 ' + (this.qi + 1) + ' / ' + window.BOSS_QUESTIONS.length + ' 題');
    this.setLine('q', this.turnMode ? (NAMES[this.whose] + ' 輪到你') : '搶答！  A  L  Z  M');
    this.setLine('why', '');
    this.armClock(20000);
    this.layout();
    var self = this;
    if (this.turnMode) this.time.delayedCall(350, function () { if (self.phase === 'buzz') self.tryBuzz(self.whose); });
  };

  Battle.prototype.beginNextBoss = function () {
    if (this.bossIndex >= 2) { this.finishMatch(this.down >= 3); return; }
    this.bossIndex += 1;
    this.spawnBoss(this.bossIndex);
    this.phase = 'intro';
    var stage = window.BOSS_STAGES[this.bossIndex];
    this.phaseLabel.setText(stage.title);
    this.setLine('q', stage.name + ' 登場');
    this.setLine('why', stage.line);
    this.layout();
    var self = this;
    this.boss.x = this.scale.width + 200;
    this.animLock = true;
    this.tweens.add({
      targets: this.boss, x: this.boss.homeX, duration: 560, ease: 'Back.Out',
      onComplete: function () { self.animLock = false; }
    });
    this.time.delayedCall(900, function () { self.showBuzz(); });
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
    this.setLine('q', q.q);
    this.setLine('why', NAMES[i] + ' 作答');
    this.options.forEach(function (b, idx) {
      b._raw = q.options[idx];
      b.fillColor = 0xfffdf8;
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
    this.setLine('q', q.q);
    this.setLine('why', '時間到，沒有人搶答。' + q.why);
    this.options.forEach(function (b, i) {
      b._raw = q.options[i];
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
    this.streakTeam = this.buzzTeam;
    var dmg = this.damageOf();
    this.bossHp = Math.max(0, this.bossHp - dmg);
    this.scores[this.buzzTeam] += 100 * Math.min(this.streak, 5);
    this.log.push({ i: this.qi, ok: true, team: this.buzzTeam, q: q.q, why: q.why, answer: q.options[q.answer] });
    this.phase = 'attack';
    this.layout();
    if (window.SMG2) window.SMG2.beep(this.streak >= 3 ? 'combo' : 'hit');
    this.lunge(this.buzzTeam, q.topic, dmg);
  };

  Battle.prototype.wrong = function () {
    var q = this.current();
    this.streak = 0;
    if (this.buzzTeam >= 0) {
      this.teamHp[this.buzzTeam] = Math.max(0, this.teamHp[this.buzzTeam] - 22);
      this.scores[this.buzzTeam] = Math.max(0, this.scores[this.buzzTeam] - 10);
    }
    this.log.push({ i: this.qi, ok: false, team: this.buzzTeam, q: q.q, why: q.why, answer: q.options[q.answer] });
    this.phase = 'counter';
    this.layout();
    if (window.SMG2) window.SMG2.beep('bad');
    this.bossCounter(this.buzzTeam);
  };

  Battle.prototype.setHeroAnim = function (hero, name, loop) {
    hero._anim = name;
    hero._fi = 0;
    hero._loop = loop !== false;
    hero._acc = 0;
    hero.setTexture(name + '_0_t' + hero.team);
  };

  Battle.prototype.setBossAnim = function (name) {
    this.boss._anim = name;
    this.boss._fi = 0;
    this.boss._loop = name === 'idle';
    this.boss.setTexture('boss' + this.bossIndex + '_' + name + '_0');
  };

  Battle.prototype.lunge = function (team, topic, dmg) {
    var self = this;
    var hero = this.heroes[team];
    var boss = this.boss;
    var dir = boss.homeX > hero.homeX ? 1 : -1;
      var landX = boss.x - dir * Math.max(160, boss.displayWidth * 0.62);
    this.animLock = true;
    this.setHeroAnim(hero, 'run', true);
    if (this.streak >= 3) this.closeup(TOPICS[topic] || '大招');
    this.tweens.add({
      targets: hero,
      x: landX,
      duration: this.streak >= 3 ? 220 : 260,
      ease: 'Cubic.In',
      onComplete: function () {
        self.setHeroAnim(hero, 'atk', false);
        self.castMove(topic, hero, dmg);
      }
    });
  };

  Battle.prototype.closeup = function (label) {
    var self = this;
    this.letterT.setVisible(true);
    this.letterB.setVisible(true);
    this.vignette.setAlpha(0.45);
    this.banner.setText(label);
    this.banner.setAlpha(1).setScale(0.6);
    this.tweens.add({ targets: this.banner, scale: 1.05, duration: 160 });
    this.time.delayedCall(640, function () {
      self.vignette.setAlpha(0);
      self.banner.setAlpha(0);
      self.letterT.setVisible(false);
      self.letterB.setVisible(false);
    });
  };

  Battle.prototype.castMove = function (topic, hero, dmg) {
    var self = this;
    var boss = this.boss;
    var big = this.streak >= 3;
    if (topic === 'lever' || topic === 'work') this.hammer(boss, big, topic);
    else if (topic === 'pulley') this.rope(boss, big);
    else if (topic === 'incline') this.ramp(hero, boss);
    else if (topic === 'wheel') this.whirl(boss, big);
    else this.drill(hero, boss, big);
    this.time.delayedCall(topic === 'pulley' ? 280 : 200, function () {
      self.impact(topic, dmg);
      self.time.delayedCall(160, function () {
        self.setHeroAnim(hero, 'run', true);
        self.tweens.add({
          targets: hero, x: hero.homeX, y: hero.homeY, duration: 220,
          onComplete: function () {
            self.setHeroAnim(hero, 'idle', true);
            self.animLock = false;
            self.afterHit();
          }
        });
      });
    });
  };

  Battle.prototype.poof = function (obj, props) {
    var o = obj;
    this.tweens.add(Object.assign({ targets: o, onComplete: function () { o.destroy(); } }, props));
  };

  Battle.prototype.fxSprite = function (key, x, y, scale) {
    var img = this.add.image(x, y, key).setDepth(13).setBlendMode(Phaser.BlendModes.ADD);
    img.setScale(scale || 0.45);
    return img;
  };

  Battle.prototype.hammer = function (boss, big) {
    var headW = big ? 86 : 64, headH = big ? 48 : 36;
    var strikeY = boss.y - boss.displayHeight * 0.72;
    var room = strikeY - headH / 2 - (big ? 46 : 10);
    var haftLen = Math.max(36, Math.min(big ? 160 : 120, room - 24));
    var drop = Math.max(0, Math.min(90, room - haftLen));
    var head = this.add.rectangle(0, 0, headW, headH, 0xd5dde6).setStrokeStyle(6, 0x1a120c);
    var haft = this.add.rectangle(0, -headH / 2 - haftLen / 2 + 3, 18, haftLen, 0xc9853a).setStrokeStyle(6, 0x1a120c);
    var ham = this.add.container(boss.x + 40, strikeY - drop, [haft, head]).setDepth(14).setAngle(28).setAlpha(0);
    this._strike = [ham];
    var self = this;
    this.tweens.add({ targets: ham, alpha: 1, duration: 50 });
    this.tweens.add({
      targets: ham,
      x: boss.x,
      y: strikeY,
      angle: 0,
      duration: 180,
      ease: 'Cubic.In',
      onComplete: function () {
        setTimeout(function () {
          if (self._strike) {
            self._strike.forEach(function (s) { if (s && s.scene) s.destroy(); });
            self._strike = null;
          }
        }, 160);
      }
    });
  };

  Battle.prototype.rope = function (boss) {
    var g = this.add.graphics().setDepth(14);
    var p1 = this.add.circle(boss.x - 70, boss.y - 120, 18, 0xf7fbff).setStrokeStyle(5, 0x1a120c).setDepth(14);
    var p2 = this.add.circle(boss.x + 70, boss.y - 90, 18, 0xf7fbff).setStrokeStyle(5, 0x1a120c).setDepth(14);
    var proxy = { t: 0.2 };
    this.tweens.add({
      targets: proxy, t: 1, duration: 360,
      onUpdate: function () {
        g.clear();
        g.lineStyle(8, 0xf4efe4, 1);
        g.strokeEllipse(boss.x, boss.y - 90, 200 * proxy.t, 160);
        g.lineStyle(4, 0x8d6a43, 1);
        g.strokeEllipse(boss.x, boss.y - 90, 200 * proxy.t, 160);
      },
      onComplete: function () { g.destroy(); p1.destroy(); p2.destroy(); }
    });
  };

  Battle.prototype.ramp = function (hero, boss) {
    var tri = this.add.triangle(hero.x, hero.y, 0, 40, 90, 40, 90, 0, 0xb7f0c8).setStrokeStyle(5, 0x1a120c).setDepth(13);
    this.tweens.add({
      targets: tri, x: boss.x - 40, y: boss.y - 40, duration: 180,
      onComplete: function () { tri.destroy(); }
    });
  };

  Battle.prototype.whirl = function (boss, big) {
    var self = this;
    for (var i = 0; i < (big ? 8 : 5); i++) {
      (function (n) {
        var ring = self.add.ellipse(boss.x, boss.y - 90, 70 + n * 36, 40 + n * 18).setStrokeStyle(6, 0xd6e4ff).setDepth(14);
        self.tweens.add({
          targets: ring, angle: 220 + n * 40, scaleX: 1.4, alpha: 0, duration: 420,
          onComplete: function () { ring.destroy(); }
        });
      })(i);
    }
    void self;
  };

  Battle.prototype.drill = function (hero, boss, big) {
    var bit = this.add.triangle(hero.x, hero.y - 20, 0, 16, 54, 0, 0, -16, 0xff8fb8).setStrokeStyle(5, 0x1a120c).setDepth(14);
    this.tweens.add({
      targets: bit, x: boss.x - 20, y: boss.y - 80, angle: big ? 900 : 540, duration: 220,
      onComplete: function () { bit.destroy(); }
    });
  };

  Battle.prototype.hitstop = function (ms) {
    var self = this;
    this.tweens.timeScale = 0.05;
    setTimeout(function () { if (self.tweens) self.tweens.timeScale = 1; }, ms);
  };

  Battle.prototype.flashNow = function (color, alpha) {
    var self = this;
    this.flash.setFillStyle(color);
    this.flash.setAlpha(alpha);
    var t0 = performance.now();
    function step() {
      var k = (performance.now() - t0) / 120;
      self.flash.setAlpha(Math.max(0, alpha * (1 - k)));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  };

  Battle.prototype.impact = function (topic, dmg) {
    var self = this;
    this.cameras.main.shake(140, 0.008);
    this.flashNow(0xfff1a8, 0.28);
    this.hitstop(80);
    this.setBossAnim(this.bossHp <= 0 ? 'down' : 'hurt');
    if (this.bossHp <= 0) this.boss.fallen = true;
    this.boss.setTintFill(0xffffff);
    var bossRef = this.boss;
    setTimeout(function () { if (bossRef && bossRef.active) bossRef.clearTint(); }, 90);
    var bx = this.boss.x;
    var by = this.boss.y - this.boss.displayHeight * 0.55;
    this.floatText('-' + dmg, bx, by, '#ffe14a', this.P ? 32 : 48);
    this.burst(bx, this.boss.y - 60, topic);
    var slash = this.fxSprite('fx_slash_02', bx - 10, this.boss.y - this.boss.displayHeight * 0.72, this.streak >= 3 ? 1.1 : 0.7)
      .setAngle(-20);
    this.tweens.add({ targets: slash, alpha: 0, duration: 200, onComplete: function () { slash.destroy(); } });
    var puff = this.fxSprite('fx_smoke_05', bx, this.boss.y - this.boss.displayHeight * 0.82, 0.4);
    this.tweens.add({ targets: puff, alpha: 0, y: puff.y - 30, duration: 380, onComplete: function () { puff.destroy(); } });
    if (this.bossHp <= 0 && !this.koPlayed[this.bossIndex]) this.playKO();
  };

  Battle.prototype.playKO = function () {
    var self = this;
    this.banner.setAlpha(0);
    this.phase = 'ko';
    this._qRaw = '';
    this._whyRaw = '';
    this.qText.setText('');
    this.whyText.setText('');
    this.phaseLabel.setText('');
    this.koPlayed[this.bossIndex] = true;
    this.down += 1;
    this.koText.setText('K.O.').setAlpha(1).setScale(0.4);
    this.layout();
    this.tweens.add({ targets: this.koText, scale: 1.15, duration: 220, ease: 'Back.Out' });
    if (this._strike) {
      this._strike.forEach(function (s) { if (s && s.scene) s.destroy(); });
      this._strike = null;
    }
    this.burst(this.boss.x, this.boss.y - this.boss.displayHeight * 0.85, 'work');
    for (var i = 0; i < 8; i++) {
      var f = this.fxSprite('fx_flame_01', this.boss.x, this.boss.y - this.boss.displayHeight * 0.9, 0.35);
      this.poof(f, {
        x: f.x + (Math.random() - 0.5) * 220,
        y: f.y - 40 - Math.random() * 80,
        alpha: 0,
        duration: 480
      });
    }
    this.time.delayedCall(980, function () {
      self.tweens.add({ targets: self.koText, alpha: 0, duration: 180 });
      self.afterKO();
    });
  };

  Battle.prototype.afterKO = function () {
    if (this.phase !== 'ko') return;
    var next = window.BOSS_QUESTIONS[this.qi + 1];
    var stageOver = !next || next.stage !== this.bossIndex;
    if (!stageOver) {
      this.afterHit();
      return;
    }
    this.qi += 1;
    if (this.qi >= window.BOSS_QUESTIONS.length || this.bossIndex >= 2) this.finishMatch(this.down >= 3);
    else this.beginNextBoss();
  };

  Battle.prototype.bossCounter = function (team) {
    var self = this;
    var hero = this.heroes[team];
    if (!hero) { this.time.delayedCall(400, function () { self.afterHit(); }); return; }
    this.animLock = true;
    this.setBossAnim('attack');
    this.cameras.main.shake(160, 0.01);
    this.flashNow(0xff4455, 0.25);
    this.tweens.add({
      targets: this.boss, x: this.boss.x - 48, duration: 120, yoyo: true,
      onComplete: function () { if (!self.boss.fallen) self.setBossAnim('idle'); }
    });
    this.setHeroAnim(hero, 'hurt', false);
    this.tweens.add({ targets: hero, x: hero.homeX - 36, duration: 90, yoyo: true });
    this.floatText('-22', hero.homeX, hero.homeY - hero.displayHeight * 0.75, '#ff8d97', this.P ? 28 : 40);
    this.hitstop(70);
    if (this.teamHp[team] <= 0) {
      this.setHeroAnim(hero, 'dead', false);
      hero.setAlpha(0.85);
    }
    this.time.delayedCall(520, function () {
      if (self.teamHp[team] > 0) self.setHeroAnim(hero, 'idle', true);
      self.animLock = false;
      self.afterHit();
    });
  };

  Battle.prototype.floatText = function (str, x, y, color, size) {
    var t = this.add.text(x, y, str, style(size || 42, color)).setOrigin(0.5).setStroke('#1a120c', 6).setDepth(33);
    this.floats.push(t);
    this.tweens.add({
      targets: t, y: y - 70, alpha: 0, duration: 620,
      onComplete: function () { t.destroy(); }
    });
  };

  Battle.prototype.burst = function (x, y, topic) {
    var key = { lever: 'fx_dirt_02', pulley: 'fx_spark_04', wheel: 'fx_magic_03', incline: 'fx_star_01', screw: 'fx_spark_04', work: 'fx_flame_01' }[topic] || 'fx_star_01';
    for (var i = 0; i < 10; i++) {
      var p = this.fxSprite(key, x, y, 0.18 + Math.random() * 0.2);
      this.poof(p, {
        x: x + (Math.random() - 0.5) * 180,
        y: y + (Math.random() - 0.8) * 140,
        alpha: 0,
        duration: 380 + Math.random() * 160
      });
    }
  };

  Battle.prototype.clearFloats = function () {
    this.floats.forEach(function (t) { if (t && t.active) t.destroy(); });
    this.floats = [];
  };

  Battle.prototype.afterHit = function () {
    if (this.phase === 'ko') return;
    this.clearFloats();
    var q = this.current();
    this.setLine('why', q.why);
    this.phase = 'explain';
    this.layout();
  };

  Battle.prototype.confirm = function () {
    if (this.phase === 'result') { this.phase = 'title'; this.animLock = false; this.layout(); return; }
    if (this.phase !== 'explain') return;
    this.qi += 1;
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
    var missed = this.log.filter(function (row) { return !row.ok; });
    this.setLine('q', won ? '三魔王倒下' : '這一場結束');
    var lines = missed.slice(0, 4).map(function (row, n) { return (n + 1) + '. ' + row.answer + ' — ' + row.why; });
    if (!lines.length) lines = ['沒有全隊漏掉的題。'];
    this.setLine('why', 'MVP ' + NAMES[best] + '  ' + this.scores[best] + ' 分'
      + (missed.length ? '  ·  沒答對 ' + missed.length + ' 題' : '  ·  全部答對')
      + '\n' + lines.join('\n'));
    this.phaseLabel.setText(won ? '勝利' : '再挑戰');
    if (window.SMG2) {
      window.SMG2.beep(won ? 'win' : 'miss');
      window.SMG2.save('boss-battle', { mvp: NAMES[best], scores: this.scores.slice(0, this.teamCount), won: won, missed: missed.length });
    }
    this.koText.setAlpha(0);
    this.layout();
  };

  Battle.prototype.update = function () {
    var now = this.time.now;
    var self = this;
    this.heroes.forEach(function (hero) {
      if (!hero.visible || self.tweens.timeScale < 0.5) return;
      if (now < (hero._acc || 0)) return;
      var n = HERO_N[hero._anim] || 1;
      var next = hero._fi + 1;
      if (next >= n) { if (!hero._loop) return; next = 0; }
      hero._fi = next;
      hero._acc = now + (hero._anim === 'atk' ? 70 : 140);
      hero.setTexture(hero._anim + '_' + hero._fi + '_t' + hero.team);
    });
    if (this.boss && this.boss._anim === 'idle' && !this.animLock && this.phase !== 'ko') {
      this.boss.y = this.boss.homeY + Math.sin(now / 260) * 4;
    }
    if (this.boss && this.boss.visible && this.boss._anim && this.tweens.timeScale >= 0.5 && now >= (this.boss._acc || 0)) {
      var maxF = this.boss._anim === 'idle' || this.boss._anim === 'attack' ? 2 : 1;
      var nf = this.boss._fi + 1;
      if (nf >= maxF) { if (this.boss._loop) nf = 0; else nf = maxF - 1; }
      this.boss._fi = nf;
      this.boss._acc = now + 180;
      var key = 'boss' + this.bossIndex + '_' + this.boss._anim + '_' + this.boss._fi;
      if (this.textures.exists(key)) this.boss.setTexture(key);
    }
    if ((this.phase === 'buzz' || this.phase === 'answer') && this.deadline) {
      var left = Math.max(0, this.deadline - now);
      var sec = Math.ceil(left / 1000);
      this.clockText.setText(sec + ' 秒');
      this.clockText.setColor(sec <= 3 ? '#ff8d97' : '#ffe14a');
      if (sec <= 3 && !this.ticked && window.SMG2) { this.ticked = true; window.SMG2.beep('buzz'); }
      if (left <= 0) this.timeUp();
    }
  };

  function boot() {
    if (window.__bossGame) return;
    window.__bossGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game',
      backgroundColor: '#141018',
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
