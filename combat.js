/**
 * Real-time 2.5D WuWa-Inspired Combat Engine
 * Upgraded with Projectiles, Hit-Sparks, Combo Rank (D..SS), Boss Rush & Training Mode
 */
window.CombatEngine = (function () {
  let rafId = null;
  let sim = null;
  let keys = {};
  let callbacks = {};

  function t(key) {
    const lang = window.GameState.get().lang;
    return window.GAME_DATA.i18n[lang][key] || key;
  }

  function makeBossState(bossDef, tierScale) {
    return {
      def: bossDef,
      x: 750,
      facing: -1,
      hp: Math.round(bossDef.maxHp * tierScale),
      maxHp: Math.round(bossDef.maxHp * tierScale),
      vibration: bossDef.maxVibration,
      maxVibration: bossDef.maxVibration,
      atk: Math.round(bossDef.atk * tierScale),
      phase: 1,
      overdrive: !!bossDef.overclocked,
      staggeredTimer: 0,
      attackTimer: 1.9,
      windup: null,
      hitFlashTimer: 0,
      burnTimer: 0,
      burnTick: 0,
      burnAtk: 0,
      havocMarkTimer: 0,
      slowTimer: 0,
      lungeTimer: 0
    };
  }

  function start(stageId, opts) {
    stop();
    callbacks = opts || {};
    const mode = callbacks.mode || "normal"; // normal | rush | training
    const save = window.GameState.get();

    let stageDef = window.GAME_DATA.stages.find((s) => s.id === stageId);
    let rushQueue = [];
    if (mode === "rush") {
      rushQueue = [
        window.GAME_DATA.stages[0].boss,
        window.GAME_DATA.stages[2].boss,
        window.GAME_DATA.stages[3].boss
      ];
      stageDef = { id: "boss_rush", boss: rushQueue[0] };
    } else if (mode === "training") {
      stageDef = {
        id: "training",
        boss: {
          name: { mn: "Бэлтгэлийн Гологром", en: "Tacet Training Dummy" },
          title: { mn: "DPS ба Parry Шалгагч", en: "Immortal DPS & Parry Construct" },
          image: "./assets/boss_sentinel.png",
          element: "electro",
          maxHp: 50000,
          maxVibration: 120,
          atk: 65,
          attackInterval: 3.6,
          phases: 1
        }
      };
    }

    const tierScale = stageDef.endless ? 1 + (save.endlessTier - 1) * 0.25 : 1;

    const squad = save.squad.map((id) => {
      const def = window.GameState.getResonatorDef(id);
      const stats = window.GameState.getResonatorStats(id);
      return { id, def, stats, hp: stats.hp, maxHp: stats.hp, energy: 50, skillCd: 0, alive: true };
    });

    const echoDef = window.GameState.getEchoDef(save.equippedEcho);

    sim = {
      mode,
      stageId,
      stageDef,
      rushQueue,
      rushWave: 0,
      running: true,
      ended: false,
      elapsed: 0,
      totalDamage: 0,
      comboCount: 0,
      comboDecayTimer: 0,
      lastTime: performance.now(),
      timeScale: 1,
      timeScaleTimer: 0,
      shake: 0,

      squad,
      activeIdx: 0,
      swapCd: 0,
      concerto: 35,
      stamina: 100,
      maxStamina: 100,
      echoDef,
      echoCd: 0,

      player: {
        x: 240,
        facing: 1,
        comboStep: 0,
        comboResetTimer: 0,
        attackAnimTimer: 0,
        skillAnimTimer: 0,
        ultAnimTimer: 0,
        hitFlashTimer: 0,
        dodgeTimer: 0,
        invulnTimer: 0,
        extremeEvasionCd: 0,
        lungeVx: 0
      },

      buffs: {
        teamShield: 0,
        teamAtkMult: 0,
        teamAtkTimer: 0,
        skillDmgBonus: 0,
        skillDmgTimer: 0,
        libDmgBonus: 0,
        libDmgTimer: 0,
        critBonus: 0,
        critTimer: 0,
        dmgReduce: 0,
        dmgReduceTimer: 0,
        emberCoordinatedTimer: 0,
        emberTickCd: 0,
        voidDetonateTimer: 0,
        voidDetonateAtk: 0
      },

      boss: makeBossState(stageDef.boss, tierScale),

      vfx: {
        slashes: [],
        particles: [],
        rings: [],
        texts: [],
        afterimages: [],
        projectiles: [],
        sparks: []
      },

      bannerTimer: 0,
      bannerData: null
    };

    keys = {};
    bindControls();
    setupArenaElements();
    loop(performance.now());
  }

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    unbindControls();
    sim = null;
  }

  function onKeyDown(e) {
    if (!sim || !sim.running || sim.ended) return;
    const code = e.code;
    keys[code] = true;
    if (code === "KeyJ") { e.preventDefault(); playerBasicAttack(); }
    else if (code === "KeyE") { e.preventDefault(); playerSkill(); }
    else if (code === "KeyR") { e.preventDefault(); playerLiberation(); }
    else if (code === "KeyQ") { e.preventDefault(); playerEcho(); }
    else if (code === "Space" || code === "ShiftLeft" || code === "ShiftRight") { e.preventDefault(); playerDodge(); }
    else if (code === "Digit1") switchSquad(0);
    else if (code === "Digit2") switchSquad(1);
    else if (code === "Digit3") switchSquad(2);
  }

  function onKeyUp(e) { keys[e.code] = false; }
  function bindControls() { window.addEventListener("keydown", onKeyDown); window.addEventListener("keyup", onKeyUp); }
  function unbindControls() { window.removeEventListener("keydown", onKeyDown); window.removeEventListener("keyup", onKeyUp); }
  function activeMember() { return sim.squad[sim.activeIdx]; }

  function setupArenaElements() {
    const pImg = document.getElementById("arena-player-img");
    const bImg = document.getElementById("arena-boss-img");
    const pAura = document.getElementById("arena-player-aura");
    const bAura = document.getElementById("arena-boss-aura");
    const m = activeMember();
    const elColor = window.GAME_DATA.elements[m.def.element].color;
    const bColor = window.GAME_DATA.elements[sim.boss.def.element].color;

    if (pImg) pImg.src = m.def.image;
    if (bImg) bImg.src = sim.boss.def.image;
    if (pAura) pAura.style.setProperty("--aura-color", elColor);
    if (bAura) bAura.style.setProperty("--aura-color", bColor);

    const bName = document.getElementById("boss-hud-name");
    const bTitle = document.getElementById("boss-hud-title");
    const lang = window.GameState.get().lang;
    const waveStr = sim.mode === "rush" ? ` [Wave ${sim.rushWave + 1}/${sim.rushQueue.length}]` : "";
    if (bName) bName.textContent = sim.boss.def.name[lang] + waveStr;
    if (bTitle) bTitle.textContent = sim.boss.def.title[lang];
  }

  function spawnParticles(x, y, color, count = 14, speed = 220) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.9) * speed;
      sim.vfx.particles.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 45,
        size: 2 + Math.random() * 4.5, color, life: 0.35 + Math.random() * 0.35, maxLife: 0.7
      });
    }
  }

  function spawnHitSparks(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      sim.vfx.sparks.push({
        x, y, angle: ang, len: 26 + Math.random() * 42, color, life: 0.16, maxLife: 0.16
      });
    }
  }

  function spawnProjectile(x, y, targetX, color, speed = 1350, size = 10) {
    const dir = targetX >= x ? 1 : -1;
    sim.vfx.projectiles.push({
      x, y, vx: dir * speed, targetX, color, size, life: 0.55
    });
  }

  function spawnSlash(x, y, color, scale = 1, angle = 0) {
    sim.vfx.slashes.push({ x, y, color, scale, angle, life: 0.24, maxLife: 0.24 });
  }

  function spawnRing(x, y, color, maxRadius = 130) {
    sim.vfx.rings.push({ x, y, color, radius: 14, maxRadius, life: 0.36, maxLife: 0.36 });
  }

  function spawnFloatingText(x, y, text, color = "#ffffff", isBig = false) {
    sim.vfx.texts.push({
      x: x + (Math.random() - 0.5) * 44, y: y + (Math.random() - 0.5) * 20,
      vy: isBig ? -72 : -52, text, color, isBig, life: isBig ? 1.05 : 0.8, maxLife: isBig ? 1.05 : 0.8
    });
  }

  function showCalloutBanner(title, subtitle, color, portrait) {
    sim.bannerTimer = 1.35;
    sim.bannerData = { title, subtitle, color, portrait };
  }

  function dealDamageToBoss(mult, staggerAmt, sourceType, elementId) {
    if (!sim || sim.ended) return 0;
    const m = activeMember();
    const elColor = window.GAME_DATA.elements[elementId || m.def.element].color;

    let atk = m.stats.atk * (1 + sim.buffs.teamAtkMult);
    if (sourceType === "skill" && sim.buffs.skillDmgTimer > 0) atk *= 1 + sim.buffs.skillDmgBonus;
    if (sourceType === "liberation" && sim.buffs.libDmgTimer > 0) atk *= 1 + sim.buffs.libDmgBonus;

    const critRate = Math.min(1, m.stats.critRate + (sim.buffs.critTimer > 0 ? sim.buffs.critBonus : 0));
    const isCrit = sourceType === "intro_crit" || Math.random() < critRate;
    let dmg = atk * mult * (0.94 + Math.random() * 0.12);

    if (isCrit) dmg *= m.stats.critDmg;
    if (sim.boss.staggeredTimer > 0) dmg *= 2.0;
    if (sim.boss.havocMarkTimer > 0) dmg *= 1.22;

    dmg = Math.max(12, Math.round(dmg));
    sim.totalDamage += dmg;
    sim.comboCount += 1;
    sim.comboDecayTimer = 4.5;

    sim.boss.hp = Math.max(0, sim.boss.hp - dmg);
    sim.boss.hitFlashTimer = 0.13;
    spawnHitSparks(sim.boss.x, 285, isCrit ? "#ffd86b" : elColor, isCrit ? 11 : 6);

    if (m.id === "nyx" && m.alive) {
      const heal = Math.max(8, Math.round(dmg * 0.05));
      m.hp = Math.min(m.maxHp, m.hp + heal);
    }

    if (sim.buffs.emberCoordinatedTimer > 0 && sim.buffs.emberTickCd <= 0 && sourceType === "basic") {
      sim.buffs.emberTickCd = 0.45;
      const bonus = Math.round(atk * 0.58);
      sim.totalDamage += bonus;
      sim.boss.hp = Math.max(0, sim.boss.hp - bonus);
      spawnFloatingText(sim.boss.x + 22, 235, `🔥 ${bonus}`, "#ff7a45", false);
      spawnParticles(sim.boss.x, 290, "#ff7a45", 10, 180);
    }

    if (sim.boss.staggeredTimer <= 0 && staggerAmt > 0) {
      sim.boss.vibration = Math.max(0, sim.boss.vibration - staggerAmt);
      if (sim.boss.vibration <= 0) {
        sim.boss.staggeredTimer = 5.2;
        sim.boss.windup = null;
        sim.shake = Math.max(sim.shake, 14);
        window.SoundFX.stagger();
        spawnRing(sim.boss.x, 310, "#ffd86b", 200);
        spawnFloatingText(sim.boss.x, 165, t("staggered"), "#ffd86b", true);
      }
    }

    if (isCrit) window.SoundFX.crit();
    spawnFloatingText(sim.boss.x, 205, isCrit ? `CRIT ${dmg}` : `${dmg}`, isCrit ? "#ffd86b" : elColor, isCrit || mult >= 2.5);

    if (sim.boss.phases > 1 && sim.boss.phase === 1 && sim.boss.hp > 0 && sim.boss.hp <= sim.boss.maxHp * 0.55) {
      sim.boss.phase = 2;
      sim.boss.overdrive = true;
      sim.boss.attackInterval *= 0.8;
      sim.shake = 16;
      spawnRing(sim.boss.x, 300, "#ff4769", 240);
      spawnParticles(sim.boss.x, 290, "#ff4769", 30, 320);
      const lang = window.GameState.get().lang;
      showCalloutBanner(lang === "mn" ? "2-Р ҮЕ: ХЭТ ЦЭНЭГЛЭЛТ!" : "PHASE 2: OVERDRIVE!", sim.boss.def.name[lang], "#ff4769", sim.boss.def.image);
    }

    if (sim.boss.hp <= 0) {
      if (sim.mode === "training") {
        sim.boss.hp = sim.boss.maxHp;
      } else if (sim.mode === "rush" && sim.rushWave + 1 < sim.rushQueue.length) {
        sim.rushWave += 1;
        sim.boss = makeBossState(sim.rushQueue[sim.rushWave], 1 + sim.rushWave * 0.15);
        sim.squad.forEach((a) => { if (a.alive) a.hp = Math.min(a.maxHp, a.hp + Math.round(a.maxHp * 0.25)); });
        setupArenaElements();
        const lang = window.GameState.get().lang;
        showCalloutBanner(`WAVE ${sim.rushWave + 1} / ${sim.rushQueue.length}`, sim.boss.def.name[lang], "#ffe29a", sim.boss.def.image);
      } else {
        endCombat(true);
      }
    }
    return dmg;
  }

  function checkParryWindow() {
    if (!sim.boss.windup || sim.boss.windup.type !== "parry" || sim.boss.windup.parried) return false;
    const progress = 1 - sim.boss.windup.timer / sim.boss.windup.maxTimer;
    if (progress >= 0.42 && progress <= 0.96) {
      sim.boss.windup.parried = true;
      sim.boss.windup = null;
      sim.shake = 15;
      sim.timeScale = 0.35;
      sim.timeScaleTimer = 0.25;
      window.SoundFX.parry();
      spawnRing(sim.boss.x, 290, "#ffd86b", 220);
      spawnParticles(sim.boss.x, 290, "#ffd86b", 28, 340);
      spawnFloatingText(sim.boss.x, 155, t("parrySuccess"), "#ffd86b", true);
      dealDamageToBoss(2.4, 36, "parry", activeMember().def.element);
      activeMember().energy = Math.min(100, activeMember().energy + 20);
      sim.concerto = Math.min(100, sim.concerto + 24);
      return true;
    }
    return false;
  }

  function playerBasicAttack() {
    if (!sim || sim.ended) return;
    const m = activeMember();
    if (!m.alive || sim.player.attackAnimTimer > 0.08) return;

    const isRanged = m.id === "seraphina" || m.id === "zephyr" || m.id === "solaris";
    const dist = sim.boss.x - sim.player.x;
    sim.player.facing = dist >= 0 ? 1 : -1;
    const elColor = window.GAME_DATA.elements[m.def.element].color;

    if (!isRanged && Math.abs(dist) > 165) {
      const dashDist = Math.min(360, Math.abs(dist) - 130);
      sim.vfx.afterimages.push({ x: sim.player.x, life: 0.32, color: elColor });
      sim.player.x += Math.sign(dist) * dashDist;
      sim.vfx.afterimages.push({ x: sim.player.x - Math.sign(dist) * 45, life: 0.25, color: elColor });
    } else if (!isRanged && Math.abs(dist) < 420) {
      sim.player.lungeVx = sim.player.facing * 260;
    }

    const step = sim.player.comboStep % 3;
    sim.player.comboStep = (sim.player.comboStep + 1) % 3;
    sim.player.comboResetTimer = 1.4;
    sim.player.attackAnimTimer = 0.32 / m.stats.speed;

    window.SoundFX.slash(step);

    if (isRanged) {
      spawnProjectile(sim.player.x + sim.player.facing * 45, 275, sim.boss.x, elColor, 1550, step === 2 ? 16 : 11);
    }

    const maxRange = isRanged ? 820 : 320;
    if (Math.abs(sim.boss.x - sim.player.x) <= maxRange) {
      checkParryWindow();
      const mult = m.def.skills.basic.mult[step];
      const stagger = step === 2 ? 12 : 6;
      dealDamageToBoss(mult, stagger, "basic");
      m.energy = Math.min(100, m.energy + (isRanged ? 11 : 8));
      sim.concerto = Math.min(100, sim.concerto + (step === 2 ? 16 : 10));

      spawnSlash(sim.boss.x - 20, 275 + (Math.random() - 0.5) * 45, elColor, step === 2 ? 1.85 : 1.35, (Math.random() - 0.5) * 1.4);
      spawnRing(sim.boss.x, 285, elColor, step === 2 ? 145 : 95);
      spawnParticles(sim.boss.x, 280, elColor, step === 2 ? 24 : 14, 260);
      sim.shake = Math.max(sim.shake, step === 2 ? 7 : 3.5);
    } else {
      spawnSlash(sim.player.x + sim.player.facing * 85, 280, elColor, 1.25, 0);
    }
  }

  function playerSkill() {
    if (!sim || sim.ended) return;
    const m = activeMember();
    if (!m.alive || m.skillCd > 0) return;

    const sk = m.def.skills.skill;
    m.skillCd = sk.cooldown;
    sim.player.attackAnimTimer = 0.36;
    sim.player.skillAnimTimer = 0.42;
    window.SoundFX.skill();

    const isRanged = m.id === "seraphina" || m.id === "zephyr" || m.id === "solaris";
    const dist = sim.boss.x - sim.player.x;
    sim.player.facing = dist >= 0 ? 1 : -1;
    if (!isRanged && Math.abs(dist) > 190) {
      sim.player.x += Math.sign(dist) * Math.min(185, Math.abs(dist) - 130);
    }

    const elColor = window.GAME_DATA.elements[m.def.element].color;
    if (isRanged) spawnProjectile(sim.player.x + 30, 280, sim.boss.x, elColor, 1850, 18);
    spawnRing(sim.boss.x, 300, elColor, 175);
    spawnSlash(sim.boss.x, 285, elColor, 1.85, -0.35);
    spawnParticles(sim.boss.x, 290, elColor, 26, 290);
    sim.shake = Math.max(sim.shake, 9);

    checkParryWindow();
    dealDamageToBoss(sk.mult, sk.stagger, "skill");
    m.energy = Math.min(100, m.energy + sk.energyGain);
    sim.concerto = Math.min(100, sim.concerto + sk.concertoGain);

    if (m.id === "kaelen") {
      sim.boss.burnTimer = 5.0;
      sim.boss.burnAtk = m.stats.atk;
    } else if (m.id === "seraphina") {
      sim.squad.forEach((ally) => { if (ally.alive) ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * sk.healPct)); });
      spawnFloatingText(sim.player.x, 220, `+HEAL SQUAD`, "#43f0b6", true);
    } else if (m.id === "solaris") {
      sim.squad.forEach((ally) => { if (ally.alive) ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * sk.healPct)); });
      sim.buffs.teamAtkMult = 0.18;
      sim.buffs.teamAtkTimer = 8.0;
      spawnFloatingText(sim.player.x, 220, `+ATK & HEAL`, "#ffe066", true);
    } else if (m.id === "nyx") {
      sim.boss.havocMarkTimer = 6.0;
    } else if (m.id === "aegis") {
      const addShield = Math.round(m.maxHp * sk.shieldPct);
      sim.buffs.teamShield = Math.min(m.maxHp * 0.6, sim.buffs.teamShield + addShield);
      sim.boss.slowTimer = sk.slowDuration;
      spawnFloatingText(sim.player.x, 220, `+SHIELD ${addShield}`, "#57d1ff", true);
    }
  }

  function playerLiberation() {
    if (!sim || sim.ended) return;
    const m = activeMember();
    if (!m.alive || m.energy < 100) return;

    const lib = m.def.skills.liberation;
    m.energy = 0;
    sim.player.invulnTimer = 1.3;
    sim.player.attackAnimTimer = 0.55;
    sim.player.ultAnimTimer = 0.75;
    sim.shake = 18;
    sim.timeScale = 0.35;
    sim.timeScaleTimer = 0.35;
    window.SoundFX.ultimate();

    const lang = window.GameState.get().lang;
    const elColor = window.GAME_DATA.elements[m.def.element].color;
    showCalloutBanner(lib.name[lang].toUpperCase(), `${m.def.name[lang]} — RESONANCE LIBERATION`, elColor, m.def.image);

    spawnRing(sim.boss.x, 290, elColor, 270);
    spawnSlash(sim.boss.x, 275, elColor, 2.5, 0.25);
    spawnSlash(sim.boss.x, 295, elColor, 2.5, -0.45);
    spawnParticles(sim.boss.x, 280, elColor, 46, 390);

    dealDamageToBoss(lib.mult, lib.stagger, "liberation");
    sim.concerto = Math.min(100, sim.concerto + 35);

    if (m.id === "lyra") {
      sim.buffs.teamAtkMult = lib.teamAtkBuff;
      sim.buffs.teamAtkTimer = 8.0;
    } else if (m.id === "seraphina") {
      sim.buffs.teamShield += Math.round(m.maxHp * lib.shieldPct);
      sim.squad.forEach((a) => { if (a.alive) a.energy = Math.min(100, a.energy + 22); });
    } else if (m.id === "aegis") {
      sim.boss.slowTimer = lib.slowDuration;
    } else if (m.id === "solaris") {
      sim.boss.staggeredTimer = Math.max(sim.boss.staggeredTimer, 2.5);
    }
  }

  function playerEcho() {
    if (!sim || sim.ended || sim.echoCd > 0) return;
    const echo = sim.echoDef;
    if (!echo) return;

    sim.echoCd = echo.cooldown;
    const elColor = window.GAME_DATA.elements[echo.element].color;
    const lang = window.GameState.get().lang;

    window.SoundFX.skill();
    sim.shake = Math.max(sim.shake, 11);
    spawnRing(sim.boss.x, 290, elColor, 200);
    spawnSlash(sim.boss.x, 280, elColor, 1.95, -0.2);
    spawnParticles(sim.boss.x, 285, elColor, 28, 310);
    spawnFloatingText(sim.player.x, 195, `ECHO: ${echo.skillName[lang]}`, elColor, true);

    if (echo.slowDuration) sim.boss.slowTimer = echo.slowDuration;
    dealDamageToBoss(echo.mult, echo.stagger, "echo", echo.element);
  }

  function playerDodge() {
    if (!sim || sim.ended || sim.player.dodgeTimer > 0 || sim.stamina < 24) return;
    sim.stamina -= 24;
    sim.player.dodgeTimer = 0.28;
    sim.player.invulnTimer = 0.45;

    const dir = keys["KeyA"] || keys["ArrowLeft"] ? -1 : keys["KeyD"] || keys["ArrowRight"] ? 1 : -sim.player.facing;
    sim.player.lungeVx = dir * 700;
    const elColor = window.GAME_DATA.elements[activeMember().def.element].color;
    sim.vfx.afterimages.push({ x: sim.player.x, life: 0.35, color: elColor });
    sim.vfx.afterimages.push({ x: sim.player.x + dir * 28, life: 0.25, color: elColor });

    const w = sim.boss.windup;
    if (w && w.timer <= 0.62 && sim.player.extremeEvasionCd <= 0) {
      sim.player.extremeEvasionCd = 1.6;
      sim.timeScale = 0.25;
      sim.timeScaleTimer = 0.85;
      activeMember().energy = Math.min(100, activeMember().energy + 22);
      sim.concerto = Math.min(100, sim.concerto + 22);
      sim.stamina = Math.min(100, sim.stamina + 30);
      window.SoundFX.perfectDodge();
      spawnRing(sim.player.x, 305, "#4ce3ff", 160);
      spawnFloatingText(sim.player.x, 185, t("extremeEvasion"), "#4ce3ff", true);
    } else {
      window.SoundFX.dodge();
    }
  }

  function switchSquad(targetIdx) {
    if (!sim || sim.ended || targetIdx === sim.activeIdx) return;
    const next = sim.squad[targetIdx];
    if (!next || !next.alive) return;
    if (sim.swapCd > 0 && sim.concerto < 100) return;

    const prev = activeMember();
    const hasConcerto = sim.concerto >= 100;

    sim.activeIdx = targetIdx;
    sim.swapCd = 1.25;
    setupArenaElements();
    window.SoundFX.swap();

    if (hasConcerto) {
      sim.concerto = 0;
      const lang = window.GameState.get().lang;
      const elColor = window.GAME_DATA.elements[next.def.element].color;

      if (prev.id === "lyra") { sim.buffs.skillDmgBonus = 0.25; sim.buffs.skillDmgTimer = 10.0; }
      else if (prev.id === "kaelen") { sim.buffs.emberCoordinatedTimer = 8.0; }
      else if (prev.id === "seraphina") { next.energy = Math.min(100, next.energy + 28); sim.buffs.critBonus = 0.15; sim.buffs.critTimer = 10.0; }
      else if (prev.id === "nyx") { sim.buffs.voidDetonateTimer = 2.0; sim.buffs.voidDetonateAtk = prev.stats.atk; }
      else if (prev.id === "aegis") { sim.buffs.dmgReduce = 0.3; sim.buffs.dmgReduceTimer = 10.0; }
      else if (prev.id === "solaris") { sim.buffs.libDmgBonus = 0.32; sim.buffs.libDmgTimer = 10.0; }
      else if (prev.id === "zephyr") { sim.buffs.skillDmgBonus = 0.2; sim.buffs.skillDmgTimer = 10.0; }

      const intro = next.def.skills.intro;
      sim.player.invulnTimer = 0.75;
      sim.player.skillAnimTimer = 0.4;
      sim.player.x = Math.max(110, sim.boss.x - 165);
      sim.shake = 12;

      showCalloutBanner(`${t("introTrigger")} ${intro.name[lang]}`, `${next.def.name[lang]}`, elColor, next.def.image);
      spawnRing(sim.boss.x, 290, elColor, 185);
      spawnSlash(sim.boss.x, 280, elColor, 1.85, 0.3);
      spawnParticles(sim.boss.x, 285, elColor, 26, 300);

      dealDamageToBoss(intro.mult, intro.stagger, next.id === "nyx" ? "intro_crit" : "intro", next.def.element);
      if (intro.healPct) sim.squad.forEach((a) => { if (a.alive) a.hp = Math.min(a.maxHp, a.hp + Math.round(a.maxHp * intro.healPct)); });
      if (intro.shieldPct) sim.buffs.teamShield += Math.round(next.maxHp * intro.shieldPct);
    } else {
      spawnParticles(sim.player.x, 300, window.GAME_DATA.elements[next.def.element].color, 12, 160);
    }
  }

  function applyBossHit(dmgMult) {
    if (sim.player.invulnTimer > 0) return;
    const m = activeMember();
    if (!m.alive) return;

    let dmg = Math.round(sim.boss.atk * dmgMult * (sim.boss.phase === 2 ? 1.2 : 1));
    if (sim.buffs.dmgReduceTimer > 0) dmg = Math.round(dmg * (1 - sim.buffs.dmgReduce));

    window.SoundFX.hitPlayer();
    sim.shake = 12;
    sim.player.hitFlashTimer = 0.2;
    sim.comboCount = Math.max(0, Math.floor(sim.comboCount * 0.5));

    if (sim.buffs.teamShield > 0) {
      const absorbed = Math.min(sim.buffs.teamShield, dmg);
      sim.buffs.teamShield -= absorbed;
      dmg -= absorbed;
    }

    if (dmg > 0) {
      if (sim.mode === "training") {
        m.hp = Math.max(100, m.hp - Math.round(dmg * 0.5));
      } else {
        m.hp = Math.max(0, m.hp - dmg);
      }
      spawnFloatingText(sim.player.x, 215, `-${dmg}`, "#ff4769", true);
    } else {
      spawnFloatingText(sim.player.x, 215, `BLOCKED`, "#57d1ff", false);
    }

    spawnParticles(sim.player.x, 295, "#ff4769", 14, 210);

    if (m.hp <= 0) {
      m.alive = false;
      const aliveIdx = sim.squad.findIndex((s) => s.alive);
      if (aliveIdx === -1) endCombat(false);
      else { sim.activeIdx = aliveIdx; setupArenaElements(); }
    }
  }

  function update(dt) {
    if (!sim || !sim.running || sim.ended) return;
    sim.elapsed += dt;

    if (sim.timeScaleTimer > 0) {
      sim.timeScaleTimer -= dt;
      if (sim.timeScaleTimer <= 0) sim.timeScale = 1;
    }
    const worldDt = dt * sim.timeScale;

    if (sim.shake > 0) sim.shake = Math.max(0, sim.shake - dt * 38);
    if (sim.bannerTimer > 0) sim.bannerTimer = Math.max(0, sim.bannerTimer - dt);
    if (sim.comboDecayTimer > 0) {
      sim.comboDecayTimer -= dt;
      if (sim.comboDecayTimer <= 0) sim.comboCount = 0;
    }

    sim.stamina = Math.min(sim.maxStamina, sim.stamina + 18 * dt);
    sim.swapCd = Math.max(0, sim.swapCd - dt);
    sim.echoCd = Math.max(0, sim.echoCd - dt);
    sim.squad.forEach((m) => { m.skillCd = Math.max(0, m.skillCd - dt); });

    if (sim.buffs.teamAtkTimer > 0) { sim.buffs.teamAtkTimer -= dt; if (sim.buffs.teamAtkTimer <= 0) sim.buffs.teamAtkMult = 0; }
    if (sim.buffs.skillDmgTimer > 0) sim.buffs.skillDmgTimer -= dt;
    if (sim.buffs.libDmgTimer > 0) sim.buffs.libDmgTimer -= dt;
    if (sim.buffs.critTimer > 0) sim.buffs.critTimer -= dt;
    if (sim.buffs.dmgReduceTimer > 0) sim.buffs.dmgReduceTimer -= dt;
    if (sim.buffs.emberCoordinatedTimer > 0) { sim.buffs.emberCoordinatedTimer -= dt; sim.buffs.emberTickCd = Math.max(0, sim.buffs.emberTickCd - dt); }
    if (sim.buffs.voidDetonateTimer > 0) {
      sim.buffs.voidDetonateTimer -= dt;
      if (sim.buffs.voidDetonateTimer <= 0) {
        const dmg = Math.round(sim.buffs.voidDetonateAtk * 2.4);
        sim.totalDamage += dmg;
        sim.boss.hp = Math.max(0, sim.boss.hp - dmg);
        spawnRing(sim.boss.x, 290, "#ff3b7f", 160);
        spawnFloatingText(sim.boss.x, 195, `VOID ${dmg}`, "#ff3b7f", true);
        if (sim.boss.hp <= 0 && sim.mode !== "training") endCombat(true);
      }
    }

    const p = sim.player;
    p.attackAnimTimer = Math.max(0, p.attackAnimTimer - dt);
    p.skillAnimTimer = Math.max(0, p.skillAnimTimer - dt);
    p.ultAnimTimer = Math.max(0, p.ultAnimTimer - dt);
    p.hitFlashTimer = Math.max(0, p.hitFlashTimer - dt);
    p.dodgeTimer = Math.max(0, p.dodgeTimer - dt);
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    p.extremeEvasionCd = Math.max(0, p.extremeEvasionCd - dt);
    p.comboResetTimer -= dt;
    if (p.comboResetTimer <= 0) p.comboStep = 0;

    let moveDir = 0;
    if (keys["KeyA"] || keys["ArrowLeft"]) moveDir -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) moveDir += 1;
    if (moveDir !== 0) { p.facing = moveDir; p.x += moveDir * 310 * activeMember().stats.speed * dt; }
    if (Math.abs(p.lungeVx) > 2) { p.x += p.lungeVx * dt; p.lungeVx *= Math.pow(0.02, dt); }
    else p.lungeVx = 0;
    p.x = Math.max(70, Math.min(910, p.x));

    const b = sim.boss;
    b.hitFlashTimer = Math.max(0, b.hitFlashTimer - dt);
    b.lungeTimer = Math.max(0, b.lungeTimer - worldDt);
    if (b.havocMarkTimer > 0) b.havocMarkTimer -= worldDt;
    if (b.slowTimer > 0) b.slowTimer -= worldDt;
    if (b.burnTimer > 0) {
      b.burnTimer -= worldDt;
      b.burnTick -= worldDt;
      if (b.burnTick <= 0) {
        b.burnTick = 0.8;
        const burnDmg = Math.round(b.burnAtk * 0.45);
        sim.totalDamage += burnDmg;
        b.hp = Math.max(0, b.hp - burnDmg);
        spawnFloatingText(b.x, 225, `🔥 ${burnDmg}`, "#ff6b3d", false);
        if (b.hp <= 0 && sim.mode !== "training") endCombat(true);
      }
    }

    const bossSpeedFactor = b.slowTimer > 0 ? 0.62 : 1.0;
    if (b.staggeredTimer > 0) {
      b.staggeredTimer -= worldDt;
      if (b.staggeredTimer <= 0) b.vibration = b.maxVibration;
    } else if (b.windup) {
      b.windup.timer -= worldDt * bossSpeedFactor;
      if (b.windup.timer <= 0) {
        const w = b.windup;
        b.windup = null;
        b.lungeTimer = 0.25;
        const dist = Math.abs(b.x - p.x);
        const hitRange = w.type === "shockwave" ? 460 : 285;
        spawnRing(b.x, 305, "#ff4769", hitRange * 0.6);
        spawnParticles(b.x - 40, 295, "#ff4769", 20, 260);
        if (dist <= hitRange) applyBossHit(w.dmgMult);
      }
    } else {
      const idealX = Math.min(860, Math.max(460, p.x + 260));
      b.x += (idealX - b.x) * 0.7 * worldDt * bossSpeedFactor;
      b.facing = p.x <= b.x ? -1 : 1;

      b.attackTimer -= worldDt * bossSpeedFactor;
      if (b.attackTimer <= 0) {
        b.attackTimer = b.def.attackInterval * (b.phase === 2 ? 0.85 : 1);
        const roll = Math.random();
        if (roll < 0.36) b.windup = { type: "parry", timer: 1.25, maxTimer: 1.25, dmgMult: 1.25, parried: false };
        else if (b.phase === 2 && roll > 0.7) b.windup = { type: "shockwave", timer: 1.35, maxTimer: 1.35, dmgMult: 1.4, parried: false };
        else b.windup = { type: "cleave", timer: 1.05, maxTimer: 1.05, dmgMult: 1.0, parried: false };
      }
    }

    sim.vfx.particles = sim.vfx.particles.filter((pt) => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt; pt.life -= dt; return pt.life > 0; });
    sim.vfx.slashes = sim.vfx.slashes.filter((s) => { s.life -= dt; return s.life > 0; });
    sim.vfx.rings = sim.vfx.rings.filter((r) => { r.life -= dt; r.radius = r.maxRadius * (1 - r.life / r.maxLife); return r.life > 0; });
    sim.vfx.texts = sim.vfx.texts.filter((tx) => { tx.y += tx.vy * dt; tx.life -= dt; return tx.life > 0; });
    sim.vfx.afterimages = sim.vfx.afterimages.filter((a) => { a.life -= dt; return a.life > 0; });
    sim.vfx.sparks = sim.vfx.sparks.filter((sp) => { sp.life -= dt; return sp.life > 0; });
    sim.vfx.projectiles = sim.vfx.projectiles.filter((pr) => {
      pr.x += pr.vx * dt;
      pr.life -= dt;
      return pr.life > 0 && Math.abs(pr.x - pr.targetX) > 20;
    });
  }

  function render() {
    if (!sim) return;
    const canvas = document.getElementById("combat-canvas");
    const stageEl = document.getElementById("arena-stage");
    if (!canvas || !stageEl) return;

    const rect = stageEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }

    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const sx = rect.width / 1000;
    const sy = rect.height / 420;

    if (sim.shake > 0.3) {
      const dx = (Math.random() - 0.5) * sim.shake;
      const dy = (Math.random() - 0.5) * sim.shake * 0.6;
      stageEl.style.transform = `translate(${dx}px, ${dy}px)`;
    } else {
      stageEl.style.transform = "translate(0, 0)";
    }

    const pWrap = document.getElementById("arena-player-wrap");
    const bWrap = document.getElementById("arena-boss-wrap");
    if (pWrap) {
      const attackShift = sim.player.attackAnimTimer > 0 ? sim.player.facing * 68 : 0;
      pWrap.style.left = `${(sim.player.x + attackShift) / 10}%`;
      pWrap.style.transform = `translate(-50%, 0) scaleX(${sim.player.facing})`;
      pWrap.classList.toggle("is-hit", sim.player.hitFlashTimer > 0);
      pWrap.classList.toggle("is-attacking", sim.player.attackAnimTimer > 0);
      pWrap.classList.toggle("is-skill", sim.player.skillAnimTimer > 0);
      pWrap.classList.toggle("is-ult", sim.player.ultAnimTimer > 0);
      pWrap.classList.toggle("is-dodging", sim.player.dodgeTimer > 0);
    }
    if (bWrap) {
      const bShift = sim.boss.lungeTimer > 0 ? -24 : 0;
      bWrap.style.left = `${(sim.boss.x + bShift) / 10}%`;
      bWrap.classList.toggle("is-hit", sim.boss.hitFlashTimer > 0);
      bWrap.classList.toggle("is-staggered", sim.boss.staggeredTimer > 0);
      bWrap.classList.toggle("is-overdrive", sim.boss.overdrive);
    }

    if (sim.timeScale < 0.8) {
      ctx.fillStyle = "rgba(76, 227, 255, 0.12)";
      ctx.fillRect(0, 0, rect.width, rect.height);
    }

    sim.vfx.afterimages.forEach((a) => {
      const alpha = a.life / 0.35;
      ctx.fillStyle = a.color;
      ctx.globalAlpha = alpha * 0.45;
      ctx.beginPath();
      ctx.ellipse(a.x * sx, 285 * sy, 32 * sx, 74 * sy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    const w = sim.boss.windup;
    if (w) {
      const prog = 1 - w.timer / w.maxTimer;
      const bx = sim.boss.x * sx;
      const by = 295 * sy;
      if (w.type === "parry") {
        ctx.strokeStyle = "#ffd86b";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(bx, by - 45 * sy, Math.max(18, (1 - prog) * 115 * sx), 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 216, 107, 0.18)";
        ctx.beginPath();
        ctx.arc(bx, by - 45 * sy, 34 * sx, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = `700 ${Math.round(15 * sx)}px Orbitron, sans-serif`;
        ctx.fillStyle = "#ffd86b";
        ctx.textAlign = "center";
        ctx.fillText(t("parryHint"), bx, by - 115 * sy);
      } else {
        const range = (w.type === "shockwave" ? 460 : 285) * sx;
        ctx.fillStyle = `rgba(255, 71, 105, ${0.14 + prog * 0.28})`;
        ctx.beginPath();
        ctx.ellipse(bx - (w.type === "shockwave" ? 0 : range * 0.4), 355 * sy, range * 0.55, 34 * sy, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ff4769";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.font = `700 ${Math.round(15 * sx)}px Orbitron, sans-serif`;
        ctx.fillStyle = "#ff6b85";
        ctx.textAlign = "center";
        ctx.fillText(t("dodgeHint"), bx, by - 105 * sy);
      }
    }

    sim.vfx.projectiles.forEach((pr) => {
      ctx.save();
      ctx.fillStyle = pr.color;
      ctx.shadowColor = pr.color;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.ellipse(pr.x * sx, pr.y * sy, pr.size * 2.1 * sx, pr.size * 0.7 * sy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    sim.vfx.sparks.forEach((sp) => {
      const alpha = sp.life / sp.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = sp.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sp.x * sx, sp.y * sy);
      ctx.lineTo((sp.x + Math.cos(sp.angle) * sp.len) * sx, (sp.y + Math.sin(sp.angle) * sp.len) * sy);
      ctx.stroke();
      ctx.restore();
    });

    sim.vfx.rings.forEach((r) => {
      const alpha = r.life / r.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 3.5 * alpha + 1;
      ctx.beginPath();
      ctx.arc(r.x * sx, r.y * sy, r.radius * sx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    sim.vfx.slashes.forEach((s) => {
      const alpha = s.life / s.maxLife;
      ctx.save();
      ctx.translate(s.x * sx, s.y * sy);
      ctx.rotate(s.angle);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 24;
      ctx.lineWidth = 14 * alpha * s.scale;
      ctx.beginPath();
      ctx.arc(0, 0, 88 * s.scale * sx, -1.05, 1.05);
      ctx.stroke();

      // White-hot inner slash core
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 4.5 * alpha * s.scale;
      ctx.beginPath();
      ctx.arc(0, 0, 88 * s.scale * sx, -0.85, 0.85);
      ctx.stroke();
      ctx.restore();
    });

    sim.vfx.particles.forEach((pt) => {
      const alpha = Math.min(1, pt.life / 0.35);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(pt.x * sx, pt.y * sy, pt.size * sx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    sim.vfx.texts.forEach((tx) => {
      const alpha = Math.min(1, tx.life / 0.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${Math.round((tx.isBig ? 24 : 17) * Math.max(0.85, sx))}px Orbitron, Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(7, 9, 15, 0.88)";
      ctx.strokeText(tx.text, tx.x * sx, tx.y * sy);
      ctx.fillStyle = tx.color;
      ctx.fillText(tx.text, tx.x * sx, tx.y * sy);
      ctx.restore();
    });

    ctx.restore();
    syncHud();
  }

  function getComboRank(hits) {
    if (hits >= 30) return "SS";
    if (hits >= 20) return "S";
    if (hits >= 12) return "A";
    if (hits >= 6) return "B";
    if (hits >= 3) return "C";
    return "D";
  }

  function syncHud() {
    if (!sim) return;
    const m = activeMember();
    const b = sim.boss;

    const bHpFill = document.getElementById("boss-hp-fill");
    const bHpText = document.getElementById("boss-hp-text");
    const bVibFill = document.getElementById("boss-vib-fill");
    if (bHpFill) bHpFill.style.width = `${(b.hp / b.maxHp) * 100}%`;
    if (bHpText) bHpText.textContent = `${b.hp.toLocaleString()} / ${b.maxHp.toLocaleString()}`;
    if (bVibFill) bVibFill.style.width = `${b.staggeredTimer > 0 ? 0 : (b.vibration / b.maxVibration) * 100}%`;

    const pHpFill = document.getElementById("player-hp-fill");
    const pShieldFill = document.getElementById("player-shield-fill");
    const pHpText = document.getElementById("player-hp-text");
    const pEnFill = document.getElementById("player-energy-fill");
    const pConFill = document.getElementById("player-concerto-fill");
    const pConText = document.getElementById("player-concerto-text");
    const pStamFill = document.getElementById("player-stamina-fill");

    if (pHpFill) pHpFill.style.width = `${(m.hp / m.maxHp) * 100}%`;
    if (pShieldFill) pShieldFill.style.width = `${Math.min(100, (sim.buffs.teamShield / m.maxHp) * 100)}%`;
    if (pHpText) pHpText.textContent = `${m.hp} / ${m.maxHp}` + (sim.buffs.teamShield > 0 ? ` (+${Math.round(sim.buffs.teamShield)})` : "");
    if (pEnFill) pEnFill.style.width = `${m.energy}%`;
    if (pConFill) pConFill.style.width = `${sim.concerto}%`;
    if (pConText) pConText.textContent = `${Math.round(sim.concerto)}%`;
    if (pStamFill) pStamFill.style.width = `${sim.stamina}%`;

    const btnSkill = document.getElementById("btn-act-skill");
    const btnUlt = document.getElementById("btn-act-ult");
    const btnEcho = document.getElementById("btn-act-echo");
    if (btnSkill) {
      btnSkill.disabled = m.skillCd > 0;
      const cdEl = btnSkill.querySelector(".cd-badge");
      if (cdEl) cdEl.textContent = m.skillCd > 0 ? `${m.skillCd.toFixed(1)}s` : "";
    }
    if (btnUlt) {
      btnUlt.disabled = m.energy < 100;
      btnUlt.classList.toggle("is-ready", m.energy >= 100);
    }
    if (btnEcho) {
      btnEcho.disabled = sim.echoCd > 0;
      const cdEl = btnEcho.querySelector(".cd-badge");
      if (cdEl) cdEl.textContent = sim.echoCd > 0 ? `${sim.echoCd.toFixed(0)}s` : "";
    }

    sim.squad.forEach((ally, idx) => {
      const slot = document.getElementById(`combat-slot-${idx}`);
      if (!slot) return;
      slot.classList.toggle("is-active", idx === sim.activeIdx);
      slot.classList.toggle("is-dead", !ally.alive);
      slot.classList.toggle("concerto-ready", idx !== sim.activeIdx && sim.concerto >= 100 && ally.alive);
      const hpBar = slot.querySelector(".slot-hp-fill");
      if (hpBar) hpBar.style.width = `${(ally.hp / ally.maxHp) * 100}%`;
    });

    const banner = document.getElementById("combat-callout");
    if (banner) {
      if (sim.bannerTimer > 0 && sim.bannerData) {
        banner.classList.add("is-visible");
        banner.style.setProperty("--callout-color", sim.bannerData.color);
        banner.querySelector(".callout-title").textContent = sim.bannerData.title;
        banner.querySelector(".callout-sub").textContent = sim.bannerData.subtitle;
        banner.querySelector(".callout-img").src = sim.bannerData.portrait;
      } else {
        banner.classList.remove("is-visible");
      }
    }

    const comboBox = document.getElementById("combat-combo-box");
    if (comboBox) {
      if (sim.mode === "training") {
        const dps = sim.elapsed > 0.5 ? Math.round(sim.totalDamage / sim.elapsed) : 0;
        comboBox.innerHTML = `<div class="combo-rank">${getComboRank(sim.comboCount)}</div><div class="combo-sub">${sim.comboCount} HITS • DPS ${dps.toLocaleString()}</div>`;
      } else if (sim.comboCount > 0) {
        comboBox.innerHTML = `<div class="combo-rank">${getComboRank(sim.comboCount)}</div><div class="combo-sub">${sim.comboCount} HITS</div>`;
      } else {
        comboBox.innerHTML = "";
      }
    }

    const buffsEl = document.getElementById("combat-buffs");
    if (buffsEl) {
      const chips = [];
      if (sim.buffs.teamShield > 0) chips.push(`🛡 ${Math.round(sim.buffs.teamShield)}`);
      if (sim.buffs.teamAtkTimer > 0) chips.push(`⚔ ATK+ (${sim.buffs.teamAtkTimer.toFixed(0)}s)`);
      if (sim.buffs.skillDmgTimer > 0) chips.push(`✦ Skill+ (${sim.buffs.skillDmgTimer.toFixed(0)}s)`);
      if (sim.buffs.libDmgTimer > 0) chips.push(`❖ Ult+32% (${sim.buffs.libDmgTimer.toFixed(0)}s)`);
      if (sim.buffs.critTimer > 0) chips.push(`★ CRIT+15% (${sim.buffs.critTimer.toFixed(0)}s)`);
      if (sim.buffs.emberCoordinatedTimer > 0) chips.push(`🔥 Ember (${sim.buffs.emberCoordinatedTimer.toFixed(0)}s)`);
      if (sim.buffs.dmgReduceTimer > 0) chips.push(`❄ Ward-30% (${sim.buffs.dmgReduceTimer.toFixed(0)}s)`);
      if (b.burnTimer > 0) chips.push(`🔥 Burn (${b.burnTimer.toFixed(0)}s)`);
      if (b.havocMarkTimer > 0) chips.push(`👁 Havoc+22% (${b.havocMarkTimer.toFixed(0)}s)`);
      if (b.slowTimer > 0) chips.push(`❄ Slow (${b.slowTimer.toFixed(0)}s)`);
      if (b.staggeredTimer > 0) chips.push(`⚡ STAGGER 2x (${b.staggeredTimer.toFixed(1)}s)`);
      buffsEl.innerHTML = chips.map((c) => `<span class="buff-chip">${c}</span>`).join("");
    }
  }

  function endCombat(won) {
    if (!sim || sim.ended) return;
    sim.ended = true;
    sim.running = false;
    if (won) window.SoundFX.victory();
    if (callbacks.onEnd) callbacks.onEnd(won, sim.stageId, sim.mode);
  }

  function loop(now) {
    if (!sim || !sim.running) return;
    const dt = Math.min(0.05, (now - sim.lastTime) / 1000);
    sim.lastTime = now;
    update(dt);
    render();
    if (sim && sim.running) rafId = requestAnimationFrame(loop);
  }

  return {
    start, stop,
    attack: playerBasicAttack,
    skill: playerSkill,
    liberation: playerLiberation,
    echo: playerEcho,
    dodge: playerDodge,
    switchSquad
  };
})();
