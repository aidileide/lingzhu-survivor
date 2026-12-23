/* ============================================================================
 * 《灵珠幸存者：幻境突围》v6.0 墨韵剑仙 · 60fps 丝滑动作与 2.5D 电影光影引擎
 * 文件：topic1-lingzhu-game/js/game-art-pack.js
 * 核心升级：
 *   1. 6 帧国风精修主角序列（奔跑A/B + 蓄势 + 半月横扫 + 游龙突刺 + 御剑诀）+ 帧间平滑过渡 + 实时物理碧玉双飘带
 *   2. 3 段差异化《墨境》泼墨飞白刀光（横扫墨弧 / 游龙刺芒 / 回风剑环）+ 弹反破招翠金光效
 *   3. 4 层 2.5D 电影级场景氛围：动态地面水波/熔光/星盘 + 丁达尔斜射体积光柱 + 1.26× 前景视差流云薄雾
 *   4. 6 大妖魔 & 3 大秘境 Boss 全物种独立物理动态 + 精细仙侠浮空宝灯 + 插地飞剑灵丝 + 秘境传送仙门
 *   5. 完整兼容历史契约函数（getMonsterSprite / _bakeMonster / drawBossPhase2Aura / drawBaguaJoystick / drawPerfHud）
 * ============================================================================ */
