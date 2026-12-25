/**
 * Persistent Player State, Dual-Banner Convene, Missions & World Patrol
 */
window.GameState = (function () {
  const SAVE_KEY = "resonance_tide_save_v1";

  function defaultSave() {
    return {
      lang: "mn",
      astrite: 1920,
      credits: 3600,
      potions: 12,
      pity5: 0,
      pity4: 0,
      dailyClaimed: false,
      endlessTier: 1,
      bossRushClears: 0,
      clearedStages: {},
      patrolledRegions: {},
      missionProgress: { m_battle: 0, m_gacha: 0, m_upgrade: 0, m_explore: 0 },
      missionClaimed: {},
      owned: {
        lyra: { level: 1, weaponLv: 1, chain: 0 },
        kaelen: { level: 1, weaponLv: 1, chain: 0 },
        seraphina: { level: 1, weaponLv: 1, chain: 0 }
      },
      squad: ["lyra", "kaelen", "seraphina"],
      unlockedEchoes: ["echo_wisp"],
      equippedEcho: "echo_wisp",
      history: []
    };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      const merged = Object.assign(defaultSave(), parsed);
      merged.missionProgress = Object.assign(defaultSave().missionProgress, parsed.missionProgress || {});
      merged.missionClaimed = parsed.missionClaimed || {};
      merged.patrolledRegions = parsed.patrolledRegions || {};
      return merged;
    } catch (e) {
      return defaultSave();
    }
  }

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function incrementMission(id, amt = 1) {
    state.missionProgress[id] = (state.missionProgress[id] || 0) + amt;
  }

  function claimMission(id) {
    const def = window.GAME_DATA.missions.find((m) => m.id === id);
    if (!def || state.missionClaimed[id]) return false;
    if ((state.missionProgress[id] || 0) < def.target) return false;
    state.missionClaimed[id] = true;
    state.astrite += def.rewardAstrite;
    save();
    return def.rewardAstrite;
  }

  function getResonatorDef(id) {
    return window.GAME_DATA.resonators.find((r) => r.id === id);
  }

  function getEchoDef(id) {
    return window.GAME_DATA.echoes.find((e) => e.id === id) || window.GAME_DATA.echoes[0];
  }

  function getResonatorStats(id) {
    const def = getResonatorDef(id);
    const owned = state.owned[id] || { level: 1, weaponLv: 1, chain: 0 };
    const wpn = window.GAME_DATA.weapons[def.weaponId];
    const echo = getEchoDef(state.equippedEcho);

    const lvBonus = owned.level - 1;
    const wpnAtk = wpn.baseAtk + (owned.weaponLv - 1) * wpn.atkPerLv;

    let hp = def.baseStats.hp + lvBonus * def.growth.hp;
    let atk = def.baseStats.atk + lvBonus * def.growth.atk + wpnAtk;
    let critRate = def.baseStats.critRate + wpn.bonusCrit + (echo ? echo.critRateBonus : 0);
    let critDmg = def.baseStats.critDmg;

    if (owned.chain >= 1) atk *= 1.12;
    if (owned.chain >= 2) critRate += 0.08;
    if (owned.chain >= 3) critDmg += 0.22;
    if (owned.chain >= 4) hp *= 1.16;

    if (echo) atk *= 1 + echo.atkBonusPct;

    return {
      level: owned.level,
      weaponLv: owned.weaponLv,
      chain: owned.chain,
      hp: Math.round(hp),
      atk: Math.round(atk),
      critRate: Math.min(0.95, critRate),
      critDmg: critDmg,
      speed: def.baseStats.speed
    };
  }

  function levelUpResonator(id) {
    const owned = state.owned[id];
    if (!owned) return { ok: false, reason: "not_owned" };
    const potCost = 2 + Math.floor(owned.level * 1.2);
    const credCost = 250 + owned.level * 180;
    if (state.potions < potCost || state.credits < credCost) {
      return { ok: false, reason: "insufficient", potCost, credCost };
    }
    state.potions -= potCost;
    state.credits -= credCost;
    owned.level += 1;
    incrementMission("m_upgrade", 1);
    save();
    return { ok: true, potCost, credCost };
  }

  function upgradeWeapon(id) {
    const owned = state.owned[id];
    if (!owned) return { ok: false, reason: "not_owned" };
    const credCost = 300 + owned.weaponLv * 240;
    if (state.credits < credCost) {
      return { ok: false, reason: "insufficient", credCost };
    }
    state.credits -= credCost;
    owned.weaponLv += 1;
    incrementMission("m_upgrade", 1);
    save();
    return { ok: true, credCost };
  }

  function getLevelCost(id) {
    const owned = state.owned[id] || { level: 1, weaponLv: 1 };
    return {
      potCost: 2 + Math.floor(owned.level * 1.2),
      credCost: 250 + owned.level * 180,
      wpnCredCost: 300 + owned.weaponLv * 240
    };
  }

  function toggleSquadMember(id) {
    if (!state.owned[id]) return false;
    const idx = state.squad.indexOf(id);
    if (idx !== -1) {
      if (state.squad.length <= 1) return false;
      state.squad.splice(idx, 1);
    } else {
      if (state.squad.length >= 3) state.squad.shift();
      state.squad.push(id);
    }
    save();
    return true;
  }

  function equipEcho(echoId) {
    if (!state.unlockedEchoes.includes(echoId)) return false;
    state.equippedEcho = echoId;
    save();
    return true;
  }

  function claimDailySupply() {
    if (state.dailyClaimed) return false;
    state.dailyClaimed = true;
    state.astrite += 800;
    state.potions += 4;
    state.credits += 1000;
    save();
    return true;
  }

  function patrolRegion(regionId) {
    const last = state.patrolledRegions[regionId] || 0;
    const now = Date.now();
    if (now - last < 45000) {
      return { ok: false, waitSec: Math.ceil((45000 - (now - last)) / 1000) };
    }
    state.patrolledRegions[regionId] = now;
    const astrite = 120 + Math.floor(Math.random() * 60);
    const credits = 450 + Math.floor(Math.random() * 250);
    const potions = 2;
    state.astrite += astrite;
    state.credits += credits;
    state.potions += potions;
    incrementMission("m_explore", 1);
    save();
    return { ok: true, astrite, credits, potions };
  }

  function rollSingle(featuredId = "nyx") {
    state.pity5 += 1;
    state.pity4 += 1;

    const rate5 = state.pity5 >= 20 ? 1.0 : state.pity5 >= 14 ? 0.28 : 0.065;
    const rate4 = state.pity4 >= 5 ? 1.0 : 0.24;

    const roll = Math.random();
    if (roll < rate5) {
      state.pity5 = 0;
      state.pity4 = 0;
      const pool5 = window.GAME_DATA.resonators.filter((r) => r.rarity === 5);
      let chosen;
      if (Math.random() < 0.65) {
        chosen = pool5.find((r) => r.id === featuredId) || pool5[0];
      } else {
        chosen = pool5[Math.floor(Math.random() * pool5.length)];
      }
      const isNew = !state.owned[chosen.id];
      if (isNew) {
        state.owned[chosen.id] = { level: 1, weaponLv: 1, chain: 0 };
      } else {
        state.owned[chosen.id].chain += 1;
      }
      return { type: "resonator", rarity: 5, item: chosen, isNew };
    }

    if (roll < rate5 + rate4) {
      state.pity4 = 0;
      const pool4 = window.GAME_DATA.resonators.filter((r) => r.rarity === 4);
      if (Math.random() < 0.78 && pool4.length > 0) {
        const chosen4 = pool4[Math.floor(Math.random() * pool4.length)];
        const isNew = !state.owned[chosen4.id];
        if (isNew) {
          state.owned[chosen4.id] = { level: 1, weaponLv: 1, chain: 0 };
        } else {
          state.owned[chosen4.id].chain += 1;
        }
        return { type: "resonator", rarity: 4, item: chosen4, isNew };
      }
      state.potions += 6;
      state.credits += 1200;
      return {
        type: "supply", rarity: 4,
        name: { mn: "4★ Резонанс Багц", en: "4★ Resonance Supply" },
        desc: { mn: "+6 Бэлдмэл, +1,200 Кредит", en: "+6 Potions, +1,200 Credits" }
      };
    }

    const bonusPot = 2;
    const bonusCred = 450;
    state.potions += bonusPot;
    state.credits += bonusCred;
    return {
      type: "supply", rarity: 3,
      name: { mn: "3★ Эрч Хүчний Талст", en: "3★ Tacet Supply" },
      desc: { mn: `+${bonusPot} Бэлдмэл, +${bonusCred} Кредит`, en: `+${bonusPot} Potions, +${bonusCred} Credits` }
    };
  }

  function convene(count, bannerId = "banner_nyx") {
    const cost = count * 160;
    if (state.astrite < cost) return { ok: false, cost };
    const banner = window.GAME_DATA.banners.find((b) => b.id === bannerId) || window.GAME_DATA.banners[0];
    state.astrite -= cost;
    const results = [];
    for (let i = 0; i < count; i++) {
      results.push(rollSingle(banner.featuredId));
    }
    state.history = results.slice(0, 10).concat(state.history).slice(0, 30);
    incrementMission("m_gacha", 1);
    save();
    return { ok: true, results };
  }

  function recordStageWin(stageId, mode = "normal") {
    incrementMission("m_battle", 1);

    if (mode === "rush") {
      state.bossRushClears += 1;
      const astriteGain = 1600;
      const creditGain = 5000;
      const potionGain = 18;
      state.astrite += astriteGain;
      state.credits += creditGain;
      state.potions += potionGain;
      save();
      return { astrite: astriteGain, credits: creditGain, potions: potionGain, firstClear: true, droppedEcho: null };
    }

    const stage = window.GAME_DATA.stages.find((s) => s.id === stageId);
    if (!stage) return null;

    const prevClears = state.clearedStages[stageId] || 0;
    state.clearedStages[stageId] = prevClears + 1;

    const mult = stage.endless ? 1 + (state.endlessTier - 1) * 0.15 : prevClears === 0 ? 1 : 0.45;
    const astriteGain = Math.round(stage.rewards.astrite * mult);
    const creditGain = Math.round(stage.rewards.credits * mult);
    const potionGain = Math.max(2, Math.round(stage.rewards.potions * mult));

    state.astrite += astriteGain;
    state.credits += creditGain;
    state.potions += potionGain;

    let droppedEcho = null;
    if (stage.rewards.echoDrop && !state.unlockedEchoes.includes(stage.rewards.echoDrop)) {
      state.unlockedEchoes.push(stage.rewards.echoDrop);
      droppedEcho = getEchoDef(stage.rewards.echoDrop);
    }
    if (stage.endless) {
      state.endlessTier += 1;
    }

    save();
    return { astrite: astriteGain, credits: creditGain, potions: potionGain, firstClear: prevClears === 0, droppedEcho };
  }

  function resetSave() {
    state = defaultSave();
    save();
    return state;
  }

  return {
    get: () => state,
    save,
    setLang(lang) { state.lang = lang; save(); },
    getResonatorDef,
    getEchoDef,
    getResonatorStats,
    getLevelCost,
    levelUpResonator,
    upgradeWeapon,
    toggleSquadMember,
    equipEcho,
    claimDailySupply,
    patrolRegion,
    claimMission,
    convene,
    recordStageWin,
    resetSave
  };
})();
