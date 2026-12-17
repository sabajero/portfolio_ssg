/**
 * scooter-totem.js — Lightweight Three.js port of the Godot `mangroves` ScooterTotem
 *
 * Mirrors:
 *   - RentalScooter.tscn / RentalScooter.gd (exact primitive geometry, 5 broken states,
 *     red status LED breathing/wake, spark flicker, bounce/skid flight physics, gathering shake)
 *   - ScooterTotem.tscn / ScooterTotem.gd (golden-angle scrambling heap, inward surge + hop,
 *     wandering shuffle cadence, 8 fps warm orange-red `+` cross-dust particles)
 *   - main.tscn palette (#E7F336 lime, #554a4c warm charcoal, #2ec79e mint-teal) & 24 fps cadence
 *   - Click anywhere on the horizontal oval to explode the totem & watch it re-gather.
 */

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";

const canvas = document.getElementById("scooter-canvas");
const oval = document.getElementById("scooter-oval");

if (canvas && oval) {
  initScooterTotem(canvas, oval);
}

function initScooterTotem(canvasEl, containerEl) {
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;
  const DUST_FPS = 12;

  // Unified palette: exact unshaded #E7F336 body, dark grey wheels/handlebars, BSOD blue battery, white LED
  const SCOOTER_COUNT = 7;
  const COLOR_PRIMARY = 0xe7f336;
  const COLOR_ACCENT = 0x2e333d;
  const COLOR_BATTERY = 0x0055ff; // Windows BSOD blue
  const COLOR_SPARK = 0xffffff;
  const COLOR_LED = 0xffffff; // white status ring + glow halo
  const GLOW_SIZE = 0.3;      // tight halo radius around the LED ring

  const BROKEN_STATES = [
    "BENT_HANDLEBAR",
    "MISSING_WHEEL",
    "TILTED_STEM",
    "LYING_FLAT",
    "SPUTTERING_TILT",
  ];

  // ── Scene, Camera, Renderer (transparent canvas on #d9dfdc) ──
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 60);
  const CAM_OFFSET_TOTEM = new THREE.Vector3(0, 1.85, 6.2);
  const CAM_OFFSET_SCATTER = new THREE.Vector3(0, 3.0, 8.2);
  const camOffsetCurrent = CAM_OFFSET_TOTEM.clone();
  // Slight downward aim offset places the totem comfortably in the upper half above the bottom Element
  const CAM_Y_BIAS = -0.25;
  const camLookTarget = new THREE.Vector3(0, 0.35 + CAM_Y_BIAS, 0);
  camera.position.copy(camLookTarget).add(camOffsetCurrent);
  camera.lookAt(camLookTarget);

  const renderer = new THREE.WebGLRenderer({
    canvas: canvasEl,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // ── Shadow-casting sun light (scooters are unshaded MeshBasicMaterial, still cast soft shadows) ──
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
  dirLight.position.set(4, 9, 5);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(512, 512);
  dirLight.shadow.camera.near = 1;
  dirLight.shadow.camera.far = 25;
  const shadowExtent = 6.5;
  dirLight.shadow.camera.left = -shadowExtent;
  dirLight.shadow.camera.right = shadowExtent;
  dirLight.shadow.camera.top = shadowExtent;
  dirLight.shadow.camera.bottom = -shadowExtent;
  dirLight.shadow.bias = -0.002;
  scene.add(dirLight);
  scene.add(dirLight.target);

  // Invisible shadow-catching floor — soft contact shadows on pure #d9dfdc
  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.ShadowMaterial({ opacity: 0.14 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  // ── Shared Scooter Geometries (exact RentalScooter.tscn dimensions) ──
  const GEO = {
    deck: new THREE.BoxGeometry(0.18, 0.045, 0.64),
    wheel: new THREE.CylinderGeometry(0.1, 0.1, 0.055, 12),
    stem: new THREE.CylinderGeometry(0.04, 0.04, 0.84, 6),
    statusRing: new THREE.CylinderGeometry(0.047, 0.047, 0.055, 6),
    battery: new THREE.BoxGeometry(0.09, 0.274, 0.085),
    handlebar: new THREE.CylinderGeometry(0.04, 0.04, 0.48, 6),
    spark: new THREE.BoxGeometry(0.065, 0.065, 0.065),
  };

  const MAT_ACCENT = new THREE.MeshBasicMaterial({ color: COLOR_ACCENT });
  const MAT_BATTERY = new THREE.MeshBasicMaterial({ color: COLOR_BATTERY });
  const MAT_SPARK = new THREE.MeshBasicMaterial({ color: COLOR_SPARK });

  // Soft radial glow halo texture auto-tinted to COLOR_LED (works cleanly on #d9dfdc)
  function makeGlowTexture(hexColor) {
    const size = 128;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const col = new THREE.Color(hexColor);
    const r = Math.round(col.r * 255);
    const g = Math.round(col.g * 255);
    const b = Math.round(col.b * 255);
    const cr = Math.min(255, Math.round(r + (255 - r) * 0.65));
    const cg = Math.min(255, Math.round(g + (255 - g) * 0.65));
    const cb = Math.min(255, Math.round(b + (255 - b) * 0.65));

    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0.0, `rgba(${cr}, ${cg}, ${cb}, 0.95)`);
    grad.addColorStop(0.24, `rgba(${r}, ${g}, ${b}, 0.85)`);
    grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.32)`);
    grad.addColorStop(1.0, `rgba(${r}, ${g}, ${b}, 0.0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const ledGlowTexture = makeGlowTexture(COLOR_LED);

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function angleDiff(from, to) {
    let diff = ((to - from + Math.PI) % TAU + TAU) % TAU - Math.PI;
    return diff;
  }

  function createScooter(config) {
    const root = new THREE.Group();
    const visualRoot = new THREE.Group();
    root.add(visualRoot);

    const primaryMat = new THREE.MeshBasicMaterial({ color: config.primaryColor });
    const ledMat = new THREE.MeshBasicMaterial({ color: COLOR_LED });

    const deck = new THREE.Mesh(GEO.deck, primaryMat);
    deck.position.set(0, 0.115, 0);
    deck.castShadow = true;
    visualRoot.add(deck);

    const frontWheel = new THREE.Mesh(GEO.wheel, MAT_ACCENT);
    frontWheel.rotation.z = Math.PI / 2;
    frontWheel.position.set(0, 0.1, -0.32);
    frontWheel.castShadow = true;
    visualRoot.add(frontWheel);

    const rearWheel = new THREE.Mesh(GEO.wheel, MAT_ACCENT);
    rearWheel.rotation.z = Math.PI / 2;
    rearWheel.position.set(0, 0.1, 0.322);
    rearWheel.castShadow = true;
    visualRoot.add(rearWheel);

    const stemPivot = new THREE.Group();
    stemPivot.position.set(0, 0.13, -0.26);
    stemPivot.rotation.x = -8 * DEG;
    visualRoot.add(stemPivot);

    const stem = new THREE.Mesh(GEO.stem, primaryMat);
    stem.position.set(0, 0.405, 0.108);
    stem.rotation.x = 18.8 * DEG;
    stem.castShadow = true;
    stemPivot.add(stem);

    const statusRing = new THREE.Mesh(GEO.statusRing, ledMat);
    statusRing.position.set(0, 0.27, 0);
    stem.add(statusRing);

    const glowMat = new THREE.SpriteMaterial({
      map: ledGlowTexture,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const ledGlow = new THREE.Sprite(glowMat);
    ledGlow.scale.setScalar(GLOW_SIZE);
    statusRing.add(ledGlow);

    const battery = new THREE.Mesh(GEO.battery, MAT_BATTERY);
    battery.position.set(0, 0.104, 0.086);
    battery.rotation.x = 16 * DEG;
    battery.castShadow = true;
    stemPivot.add(battery);

    const handlebarPivot = new THREE.Group();
    handlebarPivot.position.set(0, 0.84, 0);
    stemPivot.add(handlebarPivot);

    const handlebar = new THREE.Mesh(GEO.handlebar, MAT_ACCENT);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, -0.067, 0.204);
    handlebar.castShadow = true;
    handlebarPivot.add(handlebar);

    const sparkFx = new THREE.Mesh(GEO.spark, MAT_SPARK);
    sparkFx.position.set(0, 0.118, 0.108);
    sparkFx.visible = false;
    stemPivot.add(sparkFx);

    // Apply exact broken state from RentalScooter.gd
    const s = config.sideSign;
    switch (config.brokenState) {
      case "BENT_HANDLEBAR":
        handlebarPivot.rotation.set(12 * DEG, 10 * DEG * s, 45 * DEG * s);
        visualRoot.rotation.set(0, 0, 7 * DEG * s);
        break;
      case "MISSING_WHEEL":
        if (config.missingFront) {
          frontWheel.visible = false;
          visualRoot.rotation.set(-16 * DEG, 0, 10 * DEG * s);
        } else {
          rearWheel.visible = false;
          visualRoot.rotation.set(16 * DEG, 0, 10 * DEG * s);
        }
        visualRoot.position.y = -0.02;
        break;
      case "TILTED_STEM":
        stemPivot.rotation.set(-38 * DEG, 0, 22 * DEG * s);
        visualRoot.rotation.set(0, 0, -12 * DEG * s);
        break;
      case "LYING_FLAT":
        visualRoot.rotation.set(0, 0, 84 * DEG * s);
        visualRoot.position.y = 0.09;
        handlebarPivot.rotation.z = -18 * DEG * s;
        break;
      case "SPUTTERING_TILT":
        visualRoot.rotation.set(10 * DEG, 0, -26 * DEG * s);
        stemPivot.rotation.set(-18 * DEG, 0, 16 * DEG * s);
        sparkFx.visible = true;
        break;
    }

    return {
      root,
      visualRoot,
      sparkFx,
      statusRing,
      ledMat,
      ledGlow,
      glowMat,
      config,
      baseVisualPos: visualRoot.position.clone(),
      baseVisualRot: visualRoot.rotation.clone(),
      ledPhase: Math.random() * TAU,
      sparkTimer: Math.random() * 4,
      // Flight / scatter state
      vel: new THREE.Vector3(),
      spin: new THREE.Vector3(),
      flying: false,
      flightElapsed: 0,
      shakeTime: Math.random() * 5,
    };
  }

  // ── Cross-shaped `+` Dust Particle System (exact cross_particle_shader.gdshader) ──
  function makeCrossTexture() {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#ffffff";
    const thick = Math.round(size * 0.22);
    const len = Math.round(size * 0.92);
    const offsetT = Math.round((size - thick) / 2);
    const offsetL = Math.round((size - len) / 2);
    ctx.fillRect(offsetL, offsetT, len, thick);
    ctx.fillRect(offsetT, offsetL, thick, len);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    return tex;
  }

  const crossTexture = makeCrossTexture();
  const DUST_POOL_SIZE = 22;
  const dustParticles = [];

  // Exact color ramp from ScooterTotem.tscn Gradient_dust
  const DUST_STOPS = [
    { t: 0.0, r: 1.0, g: 0.78, b: 0.2, a: 0.0 },
    { t: 0.2, r: 1.0, g: 0.45, b: 0.1, a: 0.92 },
    { t: 0.7, r: 0.85, g: 0.22, b: 0.06, a: 0.65 },
    { t: 1.0, r: 0.45, g: 0.12, b: 0.05, a: 0.0 },
  ];

  function sampleDustColor(t, outColor) {
    for (let i = 0; i < DUST_STOPS.length - 1; i++) {
      const a = DUST_STOPS[i];
      const b = DUST_STOPS[i + 1];
      if (t >= a.t && t <= b.t) {
        const f = (t - a.t) / (b.t - a.t);
        outColor.setRGB(
          a.r + (b.r - a.r) * f,
          a.g + (b.g - a.g) * f,
          a.b + (b.b - a.b) * f
        );
        return a.a + (b.a - a.a) * f;
      }
    }
    outColor.setRGB(0.45, 0.12, 0.05);
    return 0;
  }

  for (let i = 0; i < DUST_POOL_SIZE; i++) {
    const mat = new THREE.SpriteMaterial({
      map: crossTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.visible = false;
    scene.add(sprite);
    dustParticles.push({
      sprite,
      mat,
      active: false,
      age: 0,
      lifetime: 0.65,
      vel: new THREE.Vector3(),
      baseScale: 0.22,
    });
  }

  function emitDust(origin, burst = false) {
    const p = dustParticles.find((d) => !d.active);
    if (!p) return;
    const rad = burst ? 0.45 : 0.62;
    const ang = Math.random() * TAU;
    const r = Math.random() * rad;
    p.sprite.position.set(
      origin.x + Math.cos(ang) * r,
      origin.y + 0.22 + Math.random() * 0.35,
      origin.z + Math.sin(ang) * r
    );
    const spd = burst ? randRange(1.2, 2.8) : randRange(0.35, 0.78);
    p.vel.set(
      Math.cos(ang) * spd * (burst ? 0.9 : 0.45),
      randRange(0.45, burst ? 1.9 : 0.95),
      Math.sin(ang) * spd * (burst ? 0.9 : 0.45)
    );
    p.age = 0;
    p.lifetime = burst ? randRange(0.55, 0.95) : randRange(0.45, 0.85);
    p.baseScale = randRange(0.16, 0.34);
    p.active = true;
    p.sprite.visible = true;
  }

  // ── Totem & Scatter State Machine ──────────────────────────
  const totemGroup = new THREE.Group();
  const stackRoot = new THREE.Group();
  totemGroup.add(stackRoot);
  scene.add(totemGroup);

  const scatteredGroup = new THREE.Group();
  scene.add(scatteredGroup);

  const CLUTTER_RADIUS = 0.68;
  const CLUTTER_HEIGHT = 0.42;
  const SHUFFLE_SPEED = 1.15;
  const SHUFFLE_CADENCE = 3.0;
  const WANDER_RADIUS = 6.5;

  let mode = "TOTEM"; // "TOTEM" | "SCATTERED" | "GATHERING"
  let modeTimer = 0;
  let shufflePhase = 0;
  let headingYaw = randRange(-0.8, 0.8);
  let wanderTurnRate = 0.35;
  let wanderTimer = 1.8;
  let dustAccumulator = 0;
  let dustStepAcc = 0;
  const totemVel = new THREE.Vector3();
  const homeXZ = new THREE.Vector2(0, 0);
  const gatherTarget = new THREE.Vector3();

  const members = [];
  const scatteredScooters = [];

  function buildInitialTotem(centerPos = new THREE.Vector3(0, 0, 0), existingConfigs = null) {
    // Clear previous members
    while (stackRoot.children.length) stackRoot.remove(stackRoot.children[0]);
    members.length = 0;

    totemGroup.position.set(centerPos.x, 0, centerPos.z);
    homeXZ.set(centerPos.x, centerPos.z);
    totemGroup.visible = true;
    totemVel.set(0, 0, 0);

    const count = existingConfigs ? existingConfigs.length : SCOOTER_COUNT;
    for (let idx = 0; idx < count; idx++) {
      const config = existingConfigs
        ? existingConfigs[idx]
        : {
          primaryColor: COLOR_PRIMARY,
          brokenState: BROKEN_STATES[idx % BROKEN_STATES.length],
          sideSign: idx % 2 === 0 ? 1 : -1,
          missingFront: idx % 3 !== 0,
        };

      const pivot = new THREE.Group();
      stackRoot.add(pivot);

      const angle = idx * 2.39996 + randRange(-0.35, 0.35);
      const dist = randRange(0.15, CLUTTER_RADIUS);
      const centerFactor = 1.0 - Math.min(dist / CLUTTER_RADIUS, 1.0);
      const baseY = 0.06 + centerFactor * CLUTTER_HEIGHT + randRange(0.0, 0.14);
      const homePos = new THREE.Vector3(Math.cos(angle) * dist, baseY, Math.sin(angle) * dist);
      pivot.position.copy(homePos);

      const inwardYaw = Math.atan2(-homePos.x, -homePos.z) + randRange(-0.55, 0.55);
      const baseRot = new THREE.Euler(
        randRange(-18, 26) * DEG,
        inwardYaw,
        randRange(-24, 24) * DEG
      );
      pivot.rotation.copy(baseRot);

      const scooter = createScooter(config);
      scooter.root.scale.setScalar(0.35);
      pivot.add(scooter.root);

      members.push({
        pivot,
        scooter,
        config,
        homePos,
        baseRot,
        phase: Math.random() * TAU,
        speedMult: randRange(0.75, 1.35),
        orbitSpeed: randRange(-0.35, 0.35),
        pop: 0.35,
      });
    }

    mode = "TOTEM";
    modeTimer = 0;
  }

  function explodeTotem() {
    if (mode !== "TOTEM") return;

    const center = totemGroup.position.clone();
    const configs = members.map((m) => m.config);

    // Emit celebratory burst of `+` dust
    for (let i = 0; i < 10; i++) emitDust(center, true);

    totemGroup.visible = false;
    while (scatteredGroup.children.length) scatteredGroup.remove(scatteredGroup.children[0]);
    scatteredScooters.length = 0;

    configs.forEach((cfg, i) => {
      const scooter = createScooter(cfg);
      const angle = (i / configs.length) * TAU + randRange(-0.35, 0.35);
      const horizSpeed = randRange(2.6, 5.2);
      scooter.root.position.set(
        center.x + Math.cos(angle) * 0.25,
        0.38,
        center.z + Math.sin(angle) * 0.25
      );
      scooter.root.rotation.y = Math.random() * TAU;
      scooter.vel.set(
        Math.cos(angle) * horizSpeed,
        randRange(4.8, 7.6),
        Math.sin(angle) * horizSpeed
      );
      scooter.spin.set(
        randRange(-9, 9),
        randRange(-11, 11),
        randRange(-9, 9)
      );
      scooter.flying = true;
      scooter.flightElapsed = 0;
      scooter.fallenSide = Math.random() < 0.5 ? -1 : 1;
      scooter.settledPos = new THREE.Vector3(0, 0.09, 0);
      scooter.settledRot = new THREE.Euler(0, 0, 84 * DEG * scooter.fallenSide);
      scatteredGroup.add(scooter.root);
      scatteredScooters.push(scooter);
    });

    mode = "SCATTERED";
    modeTimer = 0;
  }

  const ledBaseColor = new THREE.Color(COLOR_LED);

  function updateScooterEffects(scooter, dt, awake) {
    // Glowing status LED + radial halo breathing / wake pulse
    scooter.ledPhase = (scooter.ledPhase + dt * 1.9) % TAU;
    const breath = 0.5 + 0.5 * Math.sin(scooter.ledPhase);
    const level = awake ? 1.0 : 0.65 + 0.35 * breath;
    scooter.ledMat.color.copy(ledBaseColor).multiplyScalar(level);
    scooter.glowMat.opacity = awake ? 1.0 : 0.42 + 0.52 * breath;
    scooter.ledGlow.scale.setScalar(GLOW_SIZE * (awake ? 1.32 : 0.78 + 0.32 * breath));

    // Sputtering spark flicker
    if (scooter.config.brokenState === "SPUTTERING_TILT") {
      scooter.sparkTimer += dt;
      const fl = (scooter.sparkTimer * 7.5) % 1.0;
      const show = fl < 0.28 || (fl > 0.42 && fl < 0.52);
      scooter.sparkFx.visible = show;
      if (show) {
        const sc = randRange(0.7, 1.45);
        scooter.sparkFx.scale.setScalar(sc);
      }
    }
  }

  function triggerScatter() {
    if (mode === "TOTEM") {
      explodeTotem();
    } else if (mode === "SCATTERED") {
      // Allow re-kicking settled scooters playfully
      for (const s of scatteredScooters) {
        const ang = Math.random() * TAU;
        const spd = randRange(2.2, 4.4);
        s.vel.set(Math.cos(ang) * spd, randRange(4.0, 6.2), Math.sin(ang) * spd);
        s.spin.set(randRange(-8, 8), randRange(-10, 10), randRange(-8, 8));
        s.flying = true;
        s.flightElapsed = 0;
      }
      modeTimer = 0;
    }
  }

  // Click or press Enter/Space on the stage to scatter the totem!
  containerEl.addEventListener("click", triggerScatter);
  containerEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerScatter();
    }
  });

  // ── Resize handling ────────────────────────────────────────
  function resize() {
    const w = containerEl.clientWidth || 640;
    const h = containerEl.clientHeight || 280;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(containerEl);

  // ── Main Simulation Tick ───────────────────────────────────
  const tmpColor = new THREE.Color();
  const focusPos = new THREE.Vector3();

  function step(dt) {
    if (mode === "TOTEM") {
      // 1. Wander across the floor around homeXZ
      wanderTimer -= dt;
      if (wanderTimer <= 0) {
        wanderTurnRate = randRange(-0.85, 0.85);
        wanderTimer = randRange(1.4, 3.2);
      }

      let desiredTurn = wanderTurnRate;
      const dx = totemGroup.position.x - homeXZ.x;
      const dz = totemGroup.position.z - homeXZ.y;
      if (Math.hypot(dx, dz) > WANDER_RADIUS) {
        const homeYaw = Math.atan2(dx, dz);
        desiredTurn = angleDiff(headingYaw, homeYaw) * 1.5;
      }

      headingYaw += Math.max(-1.8, Math.min(1.8, desiredTurn)) * dt;
      totemGroup.rotation.y = headingYaw;

      // 2. Shuffle lurch velocity + heap sway
      shufflePhase = (shufflePhase + SHUFFLE_CADENCE * dt) % TAU;
      const stepLurch = 0.4 + 0.6 * Math.abs(Math.sin(shufflePhase));
      const fwdX = -Math.sin(headingYaw);
      const fwdZ = -Math.cos(headingYaw);

      totemVel.x += (fwdX * SHUFFLE_SPEED * stepLurch - totemVel.x) * Math.min(5 * dt, 1);
      totemVel.z += (fwdZ * SHUFFLE_SPEED * stepLurch - totemVel.z) * Math.min(5 * dt, 1);
      totemGroup.position.x += totemVel.x * dt;
      totemGroup.position.z += totemVel.z * dt;

      stackRoot.rotation.z = Math.sin(shufflePhase) * 0.09;
      stackRoot.rotation.x = Math.cos(shufflePhase * 2) * 0.036;

      // 3. Individual scooters scrambling/climbing toward center
      for (const m of members) {
        m.phase = (m.phase + 2.8 * m.speedMult * dt) % TAU;
        const p = m.phase;

        const orbitRot = m.orbitSpeed * dt;
        const cosO = Math.cos(orbitRot);
        const sinO = Math.sin(orbitRot);
        const nx = m.homePos.x * cosO - m.homePos.z * sinO;
        const nz = m.homePos.x * sinO + m.homePos.z * cosO;
        m.homePos.x = nx;
        m.homePos.z = nz;

        const len = Math.hypot(nx, nz) || 1;
        const inX = -nx / len;
        const inZ = -nz / len;
        const surge = Math.sin(p) * 0.24;
        const hop = Math.max(0, Math.cos(p)) * 0.22;

        m.pivot.position.set(
          nx + inX * surge,
          m.homePos.y + hop,
          nz + inZ * surge
        );

        m.baseRot.y += orbitRot;
        m.pivot.rotation.set(
          m.baseRot.x + Math.sin(p) * 0.35,
          m.baseRot.y + Math.sin(p * 0.7) * 0.25,
          m.baseRot.z + Math.cos(p * 1.6) * 0.28
        );

        if (m.pop < 1.0) {
          m.pop = Math.min(1.0, m.pop + (1.0 - m.pop) * Math.min(10 * dt, 1));
          if (m.pop > 0.995) m.pop = 1.0;
          m.scooter.root.scale.setScalar(m.pop);
        }

        updateScooterEffects(m.scooter, dt, false);
      }

      // Emit continuous warm `+` dust puffs
      dustAccumulator += dt;
      if (dustAccumulator >= 0.14) {
        dustAccumulator = 0;
        emitDust(totemGroup.position, false);
      }

      focusPos.copy(totemGroup.position).add(new THREE.Vector3(0, 0.35 + CAM_Y_BIAS, 0));
      camOffsetCurrent.lerp(CAM_OFFSET_TOTEM, Math.min(3.2 * dt, 1));
    } else if (mode === "SCATTERED") {
      let anyFlying = false;
      const centroid = new THREE.Vector3();

      for (const s of scatteredScooters) {
        updateScooterEffects(s, dt, true);
        if (s.flying) {
          anyFlying = true;
          s.flightElapsed += dt;
          s.vel.y -= 18.0 * dt;
          s.root.position.addScaledVector(s.vel, dt);
          s.visualRoot.rotation.x += s.spin.x * dt;
          s.visualRoot.rotation.y += s.spin.y * dt;
          s.visualRoot.rotation.z += s.spin.z * dt;

          // Keep reasonably framed near explosion origin
          if (s.root.position.y <= 0.04 && s.vel.y <= 0) {
            s.root.position.y = 0.04;
            if (Math.abs(s.vel.y) > 1.8) {
              s.vel.y = Math.abs(s.vel.y) * 0.42;
              s.vel.x *= 0.72;
              s.vel.z *= 0.72;
              s.spin.multiplyScalar(0.65);
            } else {
              s.vel.y = 0;
              const spd = Math.hypot(s.vel.x, s.vel.z);
              const nextSpd = Math.max(0, spd - 8.5 * dt);
              if (spd > 0.001) {
                s.vel.x *= nextSpd / spd;
                s.vel.z *= nextSpd / spd;
              }
              s.spin.lerp(new THREE.Vector3(0, 0, 0), Math.min(9 * dt, 1));
              // Settle naturally fallen on its side where it landed (never snapping upright)
              const fallZ = 84 * DEG * s.fallenSide;
              s.visualRoot.rotation.x += (0 - s.visualRoot.rotation.x) * Math.min(8 * dt, 1);
              s.visualRoot.rotation.z += (fallZ - s.visualRoot.rotation.z) * Math.min(8 * dt, 1);
              s.visualRoot.position.y += (0.09 - s.visualRoot.position.y) * Math.min(8 * dt, 1);
              if (nextSpd < 0.18 || s.flightElapsed > 3.5) {
                s.flying = false;
                s.vel.set(0, 0, 0);
                s.settledPos.copy(s.visualRoot.position);
                s.settledRot.copy(s.visualRoot.rotation);
              }
            }
          }
        }
        centroid.add(s.root.position);
      }

      centroid.divideScalar(Math.max(1, scatteredScooters.length));
      focusPos.set(centroid.x, 0.3 + CAM_Y_BIAS, centroid.z);
      camOffsetCurrent.lerp(CAM_OFFSET_SCATTER, Math.min(4.0 * dt, 1));

      if (!anyFlying) {
        modeTimer += dt;
        if (modeTimer >= 1.45) {
          gatherTarget.set(centroid.x, 0, centroid.z);
          mode = "GATHERING";
          modeTimer = 0;
        }
      }
    } else if (mode === "GATHERING") {
      modeTimer += dt;
      for (const s of scatteredScooters) {
        updateScooterEffects(s, dt, true);
        s.shakeTime += dt;
        // Shiver and drag inward directly from the exact fallen pose on the floor
        s.root.position.lerp(gatherTarget, Math.min(2.6 * dt, 1));
        s.visualRoot.position.set(
          s.settledPos.x + Math.sin(s.shakeTime * 48) * 0.04,
          s.settledPos.y + Math.abs(Math.sin(s.shakeTime * 32)) * 0.05,
          s.settledPos.z + Math.cos(s.shakeTime * 44) * 0.04
        );
        s.visualRoot.rotation.set(
          s.settledRot.x + Math.sin(s.shakeTime * 38) * 8 * DEG,
          s.settledRot.y,
          s.settledRot.z + Math.cos(s.shakeTime * 42) * 10 * DEG
        );
      }

      focusPos.set(gatherTarget.x, 0.35 + CAM_Y_BIAS, gatherTarget.z);
      camOffsetCurrent.lerp(CAM_OFFSET_TOTEM, Math.min(2.5 * dt, 1));

      if (modeTimer >= 1.1) {
        const configs = scatteredScooters.map((s) => s.config);
        while (scatteredGroup.children.length) scatteredGroup.remove(scatteredGroup.children[0]);
        scatteredScooters.length = 0;
        buildInitialTotem(gatherTarget, configs);
      }
    }

    // Update 8 fps `+` dust particles
    dustStepAcc += dt;
    const dustStep = 1 / DUST_FPS;
    if (dustStepAcc >= dustStep) {
      const pdt = dustStepAcc;
      dustStepAcc = 0;
      for (const p of dustParticles) {
        if (!p.active) continue;
        p.age += pdt;
        const t = p.age / p.lifetime;
        if (t >= 1) {
          p.active = false;
          p.sprite.visible = false;
          continue;
        }
        p.vel.y += 0.65 * pdt; // gentle upward buoyancy matching ScooterTotem.tscn
        p.sprite.position.addScaledVector(p.vel, pdt);

        const alpha = sampleDustColor(t, tmpColor);
        p.mat.color.copy(tmpColor);
        p.mat.opacity = alpha;
        // Scale curve: 0.4 -> 1.0 at t=0.2 -> 0 at t=1.0
        const scaleCurve = t < 0.2 ? 0.4 + (t / 0.2) * 0.6 : 1.0 - (t - 0.2) / 0.8;
        p.sprite.scale.setScalar(p.baseScale * Math.max(0.01, scaleCurve));
      }
    }

    // Smooth follow camera + keep shadow floor and sun light centered around totem
    camLookTarget.lerp(focusPos, Math.min(4.2 * dt, 1));
    camera.position.copy(camLookTarget).add(camOffsetCurrent);
    camera.lookAt(camLookTarget);

    shadowFloor.position.set(camLookTarget.x, 0, camLookTarget.z);
    dirLight.position.set(camLookTarget.x + 4, 9, camLookTarget.z + 5);
    dirLight.target.position.set(camLookTarget.x, 0, camLookTarget.z);
  }

  // Start assembled totem
  buildInitialTotem(new THREE.Vector3(0, 0, 0));

  // Respect prefers-reduced-motion (render single crisp still frame)
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    step(0.04);
    renderer.render(scene, camera);
    return;
  }

  // Smooth native 60fps loop, auto-paused in hidden tabs
  let lastRender = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    if (document.hidden) {
      lastRender = now;
      return;
    }
    const dt = lastRender ? Math.min((now - lastRender) / 1000, 0.05) : 1 / 60;
    lastRender = now;
    step(dt);
    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}