(function (global) {
  'use strict';

  const WORLD_W = 1440;
  const WORLD_H = 960;

  const SKILL_ICONS = {
    orbs: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gOrbSw" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0fdf9"/><stop offset="45%" stop-color="#2ee6a6"/><stop offset="100%" stop-color="#065f46"/></linearGradient></defs><ellipse cx="32" cy="32" rx="26" ry="11" transform="rotate(-28 32 32)" stroke="#fde047" stroke-width="2.2" stroke-dasharray="6 3"/><ellipse cx="32" cy="32" rx="26" ry="11" transform="rotate(32 32 32)" stroke="#4fd1ff" stroke-width="1.8" opacity="0.85"/><path d="M32 7L37 22L34 45H30L27 22L32 7Z" fill="url(#gOrbSw)" stroke="#d1fae5" stroke-width="1.5"/><path d="M23 44H41L37 49H27L23 44Z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.2"/><rect x="30" y="49" width="4" height="8" rx="1.5" fill="#1e293b" stroke="#fde047" stroke-width="1"/><path d="M13 21L21 26L15 31L13 21Z" fill="#7dd3fc"/><path d="M51 43L43 38L49 33L51 43Z" fill="#fde047"/></svg>`,
    sword: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gSw" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs><path d="M12 46C22 54 44 50 54 22" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" opacity="0.55"/><g transform="rotate(42 32 32)"><path d="M32 6L37 18L35 44H29L27 18L32 6Z" fill="url(#gSw)" stroke="#e0f2fe" stroke-width="1.5"/><path d="M32 10V42" stroke="#ffffff" stroke-width="1.2" opacity="0.8"/><path d="M21 43H43L39 48H25L21 43Z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.3"/><rect x="29.5" y="48" width="5" height="9" rx="2" fill="#1e293b" stroke="#fbbf24" stroke-width="1.2"/><circle cx="32" cy="58" r="3" fill="#fde047"/></g><path d="M16 14L20 22L14 20L16 14Z" fill="#fde047"/></svg>`,
    thunder: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gTh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="#fde047"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs><rect x="14" y="8" width="36" height="48" rx="6" fill="#2e1065" stroke="#fde047" stroke-width="2.4"/><rect x="18" y="12" width="28" height="40" rx="3" stroke="#c084fc" stroke-width="1.2" stroke-dasharray="4 3"/><path d="M36 14L22 34H32L27 51L44 29H33L36 14Z" fill="url(#gTh)" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 22L15 26M55 38L49 34M12 44L17 40" stroke="#7dd3fc" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    lotus: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="gLt" cx="50%" cy="60%" r="55%"><stop offset="0%" stop-color="#fffbeb"/><stop offset="45%" stop-color="#fb923c"/><stop offset="100%" stop-color="#dc2626"/></radialGradient></defs><path d="M32 10C40 22 40 36 32 48C24 36 24 22 32 10Z" fill="url(#gLt)" stroke="#fde047" stroke-width="1.6"/><path d="M14 20C26 24 32 34 32 48C19 42 14 32 14 20Z" fill="#f97316" stroke="#fed7aa" stroke-width="1.5"/><path d="M50 20C38 24 32 34 32 48C45 42 50 32 50 20Z" fill="#f97316" stroke="#fed7aa" stroke-width="1.5"/><path d="M8 35C20 34 28 40 32 50C20 50 12 45 8 35Z" fill="#ea580c" stroke="#fdba74" stroke-width="1.4"/><path d="M56 35C44 34 36 40 32 50C44 50 52 45 56 35Z" fill="#ea580c" stroke="#fdba74" stroke-width="1.4"/><circle cx="32" cy="40" r="6" fill="#fef08a"/><circle cx="20" cy="14" r="2.2" fill="#fde047"/><circle cx="46" cy="12" r="2" fill="#fb923c"/></svg>`,
    magnet: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="23" fill="#1e1b4b" stroke="#c084fc" stroke-width="2.6"/><circle cx="32" cy="32" r="16" stroke="#fde047" stroke-width="1.6" stroke-dasharray="5 3"/><path d="M22 24V34C22 39.5 26.5 44 32 44C37.5 44 42 39.5 42 34V24" stroke="#38bdf8" stroke-width="5.5" stroke-linecap="round"/><rect x="19" y="19" width="6" height="6" rx="1" fill="#f43f5e"/><rect x="39" y="19" width="6" height="6" rx="1" fill="#2ee6a6"/><path d="M32 10L35 16L32 19L29 16L32 10Z" fill="#7dd3fc"/><circle cx="11" cy="32" r="2.8" fill="#fde047"/><circle cx="53" cy="32" r="2.8" fill="#fde047"/></svg>`,
    swift: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#86ffe0"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs><path d="M8 22C16 18 24 22 28 30C20 30 14 28 8 22Z" fill="#fde047"/><path d="M56 22C48 18 40 22 36 30C44 30 50 28 56 22Z" fill="#fde047"/><path d="M32 10L50 18V33C50 44 42 52 32 56C22 52 14 44 14 33V18L32 10Z" fill="url(#gSh)" stroke="#fef08a" stroke-width="2.4"/><path d="M32 17L43 22V32C43 40 38 46 32 49C26 46 21 40 21 32V22L32 17Z" fill="#064e3b" opacity="0.55"/><path d="M32 23L36 31L32 41L28 31L32 23Z" fill="#ffffff"/></svg>`
  };

  const EVO_FORMULAS = [
    { id: 'orbs', sub: 'magnet', title: '万珠星河天阵', req: '太虚浮游剑阵 Lv.4 + 聚灵磁铁轮 Lv.1', desc: '双环浮游神剑扩编 +2、斩裂半径外扩且暴击伤害翻倍' },
    { id: 'sword', sub: 'thunder', title: '紫霄诛仙剑', req: '青冥追魂剑 Lv.4 + 九霄落雷符 Lv.1', desc: '金色诛仙巨剑齐射数量 +2、高穿透剑芒爆裂且插地归鞘暴击' },
    { id: 'thunder', sub: 'orbs', title: '九幽紫霄雷狱', req: '九霄落雷符 Lv.4 + 太虚浮游剑阵 Lv.2', desc: '天雷劈下后触发紫色连锁电弧弹射并附带 45% 麻痹减速' },
    { id: 'lotus', sub: 'swift', title: '炽天焚莲大阵', req: '红莲业火阵 Lv.4 + 神行灵盾诀 Lv.1', desc: '立体灼焰八瓣莲扩大并向四周激射 6 道螺旋火刃' }
  ];

  /* ==========================================================================
   * 1. 高清国风精修资产预加载器 + 离屏纯白闪光 / 翠青残像剪影自动生成池
   * ========================================================================== */
  const SKILL_SPRITE_POS = {
    orbs: [0, 0],
    sword: [1, 0],
    thunder: [2, 0],
    lotus: [0, 1],
    magnet: [1, 1],
    swift: [2, 1]
  };

  function renderSkillIcon(skillId) {
    if (Object.hasOwn(SKILL_SPRITE_POS, skillId)) {
      return `<span class="paint-skill-art" data-skill="${skillId}" aria-hidden="true"></span>`;
    }
    return SKILL_ICONS[skillId] || '';
  }

  const ASSET_MANIFEST = {
    map_mountain: './assets/crane-court.webp',
    map_jade_court: './assets/crane-court.webp',
    map_volcano: './assets/map_volcano.webp',
    map_star: './assets/map_star.webp',
    ui_skill_icons: './assets/ui_skill_icons.webp',
    ui_hero_portrait: './assets/ui_hero_portrait.webp',
    ui_boss_portrait: './assets/ui_boss_portrait.webp',
    hero_sheet_v6: './assets/hero_sheet_v6.webp',
    hero_sheet: './assets/hero_sheet_v2.webp',
    mob_minion: './assets/mob_minion.webp',
    mob_dasher: './assets/mob_dasher.webp',
    mob_tank: './assets/mob_tank.webp',
    mob_mage: './assets/mob_mage.webp',
    mob_bomber: './assets/mob_bomber.webp',
    mob_guardian: './assets/mob_guardian.webp',
    boss_mountain: './assets/boss_mountain.webp',
    boss_volcano: './assets/boss_volcano.webp',
    boss_star: './assets/boss_star.webp',
    prop_mountain: './assets/prop_mountain.webp',
    prop_volcano: './assets/prop_volcano.webp',
    prop_star: './assets/prop_star.webp',
    prop_shrine: './assets/prop_shrine.webp',
    weapon_cyan: './assets/weapon_cyan_sword.webp',
    weapon_gold: './assets/weapon_gold_sword.webp'
  };

  const IMG = Object.create(null);
  const TINT = Object.create(null);

  function _makeTintedCopy(img, color) {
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

  function _initAssets() {
    if (typeof Image === 'undefined') return;
    Object.keys(ASSET_MANIFEST).forEach(key => {
      const im = new Image();
      im.onload = () => {
        im._ready = true;
        if (key.startsWith('mob_') || key.startsWith('boss_')) {
          TINT[key + '_white'] = _makeTintedCopy(im, '#fffbeb');
        } else if (key === 'hero_sheet_v6') {
          TINT.hero_v6_ghost = _makeTintedCopy(im, '#67f3d5');
          TINT.hero_v6_hurt = _makeTintedCopy(im, '#ffd6de');
        } else if (key === 'hero_sheet') {
          TINT.hero_ghost = _makeTintedCopy(im, '#67f3d5');
          TINT.hero_hurt = _makeTintedCopy(im, '#ffd6de');
        }
      };
      im.src = ASSET_MANIFEST[key];
      IMG[key] = im;
    });
  }
  _initAssets();

  function _ready(key) {
    const im = IMG[key];
    return !!(im && im._ready && im.naturalWidth > 0);
  }

  /* ==========================================================================
   * 2. 三张电影级重制 2.5D 大战场地图 + 动态地面生机层（波光/熔脉/星盘）
   * ========================================================================== */
  function getMapBackdrop(biomeId) {
    const key = 'map_' + biomeId;
    if (!Object.hasOwn(ASSET_MANIFEST, key)) return null;
    return _ready(key) ? IMG[key] : null;
  }

  function drawGroundAtmosphere(ctx, biomeId, t, cam, viewW, viewH) {
    const cx = WORLD_W / 2, cy = WORLD_H / 2;
    ctx.save();
    if (biomeId === 'star') {
      // 星穹玉殿中央动态流转鎏金星盘光轮，赋予大世界活生生的仙侠奇观感
      ctx.translate(cx, cy);
      ctx.scale(1, 0.72);
      ctx.globalCompositeOperation = 'lighter';
      ctx.save();
      ctx.rotate(t * 0.14);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.22)';
      ctx.lineWidth = 2;
      ctx.setLineDash([18, 14]);
      ctx.beginPath(); ctx.arc(0, 0, 290, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.save();
      ctx.rotate(-t * 0.22);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.24)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a1 = (Math.PI * 2 * i) / 8;
        const a2 = a1 + (Math.PI * 6) / 8;
        ctx.moveTo(Math.cos(a1) * 188, Math.sin(a1) * 188);
        ctx.lineTo(Math.cos(a2) * 188, Math.sin(a2) * 188);
      }
      ctx.stroke();
      ctx.restore();
    } else if (biomeId === 'volcano') {
      // 黑曜熔窟中央呼吸热浪光晕与四周岩浆微脉冲
      const pulse = 0.55 + 0.45 * Math.sin(t * 2.4);
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 460);
      g.addColorStop(0, `rgba(251, 146, 60, ${0.06 * pulse})`);
      g.addColorStop(0.65, `rgba(234, 88, 12, ${0.09 * pulse})`);
      g.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, 460, 0, Math.PI * 2); ctx.fill();
    } else {
      // 青冥仙山：庭院中央柔和晨曦金光斑驳 + 溪水闪烁碎金点
      ctx.globalCompositeOperation = 'lighter';
      const sway = Math.sin(t * 0.7) * 18;
      const sun = ctx.createRadialGradient(cx + 70 + sway, cy - 40, 20, cx + 70 + sway, cy - 40, 340);
      sun.addColorStop(0, 'rgba(254, 243, 199, 0.14)');
      sun.addColorStop(0.5, 'rgba(110, 231, 183, 0.07)');
      sun.addColorStop(1, 'rgba(110, 231, 183, 0)');
      ctx.fillStyle = sun;
      ctx.beginPath(); ctx.ellipse(cx + 70 + sway, cy - 40, 360, 250, -0.35, 0, Math.PI * 2); ctx.fill();
      // 右下古溪动态水波星点
      for (let i = 0; i < 8; i++) {
        const wx = 1040 + i * 44 + Math.sin(t * 2.1 + i * 1.3) * 10;
        const wy = 710 + i * 26 + Math.cos(t * 1.7 + i) * 6;
        const a = 0.25 + 0.45 * Math.max(0, Math.sin(t * 3.4 + i * 1.9));
        ctx.fillStyle = `rgba(204, 251, 241, ${a})`;
        ctx.beginPath(); ctx.ellipse(wx, wy, 9, 2.2, -0.45, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  /* ==========================================================================
   * 3. 手绘立体 2.5D 物理障碍掩体 & 场景地标建筑 & 精致浮空仙灯/宝箱/传送仙门
   * ========================================================================== */
  function drawWorldObstacle(ctx, ob, biomeId, t) {
    const key = biomeId === 'volcano' ? 'prop_volcano' : (biomeId === 'star' ? 'prop_star' : 'prop_mountain');
    const r = ob.r;
    ctx.save();
    ctx.translate(ob.x, ob.y);

    const sh = ctx.createRadialGradient(3, r * 0.48, 4, 3, r * 0.48, r * 1.48);
    sh.addColorStop(0, 'rgba(2, 8, 16, 0.68)');
    sh.addColorStop(1, 'rgba(2, 8, 16, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath(); ctx.ellipse(3, r * 0.48, r * 1.48, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();

    if (_ready(key)) {
      const bob = biomeId === 'star' ? Math.sin(t * 2.4 + ob.x * 0.02) * 3.5 : 0;
      const drawSz = r * 3.5;
      ctx.drawImage(IMG[key], -drawSz / 2, -drawSz + r * 0.66 + bob, drawSz, drawSz);
    } else {
      ctx.fillStyle = '#293944';
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawWorldLandmark(ctx, z, t) {
    ctx.save();
    ctx.translate(z.x, z.y);
    if (z.kind === 'lava') {
      const active = z.warnT <= 0;
      const prog = active ? 1 : Math.max(0, Math.min(1, 1 - z.warnT / 1.5));
      ctx.save();
      ctx.scale(1, 0.72); // 贴合 2.5D 俯视石板透视，拒绝死板正圆红灯泡！
      if (!active) {
        // 龟裂预警地缝（清晰可读且融入黑曜石地面）
        ctx.fillStyle = `rgba(180, 42, 18, ${0.12 + prog * 0.16})`;
        ctx.beginPath(); ctx.arc(0, 0, z.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(251, 146, 60, ${0.5 + prog * 0.45})`;
        ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(0, 0, z.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        // 内部龟裂蓄力扩散环
        ctx.strokeStyle = 'rgba(254, 215, 170, 0.8)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, 0, Math.max(4, z.r * prog), 0, Math.PI * 2); ctx.stroke();
      } else {
        // 真实火山熔岩裂谷：焦黑玄武岩塌陷边缘 + 5 条自然分叉炽热岩浆脉络（彻底消除几何贴片感）
        const rim = ctx.createRadialGradient(0, 0, z.r * 0.16, 0, 0, z.r * 1.04);
        rim.addColorStop(0, 'rgba(38, 12, 7, 0.92)');
        rim.addColorStop(0.68, 'rgba(20, 8, 6, 0.78)');
        rim.addColorStop(1, 'rgba(20, 8, 6, 0)');
        ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(0, 0, z.r * 1.04, 0, Math.PI * 2); ctx.fill();

        const pulse = 0.85 + 0.15 * Math.sin(t * 5.2);
        const core = ctx.createRadialGradient(0, 0, 2, 0, 0, z.r * 0.56);
        core.addColorStop(0, `rgba(254, 243, 199, ${0.86 * pulse})`);
        core.addColorStop(0.45, 'rgba(249, 115, 22, 0.72)');
        core.addColorStop(1, 'rgba(153, 27, 27, 0)');
        ctx.fillStyle = core; ctx.beginPath(); ctx.arc(0, 0, z.r * 0.56, 0, Math.PI * 2); ctx.fill();

        const veins = [
          [[0, 0], [-14, -8], [-29, -22], [-42, -26]],
          [[0, 0], [13, -11], [28, -24], [40, -19]],
          [[0, 0], [16, 7], [33, 18], [45, 14]],
          [[0, 0], [-11, 13], [-24, 27], [-36, 33]],
          [[-11, 13], [4, 24], [14, 36]]
        ];
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        veins.forEach(pts => {
          ctx.strokeStyle = 'rgba(234, 88, 12, 0.78)';
          ctx.lineWidth = 6.2;
          ctx.beginPath();
          pts.forEach(([vx, vy], idx) => idx === 0 ? ctx.moveTo(vx, vy) : ctx.lineTo(vx, vy));
          ctx.stroke();

          ctx.strokeStyle = `rgba(254, 240, 138, ${0.88 * pulse})`;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        });

        ctx.strokeStyle = 'rgba(251, 146, 60, 0.42)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([7, 5]);
        ctx.beginPath(); ctx.arc(0, 0, z.r * 0.92, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);

        // 沿裂隙升腾闪烁的余烬火星
        for (let i = 0; i < 4; i++) {
          const a = t * 1.3 + i * 1.7;
          const rr = z.r * (0.18 + 0.34 * ((i * 0.41) % 1));
          const bp = (t * 1.9 + i * 0.55) % 1;
          ctx.strokeStyle = `rgba(254, 240, 138, ${(1 - bp) * 0.65})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.5 + bp * 5, 0, Math.PI * 2); ctx.stroke();
        }
      }
      ctx.restore();
    } else if (z.kind === 'spring') {
      // 清透碧玉灵泉 + 浮光荷涟漪 + 升腾治愈光点
      const wg = ctx.createRadialGradient(0, 0, 4, 0, 0, z.r);
      wg.addColorStop(0, 'rgba(110, 255, 226, 0.48)');
      wg.addColorStop(0.62, 'rgba(20, 184, 166, 0.2)');
      wg.addColorStop(1, 'rgba(13, 148, 136, 0)');
      ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(0, 0, z.r, z.r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      for (let k = 0; k < 3; k++) {
        const rip = ((t * 24 + k * z.r * 0.32) % (z.r * 0.94));
        ctx.strokeStyle = `rgba(204, 251, 241, ${Math.max(0, 0.68 - rip / z.r)})`; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(0, 0, rip, rip * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
      }
      for (let m = 0; m < 4; m++) {
        const ang = t * 1.3 + m * 1.57;
        const rise = ((t * 22 + m * 11) % 34);
        ctx.fillStyle = `rgba(167, 243, 208, ${(1 - rise / 34) * 0.8})`;
        ctx.beginPath(); ctx.arc(Math.cos(ang) * 18, -rise, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (z.kind === 'sword_monument') {
      const ready = (z.cd || 0) <= 0.15;
      const g = ctx.createRadialGradient(0, 6, 4, 0, 6, z.r * 1.15);
      g.addColorStop(0, ready ? 'rgba(103, 243, 213, 0.42)' : 'rgba(56, 189, 248, 0.14)');
      g.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 6, z.r * 1.15, z.r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      if (ready) {
        ctx.save(); ctx.scale(1, 0.65); ctx.rotate(t * 1.4);
        ctx.strokeStyle = 'rgba(167, 243, 208, 0.55)'; ctx.lineWidth = 1.6; ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(0, 10, z.r * 0.82, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]); ctx.restore();
      }
      if (_ready('prop_shrine')) {
        const sz = 100;
        ctx.drawImage(IMG.prop_shrine, -sz / 2, -sz + 24, sz, sz);
      }
    } else if (z.kind === 'thunder_tower') {
      const ready = (z.cd || 0) <= 0.15;
      const g = ctx.createRadialGradient(0, 6, 4, 0, 6, z.r * 1.15);
      g.addColorStop(0, ready ? 'rgba(192, 132, 252, 0.44)' : 'rgba(99, 102, 241, 0.16)');
      g.addColorStop(1, 'rgba(99, 102, 241, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 6, z.r * 1.15, z.r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      if (_ready('prop_star')) {
        const sz = 98, bob = Math.sin(t * 3.5) * 3.5;
        ctx.drawImage(IMG.prop_star, -sz / 2, -sz + 24 + bob, sz, sz);
      }
    } else if (z.kind === 'wind') {
      ctx.save(); ctx.rotate(t * 2.8);
      for (let i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.62)'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 0, z.r * 0.74, 0, 1.45); ctx.stroke();
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.38)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, z.r * 0.44, 0.5, 1.95); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  /* 古铜琉璃八角宫灯道具（融合手绘庭院色调，告别刺眼纯白棒棒糖球） */
  function drawArenaProp(ctx, pr, t) {
    const bob = Math.sin(t * 3.4 + (pr.phase || 0)) * 3.2;
    const col = pr.kind === 'heal' ? '#34d399' : (pr.kind === 'magnet' ? '#c084fc' : '#f59e0b');
    const colLight = pr.kind === 'heal' ? '#a7f3d0' : (pr.kind === 'magnet' ? '#e9d5ff' : '#fde68a');
    ctx.save();
    ctx.translate(pr.x, pr.y);

    // 贴地古风墨影与微弱灵环
    ctx.fillStyle = 'rgba(4, 10, 16, 0.56)';
    ctx.beginPath(); ctx.ellipse(0, 13, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = col + '88';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, 13, 16, 6.2, 0, 0, Math.PI * 2); ctx.stroke();

    // 宫灯主体
    ctx.translate(0, -8 + bob);
    // 顶部飞檐灯盖与底部铜座
    ctx.fillStyle = '#292118';
    ctx.strokeStyle = '#d4af6a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -16); ctx.lineTo(12, -9); ctx.lineTo(-12, -9); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // 六棱温润宣纸灯芯（内透暖彩而不刺眼过曝）
    const lg = ctx.createRadialGradient(0, -1, 1, 0, 0, 11);
    lg.addColorStop(0, '#fffbeb');
    lg.addColorStop(0.55, colLight);
    lg.addColorStop(1, col);
    ctx.fillStyle = lg;
    ctx.strokeStyle = '#3b2d1f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-8.5, -9, 17, 17, 4);
    ctx.fill(); ctx.stroke();

    // 灯骨木棂竖线
    ctx.strokeStyle = 'rgba(46, 33, 20, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-3.2, -8.5); ctx.lineTo(-3.2, 7.5);
    ctx.moveTo(3.2, -8.5); ctx.lineTo(3.2, 7.5);
    ctx.stroke();

    // 铜底托与丝绦流苏
    ctx.fillStyle = '#3b2d1f';
    ctx.fillRect(-6.5, 8, 13, 3);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.quadraticCurveTo(Math.sin(t * 4.5) * 3, 16, Math.sin(t * 4.5 + 0.8) * 4, 20);
    ctx.stroke();

    // 顶部墨玉小铭牌
    const label = pr.label || '灵灯';
    ctx.font = '800 10px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(8, 18, 24, 0.84)';
    ctx.beginPath(); ctx.roundRect(-15, -30, 30, 13, 6); ctx.fill();
    ctx.fillStyle = colLight;
    ctx.fillText(label, 0, -20);
    ctx.restore();
  }

  /* 进化金箱（带天光柱） */
  function drawGoldChest(ctx, ch, t) {
    const g = 1 + 0.06 * Math.sin(ch.phase || t * 4);
    ctx.save();
    ctx.translate(ch.x, ch.y);
    // 冲天金光柱
    const pillar = ctx.createLinearGradient(0, 8, 0, -110);
    pillar.addColorStop(0, 'rgba(253, 224, 71, 0.45)');
    pillar.addColorStop(0.55, 'rgba(253, 224, 71, 0.14)');
    pillar.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = pillar;
    ctx.fillRect(-16, -110, 32, 118);

    ctx.fillStyle = 'rgba(2, 6, 16, 0.6)';
    ctx.beginPath(); ctx.ellipse(0, 12, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.scale(g, g);
    ctx.shadowColor = '#fde047'; ctx.shadowBlur = 22;
    const cg = ctx.createLinearGradient(0, -12, 0, 12);
    cg.addColorStop(0, '#fef08a'); cg.addColorStop(0.5, '#f59e0b'); cg.addColorStop(1, '#78350f');
    ctx.fillStyle = cg; ctx.strokeStyle = '#fffbeb'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-16, -11, 32, 22, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#451a03'; ctx.fillRect(-16, -2, 32, 3.2);
    ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.roundRect(-4, -4.5, 8, 8, 2); ctx.fill();
    ctx.restore();
  }

  /* 秘境传送仙门（击败 Boss 后开启，引导玩家无缝穿越下一张大地图！） */
  function drawRealmPortal(ctx, portal, t) {
    if (!portal) return;
    const openScale = Math.min(1, (portal.age || 1) * 1.8);
    const pulse = 0.85 + 0.15 * Math.sin(t * 5);
    const nextCol = portal.nextBiomeId === 'volcano' ? '#fb923c' : (portal.nextBiomeId === 'star' ? '#a78bfa' : '#34d399');
    const nextLight = portal.nextBiomeId === 'volcano' ? '#fed7aa' : (portal.nextBiomeId === 'star' ? '#e0f2fe' : '#a7f3d0');

    ctx.save();
    ctx.translate(portal.x, portal.y);
    ctx.scale(openScale, openScale);

    // 地面星涡灵阵
    ctx.save();
    ctx.scale(1, 0.56);
    const floorGlow = ctx.createRadialGradient(0, 0, 12, 0, 0, 74);
    floorGlow.addColorStop(0, nextLight + 'aa');
    floorGlow.addColorStop(0.55, nextCol + '55');
    floorGlow.addColorStop(1, nextCol + '00');
    ctx.fillStyle = floorGlow;
    ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill();

    ctx.rotate(t * 1.8);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([14, 9]);
    ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    ctx.rotate(-t * 3.4);
    ctx.strokeStyle = nextLight;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // 立式旋转八卦星门裂隙
    ctx.save();
    ctx.translate(0, -34);
    const coreG = ctx.createRadialGradient(0, 0, 4, 0, 0, 40 * pulse);
    coreG.addColorStop(0, '#ffffff');
    coreG.addColorStop(0.35, nextLight);
    coreG.addColorStop(0.75, nextCol + 'cc');
    coreG.addColorStop(1, nextCol + '00');
    ctx.fillStyle = coreG;
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 44, 0, 0, Math.PI * 2); ctx.fill();

    // 双环逆向旋转仙门边框
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.shadowColor = nextCol; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 40, 0, 0, Math.PI * 2); ctx.stroke();

    // 围绕门框飞舞的 6 颗浮游星石
    for (let i = 0; i < 6; i++) {
      const a = t * 2.6 + (Math.PI * 2 * i) / 6;
      const sx = Math.cos(a) * 32, sy = Math.sin(a) * 44;
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#ffffff';
      ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 简洁优雅的传送提示铭牌
    ctx.save();
    ctx.translate(0, -90 + Math.sin(t * 4) * 3);
    const label = `✦ 步入仙门 · 前往【${portal.nextName || '下一秘境'}】`;
    ctx.font = '900 12px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(label).width + 20;
    ctx.fillStyle = 'rgba(7, 18, 26, 0.88)';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(-tw / 2, -13, tw, 22, 11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.fillText(label, 0, 2);
    ctx.restore();

    ctx.restore();
  }

  /* ==========================================================================
   * 4. 主角 6 帧 60fps 动作系统（0ms 干脆翻转+急停回弹、双脚戒备待机、位移步频、彻底去纸片感！）
   * ========================================================================== */
  function _drawDashWindLines(ctx, player, t, isGhost) {
    if (isGhost || (player.dashVisT || 0) <= 0.01) return;
    const p = Math.min(1, (player.dashVisT || 0) / 0.22);
    const backX = -(player.facingSign || 1);
    ctx.save();
    ctx.globalAlpha = p * 0.65;
    for (let i = 0; i < 3; i++) {
      const oy = -14 - i * 16;
      const len = 32 + i * 12;
      const g = ctx.createLinearGradient(0, oy, backX * len, oy);
      g.addColorStop(0, 'rgba(167, 243, 208, 0.85)');
      g.addColorStop(1, 'rgba(167, 243, 208, 0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 2.2 - i * 0.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(backX * 6, oy);
      ctx.lineTo(backX * len, oy + Math.sin(t * 20 + i) * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHeroRig(ctx, player, run, t, skin, ghostAlpha) {
    if (global.LingzhuActors?.drawHero(ctx, player, ghostAlpha)) return;
    const isGhost = ghostAlpha != null;
    const moving = (player.moveSpeed || 0) > 22;
    // 商业 2D 动作游戏规范：干脆利落 ±1 翻转，绝不用 scaleX 线性插值压扁成旋转纸片人！
    const facing = player.facingSign != null
      ? (player.facingSign < 0 ? -1 : 1)
      : ((player.faceX || 1) < -0.08 ? -1 : 1);
    const hurt = !isGhost && (player.hurtFlash || 0) > 0.14;

    const useV6 = _ready('hero_sheet_v6');
    const totalFrames = useV6 ? 6 : 4;
    const sheet = isGhost
      ? (useV6 ? (TINT.hero_v6_ghost || IMG.hero_sheet_v6) : (TINT.hero_ghost || IMG.hero_sheet))
      : (useV6 ? IMG.hero_sheet_v6 : IMG.hero_sheet);
    const hurtSheet = useV6 ? TINT.hero_v6_hurt : TINT.hero_hurt;

    // 6 帧精准状态机（零模糊重影）：
    // 待机静止 = F2 双脚稳扎地面持剑戒备；奔跑 = 位移驱动 F0/F1；3段连击 = F3横扫 / F4突刺 / F5御剑诀；瞬身/归鞘 = F5
    let frameIdx = 2;
    if ((player.dashVisT || 0) > 0 || (player.recallCastT || 0) > 0) {
      frameIdx = useV6 ? 5 : 3;
    } else if ((player.swingT || 0) > 0) {
      const comboStep = ((player.swingCombo || 1) - 1) % 3;
      if (player.swingT > 0.21) {
        frameIdx = 2; // 极短 30ms 起手蓄力，随后立刻同步出斩姿态与刀光完全对齐！
      } else if (useV6) {
        frameIdx = comboStep === 0 ? 3 : (comboStep === 1 ? 4 : 5);
      } else {
        frameIdx = 3;
      }
    } else if (moving) {
      frameIdx = Math.floor((player.walkPhase || 0) / Math.PI) % 2;
    } else {
      frameIdx = 2; // 站立戒备架势：双脚自然落地，绝不原地劈叉定格！
    }

    // 物理弹性曲线：步频起伏 + 急停转身微弹（scaleX 保持在 0.88~1.12 之间，有重量感绝不变纸片！）
    const wp = player.walkPhase || 0;
    const strideBounce = moving ? -Math.pow(Math.abs(Math.sin(wp)), 0.72) * 5.2 : 0;
    let sx = moving ? (1 - Math.sin(wp * 2) * 0.035) : (1 - Math.sin(t * 3.2) * 0.014);
    let sy = moving ? (1 + Math.sin(wp * 2) * 0.04) : (1 + Math.sin(t * 3.2) * 0.02);

    // 转身急停回弹（turnSquashT 从 1 → 0 约 0.11s）：微收蓄力再舒展，实体感极强！
    const turnT = !isGhost ? (player.turnSquashT || 0) : 0;
    if (turnT > 0) {
      const k = Math.sin(turnT * Math.PI);
      sx *= (1 - k * 0.12);
      sy *= (1 + k * 0.07);
    }
    if ((player.dashVisT || 0) > 0) {
      sx *= 1.12; sy *= 0.92;
    } else if ((player.swingT || 0) > 0 && player.swingT <= 0.17) {
      sx *= 1.07; sy *= 0.96;
    }

    const vxNorm = Math.max(-1, Math.min(1, (player.vx || 0) / Math.max(1, player.speed || 225)));
    const lean = (player.dashVisT || 0) > 0 ? (facing * 0.16) : (moving ? vxNorm * 0.065 : 0);

    ctx.save();
    ctx.translate(player.x, player.y);

    if (isGhost) {
      ctx.globalAlpha = ghostAlpha;
    } else {
      // 干净柔和的 2.5D 透视接地投影（彻底移除脚底丑陋的硬边椭圆框！）
      const shScale = 1 + strideBounce * 0.018;
      const sh = ctx.createRadialGradient(0, 17, 2, 0, 17, 26 * shScale);
      sh.addColorStop(0, 'rgba(3, 10, 18, 0.72)');
      sh.addColorStop(0.65, 'rgba(3, 10, 18, 0.32)');
      sh.addColorStop(1, 'rgba(3, 10, 18, 0)');
      ctx.fillStyle = sh;
      ctx.beginPath(); ctx.ellipse(0, 17, 26 * shScale, 9.5 * shScale, 0, 0, Math.PI * 2); ctx.fill();

      // 仅瞬身冲刺时绘出干脆风痕
      _drawDashWindLines(ctx, player, t, false);
    }

    ctx.translate(0, strideBounce);
    ctx.rotate(lean);
    ctx.scale(facing * sx, sy);

    const drawSz = 100;
    if (sheet && sheet._ready !== false && sheet.width > 0) {
      const fw = Math.floor(sheet.width / totalFrames), fh = sheet.height;
      ctx.drawImage(sheet, frameIdx * fw, 0, fw, fh, -drawSz / 2, -drawSz + 22, drawSz, drawSz);
      if (hurt && hurtSheet) {
        ctx.globalAlpha = 0.55;
        ctx.drawImage(hurtSheet, frameIdx * fw, 0, fw, fh, -drawSz / 2, -drawSz + 22, drawSz, drawSz);
      }
    } else {
      ctx.fillStyle = (skin && skin.core) || '#2ee6a6';
      ctx.beginPath(); ctx.arc(0, -10, 14, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* ==========================================================================
   * 5. 真 2.5D 立体浮游神剑、渐变尖尾丝带轨迹、插地剑阵与清晰不糊脸水墨刀光
   * ========================================================================== */
  function drawOrbTrailRibbon(ctx, pts, evo) {
    if (!pts || pts.length < 3) return;
    ctx.save();
    for (let i = 1; i < pts.length; i++) {
      const frac = i / (pts.length - 1);
      ctx.strokeStyle = evo
        ? `rgba(253, 224, 71, ${(frac * frac * 0.55).toFixed(3)})`
        : `rgba(94, 234, 212, ${(frac * frac * 0.48).toFixed(3)})`;
      ctx.lineWidth = (evo ? 4.4 : 3.0) * frac;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
      ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFloatingSwordOrb(ctx, x, y, tangentAng, evo, skin, t, depthScale) {
    const key = evo ? 'weapon_gold' : 'weapon_cyan';
    const dScale = depthScale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tangentAng + Math.PI / 2);
    const sz = (evo ? 46 : 38) * dScale;
    if (_ready(key)) {
      ctx.shadowColor = evo ? 'rgba(253, 224, 71, 0.7)' : 'rgba(94, 234, 212, 0.65)';
      ctx.shadowBlur = evo ? 9 : 6;
      ctx.drawImage(IMG[key], -sz / 2, -sz / 2, sz, sz);
    } else {
      ctx.fillStyle = evo ? '#fde047' : '#5eead4';
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(4.5, 9); ctx.lineTo(-4.5, 9); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawFlyingSwordSprite(ctx, x, y, moveAng, evo, scale) {
    const key = evo ? 'weapon_gold' : 'weapon_cyan';
    const sz = (evo ? 52 : 42) * (scale || 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(moveAng + Math.PI / 2);
    if (_ready(key)) {
      ctx.shadowColor = evo ? '#fde047' : '#38bdf8';
      ctx.shadowBlur = evo ? 15 : 10;
      ctx.drawImage(IMG[key], -sz / 2, -sz / 2, sz, sz);
    } else {
      ctx.fillStyle = evo ? '#fde047' : '#7dd3fc';
      ctx.fillRect(-3, -14, 6, 28);
    }
    ctx.restore();
  }

  /* 插地发光灵剑（《暖雪》式按 E 万剑归鞘核心视觉焦点） */
  function drawStuckSword(ctx, sw, player, t, readyPulse) {
    const key = sw.evo ? 'weapon_gold' : 'weapon_cyan';
    const vibe = readyPulse ? Math.sin(t * 28 + sw.seed) * 0.08 : Math.sin(t * 6 + sw.seed) * 0.025;
    const alpha = Math.min(1, sw.life * 1.2);
    ctx.save();
    ctx.globalAlpha = alpha;

    // 细若游丝的青金御剑灵丝连向主角，直观提示“这些剑可以一键召回！”
    if (player && Math.hypot(player.x - sw.x, player.y - sw.y) < 520) {
      ctx.save();
      ctx.strokeStyle = sw.evo ? 'rgba(253, 224, 71, 0.22)' : 'rgba(94, 234, 212, 0.2)';
      ctx.lineWidth = readyPulse ? 1.4 : 0.9;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(sw.x, sw.y - 10);
      ctx.quadraticCurveTo((sw.x + player.x) / 2, (sw.y + player.y) / 2 - 22, player.x, player.y - 16);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.translate(sw.x, sw.y);
    // 剑插地面小光环
    const ring = ctx.createRadialGradient(0, 2, 2, 0, 2, 18);
    ring.addColorStop(0, sw.evo ? 'rgba(253, 224, 71, 0.55)' : 'rgba(94, 234, 212, 0.52)');
    ring.addColorStop(1, 'rgba(94, 234, 212, 0)');
    ctx.fillStyle = ring;
    ctx.beginPath(); ctx.ellipse(0, 2, 18, 8, 0, 0, Math.PI * 2); ctx.fill();

    // 剑尖倒插地面（旋转 180° + 微斜角度）
    ctx.rotate(Math.PI + (sw.tilt || 0.18) + vibe);
    const sz = sw.evo ? 46 : 38;
    if (_ready(key)) {
      ctx.shadowColor = sw.evo ? '#fde047' : '#5eead4';
      ctx.shadowBlur = readyPulse ? 16 : 9;
      ctx.drawImage(IMG[key], -sz / 2, -sz * 0.22, sz, sz);
    } else {
      ctx.fillStyle = sw.evo ? '#fde047' : '#5eead4';
      ctx.fillRect(-2.5, -14, 5, 24);
    }
    ctx.restore();
  }

  /* 利落锐利不糊脸水墨剑虹（正常透明度绘制、沿剑锋前移，主角面容与动作 100% 清晰！） */
  function drawSlashArc(ctx, sl) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.translate(sl.x, sl.y);
    ctx.rotate(sl.ang);
    const p = Math.max(0, sl.life);

    if (sl.style === 'thrust') {
      // 第二段连击：游龙穿刺枪芒（自剑尖向前射出，干净锐利不盖头）
      ctx.translate(18, 0);
      const len = sl.r * (1.28 - p * 0.22);
      const wid = 14 * p + 4;
      ctx.globalAlpha = Math.min(0.88, p * 1.25);
      // 墨底衬托
      ctx.fillStyle = 'rgba(10, 28, 40, 0.55)';
      ctx.beginPath();
      ctx.moveTo(len * 1.04, 0);
      ctx.quadraticCurveTo(len * 0.44, -wid * 1.35, -8, 0);
      ctx.quadraticCurveTo(len * 0.44, wid * 1.35, len * 1.04, 0);
      ctx.closePath(); ctx.fill();

      const g = ctx.createLinearGradient(0, 0, len, 0);
      g.addColorStop(0, 'rgba(56, 189, 248, 0)');
      g.addColorStop(0.4, sl.c);
      g.addColorStop(0.9, '#e0f2fe');
      g.addColorStop(1, '#ffffff');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(len, 0);
      ctx.quadraticCurveTo(len * 0.46, -wid, 0, 0);
      ctx.quadraticCurveTo(len * 0.46, wid, len, 0);
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 2 * p;
      ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(len * 0.94, 0); ctx.stroke();
      ctx.restore();
      return;
    }

    if (sl.style === 'whirl') {
      // 第三段连击：贴地 2.5D 椭圆回风剑环（环绕脚周与外圈，清晰衬托主角不遮脸！）
      ctx.scale(1, 0.72);
      const rad = sl.r * (1.1 - p * 0.16);
      ctx.globalAlpha = Math.min(0.88, p * 1.25);
      ctx.rotate((1 - p) * 2.4);
      ctx.strokeStyle = 'rgba(10, 28, 38, 0.65)';
      ctx.lineWidth = 10 * p;
      ctx.beginPath(); ctx.arc(0, 0, rad * 0.94, 0.2, Math.PI * 1.75); ctx.stroke();
      // 回风的主笔从细尖渐宽再收锋，内侧露出底色。
      ctx.fillStyle = sl.c;
      ctx.beginPath();
      ctx.arc(0, 0, rad, -.35, Math.PI * 1.45);
      const sweep = Math.PI * 1.45 + .35;
      for (let step = 16; step >= 0; step--) {
        const u = step / 16;
        const angle = -.35 + u * sweep;
        const inner = rad - Math.sin(u * Math.PI) * 7 * p;
        ctx.lineTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 2.0 * p;
      ctx.beginPath(); ctx.arc(0, 0, rad * 1.02, -0.1, Math.PI * 1.1); ctx.stroke();
      ctx.restore();
      return;
    }

    // 第一段与命中刀光：向前偏移 14px，收窄厚度为利落弯月寒锋（绝不变成大片奶白光糊脸！）
    ctx.translate(sl.fromHero ? 14 : 0, 0);
    const span = sl.wide ? 1.32 : 1.02;
    const rad = sl.r * (1.12 - p * 0.14);
    ctx.globalAlpha = Math.min(0.86, p * 1.25);

    // 层 1：深墨飞白底弧
    ctx.fillStyle = `rgba(10, 26, 36, ${(p * 0.62).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.97, -span * 1.04, span * 1.04);
    ctx.arc(-rad * 0.16, 0, rad * 0.78, span * 1.04, -span * 1.04, true);
    ctx.closePath();
    ctx.fill();

    // 层 2：饱和青玉/鎏金刃虹（细锐渐变，不过曝）
    const g = ctx.createRadialGradient(0, 0, rad * 0.72, 0, 0, rad);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.55, sl.c);
    g.addColorStop(0.95, '#ecfeff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rad, -span, span);
    ctx.arc(-rad * 0.14, 0, rad * 0.82, span, -span, true);
    ctx.closePath();
    ctx.fill();

    // 层 3：极细寒锋刃线
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 1.9 * p;
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.985, -span * 0.82, span * 0.82);
    ctx.stroke();
    ctx.restore();
  }

  /* 穿透敌潮的破空新月剑气波（三段连斩 / 剑修流派 / 狂暴态发射，极具动作肉鸽割草快感！） */
  function drawSwordWave(ctx, wv) {
    if (!wv || wv.life <= 0) return;
    const alpha = Math.min(1, wv.life * 2.4);
    const r = wv.r || 42;
    const ang = Math.atan2(wv.vy, wv.vx);
    const colMain = wv.gold ? '#fde047' : '#5eead4';
    const colEdge = wv.gold ? '#f59e0b' : '#38bdf8';

    ctx.save();
    if (wv.tail && wv.tail.length > 1) {
      ctx.globalAlpha = alpha * 0.42;
      for (let i = 1; i < wv.tail.length; i++) {
        const frac = i / wv.tail.length;
        ctx.strokeStyle = wv.gold ? `rgba(253, 224, 71, ${frac * 0.5})` : `rgba(94, 234, 212, ${frac * 0.46})`;
        ctx.lineWidth = r * 0.55 * frac;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(wv.tail[i - 1].x, wv.tail[i - 1].y);
        ctx.lineTo(wv.tail[i].x, wv.tail[i].y);
        ctx.stroke();
      }
    }

    ctx.globalAlpha = alpha;
    ctx.translate(wv.x, wv.y);
    ctx.rotate(ang);

    // 1. 泼墨破风底影
    ctx.fillStyle = 'rgba(6, 22, 32, 0.58)';
    ctx.beginPath();
    ctx.arc(-r * 0.34, 0, r * 1.04, -1.08, 1.08);
    ctx.arc(-r * 0.54, 0, r * 0.88, 1.08, -1.08, true);
    ctx.closePath();
    ctx.fill();

    // 2. 弯月流光剑芒主体
    ctx.shadowColor = colEdge;
    ctx.shadowBlur = 14;
    const g = ctx.createRadialGradient(-r * 0.3, 0, r * 0.52, -r * 0.25, 0, r * 1.04);
    g.addColorStop(0, 'rgba(255, 255, 255, 0)');
    g.addColorStop(0.55, colEdge);
    g.addColorStop(0.84, colMain);
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(-r * 0.28, 0, r, -1.02, 1.02);
    ctx.arc(-r * 0.48, 0, r * 0.84, 1.02, -1.02, true);
    ctx.closePath();
    ctx.fill();

    // 3. 锋刃高亮雪白弧线
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-r * 0.28, 0, r * 0.97, -0.82, 0.82);
    ctx.stroke();
    ctx.restore();
  }

  /* 2.5D 护体剑阵流转灵环（让环身浮游剑具备仙侠剑阵整体气场，告别零散小光点感） */
  function drawSwordArrayAura(ctx, player, orbDist, evo, combo, t) {
    if (!player) return;
    const ry = orbDist * 0.78;
    ctx.save();
    ctx.translate(player.x, player.y - 4);
    ctx.strokeStyle = evo ? 'rgba(253, 224, 71, 0.26)' : 'rgba(94, 234, 212, 0.18)';
    ctx.lineWidth = evo ? 1.8 : 1.2;
    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = -t * 36;
    ctx.beginPath();
    ctx.ellipse(0, 0, orbDist, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (evo || (combo || 0) >= 20) {
      ctx.strokeStyle = (combo || 0) >= 50 ? 'rgba(251, 113, 133, 0.32)' : 'rgba(253, 224, 71, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 8]);
      ctx.lineDashOffset = t * 28;
      ctx.beginPath();
      ctx.ellipse(0, 0, orbDist * 0.62, ry * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawLightningBolt(ctx, a) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, a.life);
    const pts = [{ x: a.x1, y: a.y1 }];
    const segs = 7;
    for (let i = 1; i < segs; i++) {
      const p = i / segs;
      const jit = Math.sin(i * 19.3 + (a.seed || 0)) * 18;
      pts.push({
        x: a.x1 + (a.x2 - a.x1) * p + jit,
        y: a.y1 + (a.y2 - a.y1) * p + Math.cos(i * 13.7 + (a.seed || 0)) * 8
      });
    }
    pts.push({ x: a.x2, y: a.y2 });
    ctx.strokeStyle = a.evo ? '#e5c16c' : '#52d1a2';
    ctx.lineWidth = 7.2 * a.life; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); pts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)); ctx.stroke();
    ctx.strokeStyle = '#f8f5ea'; ctx.lineWidth = 2.6 * a.life; ctx.stroke();
    if (pts.length > 4) {
      ctx.strokeStyle = a.evo ? '#f8e3a6' : '#a8e6cf'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pts[3].x, pts[3].y); ctx.lineTo(pts[3].x + 24, pts[3].y + 28);
      ctx.moveTo(pts[4].x, pts[4].y); ctx.lineTo(pts[4].x - 22, pts[4].y + 26);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLotusBloom(ctx, l) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.rot);
    ctx.globalAlpha = Math.max(0, Math.min(1, l.life * 1.15));
    const fg = ctx.createRadialGradient(0, 0, l.r * 0.1, 0, 0, l.r);
    fg.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
    fg.addColorStop(0.55, 'rgba(249, 115, 22, 0.24)');
    fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, l.r, 0, Math.PI * 2); ctx.fill();
    for (let k = 0; k < 8; k++) {
      ctx.rotate(Math.PI / 4);
      const pg = ctx.createLinearGradient(l.r * 0.18, 0, l.r, 0);
      pg.addColorStop(0, '#fef08a'); pg.addColorStop(0.5, '#fb923c'); pg.addColorStop(1, '#b91c1c');
      ctx.fillStyle = pg; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(l.r * 0.2, 0);
      ctx.quadraticCurveTo(l.r * 0.62, -l.r * 0.22, l.r * 0.98, 0);
      ctx.quadraticCurveTo(l.r * 0.62, l.r * 0.22, l.r * 0.2, 0);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  /* ==========================================================================
   * 6. 6 大妖魔 + 3 大秘境魔王 Boss（全物种 60fps 独立物理动态 & 受击挤压白闪）
   * ========================================================================== */
  function drawMonsterRig(ctx, e, t, player, biomeId) {
    const actors = global.LingzhuActors;
    if (!actors?.hasEnemy(e, biomeId)) {
      drawLegacyMonsterRig(ctx, e, t, player, biomeId);
      return;
    }
    ctx.save();
    ctx.translate(e.x, e.y);
    drawMonsterGroundEffects(ctx, e, t, e.r);
    ctx.restore();
    actors.drawEnemy(ctx, e, player, biomeId);
    if (e.kind !== 'boss') drawMonsterHealth(ctx, e, e.elite ? -76 : -57);
  }

  function drawLegacyMonsterRig(ctx, e, t, player, biomeId) {
    const dx = player ? (player.x - e.x) : 1;
    // 迟滞死区防抖（±14px 内保持原朝向，彻底杜绝怪物在主角正上/正下方疯狂左右鬼畜闪转！）
    if (e.facingSign == null) e.facingSign = dx < 0 ? -1 : 1;
    else if (dx < -14) e.facingSign = -1;
    else if (dx > 14) e.facingSign = 1;
    const flip = e.facingSign;
    const hitWhite = e.hit > 0.55;
    const seed = (e.id || 0) * 19;
    const r = e.r;

    // 分物种真实动态步态参数（不再千篇一律僵硬左右晃！）
    let bob = 0, wobble = 0, animSx = 1, animSy = 1;
    if (e.kind === 'dasher') {
      // 暗影夜鸦：高频振翅上下拉伸 + 俯冲前倾！
      const flap = t * 18 + seed;
      bob = Math.sin(flap * 0.65) * 6 - 4;
      animSy = 1 + Math.sin(flap) * 0.12;
      animSx = 1 - Math.sin(flap) * 0.06;
      wobble = e.lungeT > 0 ? (flip * 0.24) : (flip * 0.08 + Math.cos(flap * 0.5) * 0.05);
    } else if (e.kind === 'bomber') {
      // 熔核魔蛛：急促弹性蹦跳 + 引爆蓄力剧烈膨胀
      const hop = t * 14.5 + seed;
      bob = -Math.abs(Math.sin(hop)) * 6.5;
      animSx = 1 + Math.cos(hop * 2) * 0.07;
      animSy = 1 - Math.cos(hop * 2) * 0.06;
      wobble = Math.sin(hop) * 0.06;
    } else if (e.kind === 'mage') {
      // 赤煞咒师：平稳悬空漂浮
      bob = Math.sin(t * 4.2 + seed) * 6.5 - 5;
      wobble = Math.sin(t * 2.5 + seed) * 0.035;
    } else if (e.kind === 'tank' || e.kind === 'guardian') {
      // 重甲魔傀 / 金甲宝将：沉重慢步踩踏（蓄力缓升、重踏下压）
      const stomp = (t * 6.2 + seed) % (Math.PI * 2);
      const lift = Math.max(0, Math.sin(stomp));
      bob = -Math.pow(lift, 1.4) * 5.5;
      animSy = lift < 0.1 ? 0.93 : 1.03;
      animSx = lift < 0.1 ? 1.06 : 0.98;
      wobble = Math.cos(stomp) * 0.05;
    } else if (e.kind === 'boss') {
      // 秘境魔王：威压呼吸膨胀 + 蓄力压低冲锋
      const breath = t * 4.5 + seed;
      bob = e.warnT > 0 ? 4 : Math.sin(breath) * -4.5;
      animSx = e.warnT > 0 ? 1.12 : (1 + Math.sin(breath) * 0.035);
      animSy = e.warnT > 0 ? 0.88 : (1 - Math.sin(breath) * 0.03);
      wobble = e.dashing > 0 ? (flip * 0.16) : Math.sin(breath * 0.7) * 0.04;
    } else {
      // 鬼面刀傀：迅捷扑跃步伐 + 前倾追击
      const step = t * 11.5 + seed;
      bob = -Math.abs(Math.sin(step)) * 6;
      animSy = 1 + Math.sin(step * 2) * 0.065;
      animSx = 1 - Math.sin(step * 2) * 0.045;
      wobble = flip * 0.07 + Math.sin(step) * 0.075;
    }

    ctx.save();
    ctx.translate(e.x, e.y);

    // 柔和接地阴影（随腾空高度动态缩放！）
    const airScale = Math.max(0.7, 1 + bob * 0.025);
    const shR = (e.kind === 'boss' ? r * 1.55 : r * 1.42) * airScale;
    const sh = ctx.createRadialGradient(0, r * 0.82, 2, 0, r * 0.82, shR);
    sh.addColorStop(0, 'rgba(2, 6, 16, 0.74)'); sh.addColorStop(1, 'rgba(2, 6, 16, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath(); ctx.ellipse(0, r * 0.82, shR, shR * 0.42, 0, 0, Math.PI * 2); ctx.fill();

    drawMonsterGroundEffects(ctx, e, t, r);

    ctx.translate(0, bob);
    let sx = flip * animSx, sy = animSy;
    if (e.hit > 0) {
      const hPow = e.hit;
      sx *= (1 + 0.18 * hPow);
      sy *= (1 - 0.14 * hPow);
    }
    if (e.kind === 'bomber' && e.fuseT > 0) {
      const bloat = 1 + 0.24 * Math.sin(t * 28);
      sx *= bloat; sy *= bloat;
    }
    ctx.rotate(wobble);
    ctx.scale(sx, sy);

    let key = 'mob_minion';
    let drawSz = 82;
    let footOffset = 20;
    if (e.kind === 'boss') {
      key = biomeId === 'volcano' ? 'boss_volcano' : (biomeId === 'star' ? 'boss_star' : 'boss_mountain');
      drawSz = 160;
      footOffset = 34;
    } else if (e.kind === 'tank') {
      key = 'mob_tank'; drawSz = e.elite ? 108 : 96; footOffset = 24;
    } else if (e.kind === 'guardian') {
      key = 'mob_guardian'; drawSz = e.elite ? 104 : 92; footOffset = 24;
    } else if (e.kind === 'dasher') {
      key = 'mob_dasher'; drawSz = e.elite ? 94 : 82; footOffset = 34;
    } else if (e.kind === 'mage') {
      key = 'mob_mage'; drawSz = e.elite ? 98 : 88; footOffset = 30;
    } else if (e.kind === 'bomber') {
      key = 'mob_bomber'; drawSz = e.elite ? 90 : 78; footOffset = 18;
    } else {
      key = 'mob_minion'; drawSz = e.elite ? 96 : 84; footOffset = 20;
    }

    if (_ready(key)) {
      ctx.drawImage(IMG[key], -drawSz / 2, -drawSz + footOffset, drawSz, drawSz);
      if (hitWhite && TINT[key + '_white']) {
        ctx.globalAlpha = 0.56;
        ctx.drawImage(TINT[key + '_white'], -drawSz / 2, -drawSz + footOffset, drawSz, drawSz);
        ctx.globalAlpha = 1;
      }
      if (e.kind === 'mage' && (e.shootCd || 2) < 0.5) {
        ctx.fillStyle = 'rgba(251, 113, 133, 0.85)';
        ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.arc(drawSz * 0.22, -drawSz * 0.56, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
    } else {
      ctx.fillStyle = e.c1 || '#a78bfa';
      ctx.beginPath(); ctx.arc(0, -10, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    if (e.kind !== 'boss') drawMonsterHealth(ctx, e, -drawSz + footOffset - 8);
  }

  function drawMonsterGroundEffects(ctx, e, t, r) {
    // 咒师脚下漂浮血红法阵
    if (e.kind === 'mage') {
      ctx.save();
      ctx.translate(0, r * 0.72);
      ctx.scale(1, 0.46);
      ctx.rotate(t * 2.2);
      ctx.strokeStyle = (e.shootCd || 2) < 0.55 ? 'rgba(251, 113, 133, 0.88)' : 'rgba(244, 63, 94, 0.42)';
      ctx.lineWidth = 1.8; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
    }

    // 精英金光战环 / 麻痹紫电环
    if (e.elite) {
      ctx.save(); ctx.lineDashOffset = -t * 20;
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.92)'; ctx.lineWidth = 2.2; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.ellipse(0, r * 0.78, r * 1.52, r * 0.65, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
    }
    if (e._slowT > 0) {
      ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(0, 0, r + 10, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }

    // 自爆魔蛛读条红圈预警
    if (e.kind === 'bomber' && e.fuseT > 0) {
      const prog = Math.max(0, Math.min(1, 1 - e.fuseT / 1.1));
      ctx.fillStyle = 'rgba(239, 68, 68, 0.18)'; ctx.beginPath(); ctx.arc(0, 0, 76, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.36)'; ctx.beginPath(); ctx.arc(0, 0, 76 * prog, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 76, 0, Math.PI * 2); ctx.stroke();
    }

    if (e.kind === 'boss') {
      drawBossPhase2Aura(ctx, e, t);
    }

  }

  function drawMonsterHealth(ctx, e, top) {
    if (!(e.elite || e.kind === 'tank' || e.kind === 'guardian') || e.hp >= e.maxHp) return;
    ctx.save();
    ctx.translate(e.x, e.y);
    const width = 40;
    ctx.fillStyle = 'rgba(4,8,18,.85)';
    ctx.fillRect(-width / 2, top, width, 4.5);
    ctx.fillStyle = e.elite ? '#fbbf24' : '#fb7185';
    ctx.fillRect(-width / 2, top, width * Math.max(0, e.hp / e.maxHp), 4.5);
    ctx.restore();
  }

  /* ==========================================================================
   * 7. 电影级 2.5D 光影氛围层（斜射丁达尔体积光柱 + 1.26× 前景视差仙岚云雾 + 动态照明）
   * ========================================================================== */
  function drawLightingPass(ctx, viewW, viewH, cam, player, mapZones, biomeId, t, withSunRays = true) {
    const now = t || 0;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // A. 斜射丁达尔体积神光柱（Volumetric God Rays：大幅提升画面通透度与仙侠史诗感！）
    const rayColor = biomeId === 'volcano'
      ? ['rgba(255, 190, 110, 0.085)', 'rgba(249, 115, 22, 0.03)', 'rgba(249, 115, 22, 0)']
      : (biomeId === 'star'
        ? ['rgba(165, 224, 255, 0.085)', 'rgba(167, 139, 250, 0.035)', 'rgba(125, 211, 252, 0)']
        : ['rgba(254, 249, 195, 0.11)', 'rgba(110, 231, 183, 0.04)', 'rgba(110, 231, 183, 0)']);

    const rayCount = withSunRays ? 3 : 0;
    for (let i = 0; i < rayCount; i++) {
      const rx = ((viewW * (0.28 + i * 0.28) - (cam ? cam.x * 0.18 : 0) + Math.sin(now * 0.45 + i * 1.9) * 28) % (viewW + 240)) - 80;
      const rw = 88 + i * 26;
      const rg = ctx.createLinearGradient(rx + 120, -40, rx - 140, viewH * 0.85);
      rg.addColorStop(0, rayColor[0]);
      rg.addColorStop(0.55, rayColor[1]);
      rg.addColorStop(1, rayColor[2]);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(rx + 90, -30);
      ctx.lineTo(rx + 90 + rw, -30);
      ctx.lineTo(rx - 150 + rw * 1.25, viewH + 20);
      ctx.lineTo(rx - 150, viewH + 20);
      ctx.closePath();
      ctx.fill();
    }

    // B. 主角清透护身仙光
    if (player) {
      const px = player.x - cam.x, py = player.y - cam.y;
      const pg = ctx.createRadialGradient(px, py, 8, px, py, 175);
      if (biomeId === 'volcano') {
        pg.addColorStop(0, 'rgba(254, 215, 170, 0.16)'); pg.addColorStop(1, 'rgba(254, 215, 170, 0)');
      } else if (biomeId === 'star') {
        pg.addColorStop(0, 'rgba(165, 243, 252, 0.18)'); pg.addColorStop(1, 'rgba(165, 243, 252, 0)');
      } else {
        pg.addColorStop(0, 'rgba(134, 255, 224, 0.17)'); pg.addColorStop(1, 'rgba(134, 255, 224, 0)');
      }
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, 175, 0, Math.PI * 2); ctx.fill();
    }

    // C. 场景地标漫反射辉光
    (mapZones || []).forEach(z => {
      const zx = z.x - cam.x, zy = z.y - cam.y;
      if (zx < -150 || zx > viewW + 150 || zy < -150 || zy > viewH + 150) return;
      if (z.kind === 'lava' && z.warnT <= 0) {
        const g = ctx.createRadialGradient(zx, zy, 10, zx, zy, z.r * 2.0);
        g.addColorStop(0, 'rgba(249, 115, 22, 0.28)'); g.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(zx, zy, z.r * 2.0, 0, Math.PI * 2); ctx.fill();
      } else if (z.kind === 'spring') {
        const g = ctx.createRadialGradient(zx, zy, 8, zx, zy, z.r * 1.85);
        g.addColorStop(0, 'rgba(52, 211, 153, 0.22)'); g.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(zx, zy, z.r * 1.85, 0, Math.PI * 2); ctx.fill();
      } else if (z.kind === 'thunder_tower' || z.kind === 'sword_monument') {
        const g = ctx.createRadialGradient(zx, zy, 8, zx, zy, z.r * 1.9);
        g.addColorStop(0, z.kind === 'thunder_tower' ? 'rgba(192, 132, 252, 0.26)' : 'rgba(94, 234, 212, 0.24)');
        g.addColorStop(1, 'rgba(94, 234, 212, 0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(zx, zy, z.r * 1.9, 0, Math.PI * 2); ctx.fill();
      }
    });
    ctx.restore();

    // D. 1.26× 摄像机视差前景流动仙岚云雾（角色移动时产生强烈 3D 空间纵深！）
    ctx.save();
    const mistRgb = biomeId === 'volcano' ? '251, 146, 60' : (biomeId === 'star' ? '147, 197, 253' : '186, 250, 235');
    const mistAlpha = biomeId === 'volcano' ? 0.055 : 0.075;
    for (let c = 0; c < 4; c++) {
      const spanW = viewW + 420;
      const cx = ((((c * 310 + now * (16 + c * 5) - (cam ? cam.x * 0.26 : 0)) % spanW) + spanW) % spanW) - 210;
      const cy = (c % 2 === 0 ? viewH * 0.14 : viewH * 0.86) + Math.sin(now * 0.5 + c * 2) * 20 - (cam ? (cam.y - 190) * 0.16 : 0);
      const rad = 180 + c * 28;
      const cg = ctx.createRadialGradient(cx, cy, 12, cx, cy, rad);
      cg.addColorStop(0, `rgba(${mistRgb}, ${mistAlpha})`);
      cg.addColorStop(1, `rgba(${mistRgb}, 0)`);
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.ellipse(cx, cy, rad * 1.45, rad * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // E. 轻盈通透边缘收光（不再压黑画面，保持全屏明亮高级！）
    ctx.save();
    const vig = ctx.createRadialGradient(viewW / 2, viewH / 2, viewW * 0.42, viewW / 2, viewH / 2, viewW * 0.78);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, biomeId === 'volcano' ? 'rgba(20, 6, 8, 0.24)' : 'rgba(6, 16, 24, 0.2)');
    ctx.fillStyle = vig; ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }

  // 兼容旧离屏精灵缓存契约函数
  const _spriteCache = Object.create(null);
  function _bakeMonster(kind, hitWhite) {
    const key = `${kind}_${hitWhite ? 'w' : 'n'}`;
    if (_spriteCache[key]) return _spriteCache[key];
    const mKey = (kind === 'tank' || kind === 'mage' || kind === 'bomber') ? ('mob_' + kind) : 'mob_minion';
    if (_ready(mKey)) {
      return hitWhite && TINT[mKey + '_white'] ? TINT[mKey + '_white'] : IMG[mKey];
    }
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
    _spriteCache[key] = cv;
    return cv;
  }

  function getMonsterSprite(kind, hitWhite) {
    if (typeof document === 'undefined') return null;
    const mapped = (kind === 'tank' || kind === 'mage' || kind === 'bomber') ? kind : 'imp';
    return _bakeMonster(mapped, !!hitWhite);
  }

  function drawBossPhase2Aura(ctx, e, t) {
    if (!e || e.kind !== 'boss' || e.hp >= e.maxHp * 0.5) return;
    ctx.save();
    const pulse = 0.72 + 0.28 * Math.sin(t * 9);
    const rad = ctx.createRadialGradient(0, -18, 12, 0, -18, e.r + 58);
    rad.addColorStop(0, 'rgba(179, 58, 43, 0.50)');
    rad.addColorStop(0.55, 'rgba(229, 193, 108, 0.24)');
    rad.addColorStop(1, 'rgba(179, 58, 43, 0)');
    ctx.fillStyle = rad; ctx.beginPath(); ctx.arc(0, -18, e.r + 58, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, 14);
    ctx.scale(1, 0.46);
    ctx.rotate(t * 2.2);
    ctx.strokeStyle = `rgba(248, 227, 166, ${pulse})`;
    ctx.lineWidth = 3; ctx.setLineDash([12, 7]);
    ctx.beginPath(); ctx.arc(0, 0, e.r + 38, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawMinimap(ctx, viewW, viewH, player, obstacles, mapZones, enemies, chests, biomeId, portal, stuckSwords) {
    const mw = 152, mh = Math.round(mw * (WORLD_H / WORLD_W));
    const headH = 18;
    const mx = viewW - mw - 12, my = viewH - mh - 48;
    const sx = mw / WORLD_W, sy = mh / WORLD_H;
    const borderCol = biomeId === 'volcano' ? 'rgba(229, 155, 86, 0.54)' : (biomeId === 'star' ? 'rgba(134, 198, 224, 0.54)' : 'rgba(229, 193, 108, 0.48)');
    const mapTitle = biomeId === 'volcano' ? '赤焰罗盘' : (biomeId === 'star' ? '星海罗盘' : '青冥罗盘');

    ctx.save();
    // 顶部罗盘铭牌与图例栏（充足留白避免右缘裁字）
    ctx.fillStyle = 'rgba(7, 17, 20, 0.88)';
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(mx, my - headH, mw, mh + headH, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(229, 193, 108, 0.08)';
    ctx.fillRect(mx + 1, my - headH + 1, mw - 2, headH - 1);
    ctx.font = '700 9.5px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#f4f2ea';
    ctx.textAlign = 'left';
    ctx.fillText(mapTitle, mx + 7, my - 5.5);
    // 图例微标：机关 / 精英（完整显示不截断）
    ctx.fillStyle = '#52d1a2';
    ctx.beginPath(); ctx.arc(mx + mw - 62, my - 8.5, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b4cdc4';
    ctx.fillText('机关', mx + mw - 57, my - 5.5);
    ctx.fillStyle = '#e5c16c';
    ctx.beginPath(); ctx.arc(mx + mw - 30, my - 8.5, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8e3a6';
    ctx.fillText('精英', mx + mw - 25, my - 5.5);

    // 摄像机当前视野框
    if (player) {
      const camX = Math.max(0, Math.min(WORLD_W - viewW, player.x - viewW / 2));
      const camY = Math.max(0, Math.min(WORLD_H - viewH, player.y - viewH / 2));
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(mx + camX * sx, my + camY * sy, viewW * sx, viewH * sy);
    }

    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    (obstacles || []).forEach(ob => {
      ctx.beginPath(); ctx.arc(mx + ob.x * sx, my + ob.y * sy, Math.max(2, ob.r * sx), 0, Math.PI * 2); ctx.fill();
    });
    (mapZones || []).forEach(z => {
      ctx.fillStyle = z.kind === 'lava' ? '#f97316' : (z.kind === 'spring' ? '#34d399' : '#38bdf8');
      ctx.beginPath(); ctx.arc(mx + z.x * sx, my + z.y * sy, 3.0, 0, Math.PI * 2); ctx.fill();
    });
    (stuckSwords || []).forEach(sw => {
      ctx.fillStyle = sw.evo ? 'rgba(253, 224, 71, 0.72)' : 'rgba(94, 234, 212, 0.65)';
      ctx.fillRect(mx + sw.x * sx - 1, my + sw.y * sy - 1, 2, 2);
    });
    (enemies || []).forEach(e => {
      ctx.fillStyle = e.kind === 'boss' ? '#ff2a5f' : (e.bounty ? '#fde047' : (e.elite ? '#fbbf24' : 'rgba(248, 113, 113, 0.68)'));
      ctx.beginPath(); ctx.arc(mx + e.x * sx, my + e.y * sy, e.kind === 'boss' ? 4.2 : (e.bounty ? 3.2 : (e.elite ? 2.4 : 1.6)), 0, Math.PI * 2); ctx.fill();
    });
    (chests || []).forEach(ch => {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(mx + ch.x * sx - 2.5, my + ch.y * sy - 2.5, 5, 5);
    });
    if (portal) {
      ctx.strokeStyle = '#fde047'; ctx.fillStyle = '#a78bfa'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(mx + portal.x * sx, my + portal.y * sy, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (player) {
      ctx.fillStyle = '#2ee6a6'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(mx + player.x * sx, my + player.y * sy, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawBaguaJoystick(ctx, joy, t) {
    if (!joy || !joy.active) return;
    const dx = joy.cx - joy.sx, dy = joy.cy - joy.sy;
    const dist = Math.hypot(dx, dy);
    const deadzone = 14, maxRad = 42;
    const ang = Math.atan2(dy, dx);
    const clampedDist = Math.min(maxRad, dist);
    const kx = joy.sx + (dist > 0.01 ? Math.cos(ang) * clampedDist : 0);
    const ky = joy.sy + (dist > 0.01 ? Math.sin(ang) * clampedDist : 0);
    ctx.save();
    const bg = ctx.createRadialGradient(joy.sx, joy.sy, 6, joy.sx, joy.sy, 48);
    bg.addColorStop(0, 'rgba(12, 28, 34, 0.56)'); bg.addColorStop(1, 'rgba(12, 28, 34, 0.18)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(joy.sx, joy.sy, 48, 0, Math.PI * 2); ctx.fill();
    // 14px 摇杆死区可视化内环（松弛微触不误走位）
    ctx.strokeStyle = dist > deadzone ? 'rgba(110, 231, 183, 0.52)' : 'rgba(226, 232, 240, 0.42)';
    ctx.lineWidth = 1.3; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.arc(joy.sx, joy.sy, deadzone, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.translate(joy.sx, joy.sy); ctx.rotate(t * 1.1);
    ctx.strokeStyle = 'rgba(231, 194, 104, 0.55)'; ctx.lineWidth = 1.6; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    if (dist > deadzone) {
      ctx.save(); ctx.translate(joy.sx, joy.sy); ctx.rotate(ang);
      ctx.fillStyle = 'rgba(52, 211, 153, 0.24)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 44, -0.45, 0.45); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    const knob = ctx.createRadialGradient(kx - 4, ky - 4, 2, kx, ky, 17);
    knob.addColorStop(0, '#ecfdf5'); knob.addColorStop(0.5, dist > deadzone ? '#2ee6a6' : '#94a3b8'); knob.addColorStop(1, '#065f46');
    ctx.fillStyle = knob; ctx.beginPath(); ctx.arc(kx, ky, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = dist > deadzone ? '#fde047' : 'rgba(226,232,240,0.65)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
  }

  function drawPerfHud(ctx, W, perf) {
    if (!perf || !perf.enabled) return;
    ctx.save();
    const bw = 208, bh = 54, bx = W - bw - 12, by = 56;
    ctx.fillStyle = 'rgba(6, 12, 24, 0.86)';
    ctx.strokeStyle = 'rgba(79, 209, 255, 0.48)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill(); ctx.stroke();
    ctx.font = '800 10.5px Consolas, "PingFang SC", "Microsoft YaHei", sans-serif'; ctx.textAlign = 'left';
    ctx.fillStyle = perf.fps >= 50 ? '#2ee6a6' : '#fbbf24';
    ctx.fillText(`FPS ${String(perf.fps).padStart(2, ' ')}  |  DPR ${perf.dpr}x`, bx + 10, by + 17);
    ctx.fillStyle = '#bae6fd';
    ctx.fillText(`妖魔 ${perf.enemies} · 弹幕 ${perf.bullets} · 晶 ${perf.gems}`, bx + 10, by + 33);
    ctx.fillStyle = '#fde68a';
    ctx.fillText(`粒子 ${perf.particles} · 手绘角色`, bx + 10, by + 47);
    ctx.restore();
  }

  function drawSkillMedallion(ctx, skillId, x, y, size) {
    const pos = SKILL_SPRITE_POS[skillId];
    if (!pos || !_ready('ui_skill_icons')) return false;
    const im = IMG.ui_skill_icons;
    const cw = Math.floor(im.naturalWidth / 3);
    const ch = Math.floor(im.naturalHeight / 2);
    ctx.drawImage(im, pos[0] * cw, pos[1] * ch, cw, ch, x, y, size, size);
    return true;
  }

  global.LingzhuArtPack = {
    version: '8.0.0',
    WORLD_W,
    WORLD_H,
    SKILL_ICONS,
    EVO_FORMULAS,
    renderSkillIcon,
    drawSkillMedallion,
    getMapBackdrop,
    drawGroundAtmosphere,
    drawWorldObstacle,
    drawWorldLandmark,
    drawArenaProp,
    drawGoldChest,
    drawRealmPortal,
    drawHeroRig,
    drawOrbTrailRibbon,
    drawFloatingSwordOrb,
    drawFlyingSwordSprite,
    drawStuckSword,
    drawSlashArc,
    drawSwordWave,
    drawSwordArrayAura,
    drawLightningBolt,
    drawLotusBloom,
    drawMonsterRig,
    drawLightingPass,
    drawMinimap,
    getMonsterSprite,
    drawBossPhase2Aura,
    drawBaguaJoystick,
    drawPerfHud
  };
})(window);
