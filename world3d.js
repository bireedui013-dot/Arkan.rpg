/**
 * 3D Open-World Action RPG (Three.js)
 * Features: EffectComposer + UnrealBloomPass, 3-Resonator Squad Switching [1/2/3]
 * with Concerto Intro Skills, 3D Resonance Liberation [R] with Camera Zoom,
 * Extreme Evasion [Shift] Time-Slow, and Towering 3D World Boss with Parry & Stagger.
 */
window.World3D = (function () {
  let active = false;
  let rafId = null;
  let renderer = null;
  let composer = null;
  let scene = null;
  let camera = null;
  let keys = {};
  let dragging = false;
  let lastMouse = { x: 0, y: 0 };
  let camYaw = 0;
  let camPitch = 0.24;
  let camDist = 8.5;

  let playerGroup = null;
  let glbModelGroup = null;
  let mixer = null;
  let animActions = {};
  let currentAnim = null;
  let weaponGroup = null;
  let trimMatRef = null;
  let leftLeg = null;
  let rightLeg = null;
  let leftArm = null;
  let rightArm = null;
  let coatBack = null;

  let grassUniforms = { uTime: { value: 0 } };
  let dustPoints = null;
  let floatingSpire = null;
  let skyRocks = [];
  let runeRings = [];

  let hitStopTimer = 0;
  let timeScale = 1.0;
  let timeScaleTimer = 0;
  let ultZoomTimer = 0;
  let camShake = 0;

  let squad = [];
  let activeIdx = 0;
  let concerto = 35;
  let swapCd = 0;

  let playerState = {
    x: 0, y: 4, z: 20, vy: 0, dashVx: 0, dashVz: 0,
    grounded: true, facing: Math.PI, swingTimer: 0, invulnTimer: 0, evadeCd: 0
  };
  let crystals = [];
  let enemies = [];
  let boss3d = null;
  let slashes3d = [];
  let particles3d = [];
  let collectedCount = 0;
  let defeatedCount = 0;
  let lastTime = 0;

  function terrainHeight(x, z) {
    const hill = Math.sin(x * 0.055) * 2.2 + Math.cos(z * 0.06) * 1.8 + Math.sin((x - z) * 0.025) * 1.5;
    const ridge = z < -32 ? Math.max(-28, (z + 32) * 1.5) : 0;
    return hill + ridge;
  }

  function makeGroundTexture(THREE) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#325822";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 7000; i++) {
      const shade = Math.random();
      ctx.fillStyle = shade > 0.6 ? "#4c7d31" : shade > 0.25 ? "#27471a" : "#5c6c30";
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 4, 2 + Math.random() * 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(22, 22);
    return tex;
  }

  function makeStoneTexture(THREE) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#414859";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const v = 45 + Math.floor(Math.random() * 45);
      ctx.fillStyle = `rgb(${v},${v + 4},${v + 12})`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 8, 2 + Math.random() * 5);
    }
    ctx.strokeStyle = "rgba(18,22,32,0.55)";
    ctx.lineWidth = 2;
    for (let y = 32; y < 256; y += 48) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeCloudTexture(THREE) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    const ctx = c.getContext("2d");
    [
      [128, 68, 56, "rgba(255, 240, 224, 0.72)"],
      [82, 74, 42, "rgba(255, 222, 198, 0.65)"],
      [174, 72, 46, "rgba(255, 232, 210, 0.68)"],
      [128, 48, 44, "rgba(255, 249, 242, 0.78)"]
    ].forEach(([bx, by, r, col]) => {
      const g = ctx.createRadialGradient(bx, by, r * 0.1, bx, by, r);
      g.addColorStop(0, col); g.addColorStop(1, "rgba(255,220,195,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
    });
    return new THREE.CanvasTexture(c);
  }

  function makeGlowSpriteTexture(THREE, inner, outer) {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, inner); g.addColorStop(0.35, outer); g.addColorStop(1, "rgba(255,200,140,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function makeGrassPatchGeometry(THREE) {
    const positions = [], normals = [], uvs = [];
    [
      { ox: 0, oz: 0, ry: 0, w: 0.18, h: 0.95 },
      { ox: 0.1, oz: 0.08, ry: 1.05, w: 0.16, h: 0.8 },
      { ox: -0.1, oz: 0.05, ry: 2.1, w: 0.16, h: 0.85 },
      { ox: 0.02, oz: -0.1, ry: 0.55, w: 0.15, h: 0.72 }
    ].forEach((b) => {
      const cos = Math.cos(b.ry), sin = Math.sin(b.ry), hw = b.w * 0.5;
      positions.push(b.ox - cos * hw, 0, b.oz - sin * hw, b.ox + cos * hw, 0, b.oz + sin * hw, b.ox + sin * 0.12, b.h, b.oz + cos * 0.12);
      normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
      uvs.push(0, 0, 1, 0, 0.5, 1);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    return geo;
  }

  function spawnFloatingDmg3D(worldPos, text, isCrit = false) {
    const layer = document.getElementById("w3d-dmg-layer");
    if (!layer || !camera || !renderer) return;
    const v = worldPos.clone().project(camera);
    if (v.z > 1) return;
    const x = (v.x * 0.5 + 0.5) * layer.clientWidth;
    const y = (-v.y * 0.5 + 0.5) * layer.clientHeight;
    const el = document.createElement("div");
    el.className = `w3d-dmg-num ${isCrit ? "is-crit" : ""}`;
    el.textContent = text;
    el.style.left = `${x + (Math.random() - 0.5) * 26}px`;
    el.style.top = `${y}px`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 850);
  }

  function activeAlly() {
    return squad[activeIdx] || squad[0];
  }

  function buildSquadBar() {
    const bar = document.getElementById("w3d-squad-bar");
    if (!bar) return;
    const l = window.GameState.get().lang;
    bar.innerHTML = "";
    squad.forEach((ally, idx) => {
      const slot = document.createElement("button");
      slot.id = `w3d-slot-${idx}`;
      slot.className = `combat-slot ${idx === activeIdx ? "is-active" : ""}`;
      slot.innerHTML = `
        <span class="slot-key">[${idx + 1}]</span>
        <img src="${ally.def.image}" alt="${ally.def.name[l]}" />
        <div style="font-size:10px;font-weight:700;">${ally.def.name[l]}</div>
        <div class="slot-hp-track"><div class="slot-hp-fill"></div></div>
      `;
      slot.addEventListener("click", () => switchSquad(idx));
      bar.appendChild(slot);
    });
  }

  function start() {
    if (active) return;
    const mount = document.getElementById("world3d-mount");
    if (!mount) return;

    if (typeof window.THREE === "undefined") {
      mount.innerHTML = `<div style="display:grid;place-items:center;height:100%;color:#ffe29a;font-size:16px;padding:24px;text-align:center;">Three.js (3D сан) ачааллахад интернэт холболт шаардлагатай байна. Бусад бүх 2D/Тулаан/Гача горим офлайн бүрэн ажиллана!</div>`;
      active = true;
      return;
    }

    active = true;
    collectedCount = 0;
    defeatedCount = 0;
    crystals = [];
    enemies = [];
    slashes3d = [];
    particles3d = [];
    skyRocks = [];
    runeRings = [];
    keys = {};
    hitStopTimer = 0;
    timeScale = 1.0;
    timeScaleTimer = 0;
    ultZoomTimer = 0;
    camShake = 0;

    const THREE = window.THREE;
    const save = window.GameState.get();
    squad = save.squad.map((id) => {
      const def = window.GameState.getResonatorDef(id);
      const stats = window.GameState.getResonatorStats(id);
      return { id, def, stats, hp: stats.hp, maxHp: stats.hp, energy: 55, skillCd: 0, alive: true };
    });
    activeIdx = 0;
    concerto = 35;
    swapCd = 0;

    buildSquadBar();

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xe0b290, 0.0072);

    const w = mount.clientWidth;
    const h = Math.max(1, mount.clientHeight);
    camera = new THREE.PerspectiveCamera(54, w / h, 0.1, 480);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputEncoding = THREE.sRGBEncoding;

    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);

    composer = null;
    if (THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass) {
      composer = new THREE.EffectComposer(renderer);
      composer.addPass(new THREE.RenderPass(scene, camera));
      composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(w, h), 0.72, 0.45, 0.82));
    }

    // Sky Dome
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: { uTop: { value: new THREE.Color(0x284370) }, uMid: { value: new THREE.Color(0xd28574) }, uHorizon: { value: new THREE.Color(0xffdfa3) } },
      vertexShader: `varying vec3 vWorldPos; void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vWorldPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; varying vec3 vWorldPos; void main() { float h = normalize(vWorldPos).y; vec3 col = mix(uHorizon, uMid, smoothstep(-0.04, 0.24, h)); col = mix(col, uTop, smoothstep(0.24, 0.72, h)); gl_FragColor = vec4(col, 1.0); }`
    });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(260, 32, 24), skyMat));

    // Lighting
    scene.add(new THREE.HemisphereLight(0xffeed4, 0x264220, 0.85));
    const sunLight = new THREE.DirectionalLight(0xffd299, 1.95);
    sunLight.position.set(55, 48, -95);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048; sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 10; sunLight.shadow.camera.far = 220;
    const d = 58;
    sunLight.shadow.camera.left = -d; sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d; sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeGlowSpriteTexture(THREE, "rgba(255,252,230,1)", "rgba(255,195,110,0.45)"),
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sunSprite.position.set(62, 52, -165); sunSprite.scale.set(84, 84, 1);
    scene.add(sunSprite);

    const cloudTex = makeCloudTexture(THREE);
    for (let i = 0; i < 26; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.74, depthWrite: false }));
      const s = 34 + Math.random() * 44;
      sp.scale.set(s * 2.1, s, 1);
      sp.position.set((Math.random() - 0.5) * 260, 26 + Math.random() * 34, -85 - Math.random() * 110);
      scene.add(sp);
    }

    const mistPlane = new THREE.Mesh(new THREE.PlaneGeometry(340, 200), new THREE.MeshBasicMaterial({ color: 0xf4cfb0, transparent: true, opacity: 0.58 }));
    mistPlane.rotation.x = -Math.PI / 2; mistPlane.position.set(0, -14, -95);
    scene.add(mistPlane);

    // Terrain
    const groundTex = makeGroundTexture(THREE);
    const stoneTex = makeStoneTexture(THREE);
    const geo = new THREE.PlaneGeometry(190, 190, 96, 96);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = [];
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vz = pos.getZ(i);
      pos.setY(i, terrainHeight(vx, vz));
      if (vz < -33) colors.push(0.45, 0.44, 0.48);
      else { const sh = 0.78 + Math.sin(vx * 0.16 + vz * 0.12) * 0.16; colors.push(0.62 * sh, 0.88 * sh, 0.5 * sh); }
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const terrain = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: groundTex, vertexColors: true, roughness: 0.92 }));
    terrain.receiveShadow = true;
    scene.add(terrain);

    // Multi-blade Grass
    const grassCount = 2600;
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x62be3f, roughness: 0.8, side: THREE.DoubleSide });
    grassMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = grassUniforms.uTime;
      shader.vertexShader = `uniform float uTime;\n` + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n float sway = sin(uTime * 2.5 + instanceMatrix[3][0] * 0.3 + instanceMatrix[3][2] * 0.25) * 0.24;\n transformed.x += sway * position.y; transformed.z += sway * 0.5 * position.y;`);
    };
    const grassMesh = new THREE.InstancedMesh(makeGrassPatchGeometry(THREE), grassMat, grassCount);
    const dummy = new THREE.Object3D(), gColor = new THREE.Color();
    for (let i = 0; i < grassCount; i++) {
      const gx = (Math.random() - 0.5) * 95, gz = -29 + Math.random() * 72;
      dummy.position.set(gx, terrainHeight(gx, gz) - 0.05, gz);
      dummy.rotation.y = Math.random() * Math.PI * 2;
      const sc = 0.75 + Math.random() * 0.9;
      dummy.scale.set(sc, sc * (0.85 + Math.random() * 0.5), sc);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(i, dummy.matrix);
      gColor.setHSL(0.24 + Math.random() * 0.05, 0.62, 0.34 + Math.random() * 0.16);
      grassMesh.setColorAt(i, gColor);
    }
    grassMesh.instanceMatrix.needsUpdate = true;
    if (grassMesh.instanceColor) grassMesh.instanceColor.needsUpdate = true;
    scene.add(grassMesh);

    // Tacet Field Runes
    [[0, 6], [-18, -6], [20, -4]].forEach(([rx, rz]) => {
      const rGroup = new THREE.Group();
      const ring1 = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.55, 36), new THREE.MeshBasicMaterial({ color: 0x4ce3ff, side: THREE.DoubleSide, transparent: true, opacity: 0.75 }));
      ring1.rotation.x = -Math.PI / 2;
      const ring2 = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.85, 6), new THREE.MeshBasicMaterial({ color: 0xb47bff, side: THREE.DoubleSide, transparent: true, opacity: 0.75 }));
      ring2.rotation.x = -Math.PI / 2;
      rGroup.add(ring1, ring2);
      rGroup.position.set(rx, terrainHeight(rx, rz) + 0.18, rz);
      scene.add(rGroup);
      runeRings.push(rGroup);
    });

    // Arches & Floating Rocks
    const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.85 });
    const neonTrimMat = new THREE.MeshStandardMaterial({ color: 0x4ce3ff, emissive: 0x4ce3ff, emissiveIntensity: 2.0 });
    for (let i = 0; i < 5; i++) {
      const rx = -32 + i * 16, rz = -16 + (i % 2 === 0 ? -4 : 6);
      const arch = new THREE.Group();
      const colL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 7.2, 1.1), stoneMat); colL.position.set(-2.6, 3.5, 0); colL.castShadow = true;
      const colR = colL.clone(); colR.position.x = 2.6;
      const topBeam = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.0, 1.4), stoneMat); topBeam.position.set(0, 7.2, 0); topBeam.castShadow = true;
      const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.45), neonTrimMat); glowStrip.position.set(0, 7.2, 0);
      arch.add(colL, colR, topBeam, glowStrip);
      arch.position.set(rx, terrainHeight(rx, rz) - 0.3, rz);
      arch.rotation.y = (i - 2) * 0.25;
      scene.add(arch);
    }

    for (let i = 0; i < 14; i++) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6 + Math.random() * 3.2, 0), stoneMat);
      const baseY = 18 + Math.random() * 22;
      rock.position.set((Math.random() - 0.5) * 110, baseY, -10 - Math.random() * 75);
      rock.scale.set(1.2, 0.85, 1.0);
      scene.add(rock);
      skyRocks.push({ mesh: rock, baseY, speed: 0.5 + Math.random() });
    }

    floatingSpire = new THREE.Group();
    const islandRock = new THREE.Mesh(new THREE.ConeGeometry(16, 22, 8), stoneMat); islandRock.rotation.x = Math.PI;
    const spireNeedle = new THREE.Mesh(new THREE.ConeGeometry(5.2, 34, 6), stoneMat); spireNeedle.position.y = 22;
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(15, 0.4, 12, 64), neonTrimMat); haloRing.rotation.x = Math.PI / 2.3; haloRing.position.y = 14;
    floatingSpire.add(islandRock, spireNeedle, haloRing);
    floatingSpire.position.set(28, 25, -92);
    scene.add(floatingSpire);

    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) { dustPos[i * 3] = (Math.random() - 0.5) * 90; dustPos[i * 3 + 1] = 1 + Math.random() * 14; dustPos[i * 3 + 2] = -30 + Math.random() * 70; }
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    dustPoints = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffe9b3, size: 0.24, transparent: true, opacity: 0.8 }));
    scene.add(dustPoints);

    // Player
    const leadColor = window.GAME_DATA.elements[activeAlly().def.element].color;
    buildPlayer(leadColor);
    tryLoadDefaultGlb();

    // 12 Astrite Crystals
    const crysMat = new THREE.MeshStandardMaterial({ color: 0x4ce3ff, emissive: 0x38bdf8, emissiveIntensity: 2.1, roughness: 0.15 });
    for (let i = 0; i < 12; i++) {
      const cx = (Math.random() - 0.5) * 74, cz = -24 + Math.random() * 58, cy = terrainHeight(cx, cz) + 1.35;
      const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), crysMat);
      mesh.scale.set(0.75, 1.35, 0.75); mesh.position.set(cx, cy, cz);
      scene.add(mesh);
      crystals.push({ mesh, x: cx, y: cy, z: cz, collected: false });
    }

    // 4 Patrol Enemies + 1 Towering 3D World Boss!
    for (let i = 0; i < 4; i++) spawnEnemy((Math.random() - 0.5) * 56, -8 + Math.random() * 34);
    spawnWorldBoss(0, -18);

    playerState = { x: 0, y: terrainHeight(0, 20) + 0.1, z: 20, vy: 0, dashVx: 0, dashVz: 0, grounded: true, facing: Math.PI, swingTimer: 0, invulnTimer: 0, evadeCd: 0 };
    camYaw = 0; camPitch = 0.22;

    bindEvents();
    updateHud();
    lastTime = performance.now();
    loop(lastTime);
  }

  function buildPlayer(elColorHex) {
    const THREE = window.THREE;
    playerGroup = new THREE.Group();
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x161b2a, roughness: 0.55 });
    trimMatRef = new THREE.MeshStandardMaterial({ color: new THREE.Color(elColorHex), emissive: new THREE.Color(elColorHex), emissiveIntensity: 2.2 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe0cf, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0xe6edf7, roughness: 0.4 });

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.68, 10), suitMat); chest.position.y = 1.42; chest.castShadow = true;
    const padL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.26), trimMatRef); padL.position.set(-0.32, 1.72, 0);
    const padR = padL.clone(); padR.position.x = 0.32;

    coatBack = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.56, 1.08, 8, 1, true, 0, Math.PI * 1.25), suitMat);
    coatBack.position.set(0, 0.88, 0.08); coatBack.rotation.y = Math.PI * 0.88; coatBack.castShadow = true;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 16), skinMat); head.position.y = 2.04; head.castShadow = true;
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat); hairCap.position.y = 2.06; hairCap.rotation.x = -0.22;
    const hairTail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.85, 8), hairMat); hairTail.position.set(0, 1.75, 0.24); hairTail.rotation.x = 0.38;

    leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.62, 8), suitMat); leftArm.position.set(-0.34, 1.38, 0);
    rightArm = leftArm.clone(); rightArm.position.x = 0.34;
    leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.07, 0.86, 8), suitMat); leftLeg.position.set(-0.14, 0.48, 0); leftLeg.castShadow = true;
    rightLeg = leftLeg.clone(); rightLeg.position.x = 0.14;

    weaponGroup = new THREE.Group();
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.32, 8), suitMat);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.75, 0.13), trimMatRef); blade.position.y = 1.0;
    weaponGroup.add(hilt, blade);
    weaponGroup.position.set(0.42, 1.18, -0.25); weaponGroup.rotation.x = -0.85;

    playerGroup.add(chest, padL, padR, coatBack, head, hairCap, hairTail, leftArm, rightArm, leftLeg, rightLeg, weaponGroup);
    scene.add(playerGroup);
  }

  function playAnim(name) {
    if (!mixer || !animActions[name] || currentAnim === animActions[name]) return;
    const next = animActions[name];
    next.reset().fadeIn(0.2).play();
    if (currentAnim) currentAnim.fadeOut(0.2);
    currentAnim = next;
  }

  function loadGlbFromUrl(url, isUserFile = false) {
    const THREE = window.THREE;
    if (!THREE || !THREE.GLTFLoader || !scene) return;
    new THREE.GLTFLoader().load(
      url,
      (gltf) => {
        if (!active || !scene) return;
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3(); box.getSize(size);
        model.scale.setScalar(size.y > 0 ? 2.15 / size.y : 1);
        box.setFromObject(model);
        const center = new THREE.Vector3(); box.getCenter(center);
        model.position.set(-center.x, -box.min.y, -center.z);
        model.rotation.y = Math.PI;
        model.traverse((obj) => { if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; } });

        if (playerGroup) scene.remove(playerGroup);
        glbModelGroup = new THREE.Group();
        glbModelGroup.add(model);
        playerGroup = glbModelGroup;
        scene.add(playerGroup);

        mixer = null; animActions = {}; currentAnim = null;
        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(model);
          gltf.animations.forEach((clip) => {
            const n = clip.name.toLowerCase();
            if (n.includes("idle") && !animActions.idle) animActions.idle = mixer.clipAction(clip);
            if ((n.includes("run") || n.includes("sprint")) && !animActions.run) animActions.run = mixer.clipAction(clip);
            if (n.includes("walk") && !animActions.walk) animActions.walk = mixer.clipAction(clip);
          });
          if (!animActions.idle) animActions.idle = mixer.clipAction(gltf.animations[0]);
          if (!animActions.run) animActions.run = animActions.walk || animActions.idle;
          playAnim("idle");
        }
        const promptEl = document.getElementById("w3d-prompt");
        if (promptEl && isUserFile) promptEl.textContent = "Таны .GLB 3D модель амжилттай орлоо!";
      },
      undefined,
      () => {}
    );
  }

  function tryLoadDefaultGlb() {
    loadGlbFromUrl("https://cdn.jsdelivr.net/npm/three@0.146.0/examples/models/gltf/Soldier.glb", false);
  }

  function loadGlbFile(file) {
    if (file) loadGlbFromUrl(URL.createObjectURL(file), true);
  }

  function spawnEnemy(ex, ez) {
    const THREE = window.THREE;
    const group = new THREE.Group();
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x1a1426, roughness: 0.35, metalness: 0.72 });
    const coreMat = new THREE.MeshStandardMaterial({ color: 0xff3b5c, emissive: 0xff2244, emissiveIntensity: 2.5 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 0.75), armorMat); torso.position.y = 1.65; torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.75, 5), armorMat); head.position.y = 2.65; head.rotation.x = Math.PI;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.45), coreMat); visor.position.set(0, 2.55, 0.2);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), coreMat); core.position.set(0, 1.75, 0.42);
    const shL = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.15, 4), armorMat); shL.position.set(-1.1, 2.25, 0); shL.rotation.z = 0.45;
    const shR = shL.clone(); shR.position.x = 1.1; shR.rotation.z = -0.45;

    const warnRing = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.1, 32),
      new THREE.MeshBasicMaterial({ color: 0xff2244, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    warnRing.rotation.x = -Math.PI / 2; warnRing.position.y = 0.16; warnRing.visible = false;

    group.add(torso, head, visor, core, shL, shR, warnRing);
    group.position.set(ex, terrainHeight(ex, ez), ez);
    scene.add(group);
    enemies.push({ group, shL, shR, warnRing, x: ex, z: ez, hp: 900, maxHp: 900, alive: true, respawnTimer: 0, attackCd: 2.5 + Math.random() * 2, windup: 0 });
  }

  function spawnWorldBoss(bx, bz) {
    const THREE = window.THREE;
    const group = new THREE.Group();
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x150f24, roughness: 0.3, metalness: 0.8 });
    const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xff2e63, emissive: 0xff1e56, emissiveIntensity: 2.6 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xf59e0b, emissiveIntensity: 1.8 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.0, 1.4), armorMat); torso.position.y = 3.2; torso.castShadow = true;
    const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), crimsonMat); chestCore.position.set(0, 3.4, 0.78);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.4, 6), armorMat); head.position.y = 5.2; head.rotation.x = Math.PI;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 8, 24), goldMat); crown.rotation.x = Math.PI / 2; crown.position.y = 5.9;

    const shL = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 4), armorMat); shL.position.set(-2.1, 4.4, 0); shL.rotation.z = 0.4;
    const shR = shL.clone(); shR.position.x = 2.1; shR.rotation.z = -0.4;
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.8, 0.55), crimsonMat); sword.position.set(2.3, 3.0, 1.1); sword.rotation.x = 0.4;

    const warnRing = new THREE.Mesh(
      new THREE.RingGeometry(5.0, 5.8, 40),
      new THREE.MeshBasicMaterial({ color: 0xff2244, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
    );
    warnRing.rotation.x = -Math.PI / 2; warnRing.position.y = 0.22; warnRing.visible = false;

    const parryRing = new THREE.Mesh(
      new THREE.RingGeometry(3.8, 4.5, 40),
      new THREE.MeshBasicMaterial({ color: 0xffe066, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    parryRing.rotation.x = -Math.PI / 2; parryRing.position.y = 0.26; parryRing.visible = false;

    group.add(torso, chestCore, head, crown, shL, shR, sword, warnRing, parryRing);
    group.position.set(bx, terrainHeight(bx, bz), bz);
    scene.add(group);

    boss3d = {
      group, shL, shR, warnRing, parryRing,
      x: bx, z: bz, homeX: bx, homeZ: bz,
      hp: 6500, maxHp: 6500, vib: 100, maxVib: 100,
      alive: true, respawnTimer: 0, staggeredTimer: 0,
      attackCd: 2.2, windup: 0, windupType: "dodge"
    };
  }

  function spawnDeathExplosion(x, y, z, count = 28) {
    const THREE = window.THREE;
    const cols = [0xff3b5c, 0xffe066, 0x4ce3ff];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18, 0),
        new THREE.MeshBasicMaterial({ color: cols[i % 3], transparent: true, opacity: 1 })
      );
      m.position.set(x, y + 1.6, z);
      scene.add(m);
      particles3d.push({ mesh: m, vx: (Math.random() - 0.5) * 16, vy: 4 + Math.random() * 10, vz: (Math.random() - 0.5) * 16, life: 0.85 });
    }
  }

  function spawnSlashVfx(colorHex, radius, isFullCircle = false) {
    const THREE = window.THREE;
    const outerArc = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.62, radius, 32, 1, 0, isFullCircle ? Math.PI * 2 : Math.PI * 1.15),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colorHex), side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    outerArc.rotation.x = -Math.PI / 2;
    outerArc.rotation.z = playerState.facing - 0.4;
    outerArc.position.set(playerState.x, playerState.y + 1.35, playerState.z);
    scene.add(outerArc);
    slashes3d.push({ mesh: outerArc, life: 0.28 });

    const goldArc = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.85, 0.08, 8, 28, isFullCircle ? Math.PI * 2 : Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.95 })
    );
    goldArc.rotation.x = Math.PI / 2;
    goldArc.rotation.z = playerState.facing;
    goldArc.position.set(playerState.x, playerState.y + 1.4, playerState.z);
    scene.add(goldArc);
    slashes3d.push({ mesh: goldArc, life: 0.26 });
  }

  function applyDamageToTargets(reach, mult, staggerAmt, labelPrefix = "") {
    const THREE = window.THREE;
    const ally = activeAlly();
    const save = window.GameState.get();
    let hitAny = false;

    const calcDmg = (staggered = false) => {
      const isCrit = Math.random() < ally.stats.critRate;
      let d = ally.stats.atk * mult * (0.94 + Math.random() * 0.12);
      if (isCrit) d *= ally.stats.critDmg;
      if (staggered) d *= 2.0;
      return { val: Math.round(d), isCrit };
    };

    enemies.forEach((en) => {
      if (!en.alive) return;
      if (Math.hypot(en.x - playerState.x, en.z - playerState.z) <= reach) {
        hitAny = true;
        const { val, isCrit } = calcDmg(false);
        spawnFloatingDmg3D(new THREE.Vector3(en.x, terrainHeight(en.x, en.z) + 2.7, en.z), `${labelPrefix}${isCrit ? "CRIT " : ""}${val}`, isCrit);
        en.hp -= val;
        window.SoundFX.crit();
        if (en.hp <= 0) {
          en.alive = false; en.group.visible = false; en.warnRing.visible = false; en.respawnTimer = 10;
          defeatedCount += 1;
          save.astrite += 100; save.credits += 300; window.GameState.save();
          spawnDeathExplosion(en.x, terrainHeight(en.x, en.z), en.z, 28);
          camShake = 0.65; hitStopTimer = 0.06;
        }
      }
    });

    if (boss3d && boss3d.alive && Math.hypot(boss3d.x - playerState.x, boss3d.z - playerState.z) <= reach + 1.5) {
      hitAny = true;
      // Check Golden Parry Ring!
      if (boss3d.windup > 0 && boss3d.windupType === "parry") {
        boss3d.windup = 0;
        boss3d.parryRing.visible = false;
        boss3d.vib = Math.max(0, boss3d.vib - 38);
        window.SoundFX.parry();
        spawnFloatingDmg3D(new THREE.Vector3(boss3d.x, terrainHeight(boss3d.x, boss3d.z) + 5.8, boss3d.z), "COUNTER PARRY!", true);
        camShake = 0.7;
      }

      const { val, isCrit } = calcDmg(boss3d.staggeredTimer > 0);
      boss3d.hp = Math.max(0, boss3d.hp - val);
      spawnFloatingDmg3D(new THREE.Vector3(boss3d.x, terrainHeight(boss3d.x, boss3d.z) + 4.8, boss3d.z), `${labelPrefix}${isCrit ? "CRIT " : ""}${val}`, isCrit);

      if (boss3d.staggeredTimer <= 0 && staggerAmt > 0) {
        boss3d.vib = Math.max(0, boss3d.vib - staggerAmt);
        if (boss3d.vib <= 0) {
          boss3d.staggeredTimer = 5.0;
          boss3d.windup = 0;
          boss3d.warnRing.visible = false;
          boss3d.parryRing.visible = false;
          window.SoundFX.stagger();
          spawnFloatingDmg3D(new THREE.Vector3(boss3d.x, terrainHeight(boss3d.x, boss3d.z) + 6.2, boss3d.z), "STAGGERED 2x!", true);
        }
      }

      if (boss3d.hp <= 0) {
        boss3d.alive = false;
        boss3d.group.visible = false;
        boss3d.warnRing.visible = false;
        boss3d.parryRing.visible = false;
        boss3d.respawnTimer = 20;
        defeatedCount += 1;
        save.astrite += 400; save.credits += 1200; window.GameState.save();
        spawnDeathExplosion(boss3d.x, terrainHeight(boss3d.x, boss3d.z), boss3d.z, 48);
        window.SoundFX.victory();
        camShake = 0.9; hitStopTimer = 0.08;
      }
    }

    if (hitAny) {
      ally.energy = Math.min(100, ally.energy + 10);
      concerto = Math.min(100, concerto + 12);
    }
    return hitAny;
  }

  function triggerAttack(isSkill = false) {
    if (!active || !playerGroup) return;
    const ally = activeAlly();
    if (!ally || !ally.alive) return;
    if (isSkill && ally.skillCd > 0) return;
    if (isSkill) ally.skillCd = ally.def.skills.skill.cooldown;

    playerState.swingTimer = 0.3;
    if (isSkill) window.SoundFX.skill();
    else window.SoundFX.slash(0);

    const col = window.GAME_DATA.elements[ally.def.element].color;
    spawnSlashVfx(col, isSkill ? 4.8 : 2.9, isSkill);

    const hit = applyDamageToTargets(isSkill ? 6.8 : 4.6, isSkill ? 2.8 : 1.15, isSkill ? 26 : 10);
    if (hit) {
      if (isSkill) { ally.energy = Math.min(100, ally.energy + 22); concerto = Math.min(100, concerto + 24); }
      hitStopTimer = Math.max(hitStopTimer, isSkill ? 0.055 : 0.032);
      camShake = Math.max(camShake, isSkill ? 0.55 : 0.25);
    }
    updateHud();
  }

  function triggerLiberation() {
    if (!active || !playerGroup) return;
    const ally = activeAlly();
    if (!ally || !ally.alive || ally.energy < 100) return;

    ally.energy = 0;
    playerState.invulnTimer = 1.25;
    ultZoomTimer = 0.7;
    camShake = 0.85;
    hitStopTimer = 0.07;
    window.SoundFX.ultimate();

    const THREE = window.THREE;
    const col = window.GAME_DATA.elements[ally.def.element].color;

    // Colossal 3D Light Pillar
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 3.6, 26, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(col), transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    pillar.position.set(playerState.x, playerState.y + 13, playerState.z);
    scene.add(pillar);
    slashes3d.push({ mesh: pillar, life: 0.45 });

    spawnSlashVfx(col, 7.5, true);
    applyDamageToTargets(9.5, 5.8, 42, "ULT ");
    concerto = Math.min(100, concerto + 30);
    updateHud();
  }

  function triggerDodge() {
    if (!active || !playerGroup) return;
    playerState.invulnTimer = 0.45;
    const dashSpeed = 24;
    playerState.dashVx = Math.sin(playerState.facing) * dashSpeed;
    playerState.dashVz = Math.cos(playerState.facing) * dashSpeed;

    // Check Extreme Evasion if any enemy or Boss is winding up!
    let dangerNear = false;
    enemies.forEach((en) => {
      if (en.alive && en.windup > 0 && Math.hypot(en.x - playerState.x, en.z - playerState.z) < 6.0) dangerNear = true;
    });
    if (boss3d && boss3d.alive && boss3d.windup > 0 && Math.hypot(boss3d.x - playerState.x, boss3d.z - playerState.z) < 8.0) dangerNear = true;

    if (dangerNear && playerState.evadeCd <= 0) {
      playerState.evadeCd = 1.6;
      timeScale = 0.25;
      timeScaleTimer = 0.8;
      activeAlly().energy = Math.min(100, activeAlly().energy + 22);
      concerto = Math.min(100, concerto + 22);
      window.SoundFX.perfectDodge();
      spawnFloatingDmg3D(new window.THREE.Vector3(playerState.x, playerState.y + 2.8, playerState.z), "EXTREME EVASION!", true);
    } else {
      window.SoundFX.dodge();
    }
    updateHud();
  }

  function switchSquad(idx) {
    if (!active || idx === activeIdx || !squad[idx] || !squad[idx].alive) return;
    if (swapCd > 0 && concerto < 100) return;

    const hasConcerto = concerto >= 100;
    activeIdx = idx;
    swapCd = 1.1;
    window.SoundFX.swap();

    const ally = activeAlly();
    const col = window.GAME_DATA.elements[ally.def.element].color;
    if (trimMatRef) {
      trimMatRef.color.set(col);
      trimMatRef.emissive.set(col);
    }

    if (hasConcerto) {
      concerto = 0;
      playerState.invulnTimer = 0.7;
      spawnSlashVfx(col, 5.2, true);
      applyDamageToTargets(7.2, 3.1, 24, "INTRO ");
      spawnFloatingDmg3D(new window.THREE.Vector3(playerState.x, playerState.y + 3.0, playerState.z), `INTRO: ${ally.def.name[window.GameState.get().lang]}!`, true);
      camShake = 0.55;
    }
    buildSquadBar();
    updateHud();
  }

  function triggerJump() {
    if (!active || !playerState.grounded) return;
    playerState.vy = 11.5;
    playerState.grounded = false;
    window.SoundFX.dodge();
  }

  function onKeyDown(e) {
    if (!active) return;
    keys[e.code] = true;
    if (e.code === "Space") { e.preventDefault(); triggerJump(); }
    else if (e.code === "ShiftLeft" || e.code === "ShiftRight") { e.preventDefault(); triggerDodge(); }
    else if (e.code === "KeyJ") triggerAttack(false);
    else if (e.code === "KeyE") triggerAttack(true);
    else if (e.code === "KeyR") triggerLiberation();
    else if (e.code === "Digit1") switchSquad(0);
    else if (e.code === "Digit2") switchSquad(1);
    else if (e.code === "Digit3") switchSquad(2);
  }
  function onKeyUp(e) { keys[e.code] = false; }
  function onMouseDown(e) { dragging = true; lastMouse = { x: e.clientX, y: e.clientY }; }
  function onMouseUp() { dragging = false; }
  function onMouseMove(e) {
    if (!dragging || !active) return;
    camYaw -= (e.clientX - lastMouse.x) * 0.006;
    camPitch = Math.max(0.06, Math.min(0.95, camPitch + (e.clientY - lastMouse.y) * 0.005));
    lastMouse = { x: e.clientX, y: e.clientY };
  }
  function onWheel(e) { if (active) camDist = Math.max(4.5, Math.min(18, camDist + e.deltaY * 0.008)); }
  function onResize() {
    if (!active || !renderer || !camera) return;
    const mount = document.getElementById("world3d-mount");
    if (!mount) return;
    const w = mount.clientWidth, h = Math.max(1, mount.clientHeight);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (composer) composer.setSize(w, h);
  }

  function bindEvents() {
    const mount = document.getElementById("world3d-mount");
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("resize", onResize);
    if (mount) { mount.addEventListener("mousedown", onMouseDown); mount.addEventListener("wheel", onWheel, { passive: true }); }
  }

  function unbindEvents() {
    const mount = document.getElementById("world3d-mount");
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("mouseup", onMouseUp);
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("resize", onResize);
    if (mount) { mount.removeEventListener("mousedown", onMouseDown); mount.removeEventListener("wheel", onWheel); }
  }

  function updateHud() {
    const statsEl = document.getElementById("w3d-stats");
    if (statsEl) statsEl.textContent = `✦ ${collectedCount}/12 • ⚔ ${defeatedCount}`;

    const ally = activeAlly();
    if (!ally) return;
    const l = window.GameState.get().lang;
    const img = document.getElementById("w3d-char-img");
    const name = document.getElementById("w3d-char-name");
    if (img) img.src = ally.def.image;
    if (name) name.textContent = `${ally.def.name[l]} (${ally.hp}/${ally.maxHp})`;

    const hpF = document.getElementById("w3d-hp-fill");
    const enF = document.getElementById("w3d-en-fill");
    const conF = document.getElementById("w3d-con-fill");
    if (hpF) hpF.style.width = `${(ally.hp / ally.maxHp) * 100}%`;
    if (enF) enF.style.width = `${ally.energy}%`;
    if (conF) conF.style.width = `${concerto}%`;

    const btnSk = document.getElementById("btn-3d-skill");
    if (btnSk) {
      btnSk.disabled = ally.skillCd > 0;
      const cd = btnSk.querySelector(".cd-badge");
      if (cd) cd.textContent = ally.skillCd > 0 ? `${ally.skillCd.toFixed(1)}s` : "";
    }
    const btnUlt = document.getElementById("btn-3d-ult");
    if (btnUlt) {
      btnUlt.disabled = ally.energy < 100;
      btnUlt.classList.toggle("is-ready", ally.energy >= 100);
    }

    squad.forEach((a, idx) => {
      const slot = document.getElementById(`w3d-slot-${idx}`);
      if (!slot) return;
      slot.classList.toggle("is-active", idx === activeIdx);
      slot.classList.toggle("is-dead", !a.alive);
      slot.classList.toggle("concerto-ready", idx !== activeIdx && concerto >= 100 && a.alive);
      const hpBar = slot.querySelector(".slot-hp-fill");
      if (hpBar) hpBar.style.width = `${(a.hp / a.maxHp) * 100}%`;
    });

    // Boss HUD when within 28m
    const bHud = document.getElementById("w3d-boss-hud");
    if (bHud && boss3d) {
      const nearBoss = boss3d.alive && Math.hypot(boss3d.x - playerState.x, boss3d.z - playerState.z) < 28;
      bHud.style.display = nearBoss ? "block" : "none";
      if (nearBoss) {
        document.getElementById("w3d-boss-hp").style.width = `${(boss3d.hp / boss3d.maxHp) * 100}%`;
        document.getElementById("w3d-boss-hp-txt").textContent = `${boss3d.hp} / ${boss3d.maxHp}`;
        document.getElementById("w3d-boss-vib").style.width = `${boss3d.staggeredTimer > 0 ? 0 : (boss3d.vib / boss3d.maxVib) * 100}%`;
      }
    }
  }

  function damagePlayer(rawDmg) {
    if (playerState.invulnTimer > 0) return;
    const ally = activeAlly();
    if (!ally || !ally.alive) return;
    ally.hp = Math.max(0, ally.hp - rawDmg);
    camShake = 0.48;
    window.SoundFX.hitPlayer();
    spawnFloatingDmg3D(new window.THREE.Vector3(playerState.x, playerState.y + 2.4, playerState.z), `-${rawDmg}`, false);
    if (ally.hp <= 0) {
      ally.alive = false;
      const nxt = squad.findIndex((s) => s.alive);
      if (nxt !== -1) switchSquad(nxt);
      else {
        // Revive squad on cliff so 3D open-world stays playable
        squad.forEach((s) => { s.alive = true; s.hp = s.maxHp; });
        playerState.x = 0; playerState.z = 20;
      }
    }
    updateHud();
  }

  function loop(now) {
    if (!active) return;
    const rawDt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (camShake > 0) camShake = Math.max(0, camShake - rawDt * 2.4);
    if (ultZoomTimer > 0) ultZoomTimer = Math.max(0, ultZoomTimer - rawDt);

    if (hitStopTimer > 0) {
      hitStopTimer -= rawDt;
      if (composer) composer.render(); else renderer.render(scene, camera);
      rafId = requestAnimationFrame(loop);
      return;
    }

    if (timeScaleTimer > 0) {
      timeScaleTimer -= rawDt;
      if (timeScaleTimer <= 0) timeScale = 1.0;
    }
    const dt = rawDt;
    const worldDt = rawDt * timeScale;
    grassUniforms.uTime.value = now * 0.001;

    swapCd = Math.max(0, swapCd - dt);
    squad.forEach((a) => { a.skillCd = Math.max(0, a.skillCd - dt); });
    playerState.invulnTimer = Math.max(0, playerState.invulnTimer - dt);
    playerState.evadeCd = Math.max(0, playerState.evadeCd - dt);

    if (playerState.swingTimer > 0) {
      playerState.swingTimer = Math.max(0, playerState.swingTimer - dt);
      if (weaponGroup) weaponGroup.rotation.z = Math.sin(playerState.swingTimer * 24) * 1.45;
    } else if (weaponGroup) weaponGroup.rotation.z = 0;

    let f = 0, r = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) f += 1;
    if (keys["KeyS"] || keys["ArrowDown"]) f -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) r += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) r -= 1;

    const moving = f !== 0 || r !== 0;
    if (moving) {
      const moveAngle = Math.atan2(r, -f) + camYaw;
      playerState.x += Math.sin(moveAngle) * 12.0 * dt;
      playerState.z += Math.cos(moveAngle) * 12.0 * dt;
      playerState.facing = moveAngle;
      const swing = Math.sin(now * 0.015) * 0.62;
      if (leftLeg) leftLeg.rotation.x = swing;
      if (rightLeg) rightLeg.rotation.x = -swing;
      if (leftArm) leftArm.rotation.x = -swing * 0.7;
      if (rightArm) rightArm.rotation.x = swing * 0.5;
      if (coatBack) coatBack.rotation.x = 0.25 + Math.sin(now * 0.018) * 0.08;
    } else {
      if (leftLeg) leftLeg.rotation.x *= 0.8;
      if (rightLeg) rightLeg.rotation.x *= 0.8;
      if (leftArm) leftArm.rotation.x *= 0.8;
      if (rightArm) rightArm.rotation.x *= 0.8;
      if (coatBack) coatBack.rotation.x = 0.06 + Math.sin(now * 0.003) * 0.03;
    }

    if (Math.abs(playerState.dashVx) > 0.5 || Math.abs(playerState.dashVz) > 0.5) {
      playerState.x += playerState.dashVx * dt;
      playerState.z += playerState.dashVz * dt;
      playerState.dashVx *= Math.pow(0.01, dt);
      playerState.dashVz *= Math.pow(0.01, dt);
    }

    playerState.x = Math.max(-82, Math.min(82, playerState.x));
    playerState.z = Math.max(-31, Math.min(82, playerState.z));

    const groundY = terrainHeight(playerState.x, playerState.z);
    if (!playerState.grounded || playerState.y > groundY + 0.05) {
      playerState.vy -= 26 * dt;
      playerState.y += playerState.vy * dt;
      if (playerState.y <= groundY) { playerState.y = groundY; playerState.vy = 0; playerState.grounded = true; }
    } else playerState.y = groundY;

    if (mixer) { mixer.update(dt); playAnim(moving ? "run" : "idle"); }
    if (playerGroup) { playerGroup.position.set(playerState.x, playerState.y, playerState.z); playerGroup.rotation.y = playerState.facing; }

    if (floatingSpire) { floatingSpire.position.y = 25 + Math.sin(now * 0.001) * 1.2; floatingSpire.rotation.y += 0.05 * dt; }
    skyRocks.forEach((sr) => { sr.mesh.position.y = sr.baseY + Math.sin(now * 0.001 * sr.speed) * 1.1; sr.mesh.rotation.y += 0.12 * dt; });
    runeRings.forEach((rg) => { rg.rotation.y += 0.4 * dt; });
    if (dustPoints) dustPoints.rotation.y += 0.015 * dt;

    crystals.forEach((c) => {
      if (c.collected) return;
      c.mesh.rotation.y += 2.2 * dt;
      c.mesh.position.y = c.y + Math.sin(now * 0.003 + c.x) * 0.25;
      if (Math.hypot(c.x - playerState.x, c.z - playerState.z) < 2.2) {
        c.collected = true; c.mesh.visible = false; collectedCount += 1;
        window.GameState.get().astrite += 40; window.GameState.save();
        window.SoundFX.gachaPurple();
      }
    });

    enemies.forEach((en) => {
      if (!en.alive) { en.respawnTimer -= worldDt; if (en.respawnTimer <= 0) { en.alive = true; en.hp = en.maxHp; en.group.visible = true; } return; }
      en.shL.position.y = 2.25 + Math.sin(now * 0.005 + en.x) * 0.15;
      en.shR.position.y = 2.25 + Math.cos(now * 0.005 + en.z) * 0.15;
      const dx = playerState.x - en.x, dz = playerState.z - en.z, dist = Math.hypot(dx, dz);
      en.group.rotation.y = Math.atan2(dx, dz);
      if (en.windup > 0) {
        en.windup -= worldDt; en.warnRing.visible = true;
        if (en.windup <= 0) { en.warnRing.visible = false; if (dist < 3.4 && playerState.grounded) damagePlayer(140); }
      } else {
        if (dist < 18 && dist > 3.2) { en.x += (dx / dist) * 3.4 * worldDt; en.z += (dz / dist) * 3.4 * worldDt; }
        en.attackCd -= worldDt;
        if (dist < 4.8 && en.attackCd <= 0) { en.windup = 1.1; en.attackCd = 3.2; }
      }
      en.group.position.set(en.x, terrainHeight(en.x, en.z), en.z);
    });

    // 3D World Boss AI
    if (boss3d) {
      if (!boss3d.alive) {
        boss3d.respawnTimer -= worldDt;
        if (boss3d.respawnTimer <= 0) {
          boss3d.alive = true; boss3d.hp = boss3d.maxHp; boss3d.vib = boss3d.maxVib;
          boss3d.x = boss3d.homeX; boss3d.z = boss3d.homeZ; boss3d.group.visible = true;
        }
      } else {
        boss3d.shL.position.y = 4.4 + Math.sin(now * 0.004) * 0.25;
        boss3d.shR.position.y = 4.4 + Math.cos(now * 0.004) * 0.25;
        const dx = playerState.x - boss3d.x, dz = playerState.z - boss3d.z, dist = Math.hypot(dx, dz);
        boss3d.group.rotation.y = Math.atan2(dx, dz);

        if (boss3d.staggeredTimer > 0) {
          boss3d.staggeredTimer -= worldDt;
          if (boss3d.staggeredTimer <= 0) boss3d.vib = boss3d.maxVib;
        } else if (boss3d.windup > 0) {
          boss3d.windup -= worldDt;
          if (boss3d.windupType === "parry") boss3d.parryRing.visible = true;
          else boss3d.warnRing.visible = true;
          if (boss3d.windup <= 0) {
            boss3d.warnRing.visible = false; boss3d.parryRing.visible = false;
            if (dist < 6.2) damagePlayer(260);
          }
        } else if (dist < 25) {
          if (dist > 4.6) { boss3d.x += (dx / dist) * 4.0 * worldDt; boss3d.z += (dz / dist) * 4.0 * worldDt; }
          boss3d.attackCd -= worldDt;
          if (dist < 6.8 && boss3d.attackCd <= 0) {
            boss3d.windup = 1.2;
            boss3d.windupType = Math.random() < 0.42 ? "parry" : "dodge";
            boss3d.attackCd = 2.8;
          }
        }
        boss3d.group.position.set(boss3d.x, terrainHeight(boss3d.x, boss3d.z), boss3d.z);
      }
    }

    slashes3d = slashes3d.filter((s) => {
      s.life -= dt; s.mesh.scale.multiplyScalar(1 + 2.6 * dt); s.mesh.material.opacity = Math.max(0, s.life / 0.35);
      if (s.life <= 0) { scene.remove(s.mesh); return false; }
      return true;
    });

    particles3d = particles3d.filter((pt) => {
      pt.life -= dt; pt.vy -= 18 * dt;
      pt.mesh.position.x += pt.vx * dt; pt.mesh.position.y += pt.vy * dt; pt.mesh.position.z += pt.vz * dt;
      pt.mesh.material.opacity = Math.max(0, pt.life / 0.85);
      if (pt.life <= 0) { scene.remove(pt.mesh); return false; }
      return true;
    });

    const zoomDist = ultZoomTimer > 0 ? camDist * 0.62 : camDist;
    const targetX = playerState.x, targetY = playerState.y + 2.05, targetZ = playerState.z;
    const sx = camShake > 0 ? (Math.random() - 0.5) * camShake : 0;
    const sy = camShake > 0 ? (Math.random() - 0.5) * camShake : 0;
    camera.position.set(
      targetX + Math.sin(camYaw) * Math.cos(camPitch) * zoomDist + sx,
      targetY + Math.sin(camPitch) * zoomDist + sy,
      targetZ + Math.cos(camYaw) * Math.cos(camPitch) * zoomDist
    );
    camera.lookAt(targetX, targetY, targetZ);

    updateHud();
    if (composer) composer.render();
    else renderer.render(scene, camera);
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    active = false;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    unbindEvents();
    mixer = null; animActions = {}; currentAnim = null; glbModelGroup = null; composer = null;
    if (renderer) { renderer.dispose(); renderer = null; }
    scene = null; camera = null;
  }

  return {
    start, stop, loadGlbFile,
    attack: () => triggerAttack(false),
    skill: () => triggerAttack(true),
    ult: triggerLiberation,
    dodge: triggerDodge,
    jump: triggerJump
  };
})();
