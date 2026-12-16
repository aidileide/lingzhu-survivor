
/* ImageGen 手绘战斗图集 + 60fps 物理二级动画、受击白闪、物理绯红披帛与首领破势反馈。 */
(function (global) {
  'use strict';

  const TAU = 2 * Math.PI;
  const TILE = 256;
  const FOOT = 224 / TILE;
  const ASSET_VERSION = 'painted-20261127';
  const comboClips = ['arc', 'thrust', 'whirl'];
  // 侧身图集按站立、提膝、腾空、蓄势、出剑、收势、前脚着地、过步、后脚着地、瞬身排列。
  const sideStride = [6, 7, 2, 8, 1, 7];
  const heroDirections = [0, 0, 1, 2, 2, 2, 3, 0];
  const cast = ['minion', 'dasher', 'tank', 'bomber', 'mage', 'guardian', 'boss_mountain', 'boss_volcano', 'boss_star'];
  const sizes = [98, 104, 113, 99, 112, 111, 155, 157, 153];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motions = new WeakMap();
  const defeats = [];
  const scarfNodes = [];
  let heroPrevX = null, heroPrevY = null;
  let clock = 0;

  function limit(value) { return Math.max(0, Math.min(1, value)); }

  function buildSilhouetteTint(img, color) {
    if (typeof document === 'undefined' || !img || !img.naturalWidth) return null;
    const cv = document.createElement('canvas');
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
    const c = cv.getContext('2d');
    c.drawImage(img, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = color;
    c.fillRect(0, 0, cv.width, cv.height);
    return cv;
  }

  function loadAtlas(name, columns, rows, onReadyTint) {
    const image = new Image();
    const atlas = { image, ready: false, ghost: null, hit: null };
    atlas.loaded = new Promise(resolve => {
      image.onload = () => {
        atlas.ready = image.naturalWidth === TILE * columns && image.naturalHeight === TILE * rows;
        if (atlas.ready && typeof onReadyTint === 'function') onReadyTint(atlas, image);
        resolve(atlas.ready);
      };
      image.onerror = () => resolve(false);
      image.src = './assets/painted-' + name + '.webp?v=' + ASSET_VERSION;
    });
    return atlas;
  }

  function tintHero(atlas, img) {
    atlas.ghost = buildSilhouetteTint(img, '#6ee7b7');
    atlas.hit = buildSilhouetteTint(img, '#fda4af');
  }
  const heroAtlas = loadAtlas('courier', 4, 5, tintHero);
  const sideAtlas = loadAtlas('courier-motion', 5, 2, tintHero);
  const enemyAtlas = loadAtlas('spirits', 9, 2, (atlas, img) => {
    atlas.hit = buildSilhouetteTint(img, '#fffbeb');
    atlas.expose = buildSilhouetteTint(img, '#6ee7b7');
  });
  const ready = Promise.all([heroAtlas.loaded, enemyAtlas.loaded, sideAtlas.loaded]);

  const shadow = document.createElement('canvas');
  shadow.width = 64;
  shadow.height = 32;
  const shadowContext = shadow.getContext('2d');
  shadowContext.scale(1, 0.5);
  const shade = shadowContext.createRadialGradient(32, 32, 3, 32, 32, 31);
  shade.addColorStop(0, 'rgba(4,8,13,.72)');
  shade.addColorStop(0.51, 'rgba(5,10,15,.43)');
  shade.addColorStop(1, 'rgba(5,10,15,0)');
  shadowContext.fillStyle = shade;
  shadowContext.fillRect(0, 0, 64, 64);

  function heroColumn(angle) {
    const octant = Math.round(angle * 8 / TAU);
    return heroDirections[(octant + 8) % 8];
  }

  function drawTileSource(ctx, source, column, row, size, x, y, flip = false, roll = 0, sx = 1, sy = 1) {
    if (!source) return;
    ctx.save();
    ctx.translate(x, y);
    if (roll) ctx.rotate(roll);
    ctx.scale((flip ? -1 : 1) * sx, sy);
    ctx.drawImage(source, column * TILE, row * TILE, TILE, TILE,
      -size / 2, -size * FOOT, size, size);
    ctx.restore();
  }

  function drawShadow(ctx, x, y, radius, lift = 0) {
    ctx.save();
    ctx.globalAlpha *= Math.max(0.28, 0.95 - lift * 0.21);
    ctx.drawImage(shadow, x - radius * 1.10 + 6, y - radius * 0.44 + 4,
      radius * 2.35, radius * 0.94);
    ctx.restore();
  }

  function angleDiff(a, b) {
    return Math.atan2(Math.sin(a - b), Math.cos(a - b));
  }

  function heroPose(player, ghost) {
    const walk = player.walkPhase || 0;
    const moveAngle = Math.atan2(player.faceY || 0, player.faceX || 0);
    if (ghost || player.dashVisT > 0) {
      return ['dash', 1 - (player.dashVisT || 0) / 0.22, false, player.dashArtAngle ?? moveAngle];
    }
    if (player.ultArtT > 0) {
      return ['ult', 1 - player.ultArtT / 0.43, false, moveAngle];
    }
    if (player.recallCastT > 0) {
      return ['recall', 1 - player.recallCastT / 0.28, false, moveAngle];
    }
    if (player.hurtFlash > 0.36) {
      return ['hurt', 1 - player.hurtFlash, false, moveAngle];
    }
    if (player.swingT > 0) {
      const clip = comboClips[(Math.max(1, player.swingCombo || 1) - 1) % comboClips.length];
      const rawAtk = player.swingArtAngle ?? Math.atan2(player.aimY || 0, player.aimX || 0);
      // 风筝走位自动挥剑防甩头：高速奔跑中若自动索敌目标在身后大角度，保持前进朝向顺畅迈步，仅手动挥斩或正面目标才切弓步斩姿
      const isAutoKitingBack = !player.manualSwingT && (player.moveSpeed || 0) > 65
        && Math.abs(angleDiff(rawAtk, moveAngle)) > 1.85;
      if (isAutoKitingBack) {
        return ['move', walk / (TAU * 0.5), true, moveAngle];
      }
      return [clip, 1 - player.swingT / 0.24, false, rawAtk];
    }
    if (player.moveSpeed > 22) return ['move', walk / (TAU * 0.5), true, moveAngle];
    return ['idle', clock * 1.18, true, moveAngle];
  }

  function stepHeroScarf(player, dt) {
    if (!player || reduceMotion.matches) return;
    const anchorX = player.x - (player.faceX || 1) * 7;
    const anchorY = player.y - 64;
    if (!scarfNodes.length || heroPrevX === null || Math.hypot(player.x - heroPrevX, player.y - heroPrevY) > 160) {
      scarfNodes.length = 0;
      for (let i = 0; i < 7; i++) {
        scarfNodes.push({ x: anchorX - (player.faceX || 1) * i * 6.5, y: anchorY + i * 2.4 });
      }
    }
    heroPrevX = player.x;
    heroPrevY = player.y;
    scarfNodes[0].x = anchorX;
    scarfNodes[0].y = anchorY;
    const speed = player.moveSpeed || 0;
    const windX = -(player.faceX || 1) * (18 + Math.min(36, speed * 0.11));
    const windY = -(player.faceY || 0) * 12 + Math.sin(clock * 8.5) * 5.2;
    const follow = Math.min(1, dt * 24);
    for (let i = 1; i < scarfNodes.length; i++) {
      const prev = scarfNodes[i - 1];
      const cur = scarfNodes[i];
      const tx = prev.x + windX * 0.24 + Math.sin(clock * 10.5 + i * 0.95) * 2.4;
      const ty = prev.y + 2.6 + windY * 0.22;
      cur.x += (tx - cur.x) * follow;
      cur.y += (ty - cur.y) * follow;
      const dx = cur.x - prev.x, dy = cur.y - prev.y;
      const d = Math.max(0.001, Math.hypot(dx, dy));
      const maxLen = 7.6;
      if (d > maxLen) {
        cur.x = prev.x + (dx / d) * maxLen;
        cur.y = prev.y + (dy / d) * maxLen;
      }
    }
  }

  function drawHeroScarf(ctx, player) {
    if (reduceMotion.matches || scarfNodes.length < 4 || ((player.moveSpeed || 0) < 12 && (player.dashVisT || 0) <= 0 && (player.swingT || 0) <= 0)) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < scarfNodes.length; i++) {
      const t = 1 - i / scarfNodes.length;
      ctx.strokeStyle = `rgba(198, 48, 42, ${(0.82 * t).toFixed(3)})`;
      ctx.lineWidth = 7.2 * t + 1.4;
      ctx.beginPath();
      ctx.moveTo(scarfNodes[i - 1].x, scarfNodes[i - 1].y);
      ctx.lineTo(scarfNodes[i].x, scarfNodes[i].y);
      ctx.stroke();

      ctx.strokeStyle = `rgba(253, 224, 138, ${(0.48 * t).toFixed(3)})`;
      ctx.lineWidth = 2.0 * t;
      ctx.beginPath();
      ctx.moveTo(scarfNodes[i - 1].x, scarfNodes[i - 1].y - 1.4);
      ctx.lineTo(scarfNodes[i].x, scarfNodes[i].y - 1.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHero(ctx, player, ghostAlpha) {
    if (!heroAtlas.ready) return false;
    const ghost = ghostAlpha != null;
    const [clip, progress, , angle] = heroPose(player, ghost);
    const col = heroColumn(angle);
    const side = sideAtlas.ready && (col === 0 || col === 2);
    const atlas = side ? sideAtlas : heroAtlas;
    const flip = side && col === 2;
    const anchor = player.y + 13;
    ctx.save();

    if (ghost) {
      ctx.globalAlpha *= ghostAlpha * 0.56;
      drawTileSource(ctx, atlas.ghost || atlas.image, side ? 4 : col, side ? 1 : 2,
        130, player.x, anchor - 2, flip, 0, 1.06, 0.95);
      ctx.restore();
      return true;
    }

    const wp = player.walkPhase || 0;
    // 四拍真实落地步态（迈步A -> 双足承重过渡 -> 迈步B -> 双足承重过渡），消除单腿悬空抽动感
    let row = 0;
    let sideFrame = 0;
    let roll = 0;
    let sx = 1, sy = 1;
    let lift = 0;
    let offX = 0, offY = 0;

    if (clip === 'move') {
      const cycle = ((wp % TAU) + TAU) % TAU / TAU; // 0..1 完整左右双步周期
      sideFrame = sideStride[Math.floor(cycle * sideStride.length)];
      if (cycle < 0.34) row = 1;
      else if (cycle < 0.50) row = 0;
      else if (cycle < 0.84) row = 2;
      else row = 0;

      const stepWave = Math.sin(wp);
      if (!reduceMotion.matches) {
        lift = side ? (sideFrame === 2 ? 2.8 : 0) : Math.pow(Math.abs(stepWave), 0.82) * 4.2;
        sx = 1 - Math.sin(wp * 2) * 0.028;
        sy = 1 + Math.sin(wp * 2) * 0.032;
        const speedRatio = limit((player.moveSpeed || 0) / Math.max(1, player.speed || 225));
        roll = Math.cos(angle) * speedRatio * 0.055 + stepWave * 0.024;
      }
    } else if (clip === 'dash') {
      row = 2;
      sideFrame = 9;
      lift = 3.5;
      if (!reduceMotion.matches) {
        sx = 1.10; sy = 0.92;
        roll = Math.cos(angle) * 0.11;
      }
    } else if (comboClips.includes(clip) || clip === 'ult' || clip === 'recall') {
      row = progress < 0.14 ? 0 : (progress < 0.64 ? 3 : 4);
      sideFrame = progress < 0.2 ? 3 : progress < 0.65 ? 4 : 5;
      if (!reduceMotion.matches) {
        const thrustWave = Math.sin(limit(progress) * Math.PI);
        offX = Math.cos(angle) * thrustWave * (clip === 'thrust' ? 8.5 : 5.5);
        offY = Math.sin(angle) * thrustWave * (clip === 'thrust' ? 6.0 : 4.0);
        sx = 1 + thrustWave * 0.055;
        sy = 1 - thrustWave * 0.035;
        roll = Math.cos(angle) * thrustWave * 0.06;
      }
    } else if (clip === 'hurt') {
      row = 0;
      roll = -0.10 * Math.cos(angle) * (1 - limit(progress));
    } else if (!reduceMotion.matches) {
      // 待机微呼吸律动
      const breath = Math.sin(clock * 3.1);
      sx = 1 - breath * 0.012;
      sy = 1 + breath * 0.018;
    }

    // 急停折返脚掌微压回弹（绝不过零点压成纸片）
    if (!reduceMotion.matches && (player.turnSquashT || 0) > 0) {
      const tk = Math.sin(player.turnSquashT * Math.PI);
      sx *= (1 - tk * 0.085);
      sy *= (1 + tk * 0.055);
    }

    drawShadow(ctx, player.x - 4 + offX * 0.5, anchor - 4 + offY * 0.5, 26, lift * 0.08);
    if (player.invul > 0) {
      ctx.strokeStyle = 'rgba(134, 239, 201, 0.68)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(player.x, anchor, 18, 7.5, 0, 0, TAU);
      ctx.stroke();
    }

    // 朝下/侧向移动时披帛绘制在身后，朝北背身移动时绘制在斗篷外层
    const frameCol = side ? sideFrame % 5 : col;
    const frameRow = side ? Math.floor(sideFrame / 5) : row;
    if (!side && col !== 3) drawHeroScarf(ctx, player);
    drawTileSource(ctx, atlas.image, frameCol, frameRow, 132, player.x + offX, anchor - lift + offY, flip, roll, sx, sy);
    if (col === 3) drawHeroScarf(ctx, player);

    if ((player.hurtFlash || 0) > 0.25 && atlas.hit) {
      ctx.globalAlpha = Math.min(0.48, player.hurtFlash * 0.52);
      drawTileSource(ctx, atlas.hit, frameCol, frameRow, 132, player.x + offX, anchor - lift + offY, flip, roll, sx, sy);
    }
    ctx.restore();
    return true;
  }

  function enemyKey(enemy, biome) {
    return enemy.kind === 'boss' ? 'boss_' + biome : enemy.kind;
  }

  function enemySize(enemy, role) {
    return sizes[role] * (enemy.elite ? 1.13 : 1);
  }

  function directedAttack(enemy) {
    if (enemy.kind === 'boss' && (enemy.warnT > 0 || enemy.dashing > 0)) {
      return Math.atan2(enemy.dy || 0, enemy.dx || 0);
    }
    if (enemy.kind === 'dasher' && (enemy.lungeWarn > 0 || enemy.lungeT > 0)) {
      return Math.atan2(enemy.ldy || 0, enemy.ldx || 0);
    }
    return null;
  }

  function update(enemies, player, dt) {
    clock += dt;
    stepHeroScarf(player, dt);
    for (const enemy of enemies) {
      if (enemy.hp <= 0) continue;
      let motion = motions.get(enemy);
      const aim = Math.atan2(player.y - enemy.y, player.x - enemy.x);
      const attack = directedAttack(enemy);
      if (!motion) {
        motion = { x: enemy.x, y: enemy.y, angle: attack ?? aim, walk: 0,
          speed: 0, recovery: 0, rushing: false, flip: Math.cos(attack ?? aim) < 0 };
        motions.set(enemy, motion);
      }
      const dx = enemy.x - motion.x, dy = enemy.y - motion.y;
      const distance = Math.hypot(dx, dy);
      motion.speed += (distance / Math.max(0.001, dt) - motion.speed) * Math.min(1, dt * 16);
      const stride = enemy.kind === 'boss' || enemy.kind === 'tank' ? 46 : 33;
      motion.walk = (motion.walk + Math.min(22, distance) / stride) % 1;
      const moving = distance > 0.15 && enemy.hit < 0.15;
      const wanted = attack ?? (moving ? Math.atan2(dy, dx) : aim);
      const delta = angleDiff(wanted, motion.angle);
      const turnLimit = dt * (enemy.kind === 'boss' ? 11 : 16);
      motion.angle = attack ?? motion.angle + Math.max(-turnLimit, Math.min(turnLimit, delta));
      // ±12px 水平迟滞死区，杜绝正上下方贴脸时左右频繁闪跳翻转
      const cosA = Math.cos(motion.angle);
      if (cosA < -0.14) motion.flip = true;
      else if (cosA > 0.14) motion.flip = false;
      motion.x = enemy.x;
      motion.y = enemy.y;

      const rushing = enemy.dashing > 0 || enemy.lungeT > 0;
      if (motion.rushing && !rushing) motion.recovery = 0.28;
      else motion.recovery = Math.max(0, motion.recovery - dt);
      motion.rushing = rushing;
    }
    for (let i = defeats.length - 1; i >= 0; i--) {
      defeats[i].time += dt;
      if (defeats[i].time >= 0.44) defeats.splice(i, 1);
    }
  }

  function enemyPose(enemy, player) {
    const motion = motions.get(enemy);
    const angle = directedAttack(enemy) ?? motion?.angle ?? Math.atan2(player.y - enemy.y, player.x - enemy.x);
    if (enemy.warnT > 0) return ['windup', 1 - enemy.warnT, false, angle];
    if (enemy.dashing > 0) return ['rush', 1 - enemy.dashing / 0.58, false, angle];
    if (enemy.lungeWarn > 0) return ['windup', 1 - enemy.lungeWarn / 0.48, false, angle];
    if (enemy.lungeT > 0) return ['rush', 1 - enemy.lungeT / 0.34, false, angle];
    if (enemy.fuseT > 0) return ['windup', 1 - enemy.fuseT / 1.1, false, angle];
    if (enemy.kind === 'mage' && enemy.shootCd < 0.68) {
      return ['windup', 1 - enemy.shootCd / 0.68, false, angle];
    }
    if (enemy.hit > 0.3) return ['hurt', 1 - enemy.hit, false, angle];
    if (motion?.recovery > 0) return ['recover', 1 - motion.recovery / 0.28, false, angle];
    if (motion?.speed > 13) return ['move', motion.walk, true, angle];
    if (enemy.kind === 'dasher') return ['move', clock * 2.2, true, angle];
    return ['idle', clock * 0.84 + (enemy.id || 0), true, angle];
  }

  function hasHero() { return heroAtlas.ready; }

  function hasEnemy(enemy, biome) { return enemyAtlas.ready && cast.includes(enemyKey(enemy, biome)); }

  function drawBossExposeRing(ctx, enemy, anchor) {
    if (!(enemy.openingT > 0)) return;
    const pulse = 0.78 + 0.22 * Math.sin(clock * 10);
    ctx.save();
    ctx.translate(enemy.x, anchor - 4);
    ctx.save();
    ctx.scale(1, 0.46);
    ctx.rotate(clock * 1.9);
    ctx.strokeStyle = `rgba(110, 231, 183, ${0.88 * pulse})`;
    ctx.lineWidth = 3.2;
    ctx.setLineDash([12, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, enemy.r + 22, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.font = '800 11px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    const tag = '◆ 破势易伤 +35%';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(5, 16, 20, 0.92)';
    ctx.strokeText(tag, 0, 25);
    ctx.fillStyle = '#86efac';
    ctx.fillText(tag, 0, 25);
    ctx.restore();
  }

  function drawEnemy(ctx, enemy, player, biome) {
    const role = cast.indexOf(enemyKey(enemy, biome));
    if (!enemyAtlas.ready || role < 0) return false;
    const motion = motions.get(enemy);
    const [clip, progress, , angle] = enemyPose(enemy, player);
    const anchor = enemy.y + enemy.r * 0.44;
    const hover = enemy.kind === 'dasher' || enemy.kind === 'mage';
    const flip = motion ? motion.flip : Math.cos(angle) < -0.025;
    const attack = clip === 'rush'
      || (clip === 'windup' && (enemy.kind === 'mage' || progress >= 0.16))
      || (clip === 'recover' && progress < 0.44);
    let row = Number(attack);
    if (enemy.kind === 'dasher' && clip === 'move') row = Number(progress % 1 >= 0.50);
    if (clip === 'move' && ['minion', 'tank', 'guardian'].includes(enemy.kind)) {
      row = Math.hypot(enemy.x - player.x, enemy.y - player.y) < enemy.r + 34
        ? 1
        : Number((progress % 1) >= 0.62);
    }

    const seed = (enemy.id || 0) * 13.7;
    let bob = 0, lean = 0, sx = 1, sy = 1, shiftX = 0, shiftY = 0;
    if (!reduceMotion.matches) {
      if (enemy.kind === 'dasher') {
        if (clip === 'windup') {
          // 冲锋前摇：明显压低重心蓄力后撤，提示玩家立刻向两侧闪避
          const p = limit(progress);
          bob = 6.5 * p;
          sx = 1 + 0.18 * p;
          sy = 1 - 0.24 * p;
          lean = -0.18 * p;
          shiftX = -Math.cos(angle) * 8 * p;
          shiftY = -Math.sin(angle) * 5 * p;
        } else if (clip === 'rush') {
          bob = -3;
          sx = 1.22;
          sy = 0.86;
          lean = 0.24;
        } else {
          const flap = clock * 12 + seed;
          bob = Math.sin(flap) * 4.5 - 4;
          sx = 1 - Math.sin(flap) * 0.045;
          sy = 1 + Math.sin(flap) * 0.065;
          lean = 0.06;
        }
      } else if (enemy.kind === 'mage') {
        if (clip === 'windup') {
          // 施法前摇：悬空拔高抬手举杖聚光，提示玩家拉开距离或准备挥斩弹反
          const p = limit(progress);
          bob = -4 - 7.5 * p;
          sx = 1 - 0.04 * p;
          sy = 1 + 0.07 * p;
          lean = 0.08 * p;
        } else {
          bob = Math.sin(clock * 4.2 + seed) * 5.2 - 3.5;
          lean = Math.sin(clock * 2.4 + seed) * 0.03;
        }
      } else if (enemy.kind === 'bomber') {
        const hop = clock * 13 + seed;
        bob = -Math.abs(Math.sin(hop)) * 4.8;
        if (enemy.fuseT > 0) {
          const bloat = 1 + 0.16 * Math.sin(clock * 26);
          sx *= bloat; sy *= bloat;
        } else {
          sx = 1 + Math.cos(hop * 2) * 0.045;
          sy = 1 - Math.cos(hop * 2) * 0.04;
        }
      } else if (enemy.kind === 'tank' || enemy.kind === 'guardian') {
        const stomp = Math.sin(progress * TAU);
        bob = clip === 'move' ? -Math.abs(stomp) * 3.4 : 0;
        sx = clip === 'move' ? 1 + (1 - Math.abs(stomp)) * 0.04 : 1;
        sy = clip === 'move' ? 1 - (1 - Math.abs(stomp)) * 0.035 : 1;
      } else if (enemy.kind === 'boss') {
        const breath = Math.sin(clock * 3.8 + seed);
        bob = clip === 'windup' ? 3.5 : -Math.abs(breath) * 2.8;
        sx = clip === 'windup' ? 1.09 : (1 + breath * 0.024);
        sy = clip === 'windup' ? 0.91 : (1 - breath * 0.02);
        if (enemy.openingT > 0) lean = -0.06;
      } else {
        const step = Math.sin(progress * TAU);
        bob = clip === 'move' ? -(step * step) * 4.2 : 0;
        sx = clip === 'move' ? 1 - Math.cos(progress * TAU * 2) * 0.035 : 1;
        sy = clip === 'move' ? 1 + Math.cos(progress * TAU * 2) * 0.04 : 1;
        lean = clip === 'move' ? 0.045 : 0;
      }

      if (clip === 'windup' && enemy.kind !== 'dasher' && enemy.kind !== 'mage') lean = -0.075 * limit(progress);
      if (clip === 'rush' && enemy.kind !== 'dasher') lean = Math.max(lean, 0.13 * (1 - limit(progress)));
      if (clip === 'hurt') lean = -0.11 * (1 - limit(progress));

      if (enemy.hit > 0) {
        sx *= (1 + 0.14 * enemy.hit);
        sy *= (1 - 0.10 * enemy.hit);
      }
    }

    const recoil = flip ? -lean : lean;
    const sz = enemySize(enemy, role);
    const drawX = enemy.x + shiftX;
    const drawY = anchor + bob + shiftY;
    drawShadow(ctx, drawX, anchor, enemy.r * 1.37, hover ? 0.79 : Math.max(0, -bob * 0.06));
    if (enemy.kind === 'boss' && enemy.openingT > 0) {
      drawBossExposeRing(ctx, enemy, anchor);
    }
    drawTileSource(ctx, enemyAtlas.image, role, row, sz, drawX, drawY, flip, recoil, sx, sy);

    // 冲锋怪蓄力爪下寒芒 / 施法怪抬杖向内收束灵球（纯视觉姿态预警，不依赖文字）
    if (enemy.kind === 'dasher' && (enemy.lungeWarn || 0) > 0) {
      const p = limit(1 - enemy.lungeWarn / 0.48);
      ctx.save();
      ctx.translate(drawX + (flip ? -16 : 16), drawY - sz * 0.42);
      ctx.strokeStyle = `rgba(253, 224, 71, ${(0.55 + 0.45 * p).toFixed(2)})`;
      ctx.lineWidth = 2;
      const gl = 6 + p * 7;
      ctx.beginPath();
      ctx.moveTo(-gl, 0); ctx.lineTo(gl, 0);
      ctx.moveTo(0, -gl); ctx.lineTo(0, gl);
      ctx.stroke();
      ctx.restore();
    }
    if (enemy.kind === 'mage' && (enemy.shootCd || 2) < 0.68) {
      const p = limit(1 - enemy.shootCd / 0.68);
      const wx = drawX + (flip ? -26 : 26);
      const wy = drawY - sz * 0.50;
      ctx.save();
      ctx.strokeStyle = `rgba(251, 113, 133, ${(0.35 + 0.55 * p).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(wx, wy, 18 * (1 - p * 0.62) + 4, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 228, 230, ${(0.65 + 0.35 * p).toFixed(2)})`;
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(wx, wy, 3.5 + p * 3.2, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // 受击高对比暖白闪光反馈，刀刀入肉清晰可见
    if (enemy.hit > 0.18 && enemyAtlas.hit) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.68, enemy.hit * 0.76);
      drawTileSource(ctx, enemyAtlas.hit, role, row, sz, enemy.x, anchor + bob, flip, recoil, sx, sy);
      ctx.restore();
    }
    return true;
  }

  function rememberDefeat(enemy, player, biome) {
    const role = cast.indexOf(enemyKey(enemy, biome));
    if (!enemyAtlas.ready || role < 0) return;
    if (defeats.length >= 18) defeats.shift();
    const angle = enemyPose(enemy, player)[3];
    defeats.push({ role, angle, size: enemySize(enemy, role), x: enemy.x, y: enemy.y + enemy.r * 0.44,
      radius: enemy.r, time: 0 });
  }

  function drawDefeats(ctx, camera, width, height) {
    for (const actor of defeats) {
      if (actor.x < camera.x - 110 || actor.x > camera.x + width + 110
          || actor.y < camera.y - 140 || actor.y + 40 < camera.y - 100 || actor.y > camera.y + height + 140) continue;
      const fraction = actor.time / 0.44;
      const flip = Math.cos(actor.angle) < 0;
      const fall = (flip ? 1 : -1) * Math.min(1, fraction * 1.7) * 1.28;
      const shrink = 1 - fraction * 0.18;
      ctx.save();
      ctx.globalAlpha *= 1 - fraction * fraction;
      drawShadow(ctx, actor.x, actor.y, actor.radius * 1.22 * shrink);
      drawTileSource(ctx, enemyAtlas.image, actor.role, 0, actor.size, actor.x, actor.y, flip, fall, shrink, shrink);
      if (fraction < 0.26 && enemyAtlas.hit) {
        ctx.globalAlpha *= (0.26 - fraction) * 2.2;
        drawTileSource(ctx, enemyAtlas.hit, actor.role, 0, actor.size, actor.x, actor.y, flip, fall, shrink, shrink);
      }
      ctx.restore();
    }
  }

  function reset() {
    defeats.length = 0;
    scarfNodes.length = 0;
    heroPrevX = null;
    heroPrevY = null;
    clock = 0;
  }

  global.LingzhuActors = { ready, update, reset, drawHero, hasHero, hasEnemy, drawEnemy, rememberDefeat, drawDefeats };
})(window);

