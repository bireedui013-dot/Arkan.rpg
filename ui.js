/**
 * Main UI Controller — Hub, World & Story, Resonators, Dual-Banner Convene, Squad & Combat
 */
(function () {
  let currentTab = "hub";
  let selectedResonatorId = "lyra";
  let selectedRegionId = "reg_1";
  let selectedBannerId = "banner_nyx";
  let lastStageId = "stage_1";
  let lastMode = "normal";
  let activeStory = null; // { region, index }

  function lang() { return window.GameState.get().lang; }
  function t(key) { return window.GAME_DATA.i18n[lang()][key] || key; }

  function showToast(msg) {
    const box = document.getElementById("toast-box");
    const el = document.createElement("div");
    el.className = "toast-msg";
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 2800);
  }

  function updateHeader() {
    const save = window.GameState.get();
    document.getElementById("ui-game-title").textContent = t("gameTitle");
    document.getElementById("ui-game-sub").textContent = t("gameSub");
    document.getElementById("nav-hub").textContent = t("navHub");
    document.getElementById("nav-world").textContent = t("navWorld");
    document.getElementById("nav-world3d").textContent = t("navWorld3d");
    document.getElementById("nav-resonators").textContent = t("navResonators");
    document.getElementById("nav-convene").textContent = t("navConvene");
    document.getElementById("nav-squad").textContent = t("navSquad");

    document.getElementById("res-astrite").textContent = save.astrite.toLocaleString();
    document.getElementById("res-credits").textContent = save.credits.toLocaleString();
    document.getElementById("res-potions").textContent = save.potions.toLocaleString();

    const btnDaily = document.getElementById("btn-daily");
    btnDaily.disabled = save.dailyClaimed;
    btnDaily.textContent = save.dailyClaimed ? t("claimed") : t("claimBonus");

    document.getElementById("btn-lang").textContent = save.lang.toUpperCase();
    document.getElementById("btn-mute").textContent = window.SoundFX.isMuted() ? "🔇" : "🔊";
    document.getElementById("btn-bgm").style.borderColor = window.SoundFX.isBgmEnabled() ? "#43f0b6" : "";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
  }

  function switchTab(tab) {
    if (tab === "world3d") {
      launchWorld3D();
      return;
    }
    currentTab = tab;
    document.querySelectorAll(".nav-btn").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.tab === tab));
    document.querySelectorAll(".view-panel").forEach((panel) => panel.classList.toggle("is-active", panel.id === `view-${tab}`));
    renderAll();
  }

  function launchWorld3D() {
    document.getElementById("top-bar").style.display = "none";
    document.getElementById("main-views").style.display = "none";
    document.getElementById("view-world3d").classList.add("is-active");
    document.getElementById("btn-exit-3d").textContent = `← ${t("retreat")}`;
    window.World3D.start();
  }

  function exitWorld3D() {
    window.World3D.stop();
    document.getElementById("view-world3d").classList.remove("is-active");
    document.getElementById("top-bar").style.display = "flex";
    document.getElementById("main-views").style.display = "block";
    renderAll();
  }

  function renderHub() {
    const save = window.GameState.get();
    const l = lang();
    document.getElementById("hub-stages-title").textContent = l === "mn" ? "ТҮВШИН БА БОСС ТУЛААН" : "STAGES & BOSS CHALLENGES";
    document.getElementById("hub-controls-tip").textContent = t("controlsTip");
    document.getElementById("hub-squad-title").textContent = t("squadTitle");
    document.getElementById("hub-squad-hint").textContent = t("squadHint");
    document.getElementById("hub-echo-title").textContent = t("activeEcho");
    document.getElementById("btn-goto-squad").textContent = l === "mn" ? "Баг засах →" : "Edit Squad →";

    document.getElementById("mode-rush-title").textContent = l === "mn" ? `3 Давалгаа Boss Rush (${save.bossRushClears} ялалт)` : `3-Wave Boss Rush (${save.bossRushClears} clears)`;
    document.getElementById("mode-rush-desc").textContent = l === "mn" ? "3 боссыг дараалан ялж +1,600 ✦ аваарай!" : "Defeat 3 bosses back-to-back for +1,600 Astrite!";
    document.getElementById("mode-train-title").textContent = l === "mn" ? "Бэлтгэлийн Талбар (DPS & Parry)" : "Training Ground (DPS & Parry)";
    document.getElementById("mode-train-desc").textContent = l === "mn" ? "DPS шалгах, Parry болон Concerto давтах горим." : "Practice Parry timing, Concerto swaps, and measure live DPS.";
    document.getElementById("btn-start-training").textContent = l === "mn" ? "Бэлтгэл →" : "Practice →";

    const stagesGrid = document.getElementById("stages-grid");
    stagesGrid.innerHTML = "";
    window.GAME_DATA.stages.forEach((st) => {
      const clears = save.clearedStages[st.id] || 0;
      const elDef = window.GAME_DATA.elements[st.boss.element];
      const card = document.createElement("div");
      card.className = "stage-card";

      const tierNote = st.endless ? ` • Tier ${save.endlessTier}` : "";
      const clearBadge = clears > 0 ? `<span class="el-badge" style="color:#43f0b6">${t("cleared")} (${clears})</span>` : "";

      card.innerHTML = `
        <div class="stage-top">
          <img class="stage-boss-thumb" src="${st.boss.image}" alt="${st.boss.name[l]}" />
          <div class="stage-meta">
            <div class="stage-sub">${st.subtitle[l]}${tierNote}</div>
            <h3>${st.name[l]}</h3>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <span class="el-badge" style="color:${elDef.color}">${elDef.name[l]}</span>
              <span class="muted-text">${t("recLv")} ${st.recLevel}</span>
              ${clearBadge}
            </div>
          </div>
        </div>
        <div class="muted-text"><strong>${st.boss.name[l]}</strong> — ${st.boss.title[l]}</div>
        <div class="stage-rewards">
          <span class="reward-chip">✦ ${st.rewards.astrite}</span>
          <span class="reward-chip">◈ ${st.rewards.credits}</span>
          <span class="reward-chip">⚗ ${st.rewards.potions}</span>
          ${st.rewards.echoDrop ? `<span class="reward-chip" style="color:#ffe29a">👁 Echo Drop</span>` : ""}
        </div>
        <button class="stage-play-btn">${t("playStage")}</button>
      `;
      card.querySelector(".stage-play-btn").addEventListener("click", () => {
        window.SoundFX.click();
        launchCombat(st.id, "normal");
      });
      stagesGrid.appendChild(card);
    });

    const squadBox = document.getElementById("hub-squad-list");
    squadBox.innerHTML = "";
    save.squad.forEach((id, idx) => {
      const def = window.GameState.getResonatorDef(id);
      const stats = window.GameState.getResonatorStats(id);
      const elDef = window.GAME_DATA.elements[def.element];
      const row = document.createElement("div");
      row.className = "squad-mini-row";
      row.innerHTML = `
        <img src="${def.image}" alt="${def.name[l]}" />
        <div style="flex:1;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>[${idx + 1}] ${def.name[l]}</strong>
            <span class="el-badge" style="color:${elDef.color}">${elDef.name[l]}</span>
          </div>
          <div class="muted-text">Lv.${stats.level} • ATK ${stats.atk} • HP ${stats.hp}</div>
        </div>
      `;
      squadBox.appendChild(row);
    });

    const echo = window.GameState.getEchoDef(save.equippedEcho);
    const echoEl = window.GAME_DATA.elements[echo.element];
    document.getElementById("hub-echo-box").innerHTML = `
      <div class="squad-mini-row">
        <div style="width:42px;height:42px;border-radius:10px;display:grid;place-items:center;font-size:20px;background:rgba(255,255,255,0.06);color:${echoEl.color};border:1px solid ${echoEl.color}">👁</div>
        <div>
          <strong>${echo.name[l]} (${echo.rarity}★)</strong>
          <div class="muted-text">${echo.desc[l]}</div>
        </div>
      </div>
    `;

    // Daily Missions
    document.getElementById("hub-missions-title").textContent = l === "mn" ? "Өдрийн Даалгавар" : "Daily Missions";
    const mBox = document.getElementById("hub-missions-box");
    mBox.innerHTML = "";
    window.GAME_DATA.missions.forEach((m) => {
      const prog = Math.min(m.target, save.missionProgress[m.id] || 0);
      const claimed = !!save.missionClaimed[m.id];
      const ready = prog >= m.target && !claimed;
      const row = document.createElement("div");
      row.className = "mission-row";
      row.innerHTML = `
        <div>
          <div>${m.icon} ${m.name[l]}</div>
          <div class="muted-text">${prog} / ${m.target} • +${m.rewardAstrite} ✦</div>
        </div>
        <button class="util-btn ${ready ? "accent-btn" : ""}" ${ready ? "" : "disabled"}>
          ${claimed ? "✓" : ready ? (l === "mn" ? "Авах" : "Claim") : `${prog}/${m.target}`}
        </button>
      `;
      if (ready) {
        row.querySelector("button").addEventListener("click", () => {
          const reward = window.GameState.claimMission(m.id);
          if (reward) {
            window.SoundFX.gachaPurple();
            showToast(`+${reward} ✦!`);
            renderAll();
          }
        });
      }
      mBox.appendChild(row);
    });
  }

  function renderWorld() {
    const save = window.GameState.get();
    const l = lang();
    document.getElementById("world-map-title").textContent = l === "mn" ? "СОЛАРИС-IX — ГАЗРЫН ЗУРАГ БА ЕРТӨНЦ" : "SOLARIS-IX — WORLD MAP & STORY";
    document.getElementById("world-map-hint").textContent = l === "mn" ? "Бүс нутаг дээр дарж түүх унших эсвэл Эргүүл хийнэ үү" : "Select a region to read story, patrol, or challenge Boss";

    const nodesBox = document.getElementById("world-nodes");
    nodesBox.innerHTML = "";
    window.GAME_DATA.worldRegions.forEach((reg, idx) => {
      const st = window.GAME_DATA.stages.find((s) => s.id === reg.stageId);
      const cleared = (save.clearedStages[reg.stageId] || 0) > 0;
      const btn = document.createElement("button");
      btn.className = `map-node ${selectedRegionId === reg.id ? "is-selected" : ""}`;
      btn.style.left = `${reg.x}%`;
      btn.style.top = `${reg.y}%`;
      btn.style.setProperty("--node-color", reg.color);
      btn.innerHTML = `
        <span class="node-pin"></span>
        <span class="node-label">${idx + 1}. ${reg.name[l]} ${cleared ? "✓" : ""}</span>
      `;
      btn.addEventListener("click", () => {
        window.SoundFX.click();
        selectedRegionId = reg.id;
        renderWorld();
      });
      nodesBox.appendChild(btn);
    });

    const reg = window.GAME_DATA.worldRegions.find((r) => r.id === selectedRegionId) || window.GAME_DATA.worldRegions[0];
    const st = window.GAME_DATA.stages.find((s) => s.id === reg.stageId);
    const detail = document.getElementById("world-detail-box");
    detail.innerHTML = `
      <div class="stage-sub">${st.subtitle[l]}</div>
      <h2 style="margin:0;font-family:var(--font-display);">${reg.name[l]}</h2>
      <p class="muted-text" style="font-size:14px;">${reg.lore[l]}</p>
      <div class="squad-mini-row">
        <img src="${st.boss.image}" alt="${st.boss.name[l]}" />
        <div>
          <strong>${l === "mn" ? "Бүсийн Босс:" : "Region Boss:"} ${st.boss.name[l]}</strong>
          <div class="muted-text">${st.boss.title[l]} • HP ${st.boss.maxHp.toLocaleString()}</div>
        </div>
      </div>
      <div class="upgrade-row">
        <button id="btn-world-story" class="gacha-btn secondary">📖 ${l === "mn" ? "Түүх Унших" : "Read Story"}</button>
        <button id="btn-world-patrol" class="gacha-btn secondary">🗺 ${l === "mn" ? "Эргүүл Хийх (+✦)" : "Patrol (+✦)"}</button>
        <button id="btn-world-fight" class="gacha-btn primary">⚔ ${t("playStage")}</button>
      </div>
    `;

    document.getElementById("btn-world-story").addEventListener("click", () => openStoryModal(reg));
    document.getElementById("btn-world-patrol").addEventListener("click", () => {
      const res = window.GameState.patrolRegion(reg.id);
      if (res.ok) {
        window.SoundFX.gachaPurple();
        showToast(l === "mn" ? `Эргүүл амжилттай: +${res.astrite} ✦, +${res.credits} ◈, +${res.potions} ⚗` : `Patrol complete: +${res.astrite} ✦, +${res.credits} ◈`);
        renderAll();
      } else {
        showToast(l === "mn" ? `Энэ бүсэд ${res.waitSec} секундийн дараа дахин эргүүл хийнэ үү.` : `Patrol available again in ${res.waitSec}s.`);
      }
    });
    document.getElementById("btn-world-fight").addEventListener("click", () => {
      window.SoundFX.click();
      launchCombat(reg.stageId, "normal");
    });
  }

  function openStoryModal(region) {
    activeStory = { region, index: 0 };
    renderStoryStep();
    document.getElementById("story-modal").classList.add("is-open");
  }

  function renderStoryStep() {
    if (!activeStory) return;
    const l = lang();
    const { region, index } = activeStory;
    const line = region.story[index];
    const speaker = window.GameState.getResonatorDef(line.speaker);

    document.getElementById("story-region-title").textContent = region.name[l].toUpperCase();
    document.getElementById("story-speaker-img").src = speaker.image;
    document.getElementById("story-speaker-name").textContent = `${speaker.name[l]} — ${speaker.title[l]}`;
    document.getElementById("story-dialogue-text").textContent = line.text[l];

    const isLast = index >= region.story.length - 1;
    document.getElementById("btn-story-next").textContent = isLast
      ? (l === "mn" ? "⚔ Тулаанд Орох" : "⚔ Enter Battle")
      : (l === "mn" ? "Дараагийнх →" : "Next →");
  }

  function renderResonators() {
    const save = window.GameState.get();
    const l = lang();
    const roster = document.getElementById("resonator-roster");
    roster.innerHTML = "";

    window.GAME_DATA.resonators.forEach((r) => {
      const owned = !!save.owned[r.id];
      const stats = owned ? window.GameState.getResonatorStats(r.id) : null;
      const elDef = window.GAME_DATA.elements[r.element];
      const btn = document.createElement("button");
      btn.className = `roster-item ${selectedResonatorId === r.id ? "is-selected" : ""} ${!owned ? "is-locked" : ""}`;
      btn.innerHTML = `
        <img src="${r.image}" alt="${r.name[l]}" />
        <div style="flex:1;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>${r.name[l]}</strong>
            <span style="color:#f5c56b;font-size:12px;">${"★".repeat(r.rarity)}</span>
          </div>
          <div class="muted-text">${elDef.name[l]} • ${owned ? `Lv.${stats.level}` : (l === "mn" ? "Түгжигдсэн" : "Locked")}</div>
        </div>
      `;
      btn.addEventListener("click", () => {
        window.SoundFX.click();
        selectedResonatorId = r.id;
        renderResonators();
      });
      roster.appendChild(btn);
    });

    const def = window.GameState.getResonatorDef(selectedResonatorId);
    const owned = save.owned[def.id];
    const stats = window.GameState.getResonatorStats(def.id);
    const wpn = window.GAME_DATA.weapons[def.weaponId];
    const elDef = window.GAME_DATA.elements[def.element];
    const costs = window.GameState.getLevelCost(def.id);

    const detail = document.getElementById("resonator-detail");
    detail.innerHTML = `
      <div class="detail-grid">
        <div class="detail-art-box">
          <span class="el-badge" style="color:${elDef.color};margin-bottom:8px;">${elDef.name[l]} • ${"★".repeat(def.rarity)}</span>
          <img src="${def.image}" alt="${def.name[l]}" />
          <div style="margin-top:8px;font-weight:700;color:#ffe29a;">${def.role[l]}</div>
        </div>
        <div>
          <h2 style="margin:0 0 4px;font-family:var(--font-display);">${def.name[l]} — ${def.title[l]}</h2>
          <p class="muted-text">${def.bio[l]}</p>

          ${
            owned
              ? `
            <div class="stats-pills">
              <div class="stat-box"><span>Level</span><strong>Lv.${stats.level}</strong></div>
              <div class="stat-box"><span>${t("chain")}</span><strong>S${stats.chain}</strong></div>
              <div class="stat-box"><span>HP</span><strong>${stats.hp}</strong></div>
              <div class="stat-box"><span>ATK</span><strong>${stats.atk}</strong></div>
              <div class="stat-box"><span>CRIT Rate</span><strong>${Math.round(stats.critRate * 100)}%</strong></div>
              <div class="stat-box"><span>CRIT DMG</span><strong>${Math.round(stats.critDmg * 100)}%</strong></div>
            </div>
            <div class="stat-box" style="margin-bottom:10px;">
              <span>⚔ ${wpn.name[l]} (${wpn.rarity}★)</span>
              <strong>Lv.${stats.weaponLv}</strong>
            </div>
            <div class="upgrade-row">
              <button id="btn-lv-up" class="gacha-btn primary">${t("levelUp")} (${costs.potCost} ⚗, ${costs.credCost} ◈)</button>
              <button id="btn-wpn-up" class="gacha-btn secondary">${t("weaponUp")} (${costs.wpnCredCost} ◈)</button>
            </div>
          `
              : `<div class="pity-box" style="color:#ff9bbd;font-weight:700;">🔒 ${t("locked")}</div>`
          }

          <div class="skills-list">
            <div class="skill-card"><strong>[J] ${def.skills.basic.name[l]}</strong>${def.skills.basic.desc[l]}</div>
            <div class="skill-card"><strong>[E] ${def.skills.skill.name[l]}</strong>${def.skills.skill.desc[l]}</div>
            <div class="skill-card"><strong>[R] ${def.skills.liberation.name[l]}</strong>${def.skills.liberation.desc[l]}</div>
            <div class="skill-card"><strong>Intro / Outro</strong>${def.skills.intro.desc[l]}<br/><em style="color:#93a3c7;">Outro: ${def.skills.outro.desc[l]}</em></div>
          </div>
        </div>
      </div>
    `;

    if (owned) {
      document.getElementById("btn-lv-up").addEventListener("click", () => {
        const res = window.GameState.levelUpResonator(def.id);
        if (res.ok) {
          window.SoundFX.gachaPurple();
          showToast(`${def.name[l]} → Lv.${window.GameState.get().owned[def.id].level}!`);
          renderAll();
        } else showToast(l === "mn" ? "Энерги бэлдмэл эсвэл Кредит хүрэлцэхгүй байна!" : "Not enough Potions or Credits!");
      });

      document.getElementById("btn-wpn-up").addEventListener("click", () => {
        const res = window.GameState.upgradeWeapon(def.id);
        if (res.ok) {
          window.SoundFX.swap();
          showToast(`${wpn.name[l]} → Lv.${window.GameState.get().owned[def.id].weaponLv}!`);
          renderAll();
        } else showToast(l === "mn" ? "Кредит хүрэлцэхгүй байна!" : "Not enough Shell Credits!");
      });
    }
  }

  function renderConvene() {
    const save = window.GameState.get();
    const l = lang();

    const tabsBox = document.getElementById("convene-banner-tabs");
    tabsBox.innerHTML = "";
    window.GAME_DATA.banners.forEach((b) => {
      const f = window.GameState.getResonatorDef(b.featuredId);
      const btn = document.createElement("button");
      btn.className = `nav-btn ${selectedBannerId === b.id ? "is-active" : ""}`;
      btn.textContent = `5★ ${f.name[l]}`;
      btn.addEventListener("click", () => {
        window.SoundFX.click();
        selectedBannerId = b.id;
        renderConvene();
      });
      tabsBox.appendChild(btn);
    });

    const banner = window.GAME_DATA.banners.find((b) => b.id === selectedBannerId) || window.GAME_DATA.banners[0];
    const feat = window.GameState.getResonatorDef(banner.featuredId);

    document.getElementById("convene-badge").textContent = banner.badge;
    document.getElementById("convene-featured-img").src = feat.image;
    document.getElementById("convene-banner-title").textContent = banner.title[l];
    document.getElementById("convene-banner-desc").textContent = banner.desc[l];

    document.getElementById("convene-pity-label").textContent = t("pityLabel");
    document.getElementById("convene-pity-val").textContent = `${save.pity5} / 20`;
    document.getElementById("convene-pity-fill").style.width = `${(save.pity5 / 20) * 100}%`;

    document.getElementById("btn-pull-1").textContent = t("pull1");
    document.getElementById("btn-pull-10").textContent = t("pull10");

    const histBox = document.getElementById("convene-history");
    histBox.innerHTML = "";
    save.history.slice(0, 10).forEach((entry) => {
      const chip = document.createElement("span");
      chip.className = `hist-chip r${entry.rarity}`;
      const label = entry.type === "resonator" ? entry.item.name[l] : entry.name[l];
      chip.textContent = `${entry.rarity}★ ${label}`;
      histBox.appendChild(chip);
    });
  }

  function openGachaModal(results) {
    const l = lang();
    const has5 = results.some((r) => r.rarity === 5);
    const has4 = results.some((r) => r.rarity === 4);
    if (has5) window.SoundFX.gachaGold();
    else if (has4) window.SoundFX.gachaPurple();
    else window.SoundFX.click();

    const banner = document.getElementById("gacha-flash-banner");
    banner.textContent = has5 ? (l === "mn" ? "✦ 5★ АЛТАН ЦУУРАЙ ИЛЭРЛЭЭ! ✦" : "✦ 5★ GOLDEN RESONANCE! ✦") : "✦ CONVENED RESULTS ✦";

    const grid = document.getElementById("gacha-results-grid");
    grid.innerHTML = "";
    results.forEach((r, idx) => {
      const card = document.createElement("div");
      card.className = `pull-card rarity-${r.rarity}`;
      card.style.animationDelay = `${idx * 0.05}s`;
      if (r.type === "resonator") {
        const elDef = window.GAME_DATA.elements[r.item.element];
        const tag = r.isNew ? (l === "mn" ? "ШИНЭ ДҮР!" : "NEW!") : "+1 Chain!";
        card.innerHTML = `
          <div style="font-size:11px;font-weight:800;color:#ffe29a;">${"★".repeat(r.rarity)} • ${tag}</div>
          <img src="${r.item.image}" alt="${r.item.name[l]}" />
          <div><strong>${r.item.name[l]}</strong></div>
          <div class="el-badge" style="color:${elDef.color}">${elDef.name[l]}</div>
        `;
      } else {
        card.innerHTML = `
          <div style="font-size:11px;font-weight:800;color:#93a3c7;">${"★".repeat(r.rarity)}</div>
          <div style="font-size:40px;margin:20px 0;">✦</div>
          <div><strong>${r.name[l]}</strong></div>
          <div class="muted-text">${r.desc[l]}</div>
        `;
      }
      grid.appendChild(card);
    });

    document.getElementById("gacha-modal").classList.add("is-open");
    renderAll();
  }

  function renderSquadBuilder() {
    const save = window.GameState.get();
    const l = lang();
    document.getElementById("squad-builder-heading").textContent = l === "mn" ? "Багийн Бүрэлдэхүүн (3 Дүр Сонгох)" : "Squad Formation (Pick up to 3)";
    document.getElementById("squad-builder-sub").textContent = t("squadHint");
    document.getElementById("echo-vault-heading").textContent = l === "mn" ? "Цуурай (Echo) Сонголт" : "Echo Vault ([Q] Skill)";

    const slotsBox = document.getElementById("squad-active-slots");
    slotsBox.innerHTML = "";
    save.squad.forEach((id, idx) => {
      const def = window.GameState.getResonatorDef(id);
      const slot = document.createElement("div");
      slot.className = "squad-slot-card";
      slot.innerHTML = `
        <div style="font-size:11px;color:#f5c56b;font-weight:800;">SLOT [${idx + 1}]</div>
        <img src="${def.image}" alt="${def.name[l]}" />
        <div><strong>${def.name[l]}</strong></div>
        <div class="muted-text">${def.role[l]}</div>
      `;
      slotsBox.appendChild(slot);
    });

    const pickGrid = document.getElementById("squad-pick-grid");
    pickGrid.innerHTML = "";
    window.GAME_DATA.resonators.forEach((r) => {
      const owned = !!save.owned[r.id];
      const inSquad = save.squad.includes(r.id);
      const elDef = window.GAME_DATA.elements[r.element];
      const card = document.createElement("button");
      card.className = `pick-card ${inSquad ? "in-squad" : ""} ${!owned ? "is-locked" : ""}`;
      card.disabled = !owned;
      card.innerHTML = `
        <img src="${r.image}" alt="${r.name[l]}" />
        <div><strong>${r.name[l]}</strong></div>
        <div class="el-badge" style="color:${elDef.color};margin:4px 0;">${elDef.name[l]}</div>
        <div class="muted-text">${inSquad ? (l === "mn" ? "Багт орсон" : "In Squad") : owned ? (l === "mn" ? "Нэмэх" : "Select") : (l === "mn" ? "Түгжээтэй" : "Locked")}</div>
      `;
      card.addEventListener("click", () => {
        window.SoundFX.click();
        window.GameState.toggleSquadMember(r.id);
        renderSquadBuilder();
        renderHub();
      });
      pickGrid.appendChild(card);
    });

    const echoGrid = document.getElementById("echo-vault-grid");
    echoGrid.innerHTML = "";
    window.GAME_DATA.echoes.forEach((ec) => {
      const unlocked = save.unlockedEchoes.includes(ec.id);
      const equipped = save.equippedEcho === ec.id;
      const elDef = window.GAME_DATA.elements[ec.element];
      const card = document.createElement("button");
      card.className = `pick-card ${equipped ? "in-squad" : ""} ${!unlocked ? "is-locked" : ""}`;
      card.disabled = !unlocked;
      card.innerHTML = `
        <div style="font-size:34px;margin:10px 0;color:${elDef.color}">👁</div>
        <div><strong>${ec.name[l]} (${ec.rarity}★)</strong></div>
        <p class="muted-text" style="font-size:11px;">${ec.desc[l]}</p>
        <div style="font-weight:700;color:${equipped ? "#43f0b6" : "#f5c56b"};font-size:12px;">
          ${equipped ? t("equipped") : unlocked ? t("equipEcho") : (l === "mn" ? "Босс ялж авна" : "Boss Drop")}
        </div>
      `;
      card.addEventListener("click", () => {
        window.SoundFX.click();
        window.GameState.equipEcho(ec.id);
        renderSquadBuilder();
        renderHub();
      });
      echoGrid.appendChild(card);
    });
  }

  function launchCombat(stageId, mode = "normal") {
    lastStageId = stageId;
    lastMode = mode;
    const save = window.GameState.get();
    const l = lang();

    document.getElementById("top-bar").style.display = "none";
    document.getElementById("main-views").style.display = "none";
    document.getElementById("combat-result-modal").classList.remove("is-open");
    document.getElementById("view-combat").classList.add("is-active");
    document.getElementById("btn-retreat").textContent = `← ${t("retreat")}`;

    const squadBar = document.getElementById("combat-squad-bar");
    squadBar.innerHTML = "";
    save.squad.forEach((id, idx) => {
      const def = window.GameState.getResonatorDef(id);
      const slot = document.createElement("button");
      slot.id = `combat-slot-${idx}`;
      slot.className = `combat-slot ${idx === 0 ? "is-active" : ""}`;
      slot.innerHTML = `
        <span class="slot-key">[${idx + 1}]</span>
        <img src="${def.image}" alt="${def.name[l]}" />
        <div style="font-size:10px;font-weight:700;">${def.name[l]}</div>
        <div class="slot-hp-track"><div class="slot-hp-fill"></div></div>
      `;
      slot.addEventListener("click", () => window.CombatEngine.switchSquad(idx));
      squadBar.appendChild(slot);
    });

    window.CombatEngine.start(stageId, {
      mode,
      onEnd(won, clearedStageId, endedMode) {
        const modal = document.getElementById("combat-result-modal");
        const titleEl = document.getElementById("result-title");
        const bodyEl = document.getElementById("result-body");
        document.getElementById("btn-result-retry").textContent = t("retry");
        document.getElementById("btn-result-hub").textContent = t("backHub");

        if (won) {
          const rw = window.GameState.recordStageWin(clearedStageId, endedMode);
          titleEl.textContent = t("victory");
          titleEl.style.color = "#ffe29a";
          bodyEl.innerHTML = `
            <div class="stage-rewards" style="justify-content:center;">
              <span class="reward-chip">✦ +${rw.astrite} ${t("astrite")}</span>
              <span class="reward-chip">◈ +${rw.credits} ${t("credits")}</span>
              <span class="reward-chip">⚗ +${rw.potions} ${t("potions")}</span>
            </div>
            ${rw.droppedEcho ? `<div class="pity-box" style="color:#43f0b6;">👁 ${l === "mn" ? "Шинэ Цуурай нээгдлээ:" : "New Echo Unlocked:"} <strong>${rw.droppedEcho.name[l]}</strong>!</div>` : ""}
          `;
        } else {
          titleEl.textContent = t("defeat");
          titleEl.style.color = "#ff4769";
          bodyEl.innerHTML = `<p class="muted-text">${l === "mn" ? "Дүрүүдийн түвшинг ахиулаад эсвэл [Space] товчоор Булталт (Dodge) хийж дахин оролдоорой!" : "Try leveling up your Resonators or using [Space] to Extreme Evade boss telegraphs!"}</p>`;
        }
        modal.classList.add("is-open");
      }
    });
  }

  function exitCombat() {
    window.CombatEngine.stop();
    document.getElementById("combat-result-modal").classList.remove("is-open");
    document.getElementById("view-combat").classList.remove("is-active");
    document.getElementById("top-bar").style.display = "flex";
    document.getElementById("main-views").style.display = "block";
    renderAll();
  }

  function renderAll() {
    updateHeader();
    if (currentTab === "hub") renderHub();
    if (currentTab === "world") renderWorld();
    if (currentTab === "resonators") renderResonators();
    if (currentTab === "convene") renderConvene();
    if (currentTab === "squad") renderSquadBuilder();
  }

  function init() {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.SoundFX.click();
        switchTab(btn.dataset.tab);
      });
    });

    document.getElementById("btn-goto-squad").addEventListener("click", () => {
      window.SoundFX.click();
      switchTab("squad");
    });

    document.getElementById("btn-start-rush").addEventListener("click", () => {
      window.SoundFX.click();
      launchCombat("boss_rush", "rush");
    });

    document.getElementById("btn-start-training").addEventListener("click", () => {
      window.SoundFX.click();
      launchCombat("training", "training");
    });

    document.getElementById("btn-daily").addEventListener("click", () => {
      if (window.GameState.claimDailySupply()) {
        window.SoundFX.gachaPurple();
        showToast(lang() === "mn" ? "+800 Одны Талст, +4 Бэлдмэл авлаа!" : "Claimed +800 Astrite & +4 Potions!");
        renderAll();
      }
    });

    document.getElementById("btn-lang").addEventListener("click", () => {
      window.SoundFX.click();
      window.GameState.setLang(lang() === "mn" ? "en" : "mn");
      renderAll();
    });

    document.getElementById("btn-mute").addEventListener("click", () => {
      window.SoundFX.setMuted(!window.SoundFX.isMuted());
      updateHeader();
    });

    document.getElementById("btn-bgm").addEventListener("click", () => {
      window.SoundFX.init();
      window.SoundFX.toggleBgm();
      updateHeader();
    });

    document.getElementById("btn-pull-1").addEventListener("click", () => {
      const res = window.GameState.convene(1, selectedBannerId);
      if (!res.ok) { showToast(lang() === "mn" ? "Одны Талст (160) хүрэлцэхгүй байна!" : "Not enough Astrite (160 needed)!"); return; }
      openGachaModal(res.results);
    });

    document.getElementById("btn-pull-10").addEventListener("click", () => {
      const res = window.GameState.convene(10, selectedBannerId);
      if (!res.ok) { showToast(lang() === "mn" ? "Одны Талст (1,600) хүрэлцэхгүй байна!" : "Not enough Astrite (1,600 needed)!"); return; }
      openGachaModal(res.results);
    });

    document.getElementById("btn-close-gacha").addEventListener("click", () => {
      window.SoundFX.click();
      document.getElementById("gacha-modal").classList.remove("is-open");
    });

    document.getElementById("btn-close-story").addEventListener("click", () => {
      document.getElementById("story-modal").classList.remove("is-open");
    });

    document.getElementById("btn-story-next").addEventListener("click", () => {
      if (!activeStory) return;
      window.SoundFX.click();
      if (activeStory.index < activeStory.region.story.length - 1) {
        activeStory.index += 1;
        renderStoryStep();
      } else {
        const stId = activeStory.region.stageId;
        document.getElementById("story-modal").classList.remove("is-open");
        launchCombat(stId, "normal");
      }
    });

    document.getElementById("btn-retreat").addEventListener("click", exitCombat);
    document.getElementById("btn-result-hub").addEventListener("click", exitCombat);
    document.getElementById("btn-result-retry").addEventListener("click", () => launchCombat(lastStageId, lastMode));

    document.getElementById("btn-act-attack").addEventListener("click", () => window.CombatEngine.attack());
    document.getElementById("btn-act-skill").addEventListener("click", () => window.CombatEngine.skill());
    document.getElementById("btn-act-ult").addEventListener("click", () => window.CombatEngine.liberation());
    document.getElementById("btn-act-dodge").addEventListener("click", () => window.CombatEngine.dodge());
    document.getElementById("btn-act-echo").addEventListener("click", () => window.CombatEngine.echo());
    document.getElementById("arena-stage").addEventListener("click", () => window.CombatEngine.attack());

    document.getElementById("btn-exit-3d").addEventListener("click", exitWorld3D);
    document.getElementById("input-3d-glb").addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) window.World3D.loadGlbFile(f);
    });
    document.getElementById("btn-3d-attack").addEventListener("click", () => window.World3D.attack());
    document.getElementById("btn-3d-skill").addEventListener("click", () => window.World3D.skill());
    document.getElementById("btn-3d-ult").addEventListener("click", () => window.World3D.ult());
    document.getElementById("btn-3d-dodge").addEventListener("click", () => window.World3D.dodge());
    document.getElementById("btn-3d-jump").addEventListener("click", () => window.World3D.jump());

    renderAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
