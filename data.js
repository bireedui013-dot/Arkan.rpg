/**
 * Resonance: Shattered Tide — Game Data, World Lore, Story & Localization (MN / EN)
 */
window.GAME_DATA = {
  elements: {
    aero: { id: "aero", color: "#43f0b6", glow: "rgba(67, 240, 182, 0.55)", name: { mn: "Салхи", en: "Aero" } },
    fusion: { id: "fusion", color: "#ff6b3d", glow: "rgba(255, 107, 61, 0.55)", name: { mn: "Гал", en: "Fusion" } },
    electro: { id: "electro", color: "#b47bff", glow: "rgba(180, 123, 255, 0.55)", name: { mn: "Аянга", en: "Electro" } },
    havoc: { id: "havoc", color: "#ff3b7f", glow: "rgba(255, 59, 127, 0.55)", name: { mn: "Харанхуй", en: "Havoc" } },
    glacio: { id: "glacio", color: "#57d1ff", glow: "rgba(87, 209, 255, 0.55)", name: { mn: "Мөс", en: "Glacio" } },
    spectro: { id: "spectro", color: "#ffe066", glow: "rgba(255, 224, 102, 0.55)", name: { mn: "Гэрэл", en: "Spectro" } }
  },

  resonators: [
    {
      id: "lyra",
      rarity: 5,
      element: "aero",
      starter: true,
      image: "./assets/hero_lyra.png",
      name: { mn: "Лира", en: "Lyra" },
      title: { mn: "Шуурганы Ир", en: "Blade of the Gale" },
      role: { mn: "Хурдан Довтлогч", en: "Main DPS" },
      bio: {
        mn: "Агаарын долгионыг таслан гайхалтай хурдтайгаар цохилт өгдөг Салхины Резонатор. Зохицлын эрч хүчийг хамгийн хурдан дүүргэдэг.",
        en: "An agile Aero Resonator who slices through acoustic waves at blinding speed and builds Concerto Energy rapidly."
      },
      baseStats: { hp: 1650, atk: 245, critRate: 0.18, critDmg: 1.7, speed: 1.18 },
      growth: { hp: 135, atk: 26 },
      weaponId: "wpn_stormweaver",
      skills: {
        basic: {
          name: { mn: "Салхины Зүсэлт", en: "Gale Slash" },
          desc: { mn: "3 дараалсан хурдан илдний цохилт. 3 дахь цохилт нэмэлт Агаар цацаргана.", en: "3-hit rapid katana combo. Final hit launches a piercing wind crescent." },
          mult: [0.85, 1.0, 1.45]
        },
        skill: {
          name: { mn: "Хуй Салхины Эргүүлэг", en: "Zephyr Vortex" },
          desc: { mn: "Дайсныг хүчтэй салхиар ороон цохиж, өөртөө +20% хурд нэмнэ.", en: "Unleashes a whirling gale strike for high Aero DMG and boosts speed by 20%." },
          cooldown: 4.5, mult: 2.6, stagger: 18, energyGain: 26, concertoGain: 32
        },
        liberation: {
          name: { mn: "Шуурганы Цуурай", en: "Tempest Resonance" },
          desc: { mn: "Тэнгэрийн хар шуурга дуудаж, бүх багийн довтолгооны хүчийг 8 сек +20% нэмэгдүүлнэ.", en: "Summons an emerald tempest dealing massive AoE Aero DMG and boosting squad ATK by +20% for 8s." },
          cost: 100, mult: 5.4, stagger: 32, teamAtkBuff: 0.2
        },
        intro: {
          name: { mn: "Салхины Буулт", en: "Gale Descent" },
          desc: { mn: "Гялсхийх хурдаар орж ирж 280% Салхины хохирол ба Stagger өгнө.", en: "Dashes onto the field dealing 280% Aero DMG and solid Vibration break." },
          mult: 2.8, stagger: 22
        },
        outro: {
          name: { mn: "Тааламжит Салхи", en: "Tailwind Surge" },
          desc: { mn: "Дараагийн Резонаторын Skill хүчийг 10 сек +25% өсгөнө.", en: "Increases the incoming Resonator's Resonance Skill DMG by +25% for 10s." }
        }
      }
    },
    {
      id: "kaelen",
      rarity: 5,
      element: "fusion",
      starter: true,
      image: "./assets/hero_kaelen.png",
      name: { mn: "Кайлен", en: "Kaelen" },
      title: { mn: "Галт Тэргүүлэгч", en: "Pyre Vanguard" },
      role: { mn: "Хуяг Эвдэгч / DPS", en: "Breaker / Burst" },
      bio: {
        mn: "Аварга галт сэлмээрээ дайсны Долгионы хуягийг буталж, Галын шаталт үлдээдэг хүчит дайчин.",
        en: "A vanguard wielding a molten greatsword built to shatter Boss Vibration shields and ignite foes."
      },
      baseStats: { hp: 2050, atk: 260, critRate: 0.14, critDmg: 1.65, speed: 0.96 },
      growth: { hp: 170, atk: 28 },
      weaponId: "wpn_emberfall",
      skills: {
        basic: {
          name: { mn: "Цогт Цавчилт", en: "Ember Cleave" },
          desc: { mn: "Хүнд далайлттай 3 цохилт. Дайсны хуягийг илүү хурдан эвдэнэ.", en: "3-hit heavy greatsword chain dealing bonus Vibration damage." },
          mult: [1.0, 1.2, 1.75]
        },
        skill: {
          name: { mn: "Тамын Цохилт", en: "Inferno Rend" },
          desc: { mn: "Газар дэлсэж дайсныг 5 сек шатаана (DoT) болон их Stagger өгнө.", en: "Shatters the ground with magma, applying Fusion Burn (5s) and heavy Stagger." },
          cooldown: 5.5, mult: 2.9, stagger: 30, energyGain: 24, concertoGain: 30
        },
        liberation: {
          name: { mn: "Нарны Сүйрэл", en: "Solar Cataclysm" },
          desc: { mn: "Галт солир буулгаж асар их Галын тэсрэлт хийн дайсныг тэр дор нь сулруулна.", en: "Brings down a solar meteor dealing colossal Fusion DMG and +42 Stagger." },
          cost: 100, mult: 6.1, stagger: 42
        },
        intro: {
          name: { mn: "Галт Оролт", en: "Blazing Entry" },
          desc: { mn: "Агаараас цохиж 310% Галын хохирол ба 28 Stagger өгнө.", en: "Slams down for 310% Fusion DMG and 28 Stagger." },
          mult: 3.1, stagger: 28
        },
        outro: {
          name: { mn: "Цогт Дэмжлэг", en: "Ember Conduit" },
          desc: { mn: "Дараагийн Резонаторын цохилт бүр нэмэлт Галын дэлбэрэлт үүсгэнэ (8 сек).", en: "For 8s, the incoming Resonator's attacks trigger coordinated Fusion blasts." }
        }
      }
    },
    {
      id: "seraphina",
      rarity: 5,
      element: "electro",
      starter: true,
      image: "./assets/hero_seraphina.png",
      name: { mn: "Серафина", en: "Seraphina" },
      title: { mn: "Аянгын Ид Шидтэн", en: "Volt Weaver" },
      role: { mn: "Эмчлэгч / Энерги", en: "Healer / Support" },
      bio: {
        mn: "Аянга цахилгаанаар алсаас цохиж, багийн бүх гишүүдийг эмчлэн хамгаалалтын бамбай босгодог тактикч.",
        en: "An Electro tactician attacking from range while healing the entire squad and charging team Resonance Energy."
      },
      baseStats: { hp: 1850, atk: 215, critRate: 0.15, critDmg: 1.6, speed: 1.08 },
      growth: { hp: 155, atk: 22 },
      weaponId: "wpn_prismarc",
      skills: {
        basic: {
          name: { mn: "Аянгын Цэнэг", en: "Volt Orb" },
          desc: { mn: "Алсын зайн цахилгаан бөмбөлөг харваж, эрчим хүчийг хурдан сэргээнэ.", en: "Fires homing Electro orbs from range with bonus energy regeneration." },
          mult: [0.8, 0.95, 1.35]
        },
        skill: {
          name: { mn: "Цахилгаан Ариун Хүрээ", en: "Volt Sanctuary" },
          desc: { mn: "Аянга буулгаж, багийн БҮХ дүрийн цусыг 20% нөхнө!", en: "Strikes with lightning and heals ALL squad members for 20% Max HP!" },
          cooldown: 7.0, mult: 2.2, stagger: 16, healPct: 0.2, energyGain: 28, concertoGain: 34
        },
        liberation: {
          name: { mn: "Тэнгэрийн Зарлиг", en: "Thunderous Decree" },
          desc: { mn: "Аянгын шуурга буулгаж 28% бамбай үүсгэн, багийн энерги сэргээнэ.", en: "Calls down a plasma storm, granting a 28% Max HP Shield and squad Energy boost." },
          cost: 100, mult: 4.8, stagger: 26, shieldPct: 0.28
        },
        intro: {
          name: { mn: "Аянгын Гялбаа", en: "Arc Flash" },
          desc: { mn: "Цахилгаан цочрол өгч идэвхтэй багийг 10% эмчилнэ.", en: "Unleashes an Electro pulse and restores 10% HP to the squad." },
          mult: 2.5, stagger: 18, healPct: 0.1
        },
        outro: {
          name: { mn: "Цэнэгжүүлэгч Орон", en: "Conductive Field" },
          desc: { mn: "Дараагийн Резонаторт +28 Energy болон 10 сек +15% CRIT Rate өгнө.", en: "Grants incoming Resonator +28 Resonance Energy and +15% CRIT Rate for 10s." }
        }
      }
    },
    {
      id: "nyx",
      rarity: 5,
      element: "havoc",
      starter: false,
      featured: true,
      image: "./assets/hero_nyx.png",
      name: { mn: "Никс", en: "Nyx" },
      title: { mn: "Харанхуйн Хадуурч", en: "Eclipse Reaper" },
      role: { mn: "Гипер Довтлогч", en: "Hypercarry" },
      bio: {
        mn: "Хар хиртэлтийн хүчээр цохилт бүрээсээ цус сорж, дайсныг хэдэн хэсэг тастдаг нууцлаг 5★ Резонатор.",
        en: "A featured 5★ Havoc Reaper who steals life on hit and tears bosses apart inside an abyssal eclipse."
      },
      baseStats: { hp: 1750, atk: 295, critRate: 0.24, critDmg: 1.85, speed: 1.15 },
      growth: { hp: 145, atk: 31 },
      weaponId: "wpn_eclipse",
      skills: {
        basic: {
          name: { mn: "Хиртэлтийн Хадуур", en: "Eclipse Scythe" },
          desc: { mn: "Өргөн далайцтай хадуур цохилт. Нийт хохирлын 5%-аар өөрийгөө эмчилнэ.", en: "Sweeping scythe slashes that lifesteal 5% of damage dealt." },
          mult: [0.95, 1.15, 1.65]
        },
        skill: {
          name: { mn: "Ангалын Зүсэлт", en: "Abyssal Reap" },
          desc: { mn: "Давхар харанхуйн ирээр цавчиж, дайсанд 6 сек +22% илүү хохирол авах тэмдэг тавина.", en: "Twin void cuts marking the enemy to take +22% more damage for 6s." },
          cooldown: 5.0, mult: 3.15, stagger: 20, energyGain: 26, concertoGain: 32
        },
        liberation: {
          name: { mn: "Сүүлийн Хиртэлт", en: "Eclipse Finale" },
          desc: { mn: "Орон зайг харлуулж асар их Харанхуйн цуврал зүсэлт гүйцэтгэнэ.", en: "Shatters space inside a crimson eclipse for devastating multi-slash Havoc burst." },
          cost: 100, mult: 6.8, stagger: 34
        },
        intro: {
          name: { mn: "Сүүдрийн Алхам", en: "Shadow Step" },
          desc: { mn: "Дайсны ард шилжин гарч баталгаатай CRIT цохилт өгнө.", en: "Teleports behind the target for a guaranteed CRIT Havoc strike." },
          mult: 3.3, stagger: 22
        },
        outro: {
          name: { mn: "Хоосон Цуурай", en: "Void Singularity" },
          desc: { mn: "Талбайд хар нүх үлдээж 2 секундийн дараа нэмэлт дэлбэрэлт хийнэ.", en: "Leaves a void orb that detonates on the enemy after 2 seconds." }
        }
      }
    },
    {
      id: "solaris",
      rarity: 5,
      element: "spectro",
      starter: false,
      featured: true,
      image: "./assets/hero_solaris.svg",
      name: { mn: "Соларис", en: "Solaris" },
      title: { mn: "Оддын Шүүгч", en: "Astral Arbiter" },
      role: { mn: "Гэрлийн Лазер / Бафф", en: "Spectro Sub-DPS" },
      bio: {
        mn: "Алсын зайнаас алтан гэрлийн цацраг харваж, багийн Ультимейт хүчийг эрс өсгөдөг эртний Гэрлийн Резонатор.",
        en: "An ancient Spectro Resonator who fires orbital light beams and amplifies allied Resonance Liberations."
      },
      baseStats: { hp: 1920, atk: 270, critRate: 0.2, critDmg: 1.75, speed: 1.08 },
      growth: { hp: 155, atk: 29 },
      weaponId: "wpn_lumina",
      skills: {
        basic: {
          name: { mn: "Нарны Гэрэл", en: "Photon Bolt" },
          desc: { mn: "Алсын зайн алтан призм туяа харвана.", en: "Fires piercing golden Spectro bolts from afar." },
          mult: [0.9, 1.08, 1.5]
        },
        skill: {
          name: { mn: "Нарны Цацраг", en: "Solar Flare" },
          desc: { mn: "Хүчтэй туяа харваж багийн цусыг 12% нөхөн, 8 сек ATK +18% өсгөнө.", en: "Fires a Spectro beam, healing 12% HP and granting +18% Team ATK for 8s." },
          cooldown: 5.5, mult: 2.85, stagger: 22, healPct: 0.12, energyGain: 26, concertoGain: 34
        },
        liberation: {
          name: { mn: "Оддын Шүүлт", en: "Astral Judgment" },
          desc: { mn: "Тэнгэрээс алтан багана буулгаж дайсныг ихээр сулруулан асар их хохирол өгнө.", en: "Drops a colossal orbital Spectro pillar dealing huge DMG and +40 Stagger." },
          cost: 100, mult: 6.4, stagger: 40
        },
        intro: {
          name: { mn: "Гэгээн Буулт", en: "Luminous Descent" },
          desc: { mn: "Нарны цацрагаар цохиж 300% Гэрлийн хохирол өгнө.", en: "Radiant entry dealing 300% Spectro DMG." },
          mult: 3.0, stagger: 24
        },
        outro: {
          name: { mn: "Гэрлийн Түлхэлт", en: "Astral Overdrive" },
          desc: { mn: "Дараагийн Резонаторын Ультимейт [R] хүчийг +32% нэмэгдүүлнэ (10 сек).", en: "Boosts incoming Resonator's Liberation [R] DMG by +32% for 10s." }
        }
      }
    },
    {
      id: "aegis",
      rarity: 4,
      element: "glacio",
      starter: false,
      image: "./assets/hero_aegis.svg",
      name: { mn: "Эгис", en: "Aegis" },
      title: { mn: "Мөсөн Хамгаалагч", en: "Frost Bastion" },
      role: { mn: "Бамбай / Хянагч", en: "Shield / Control" },
      bio: {
        mn: "Мөсөн жад, болор бамбайгаараа багаа бүрэн хамгаалж, дайсны довтолгооны хурдыг удаашруулдаг хөлөг баатар.",
        en: "A Glacio paladin who fortifies allies with cryo shields while slowing boss attacks."
      },
      baseStats: { hp: 2300, atk: 205, critRate: 0.12, critDmg: 1.55, speed: 0.98 },
      growth: { hp: 195, atk: 21 },
      weaponId: "wpn_cryolance",
      skills: {
        basic: {
          name: { mn: "Мөсөн Жад", en: "Frost Lance" },
          desc: { mn: "Хурц мөсөн жадаар 3 дараалан хатгана.", en: "3-hit crystalline lance thrusts." },
          mult: [0.9, 1.05, 1.45]
        },
        skill: {
          name: { mn: "Мөсөн Цайз", en: "Glacial Bastion" },
          desc: { mn: "Багт 32% Max HP бамбай өгч, дайсны хурдыг 5 сек 35% удаашруулна.", en: "Grants a 32% Max HP Cryo Shield and slows boss attacks by 35% for 5s." },
          cooldown: 6.5, mult: 2.3, stagger: 22, shieldPct: 0.32, slowDuration: 5.0, energyGain: 24, concertoGain: 30
        },
        liberation: {
          name: { mn: "Төгс Тэг", en: "Absolute Zero" },
          desc: { mn: "Аварга мөсөн баганууд дэлбэлж дайсныг хөлдөөн их Stagger өгнө.", en: "Erupts giant frost spires dealing heavy Glacio DMG and +38 Stagger." },
          cost: 100, mult: 4.9, stagger: 38, slowDuration: 6.0
        },
        intro: {
          name: { mn: "Хүйтэн Цохилт", en: "Frost Impact" },
          desc: { mn: "Мөсөн цохилт өгч багт 15% бамбай үүсгэнэ.", en: "Chilling entry strike that grants a 15% Shield." },
          mult: 2.6, stagger: 22, shieldPct: 0.15
        },
        outro: {
          name: { mn: "Болор Хаалт", en: "Crystalline Ward" },
          desc: { mn: "Ирэх Резонаторын авах хохирлыг 10 сек 30% бууруулна.", en: "Reduces damage taken by the incoming Resonator by 30% for 10s." }
        }
      }
    },
    {
      id: "zephyr",
      rarity: 4,
      element: "aero",
      starter: false,
      image: "./assets/hero_zephyr.svg",
      name: { mn: "Зефир", en: "Zephyr" },
      title: { mn: "Хос Буутай Салхи", en: "Gale Gunslinger" },
      role: { mn: "Алсын Мэргэн Бууч", en: "Ranged Breaker" },
      bio: {
        mn: "Хос салхины буугаараа алсаас тасралтгүй галлаж, боссын хуягийг хурдан эвддэг хөнгөн хөдөлгөөнт анчин.",
        en: "A nimble Aero dual-pistol ranger who fires relentless volleys from safe distance."
      },
      baseStats: { hp: 1620, atk: 225, critRate: 0.19, critDmg: 1.68, speed: 1.24 },
      growth: { hp: 130, atk: 24 },
      weaponId: "wpn_gale_pistols",
      skills: {
        basic: {
          name: { mn: "Хос Салхины Сум", en: "Twin Gale Shot" },
          desc: { mn: "Алсын зайнаас хурдан буудаж энерги болон Concerto хурдан цуглуулна.", en: "Rapid ranged gunfire building Concerto and Energy fast." },
          mult: [0.82, 0.96, 1.38]
        },
        skill: {
          name: { mn: "Шуурганы Буудалт", en: "Tempest Barrage" },
          desc: { mn: "Олон сум зэрэг харваж боссын Vibration хуягийг ихээр эвдэнэ.", en: "Unleashes a multi-shot barrage dealing heavy Vibration Stagger." },
          cooldown: 4.8, mult: 2.55, stagger: 28, energyGain: 27, concertoGain: 34
        },
        liberation: {
          name: { mn: "Хуй Салхины Хур", en: "Cyclone Volley" },
          desc: { mn: "Агаарт үсрэн салхины сумны бороо оруулна.", en: "Leaps back and rains a cyclone of Aero bullets." },
          cost: 100, mult: 5.1, stagger: 30
        },
        intro: {
          name: { mn: "Агаарын Буудлага", en: "Aerial Drop" },
          desc: { mn: "Дайсан руу буудаж орж ирнэ (270% Салхи).", en: "Drops in firing for 270% Aero DMG." },
          mult: 2.7, stagger: 20
        },
        outro: {
          name: { mn: "Хурдан Хөдөлгөөн", en: "Gale Momentum" },
          desc: { mn: "Дараагийн дүрийн Skill хүчийг 10 сек +20% өсгөнө.", en: "Boosts incoming Resonator's Skill DMG by +20% for 10s." }
        }
      }
    }
  ],

  weapons: {
    wpn_stormweaver: { id: "wpn_stormweaver", rarity: 4, name: { mn: "Шуурга Нэхэгч", en: "Stormweaver Edge" }, baseAtk: 75, atkPerLv: 11, bonusCrit: 0.06 },
    wpn_emberfall: { id: "wpn_emberfall", rarity: 4, name: { mn: "Цогт Уналт", en: "Emberfall Claymore" }, baseAtk: 88, atkPerLv: 12, bonusCrit: 0.04 },
    wpn_prismarc: { id: "wpn_prismarc", rarity: 4, name: { mn: "Призм Цахилгаан", en: "Prism Arc Rectifier" }, baseAtk: 68, atkPerLv: 10, bonusCrit: 0.05 },
    wpn_eclipse: { id: "wpn_eclipse", rarity: 5, name: { mn: "Цуст Хиртэлтийн Хадуур", en: "Crimson Eclipse Scythe" }, baseAtk: 112, atkPerLv: 15, bonusCrit: 0.1 },
    wpn_lumina: { id: "wpn_lumina", rarity: 5, name: { mn: "Гэрлийн Тулгуур", en: "Astral Lumina Staff" }, baseAtk: 106, atkPerLv: 14, bonusCrit: 0.08 },
    wpn_cryolance: { id: "wpn_cryolance", rarity: 4, name: { mn: "Мөсөн Тулгуур", en: "Cryo Bastion Lance" }, baseAtk: 70, atkPerLv: 10, bonusCrit: 0.03 },
    wpn_gale_pistols: { id: "wpn_gale_pistols", rarity: 4, name: { mn: "Салхины Хос Буу", en: "Gale Twin-Pistols" }, baseAtk: 74, atkPerLv: 11, bonusCrit: 0.07 }
  },

  echoes: [
    {
      id: "echo_wisp", rarity: 3, element: "aero", atkBonusPct: 0.08, critRateBonus: 0.03,
      name: { mn: "Салхины Цуурай", en: "Aero Resonance Wisp" },
      skillName: { mn: "Салхины Түрлэг", en: "Wind Surge" },
      desc: { mn: "Багийн довтолгоо +8%. [Q] 220% хохирол өгнө.", en: "+8% ATK. Active [Q]: 220% Aero DMG." },
      mult: 2.2, stagger: 16, cooldown: 10
    },
    {
      id: "echo_sentinel", rarity: 4, element: "fusion", atkBonusPct: 0.14, critRateBonus: 0.05,
      name: { mn: "Галт Харуулын Цөм", en: "Inferno Sentinel Core" },
      skillName: { mn: "Магма Дэлсэлт", en: "Molten Slam" },
      desc: { mn: "ATK +14%, CRIT +5%. [Q] 320% Галын хохирол ба 30 Stagger.", en: "+14% ATK, +5% CRIT. [Q]: 320% Fusion DMG + 30 Stagger." },
      mult: 3.2, stagger: 30, cooldown: 11
    },
    {
      id: "echo_leviathan", rarity: 5, element: "glacio", atkBonusPct: 0.18, critRateBonus: 0.08,
      name: { mn: "Мөсөн Хаан Лууны Цуурай", en: "Glacio Leviathan Echo" },
      skillName: { mn: "Мөсөн Дэлбэрэлт", en: "Glacial Eruption" },
      desc: { mn: "ATK +18%, CRIT +8%. [Q] 380% Мөсний хохирол + Босс 5 сек удааширна.", en: "+18% ATK, +8% CRIT. [Q]: 380% Glacio DMG + Slows Boss 5s." },
      mult: 3.8, stagger: 32, slowDuration: 5.0, cooldown: 11
    },
    {
      id: "echo_archon", rarity: 5, element: "electro", atkBonusPct: 0.21, critRateBonus: 0.09,
      name: { mn: "Шуурганы Архонт Цуурай", en: "Tempest Archon Echo" },
      skillName: { mn: "Тэнгэрийн Аянга", en: "Orbital Thunder" },
      desc: { mn: "ATK +21%, CRIT +9%. [Q] 430% Аянгын хохирол + 36 Stagger.", en: "+21% ATK, +9% CRIT. [Q]: 430% Electro DMG + 36 Stagger." },
      mult: 4.3, stagger: 36, cooldown: 12
    },
    {
      id: "echo_sovereign", rarity: 5, element: "havoc", atkBonusPct: 0.24, critRateBonus: 0.1,
      name: { mn: "Хаант Лууны Цуурай", en: "Crownless Sovereign Echo" },
      skillName: { mn: "Тивийн Цуурайт Цавчилт", en: "Sovereign Phantom" },
      desc: { mn: "ATK +24%, CRIT +10%. [Q] 470% Харанхуйн хохирол + 40 Stagger!", en: "+24% ATK, +10% CRIT. [Q]: 470% Havoc DMG + 40 Stagger!" },
      mult: 4.7, stagger: 40, cooldown: 12
    }
  ],

  stages: [
    {
      id: "stage_1", order: 1, recLevel: 1,
      name: { mn: "Хэлтэрхий Харуул", en: "Shattered Outpost" },
      subtitle: { mn: "I Бүлэг — Эхний Сэрэлт", en: "Act I — First Resonance" },
      boss: {
        name: { mn: "Галт Харуул", en: "Inferno Sentinel" },
        title: { mn: "Tacet Хамгаалагч", en: "Obsidian Tacet Guardian" },
        image: "./assets/boss_sentinel.png", element: "fusion",
        maxHp: 4600, maxVibration: 100, atk: 165, attackInterval: 3.3, phases: 1
      },
      rewards: { astrite: 640, credits: 1400, potions: 6, echoDrop: "echo_sentinel" }
    },
    {
      id: "stage_2", order: 2, recLevel: 4,
      name: { mn: "Цуурайт Балгас", en: "Wuthering Ruins" },
      subtitle: { mn: "II Бүлэг — Сүүдрийн Титэм", en: "Act II — Crownless Echo" },
      boss: {
        name: { mn: "Титэмгүй Хаан", en: "Crownless Sovereign" },
        title: { mn: "Ангалын Сүүдэр Луу", en: "Abyssal Dragon Colossus" },
        image: "./assets/boss_sovereign.svg", element: "havoc",
        maxHp: 8500, maxVibration: 135, atk: 230, attackInterval: 2.85, phases: 2
      },
      rewards: { astrite: 800, credits: 2400, potions: 10, echoDrop: "echo_sovereign" }
    },
    {
      id: "stage_3_frost", order: 3, recLevel: 6,
      name: { mn: "Мөсөн Цөл", en: "Frostspire Citadel" },
      subtitle: { mn: "III Бүлэг — Хөлдүү Хагарал", en: "Act III — Frozen Rift" },
      boss: {
        name: { mn: "Мөсөн Хаан Луу", en: "Glacio Leviathan" },
        title: { mn: "Хүйтэн Болор Мангас", en: "Crystalline Frost Wyrm" },
        image: "./assets/boss_leviathan.svg", element: "glacio",
        maxHp: 11200, maxVibration: 150, atk: 265, attackInterval: 2.65, phases: 2
      },
      rewards: { astrite: 960, credits: 3200, potions: 12, echoDrop: "echo_leviathan" }
    },
    {
      id: "stage_4_spire", order: 4, recLevel: 8,
      name: { mn: "Аянгат Цамхаг", en: "Tempest Spire" },
      subtitle: { mn: "IV Бүлэг — Тэнгэрийн Цахилгаан", en: "Act IV — Skyborne Storm" },
      boss: {
        name: { mn: "Шуурганы Архонт", en: "Tempest Archon" },
        title: { mn: "6 Жигүүрт Аянга", en: "Six-Winged Electro Seraph" },
        image: "./assets/boss_archon.svg", element: "electro",
        maxHp: 13800, maxVibration: 165, atk: 295, attackInterval: 2.4, phases: 2, overclocked: true
      },
      rewards: { astrite: 1120, credits: 3800, potions: 15, echoDrop: "echo_archon" }
    },
    {
      id: "stage_3", order: 5, recLevel: 10,
      name: { mn: "Тасет Сүйрэл", en: "Tacet Convergence" },
      subtitle: { mn: "V Бүлэг — Сүүлчийн Сэрэлт", en: "Act V — Final Convergence" },
      boss: {
        name: { mn: "Сэрсэн Титэмгүй Хаан", en: "Awakened Sovereign" },
        title: { mn: "Сүйрлийн Орой", en: "Apex Calamity Class" },
        image: "./assets/boss_sovereign.svg", element: "havoc",
        maxHp: 16800, maxVibration: 185, atk: 325, attackInterval: 2.3, phases: 2, overclocked: true
      },
      rewards: { astrite: 1440, credits: 4800, potions: 18, echoDrop: "echo_sovereign" }
    },
    {
      id: "stage_4", order: 6, recLevel: 12, endless: true,
      name: { mn: "Төгсгөлгүй Ангал", en: "Abyssal Overclock" },
      subtitle: { mn: "Сорилт — Давтамж Нэмэгдэнэ", en: "Endless Boss Rush" },
      boss: {
        name: { mn: "Хэт Цэнэглэгдсэн Харуул", en: "Overclocked Sentinel" },
        title: { mn: "Төгсгөлгүй Цуурай", en: "Infinite Echo Threat" },
        image: "./assets/boss_sentinel.png", element: "havoc",
        maxHp: 14000, maxVibration: 160, atk: 290, attackInterval: 2.4, phases: 2, overclocked: true
      },
      rewards: { astrite: 520, credits: 3200, potions: 14, echoDrop: null }
    }
  ],

  worldRegions: [
    {
      id: "reg_1", stageId: "stage_1", x: 18, y: 66, color: "#ff6b3d",
      name: { mn: "Хэлтэрхий Харуул", en: "Shattered Outpost" },
      lore: {
        mn: "Цуурайт Сүйрлийн дараа үлдсэн хилийн бэхлэлт. Энд анхны Tacet долгион дэлбэрч, Галт Харуул сэрсэн билээ.",
        en: "A shattered border bastion where the first Tacet Resonance erupted and awakened the Inferno Sentinel."
      },
      story: [
        { speaker: "lyra", text: { mn: "Мэдрэгч дээр Тасет долгион огцом өслөө! Урд талд Галт Харуул зам хааж байна.", en: "Resonance readings are spiking! The Inferno Sentinel is blocking the outpost ahead." } },
        { speaker: "kaelen", text: { mn: "Миний сэлэм бэлэн. Би хуягийг нь эвдэж өгье, дараа нь чи [1] дээр дарж Intro-оор ороод дуусгаарай!", en: "My blade is ready. I'll shatter its Vibration armor — swap to me or unleash your Intro Skill when Concerto hits 100%!" } }
      ]
    },
    {
      id: "reg_2", stageId: "stage_2", x: 37, y: 45, color: "#ff3b7f",
      name: { mn: "Цуурайт Балгас", en: "Wuthering Ruins" },
      lore: {
        mn: "Эртний нисдэг цамхгуудын нуранги. Тэнгэр доорх хөвөгч чулуунууд дунд Титэмгүй Хаан ноёрхдог.",
        en: "Ruins of floating monoliths where the Crownless Sovereign commands abyssal echoes."
      },
      story: [
        { speaker: "seraphina", text: { mn: "Энэ балгас дахь эрчим хүч маш тогтворгүй байна. Шарх авбал миний [E] ур чадвараар багийг эмчилээрэй.", en: "The energy here is volatile. Swap to me and press [E] whenever the squad needs healing." } },
        { speaker: "nyx", text: { mn: "Титэмгүй Хаан... Тэр миний сүүдрийг мэдэрч байна. Алтан Parry цагираг гарах үед [J]-ээр сөрж цохиорой!", en: "The Crownless Sovereign senses us. Watch for the Golden Parry Ring and counter with [J]!" } }
      ]
    },
    {
      id: "reg_3", stageId: "stage_3_frost", x: 56, y: 26, color: "#57d1ff",
      name: { mn: "Мөсөн Цөл", en: "Frostspire Citadel" },
      lore: {
        mn: "Цаг хугацаа нь хөлдсөн хойд оргил. Мөсөн Хаан Луугийн амьсгал хүрсэн бүхнийг болор болгодог.",
        en: "A frozen northern citadel where time stands still beneath the Glacio Leviathan's breath."
      },
      story: [
        { speaker: "aegis", text: { mn: "Мөсөн Хаан Луу хүчтэй мөсөн тэсрэлт хийдэг. Улаан дохио гармагц [Space]-ээр булталт хийж цагийг удаашруул!", en: "The Glacio Leviathan unleashes wide frost blasts. Hit [Space] on red telegraphs for Extreme Evasion!" } },
        { speaker: "lyra", text: { mn: "Явлаа! Хойд оргилын хөлдүү хагарлыг цэвэрлэе!", en: "Let's move! Time to shatter the frozen rift!" } }
      ]
    },
    {
      id: "reg_4", stageId: "stage_4_spire", x: 74, y: 50, color: "#b47bff",
      name: { mn: "Аянгат Цамхаг", en: "Tempest Spire" },
      lore: {
        mn: "Үүлэн дээр сүндэрлэх соронзон оргил. 6 жигүүрт Шуурганы Архонт энд цахилгаан хуримтлуулдаг.",
        en: "A sky-piercing magnetic tower where the six-winged Tempest Archon gathers orbital storms."
      },
      story: [
        { speaker: "zephyr", text: { mn: "Цамхгийн оройд аянга цахиж байна! Алсын зайнаас галлаад хуягийг нь суллая.", en: "Lightning is surging at the spire! I'll keep up the ranged pressure from afar." } },
        { speaker: "solaris", text: { mn: "Гэрэл ба салхи нэгдэхэд ямар ч шуурга зогсоож чадахгүй.", en: "When Light and Gale resonate together, no storm can stand in our way." } }
      ]
    },
    {
      id: "reg_5", stageId: "stage_3", x: 86, y: 74, color: "#ffe066",
      name: { mn: "Тасет Ангал", en: "Tacet Convergence" },
      lore: {
        mn: "Бүх цуурайт долгионы эх ундарга. Сэрсэн Титэмгүй Хааныг дарж Соларис-IX-ийг аврах эцсийн тулаан.",
        en: "The epicenter of all Tacet waves. Defeat the Awakened Sovereign to save Solaris-IX."
      },
      story: [
        { speaker: "solaris", text: { mn: "Энэ бол Соларис-IX гаригийн хувь заяаг шийдэх эцсийн цуурай.", en: "This is the final convergence that decides the fate of Solaris-IX." } },
        { speaker: "nyx", text: { mn: "Бүх хүчээ шавхая. 3 дүрээ сэлгэж төгс зохицол (Concerto) үүсгэе!", en: "Hold nothing back. Chain your Concerto Intro & Liberation skills!" } }
      ]
    }
  ],

  banners: [
    {
      id: "banner_nyx",
      featuredId: "nyx",
      badge: "RATE UP • 5★ HAVOC",
      title: { mn: "Онцлох 5★: Никс — Харанхуйн Хадуурч", en: "Featured 5★: Nyx — Eclipse Reaper" },
      desc: {
        mn: "Харанхуйн цуст хадуурч Никс болон 4★ Эгис/Зефир-ийг дуудах боломж! 20 таталтад 5★ БАТАЛГААТАЙ.",
        en: "Rate-up for 5★ Havoc Reaper Nyx plus 4★ Aegis & Zephyr! Hard 5★ pity at 20 pulls."
      }
    },
    {
      id: "banner_solaris",
      featuredId: "solaris",
      badge: "RATE UP • 5★ SPECTRO",
      title: { mn: "Онцлох 5★: Соларис — Оддын Шүүгч", en: "Featured 5★: Solaris — Astral Arbiter" },
      desc: {
        mn: "Алтан гэрлийн лазер ба Ультимейт дэмжигч 5★ Соларис болон 4★ Зефир/Эгис-ийг дуудах боломж!",
        en: "Rate-up for 5★ Spectro Arbiter Solaris plus 4★ Zephyr & Aegis! Hard 5★ pity at 20 pulls."
      }
    }
  ],

  missions: [
    { id: "m_battle", icon: "⚔", target: 1, rewardAstrite: 320, name: { mn: "Ямар нэг Босс тулаанд 1 удаа ялах", en: "Win 1 Boss battle" } },
    { id: "m_gacha", icon: "✦", target: 1, rewardAstrite: 240, name: { mn: "Гача (Convene) 1 удаа татах", en: "Perform 1 Convene pull" } },
    { id: "m_upgrade", icon: "⬆", target: 1, rewardAstrite: 240, name: { mn: "Дүр эсвэл Зэвсэг 1 удаа сайжруулах", en: "Level up a Resonator or Weapon" } },
    { id: "m_explore", icon: "🗺", target: 1, rewardAstrite: 200, name: { mn: "Ертөнцийн газрын зурагт Эргүүл хийх", en: "Patrol a region on the World Map" } }
  ],

  i18n: {
    mn: {
      gameTitle: "RESONANCE: SHATTERED TIDE",
      gameSub: "Соларис-IX — WuWa Хэв Маягтай Вэб RPG",
      navHub: "Тулаан",
      navWorld: "Ертөнц & Түүх",
      navWorld3d: "3D Ертөнц",
      navResonators: "Дүрүүд",
      navConvene: "Гача",
      navSquad: "Баг & Echo",
      astrite: "Одны Талст",
      credits: "Кредит",
      potions: "Энерги Бэлдмэл",
      playStage: "Тулаан Эхлүүлэх",
      cleared: "Ялсан",
      recLv: "Зөвлөх Түвшин",
      squadTitle: "Идэвхтэй 3 Дүрийн Баг",
      squadHint: "Тулаан дунд [1], [2], [3] товчоор солигдоход Intro/Outro ур чадвар идэвхжинэ!",
      activeEcho: "Идэвхтэй Цуурай (Echo [Q])",
      controlsTip: "A/D хөдлөх • J/Хулгана цохих • E ур чадвар • R ультимейт • Space бултаж Parry хийх • 1/2/3 дүр солих • Q Echo",
      levelUp: "Түвшин Ахиулах",
      weaponUp: "Зэвсэг Сайжруулах",
      equipEcho: "Echo Зүүх",
      equipped: "Зүүсэн",
      locked: "Нээгдээгүй (Гача-аас авна уу)",
      chain: "Цуурай Холбоос",
      pull1: "1 Удаа Татах (160)",
      pull10: "10 Удаа Татах (1,600)",
      pityLabel: "5★ Баталгаа хүртэл",
      claimBonus: "Өдрийн Бэлэг (+800)",
      claimed: "Авсан",
      retreat: "Гарах",
      victory: "ЯЛАЛТ!",
      defeat: "БАГ ЯЛАГДЛАА",
      retry: "Дахин Оролдох",
      backHub: "Төв рүү Буцах",
      dodgeHint: "БУЛТ! [SPACE]",
      parryHint: "PARRY! [J / E]",
      staggered: "ХУЯГ ЭВДЭРЛЭЭ! (2x ХОХИРОЛ)",
      extremeEvasion: "ТӨГС БУЛТАЛТ!",
      parrySuccess: "ТӨГС ХААЛТ (PARRY)!",
      introTrigger: "INTRO SKILL!",
      basicBtn: "Цохилт [J]",
      skillBtn: "Ур чадвар [E]",
      ultBtn: "Ультимейт [R]",
      dodgeBtn: "Бултах [Space]",
      echoBtn: "Echo [Q]"
    },
    en: {
      gameTitle: "RESONANCE: SHATTERED TIDE",
      gameSub: "Solaris-IX — Wuthering Waves Inspired Web RPG",
      navHub: "Combat",
      navWorld: "World & Lore",
      navWorld3d: "3D Open World",
      navResonators: "Resonators",
      navConvene: "Convene",
      navSquad: "Squad & Echo",
      astrite: "Astrite",
      credits: "Shell Credits",
      potions: "Resonance Potions",
      playStage: "Start Combat",
      cleared: "Cleared",
      recLv: "Rec. Lv.",
      squadTitle: "Active 3-Resonator Squad",
      squadHint: "Press [1], [2], [3] during combat to swap and trigger Intro/Outro Skills!",
      activeEcho: "Equipped Echo ([Q])",
      controlsTip: "A/D Move • J / Click Attack • E Skill • R Liberation • Space Dodge/Parry • 1/2/3 Swap • Q Echo",
      levelUp: "Level Up",
      weaponUp: "Upgrade Weapon",
      equipEcho: "Equip Echo",
      equipped: "Equipped",
      locked: "Locked (Obtain via Convene)",
      chain: "Resonance Chain",
      pull1: "Convene x1 (160)",
      pull10: "Convene x10 (1,600)",
      pityLabel: "5★ Pity Counter",
      claimBonus: "Claim Supply (+800)",
      claimed: "Claimed",
      retreat: "Retreat",
      victory: "CHALLENGE CLEARED!",
      defeat: "SQUAD DEFEATED",
      retry: "Retry Stage",
      backHub: "Return to Hub",
      dodgeHint: "DODGE! [SPACE]",
      parryHint: "PARRY! [J / E]",
      staggered: "STAGGERED! (2x DMG)",
      extremeEvasion: "EXTREME EVASION!",
      parrySuccess: "COUNTER PARRY!",
      introTrigger: "INTRO SKILL!",
      basicBtn: "Attack [J]",
      skillBtn: "Skill [E]",
      ultBtn: "Liberation [R]",
      dodgeBtn: "Dodge [Space]",
      echoBtn: "Echo [Q]"
    }
  }
};
