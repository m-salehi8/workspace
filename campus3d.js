// Full-Bleed Interior Multi-Room Architectural Workflow Studio (Three.js via OfficeScene).
// True inside-the-building eye-level PerspectiveCamera experience: continuous oak/terrazzo studio floor,
// coffered skylight ceiling, adjoining glass-walled Agent Rooms with open archways, larger sculpted Tool-Bots,
// overhead glowing ceiling conduits, smooth room-to-room walk-through glides, and WASD/drag interior look.

window.createWorkflowCampus = function createWorkflowCampus({
  container,
  engine,
  onSelectRoom,
  onSelectBot,
  onSelectEmptySlot,
  onHoverChange,
  onProjectLabels,
}) {
  const { THREE, OrbitControls, RoundedBoxGeometry } = window.OfficeScene;

  const isSoftwareGl = (() => {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return false;
    }
  })();

  // Create a genuine Three.js PerspectiveCamera backed by the bundled Camera + Matrix4.makePerspective.
  function createPerspectiveCamera(fov = 56, aspect = 1.6, near = 0.15, far = 90) {
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, near, far);
    delete cam.isOrthographicCamera;
    cam.isPerspectiveCamera = true;
    cam.type = 'PerspectiveCamera';
    cam.fov = fov;
    cam.aspect = aspect;
    cam.near = near;
    cam.far = far;
    cam.zoom = 1;
    cam.updateProjectionMatrix = function updateProjectionMatrix() {
      const top = (this.near * Math.tan(THREE.MathUtils.degToRad(0.5 * this.fov))) / this.zoom;
      const height = 2 * top;
      const width = this.aspect * height;
      const left = -0.5 * width;
      this.projectionMatrix.makePerspective(left, left + width, top, top - height, this.near, this.far);
      this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
    };
    cam.updateProjectionMatrix();
    return cam;
  }

  const canvas = document.createElement('canvas');
  canvas.dataset.testid = 'campus-canvas';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  container.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isSoftwareGl,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  if (typeof THREE.ACESFilmicToneMapping !== 'undefined') {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
  }
  renderer.setClearColor(0x0b111e, 1);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  if (typeof THREE.FogExp2 !== 'undefined') {
    scene.fog = new THREE.FogExp2(0x0b111e, 0.011);
  }
  const initW = Math.max(container.clientWidth || window.innerWidth, 320);
  const initH = Math.max(container.clientHeight || window.innerHeight, 320);
  const camera = createPerspectiveCamera(42, initW / initH, 0.3, 140);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.08;
  controls.enablePan = true;
  controls.enableZoom = true;
  controls.minDistance = 6.2;
  controls.maxDistance = 26;
  controls.minPolarAngle = 0.24;
  controls.maxPolarAngle = 0.92;
  controls.rotateSpeed = 0.58;
  controls.panSpeed = 0.85;

  // Balanced 3-point nocturnal studio rig: cool twilight hemi + warm key + teal/sky rim fill.
  const hemi = new THREE.HemisphereLight(0x94a3b8, 0x1e293b, 1.28);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.42);
  keyLight.position.set(8, 17, 11);
  keyLight.castShadow = !isSoftwareGl;
  if (keyLight.castShadow) {
    keyLight.shadow.mapSize.set(1024, 1024);
    Object.assign(keyLight.shadow.camera, {
      left: -18,
      right: 18,
      top: 18,
      bottom: -18,
      near: 1,
      far: 45,
    });
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
  fillLight.position.set(-10, 10, -13);
  scene.add(fillLight);

  const maxAniso = renderer.capabilities?.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1;

  function paint(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  }

  // Dark obsidian architectural materials (dark charcoal planks, midnight plaster walls, slate corridor, glass partitions).
  const mats = {
    studioFloor: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.04,
      map: (() => {
        const tex = paint(512, 512, (ctx, w, h) => {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, w, h);
          const plankH = 32;
          for (let row = 0; row < h / plankH; row++) {
            const y = row * plankH;
            const offset = (row % 2) * 128;
            for (let x = -128; x < w + 128; x += 256) {
              const shade = ((row * 17 + x * 13) % 7) - 3;
              ctx.fillStyle = `rgb(${17 + shade}, ${25 + shade}, ${40 + shade})`;
              ctx.fillRect(x + offset, y, 255, plankH - 1);
              ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
              ctx.lineWidth = 1;
              ctx.strokeRect(x + offset, y, 256, plankH);
            }
          }
        });
        const REPEAT_WRAP = THREE.RepeatWrapping || 1000;
        tex.wrapS = REPEAT_WRAP;
        tex.wrapT = REPEAT_WRAP;
        tex.repeat.set(9, 9);
        return tex;
      })(),
    }),
    galleryRunner: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.74,
      metalness: 0.05,
      map: (() => {
        const tex = paint(512, 512, (ctx, w, h) => {
          ctx.fillStyle = '#151f33';
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
          ctx.lineWidth = 2;
          for (let i = 0; i <= w; i += 64) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i, h);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i);
            ctx.lineTo(w, i);
            ctx.stroke();
          }
        });
        const REPEAT_WRAP = THREE.RepeatWrapping || 1000;
        tex.wrapS = REPEAT_WRAP;
        tex.wrapT = REPEAT_WRAP;
        tex.repeat.set(3, 3);
        return tex;
      })(),
    }),
    ceiling: new THREE.MeshStandardMaterial({
      color: 0x11192b,
      emissive: 0x0b111e,
      emissiveIntensity: 0.4,
      roughness: 0.86,
      metalness: 0.04,
    }),
    skylightGlow: new THREE.MeshBasicMaterial({ color: 0x1e293b }),
    windowSky: new THREE.MeshBasicMaterial({
      side: 2,
      map: paint(512, 256, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#070b14');
        g.addColorStop(0.55, '#0f172a');
        g.addColorStop(0.85, '#132038');
        g.addColorStop(1, '#162540');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        for (let i = 0; i < 9; i++) {
          ctx.beginPath();
          ctx.arc(36 + i * 58, h * 0.86, 38 + (i % 3) * 14, 0, Math.PI * 2);
          ctx.fill();
        }
      }),
    }),
    outerWall: new THREE.MeshStandardMaterial({
      color: 0x11192b,
      emissive: 0x0b111e,
      emissiveIntensity: 0.28,
      roughness: 0.78,
      metalness: 0.04,
    }),
    warmPlaster: new THREE.MeshStandardMaterial({
      color: 0x162033,
      emissive: 0x0f172a,
      emissiveIntensity: 0.24,
      roughness: 0.72,
      metalness: 0.04,
    }),
    timberSlat: new THREE.MeshStandardMaterial({ color: 0x6b4d32, roughness: 0.64, metalness: 0.03 }),
    ceilingBeam: new THREE.MeshStandardMaterial({
      color: 0x5c432c,
      emissive: 0x1c140d,
      emissiveIntensity: 0.22,
      roughness: 0.68,
      metalness: 0.03,
    }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.22, metalness: 0.08 }),
    softShell: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.56, metalness: 0.04 }),
    warmOak: new THREE.MeshStandardMaterial({ color: 0x9c6e44, roughness: 0.58, metalness: 0.03 }),
    oakDark: new THREE.MeshStandardMaterial({ color: 0x5c3e24, roughness: 0.64, metalness: 0.03 }),
    deskPad: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.86, metalness: 0.04 }),
    bronzeFrame: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.34, metalness: 0.24 }),
    darkVisor: new THREE.MeshStandardMaterial({ color: 0x070b14, roughness: 0.07, metalness: 0.22 }),
    brushedSilver: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.24 }),
    champagneGold: new THREE.MeshStandardMaterial({ color: 0xe3b45e, roughness: 0.22, metalness: 0.24 }),
    glass: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.1,
      metalness: 0.08,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      side: 2,
    }),
    chairFabric: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.84, metalness: 0.02 }),
    leafDark: new THREE.MeshStandardMaterial({ color: 0x14533a, roughness: 0.72, metalness: 0.02 }),
    leafBright: new THREE.MeshStandardMaterial({ color: 0x2d8659, roughness: 0.64, metalness: 0.02 }),
    potTerracotta: new THREE.MeshStandardMaterial({ color: 0xb86d4b, roughness: 0.76, metalness: 0.02 }),
    whiteSpark: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    rosyBlush: new THREE.MeshBasicMaterial({ color: 0xfca5a5, transparent: true, opacity: 0.82 }),
    lensTint: new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.24 }),
    conduitTrack: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.18 }),
    shadowPlane: new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: paint(256, 256, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 16, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(2, 6, 23, 0.56)');
        g.addColorStop(0.58, 'rgba(2, 6, 23, 0.22)');
        g.addColorStop(1, 'rgba(2, 6, 23, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }),
    }),
  };

  const geos = {
    unitBox: new THREE.BoxGeometry(1, 1, 1),
    unitPlane: new THREE.PlaneGeometry(1, 1),
    unitSphere: new THREE.SphereGeometry(1, 20, 14),
    unitCyl: new THREE.CylinderGeometry(1, 1, 1, 20),
    taperTorso: new THREE.CylinderGeometry(0.21, 0.295, 0.42, 22),
    taperPot: new THREE.CylinderGeometry(0.32, 0.24, 0.48, 20),
    roundedBoxCache: new Map(),
  };

  function getRoundedGeo(w, h, d, r = 0.06) {
    const key = `${w.toFixed(2)}_${h.toFixed(2)}_${d.toFixed(2)}_${r.toFixed(3)}`;
    if (!geos.roundedBoxCache.has(key)) {
      geos.roundedBoxCache.set(key, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 3, h / 3, d / 3)));
    }
    return geos.roundedBoxCache.get(key);
  }

  function addBox(parent, mat, x, y, z, w, h, d, r = 0) {
    const m = new THREE.Mesh(r > 0 ? getRoundedGeo(w, h, d, r) : geos.unitBox, mat);
    if (r === 0) m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = !isSoftwareGl;
    parent.add(m);
    return m;
  }

  function addBall(parent, mat, x, y, z, rx, ry = rx, rz = rx) {
    const m = new THREE.Mesh(geos.unitSphere, mat);
    m.scale.set(rx, ry, rz);
    m.position.set(x, y, z);
    m.castShadow = !isSoftwareGl;
    parent.add(m);
    return m;
  }

  function addCyl(parent, mat, x, y, z, r, h) {
    const m = new THREE.Mesh(geos.unitCyl, mat);
    m.scale.set(r, h, r);
    m.position.set(x, y, z);
    m.castShadow = !isSoftwareGl;
    parent.add(m);
    return m;
  }

  function addShadow(parent, x, z, sx, sz, y = 0.015) {
    const m = new THREE.Mesh(geos.unitPlane, mats.shadowPlane);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.scale.set(sx, sz, 1);
    parent.add(m);
    return m;
  }

  function addPlant(parent, x, z, scale = 1, warmPot = true) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    parent.add(g);
    addShadow(g, 0, 0, 1.45, 1.45, 0.018);

    // Mid-century walnut planter stand legs.
    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 2 + Math.PI / 4;
      addCyl(g, mats.oakDark, Math.cos(ang) * 0.26, 0.16, Math.sin(ang) * 0.26, 0.032, 0.32);
    }
    const pot = new THREE.Mesh(geos.taperPot, warmPot ? mats.potTerracotta : mats.porcelain);
    pot.position.set(0, 0.36, 0);
    pot.castShadow = !isSoftwareGl;
    g.add(pot);
    addCyl(g, mats.champagneGold, 0, 0.6, 0, 0.328, 0.028);
    addCyl(g, mats.oakDark, 0, 0.585, 0, 0.27, 0.02);
    addCyl(g, mats.timberSlat, 0, 0.84, 0, 0.052, 0.52);

    // Lush two-tier botanical crown with varied leaf tilts.
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const leaf = addBall(
        g,
        i % 2 === 0 ? mats.leafDark : mats.leafBright,
        Math.cos(a) * 0.28,
        1.04 + (i % 2) * 0.12,
        Math.sin(a) * 0.28,
        0.24,
        0.13,
        0.17,
      );
      leaf.rotation.y = -a;
      leaf.rotation.z = -0.28;
    }
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 + 0.35;
      const leaf = addBall(
        g,
        i % 2 === 0 ? mats.leafBright : mats.leafDark,
        Math.cos(a) * 0.16,
        1.26 + (i % 2) * 0.08,
        Math.sin(a) * 0.16,
        0.19,
        0.12,
        0.15,
      );
      leaf.rotation.y = -a;
      leaf.rotation.z = -0.18;
    }
    addBall(g, mats.leafBright, 0, 1.4, 0, 0.16, 0.14, 0.16);
    return g;
  }

  // === Full-Bleed Top-Down Cutaway Architectural Floorplan (No Roof Obstruction, Zero Floating Void!) ===
  const WALL_H = 2.05;
  const staticGroup = new THREE.Group();
  scene.add(staticGroup);

  // Seamless edge-to-edge architectural studio floor extending across the entire viewport in every direction.
  const mainFloor = addBox(staticGroup, mats.studioFloor, 0, -0.08, 0, 74, 0.16, 74);
  mainFloor.castShadow = false;

  // Sunlit terrazzo central cross-corridors connecting all adjoining Agent Rooms cleanly from above.
  const crossNS = addBox(staticGroup, mats.galleryRunner, 0, 0.008, 0, 2.35, 0.016, 26);
  crossNS.castShadow = false;
  const crossEW = addBox(staticGroup, mats.galleryRunner, 0, 0.009, 0, 32, 0.016, 2.35);
  crossEW.castShadow = false;

  // Architectural wall-cap trim framing the outer studio perimeter wings so adjoining suites feel cohesive wall-to-wall.
  const northPerimeter = addBox(staticGroup, mats.warmPlaster, 0, WALL_H / 2, -7.8, 34, WALL_H, 0.24);
  northPerimeter.castShadow = false;
  addBox(staticGroup, mats.deskPad, 0, WALL_H + 0.03, -7.8, 34.1, 0.06, 0.28).castShadow = false;

  // Subtle architectural lounge planters placed along corridor intersections (100% clear of all rooms & conduits).
  addPlant(staticGroup, -9.2, -6.4, 0.95, false);
  addPlant(staticGroup, 9.2, -6.4, 0.95, false);
  addPlant(staticGroup, -9.2, 6.4, 0.95, true);
  addPlant(staticGroup, 9.2, 6.4, 0.95, true);

  // Central Workflow Hub Nexus right at the corridor intersection (0, 0, 0).
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, 0, 0);
  staticGroup.add(coreGroup);
  addShadow(coreGroup, 0, 0, 2.5, 2.5, 0.018);
  addCyl(coreGroup, mats.bronzeFrame, 0, 0.08, 0, 0.96, 0.16);
  addCyl(coreGroup, mats.champagneGold, 0, 0.17, 0, 0.88, 0.026);
  addCyl(coreGroup, mats.warmPlaster, 0, 0.27, 0, 0.68, 0.2);

  const coreOrbPivot = new THREE.Group();
  coreOrbPivot.position.y = 0.82;
  coreGroup.add(coreOrbPivot);
  const coreGlobe = addBall(
    coreOrbPivot,
    new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.46,
      roughness: 0.16,
      metalness: 0.22,
    }),
    0,
    0,
    0,
    0.29,
  );
  coreGlobe.castShadow = false;

  const coreSpinners = [];
  for (const [tz, tx, rad, col] of [
    [-0.28, 0.12, 0.52, 0x14b8a6],
    [0.24, -0.1, 0.62, 0xe4b86a],
  ]) {
    const p = new THREE.Group();
    p.rotation.z = tz;
    p.rotation.x = tx;
    coreOrbPivot.add(p);
    const sp = new THREE.Group();
    p.add(sp);
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(rad, 0.014, 8, 44),
      new THREE.MeshBasicMaterial({ color: col }),
    );
    r.rotation.x = Math.PI / 2;
    sp.add(r);
    addBall(sp, new THREE.MeshBasicMaterial({ color: col }), rad, 0, 0, 0.048).castShadow = false;
    coreSpinners.push(sp);
  }

  // Full-Bleed Adjoining Room Suite Grid (all facing forward +Z so every Tool-Bot & dashboard reads cleanly from above!).
  const SUITE_BAYS = [
    { x: -4.75, z: -3.85, rotY: 0 }, // Slot 0: Top-Left Suite
    { x: 4.75, z: -3.85, rotY: 0 }, // Slot 1: Top-Right Suite
    { x: -4.75, z: 3.85, rotY: 0 }, // Slot 2: Bottom-Left Suite
    { x: 4.75, z: 3.85, rotY: 0 }, // Slot 3: Bottom-Right Suite
    { x: -12.6, z: 0, rotY: 0 }, // Slot 4: West Expansion Suite
    { x: 12.6, z: 0, rotY: 0 }, // Slot 5: East Expansion Suite
  ];

  // Dynamic workflow layers.
  const roomsContainer = new THREE.Group();
  const conduitsContainer = new THREE.Group();
  const packetsContainer = new THREE.Group();
  scene.add(roomsContainer, conduitsContainer, packetsContainer);

  const roomViews = new Map();
  const emptySlotViews = new Map();
  const conduitViews = [];
  const activePackets = [];
  const arrivalWaves = [];
  const raycastTargets = [];

  // Procedural dark-glass Room Dashboard display mounted on each room's back wall.
  function makeWallDashboardTex(room, palette, index) {
    return paint(512, 224, (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0f172a');
      bg.addColorStop(1, '#1e293b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = palette.hex;
      ctx.fillRect(0, 0, w, 10);

      ctx.fillStyle = palette.hex;
      ctx.beginPath();
      ctx.roundRect(24, 34, 68, 68, 16);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 34px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(index + 1).padStart(2, '0'), 58, 69);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 32px Vazirmatn, Tahoma, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(room.title.slice(0, 22), w - 28, 60);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 20px Vazirmatn, Tahoma, sans-serif';
      ctx.fillText(room.role.slice(0, 32), w - 28, 102);

      const bars = [0.55, 0.82, 0.64, 0.92, 0.74, 0.88, 0.6];
      bars.forEach((v, i) => {
        ctx.fillStyle = i % 2 === 0 ? palette.hex : 'rgba(255,255,255,0.22)';
        const bw = 42;
        const bh = v * 58;
        ctx.fillRect(28 + i * 64, h - 22 - bh, bw, bh);
      });
    });
  }

  function makeMonitorScreenTex(palette, toolIdx) {
    return paint(256, 160, (ctx, w, h) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = palette.hex;
      ctx.fillRect(16, 16, 86, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(16, 38, 160, 7);

      if (toolIdx % 3 === 0) {
        [46, 74, 58, 86, 66].forEach((bh, i) => {
          ctx.fillStyle = i === 3 ? palette.hex : '#38bdf8';
          ctx.fillRect(22 + i * 42, h - 18 - bh, 26, bh);
        });
      } else if (toolIdx % 3 === 1) {
        for (let r = 0; r < 3; r++) {
          ctx.fillStyle = 'rgba(255,255,255,0.1)';
          ctx.fillRect(16, 56 + r * 30, w - 32, 22);
          ctx.fillStyle = palette.hex;
          ctx.fillRect(w - 34, 62 + r * 30, 10, 10);
        }
      } else {
        [palette.hex, '#2dd4bf', '#f59e0b'].forEach((c, i) => {
          ctx.fillStyle = c;
          ctx.fillRect(18 + i * 74, 58, 62, 74);
        });
      }
    });
  }

  // Sculpt one expressive 3D Tool-Bot workstation seated facing the room entrance (+Z in local room space).
  function buildToolBotStation(parent, room, tool, idx, count, palette) {
    const layouts = {
      1: [[0, -0.3, 0]],
      2: [
        [-1.55, -0.45, 0.14],
        [1.55, -0.45, -0.14],
      ],
      3: [
        [-2.05, -0.35, 0.24],
        [0.0, -0.82, 0],
        [2.05, -0.35, -0.24],
      ],
      4: [
        [-1.8, -0.95, 0.18],
        [1.8, -0.95, -0.18],
        [-1.9, 0.72, 0.26],
        [1.9, 0.72, -0.26],
      ],
    };
    const coords = layouts[Math.min(Math.max(count, 1), 4)][idx] || [0, 0, 0];
    const stationGroup = new THREE.Group();
    stationGroup.position.set(coords[0], 0.02, coords[1]);
    stationGroup.rotation.y = coords[2];
    parent.add(stationGroup);

    const accentMat = new THREE.MeshStandardMaterial({
      color: palette.color,
      roughness: 0.3,
      metalness: 0.14,
    });
    const statusStripMat = new THREE.MeshStandardMaterial({
      color: palette.color,
      emissive: palette.color,
      emissiveIntensity: tool.enabled ? 0.35 : 0.04,
      roughness: 0.24,
      metalness: 0.12,
    });
    const eyeMat = new THREE.MeshBasicMaterial({
      color: tool.enabled ? palette.glow : 0x475569,
    });
    const haloMat = new THREE.MeshBasicMaterial({
      color: palette.glow,
      transparent: true,
      opacity: 0.0,
    });

    addShadow(stationGroup, 0, 0.05, 2.38, 1.92, 0.014);
    const deskHalo = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.038, 8, 44), haloMat);
    deskHalo.rotation.x = Math.PI / 2;
    deskHalo.position.set(0, 0.028, 0.05);
    stationGroup.add(deskHalo);

    // Warm Nordic oak desk + dark felt pad + live glowing front status bar + sleek wireless keyboard.
    addBox(stationGroup, mats.warmOak, 0, 0.74, 0.28, 1.72, 0.09, 0.84, 0.03);
    addBox(stationGroup, mats.deskPad, 0.06, 0.79, 0.22, 0.94, 0.012, 0.44, 0.008).castShadow = false;
    addBox(stationGroup, mats.brushedSilver, 0.08, 0.805, 0.14, 0.56, 0.018, 0.2, 0.008).castShadow = false;
    addBox(stationGroup, mats.darkVisor, 0.08, 0.816, 0.14, 0.5, 0.008, 0.15, 0.005).castShadow = false;
    addBox(stationGroup, statusStripMat, 0, 0.688, 0.692, 1.66, 0.034, 0.034, 0.01);
    addBox(stationGroup, mats.porcelain, -0.68, 0.35, 0.28, 0.24, 0.7, 0.74, 0.03);
    addBox(stationGroup, mats.porcelain, 0.68, 0.35, 0.28, 0.24, 0.7, 0.74, 0.03);

    // Studio monitor angled to the side so the character's sculpted face & visor remain 100% clear!
    const mon = new THREE.Group();
    mon.position.set(-0.56, 0.79, 0.42);
    mon.rotation.y = 0.44;
    stationGroup.add(mon);
    addBox(mon, mats.brushedSilver, 0, 0.02, 0, 0.26, 0.024, 0.18, 0.01);
    addBox(mon, mats.brushedSilver, 0, 0.14, -0.02, 0.042, 0.22, 0.032);
    addBox(mon, mats.bronzeFrame, 0, 0.36, 0, 0.72, 0.44, 0.045, 0.02);
    addBox(mon, accentMat, 0, 0.36, 0.026, 0.13, 0.13, 0.014, 0.01).castShadow = false;
    const screen = new THREE.Mesh(
      geos.unitPlane,
      new THREE.MeshBasicMaterial({ map: makeMonitorScreenTex(palette, idx) }),
    );
    screen.scale.set(0.66, 0.38, 1);
    screen.position.set(0, 0.36, -0.026);
    screen.rotation.y = Math.PI;
    mon.add(screen);

    // Sculpted architect desk lamp + ceramic mug with saucer.
    addCyl(stationGroup, mats.brushedSilver, 0.62, 0.8, 0.44, 0.085, 0.03);
    addCyl(stationGroup, mats.brushedSilver, 0.62, 0.96, 0.44, 0.018, 0.3);
    const shade = addCyl(stationGroup, accentMat, 0.56, 1.12, 0.39, 0.098, 0.12);
    shade.rotation.z = 0.32;
    addBall(stationGroup, mats.whiteSpark, 0.54, 1.07, 0.38, 0.036).castShadow = false;
    addCyl(stationGroup, mats.porcelain, 0.5, 0.796, 0.12, 0.085, 0.014);
    addCyl(stationGroup, accentMat, 0.5, 0.855, 0.12, 0.062, 0.115);

    // Ergonomic studio swivel chair behind desk.
    addCyl(stationGroup, mats.bronzeFrame, 0, 0.22, -0.38, 0.056, 0.44);
    addBox(stationGroup, mats.chairFabric, 0, 0.46, -0.38, 0.64, 0.11, 0.56, 0.045);
    addBox(stationGroup, mats.porcelain, 0, 0.8, -0.66, 0.62, 0.66, 0.13, 0.055);
    addBox(stationGroup, accentMat, 0, 1.06, -0.65, 0.34, 0.05, 0.145, 0.02).castShadow = false;

    // === Designer-Toy 12-Part Sculpted 3D Tool-Bot Character ===
    const botRoot = new THREE.Group();
    botRoot.position.set(0.08, 0.52, -0.3);
    botRoot.scale.setScalar(1.2);
    stationGroup.add(botRoot);

    // 1. Tapered ceramic torso + tailored studio jacket vest + glowing chest core emblem.
    const torso = new THREE.Mesh(geos.taperTorso, mats.porcelain);
    torso.position.set(0, 0.29, 0);
    torso.castShadow = !isSoftwareGl;
    botRoot.add(torso);
    addBox(botRoot, accentMat, 0, 0.26, -0.02, 0.46, 0.3, 0.38, 0.13);
    addBox(botRoot, mats.softShell, 0, 0.28, 0.13, 0.24, 0.28, 0.16, 0.06);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 28), mats.champagneGold);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.51, 0);
    botRoot.add(collar);
    addBox(botRoot, mats.darkVisor, 0, 0.32, 0.22, 0.17, 0.11, 0.04, 0.02);
    addBall(botRoot, eyeMat, 0, 0.32, 0.244, 0.038, 0.038, 0.016).castShadow = false;

    // 2. Sculpted shoulder pauldrons & articulated typing arms/hands reaching naturally onto the keyboard.
    for (const s of [-1, 1]) {
      addBall(botRoot, accentMat, s * 0.275, 0.41, 0.02, 0.092, 0.085, 0.092);
      const upperArm = addCyl(botRoot, mats.softShell, s * 0.285, 0.35, 0.14, 0.056, 0.18);
      upperArm.rotation.x = 1.05;
      upperArm.rotation.z = -s * 0.16;
    }
    const hands = [
      addBall(botRoot, mats.porcelain, -0.21, 0.32, 0.28, 0.078, 0.068, 0.088),
      addBall(botRoot, mats.porcelain, 0.21, 0.32, 0.28, 0.078, 0.068, 0.088),
    ];

    // 3. Sculpted Head with metallic visor bezel, overhead theme crown accent, and studio ear-pods.
    const head = new THREE.Group();
    head.position.set(0, 0.85, 0.03);
    botRoot.add(head);
    addBox(head, mats.porcelain, 0, 0, 0, 0.76, 0.58, 0.62, 0.24);
    // Crisp top-down theme crown stripe so every bot's specialty pops from overhead!
    addBox(head, accentMat, 0, 0.286, -0.02, 0.22, 0.032, 0.44, 0.014).castShadow = false;
    // Chamfered metallic visor bezel framing the deep glossy obsidian face glass.
    addBox(head, mats.brushedSilver, 0, -0.01, 0.232, 0.62, 0.42, 0.15, 0.12);
    addBox(head, mats.darkVisor, 0, -0.01, 0.252, 0.57, 0.37, 0.15, 0.105);

    const eyeMeshes = [];
    const sparkMeshes = [];
    const happyEyes = [];
    for (const s of [-1, 1]) {
      const eye = addBall(head, eyeMat, s * 0.132, 0.025, 0.332, 0.054, 0.076, 0.02);
      eye.castShadow = false;
      eyeMeshes.push(eye);
      const spark = addBall(head, mats.whiteSpark, s * 0.114, 0.058, 0.348, 0.019);
      spark.castShadow = false;
      sparkMeshes.push(spark);

      // Joyful arched '^ ^' happy eyes revealed automatically when status === 'done'!
      const happyArc = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.016, 6, 16, Math.PI), eyeMat);
      happyArc.position.set(s * 0.132, 0.012, 0.336);
      happyArc.visible = false;
      head.add(happyArc);
      happyEyes.push(happyArc);

      const cheek = addBall(head, mats.rosyBlush, s * 0.205, -0.072, 0.332, 0.038, 0.021, 0.012);
      cheek.castShadow = false;

      // Sculpted two-tone ear-pods with metallic inner ring.
      addBall(head, accentMat, s * 0.39, 0, 0, 0.062, 0.135, 0.135);
      addBall(head, mats.champagneGold, s * 0.435, 0, 0, 0.026, 0.072, 0.072);
    }

    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.014, 6, 18, Math.PI), eyeMat);
    smile.position.set(0, -0.064, 0.334);
    smile.rotation.z = Math.PI;
    head.add(smile);

    // 4. Iconic Per-Role 3D Accessories (distinct top-down + close-up silhouettes + custom motion!).
    let animatedAcc = null;
    const acc = tool.accessory || 'glasses';
    if (acc === 'glasses') {
      for (const s of [-1, 1]) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.019, 8, 24), mats.champagneGold);
        rim.position.set(s * 0.132, 0.025, 0.352);
        head.add(rim);
        const lens = addCyl(head, mats.lensTint, s * 0.132, 0.025, 0.349, 0.095, 0.008);
        lens.rotation.x = Math.PI / 2;
        lens.castShadow = false;
      }
      addBox(head, mats.champagneGold, 0, 0.025, 0.352, 0.06, 0.018, 0.018);
      for (const s of [-1, 1]) {
        const ant = addCyl(head, mats.brushedSilver, s * 0.12, 0.35, -0.04, 0.013, 0.15);
        ant.rotation.z = -s * 0.22;
        addBall(head, eyeMat, s * 0.145, 0.435, -0.04, 0.04).castShadow = false;
      }
    } else if (acc === 'hexhud') {
      const hex = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.016, 6, 6), eyeMat);
      hex.position.set(0.135, 0.025, 0.356);
      head.add(hex);
      const lens = addCyl(head, mats.lensTint, 0.135, 0.025, 0.352, 0.1, 0.008);
      lens.rotation.x = Math.PI / 2;
      lens.castShadow = false;
      // Twin sculptural crown data-fins (unmistakable overhead silhouette!).
      for (const s of [-1, 1]) {
        addBox(head, accentMat, s * 0.14, 0.35, -0.02, 0.048, 0.16, 0.3, 0.018);
        addBox(head, eyeMat, s * 0.14, 0.41, 0.06, 0.022, 0.045, 0.12, 0.008).castShadow = false;
      }
    } else if (acc === 'beret') {
      const cap = new THREE.Group();
      cap.position.set(0.03, 0.295, -0.01);
      cap.rotation.z = 0.2;
      head.add(cap);
      addCyl(cap, mats.bronzeFrame, 0, -0.04, 0, 0.33, 0.05);
      addBall(cap, accentMat, 0, 0.04, 0, 0.4, 0.14, 0.35);
      addBall(cap, mats.champagneGold, 0, 0.175, 0, 0.05);
      // Miniature artist color palette resting on desk!
      addCyl(stationGroup, mats.warmOak, -0.22, 0.802, 0.1, 0.13, 0.016);
      [0xf97316, 0x0ea5e9, 0x10b981, 0xf59e0b].forEach((c, ci) => {
        const a = (ci * Math.PI) / 2 + 0.4;
        addBall(
          stationGroup,
          new THREE.MeshBasicMaterial({ color: c }),
          -0.22 + Math.cos(a) * 0.075,
          0.815,
          0.1 + Math.sin(a) * 0.075,
          0.024,
        ).castShadow = false;
      });
    } else if (acc === 'headphones') {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.04, 8, 28, Math.PI), accentMat);
      band.position.set(0, 0.03, 0);
      band.scale.y = 0.86;
      head.add(band);
      for (const s of [-1, 1]) {
        addBall(head, mats.bronzeFrame, s * 0.415, 0, 0, 0.075, 0.175, 0.175);
        addBall(head, accentMat, s * 0.445, 0, 0, 0.052, 0.13, 0.13);
      }
      const boom = addCyl(head, mats.bronzeFrame, 0.29, -0.12, 0.26, 0.014, 0.27);
      boom.rotation.z = 1.15;
      boom.rotation.y = -0.4;
      addBall(head, eyeMat, 0.17, -0.15, 0.34, 0.026).castShadow = false;
    } else if (acc === 'sprout') {
      const crown = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.017, 8, 24, Math.PI), mats.champagneGold);
      crown.position.set(0, 0.18, 0);
      head.add(crown);
      const sproutPivot = new THREE.Group();
      sproutPivot.position.set(0, 0.29, 0);
      head.add(sproutPivot);
      addCyl(sproutPivot, mats.leafDark, 0, 0.07, 0, 0.016, 0.14);
      for (const s of [-1, 1]) {
        const leaf = addBall(sproutPivot, s < 0 ? mats.leafBright : eyeMat, s * 0.095, 0.15, 0, 0.056, 0.135, 0.032);
        leaf.rotation.z = -s * 0.72;
        leaf.castShadow = false;
      }
      animatedAcc = { type: 'sway', node: sproutPivot };
    } else if (acc === 'radar') {
      addCyl(head, mats.brushedSilver, 0, 0.33, -0.02, 0.018, 0.14);
      const dishPivot = new THREE.Group();
      dishPivot.position.set(0, 0.42, -0.02);
      head.add(dishPivot);
      const dish = addBall(dishPivot, mats.porcelain, 0, 0.02, 0.02, 0.165, 0.165, 0.052);
      dish.rotation.x = -0.35;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.014, 8, 22), accentMat);
      rim.position.set(0, 0.02, 0.045);
      rim.rotation.x = -0.35;
      dishPivot.add(rim);
      addBall(dishPivot, eyeMat, 0, 0.04, 0.095, 0.042).castShadow = false;
      animatedAcc = { type: 'scan', node: dishPivot };
    } else if (acc === 'stylus') {
      const pen = addCyl(head, mats.champagneGold, 0.22, 0.34, 0, 0.028, 0.36);
      pen.rotation.z = -0.46;
      addBall(head, accentMat, 0.3, 0.49, 0, 0.042).castShadow = false;
      addBall(head, mats.darkVisor, 0.14, 0.19, 0, 0.024).castShadow = false;
      // Miniature open sketchbook on desk.
      addBox(stationGroup, mats.porcelain, -0.24, 0.804, 0.1, 0.26, 0.016, 0.18, 0.005).castShadow = false;
      addBox(stationGroup, accentMat, -0.24, 0.813, 0.1, 0.014, 0.006, 0.175).castShadow = false;
    } else {
      // 'spark' floating golden star emblem hovering gracefully above the head!
      const sparkPivot = new THREE.Group();
      sparkPivot.position.set(0, 0.42, 0);
      head.add(sparkPivot);
      addBall(sparkPivot, mats.champagneGold, 0, 0, 0, 0.125, 0.036, 0.036).castShadow = false;
      addBall(sparkPivot, mats.champagneGold, 0, 0, 0, 0.036, 0.125, 0.036).castShadow = false;
      addBall(sparkPivot, eyeMat, 0, 0, 0, 0.046).castShadow = false;
      animatedAcc = { type: 'spin', node: sparkPivot };
    }

    const botHit = new THREE.Mesh(geos.unitBox, mats.porcelain);
    botHit.scale.set(1.58, 2.08, 1.54);
    botHit.position.set(0, 0.98, 0.05);
    botHit.visible = false;
    botHit.userData = { type: 'bot', roomId: room.id, toolId: tool.id };
    stationGroup.add(botHit);
    raycastTargets.push(botHit);

    const pulseRingMat = new THREE.MeshBasicMaterial({
      color: palette.glow,
      transparent: true,
      opacity: 0,
    });
    const pulseRing = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.026, 8, 32), pulseRingMat);
    pulseRing.rotation.x = Math.PI / 2;
    pulseRing.position.set(0, 0.65, 0);
    botRoot.add(pulseRing);

    return {
      tool,
      stationGroup,
      botRoot,
      head,
      hands,
      eyeMeshes,
      sparkMeshes,
      happyEyes,
      eyeMat,
      statusStripMat,
      haloMat,
      deskHalo,
      pulseRing,
      pulseRingMat,
      animatedAcc,
      palette,
      status: tool.enabled ? 'idle' : 'disabled',
      phase: idx * 1.45 + (room.slot || 0) * 0.7,
    };
  }

  // Build one open-top architectural cutaway Agent Room Bay on the continuous studio floorplan.
  function buildAgentRoom(room, index) {
    const bay = SUITE_BAYS[room.slot] || SUITE_BAYS[index % SUITE_BAYS.length];
    const palette = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;

    const group = new THREE.Group();
    group.position.set(bay.x, 0, bay.z);
    group.rotation.y = bay.rotY;
    roomsContainer.add(group);

    // Subtle crisp room plinth & woven theme-tinted area rug defining each suite cleanly from above.
    const floorBase = addBox(group, mats.warmPlaster, 0, 0.015, 0, 7.1, 0.03, 5.2, 0.02);
    floorBase.castShadow = false;
    const rugMat = new THREE.MeshStandardMaterial({
      color: palette.color,
      roughness: 0.9,
      metalness: 0.0,
      transparent: true,
      opacity: 0.19,
    });
    const rug = addBox(group, rugMat, 0, 0.036, 0.05, 6.25, 0.016, 4.3, 0.04);
    rug.castShadow = false;

    // Glowing architectural identity strip along the doorway threshold & back wall crown.
    const rimMat = new THREE.MeshStandardMaterial({
      color: palette.color,
      emissive: palette.color,
      emissiveIntensity: 0.42,
      roughness: 0.25,
      metalness: 0.15,
    });
    addBox(group, rimMat, 0, 0.035, 2.58, 7.1, 0.038, 0.11).castShadow = false;
    addBox(group, rimMat, 0, WALL_H + 0.04, -2.6, 7.16, 0.05, 0.18).castShadow = false;

    // Open-Top Cutaway Back Interior Feature Wall (z = -2.6): warm plaster + timber slats + wall-cap + Dashboard!
    addBox(group, mats.warmPlaster, 0, WALL_H / 2, -2.6, 7.16, WALL_H, 0.16).castShadow = false;
    for (let s = 0; s < 6; s++) {
      addBox(group, mats.timberSlat, -3.22 + s * 0.22, WALL_H / 2, -2.49, 0.085, WALL_H - 0.1, 0.07);
      addBox(group, mats.timberSlat, 3.22 - s * 0.22, WALL_H / 2, -2.49, 0.085, WALL_H - 0.1, 0.07);
    }

    // Crisp glowing dark-glass Room Dashboard mounted cleanly on the cutaway back wall (100% readable from above).
    const dashFrame = addBox(group, mats.bronzeFrame, 0, 1.48, -2.47, 3.45, 1.06, 0.08, 0.03);
    dashFrame.castShadow = false;
    const dashPlane = new THREE.Mesh(
      geos.unitPlane,
      new THREE.MeshBasicMaterial({ map: makeWallDashboardTex(room, palette, index) }),
    );
    dashPlane.scale.set(3.28, 0.94, 1);
    dashPlane.position.set(0, 1.48, -2.42);
    group.add(dashPlane);

    // Low Cutaway Architectural Glass Side Partition Walls (height 1.38m) defining each suite without blocking bots from above!
    const GLASS_H = 1.38;
    for (const sx of [-3.54, 3.54]) {
      addBox(group, mats.bronzeFrame, sx, 0.05, 0, 0.08, 0.1, 5.2).castShadow = false;
      addBox(group, mats.bronzeFrame, sx, GLASS_H, 0, 0.08, 0.07, 5.2).castShadow = false;
      for (const mz of [-2.58, 0, 2.58]) {
        addBox(group, mats.bronzeFrame, sx, GLASS_H / 2, mz, 0.075, GLASS_H, 0.075).castShadow = false;
      }
      const sideGlass = new THREE.Mesh(geos.unitPlane, mats.glass);
      sideGlass.scale.set(5.08, GLASS_H - 0.12, 1);
      sideGlass.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      sideGlass.position.set(sx, GLASS_H / 2, 0);
      group.add(sideGlass);
    }

    // Open Front Glass Wing Panels flanking a Wide Open 4.8m Entrance (zero overhead header blocking top-down sightlines!).
    for (const fx of [-2.96, 2.96]) {
      addBox(group, mats.bronzeFrame, fx, GLASS_H, 2.58, 1.18, 0.07, 0.08).castShadow = false;
      const fGlass = new THREE.Mesh(geos.unitPlane, mats.glass);
      fGlass.scale.set(1.12, GLASS_H - 0.12, 1);
      fGlass.position.set(fx, GLASS_H / 2, 2.58);
      group.add(fGlass);
    }
    addBox(group, mats.bronzeFrame, -2.38, GLASS_H / 2, 2.58, 0.08, GLASS_H, 0.09).castShadow = false;
    addBox(group, mats.bronzeFrame, 2.38, GLASS_H / 2, 2.58, 0.08, GLASS_H, 0.09).castShadow = false;

    // Corridor-Facing Glowing Workflow Conduit Port mounted on the inner corridor edge (keeps room floors 100% clean!).
    const corridorSideX = bay.x < 0 ? 3.64 : -3.64;
    const portBase = addCyl(group, mats.brushedSilver, corridorSideX, 0.05, 0, 0.28, 0.07);
    portBase.castShadow = false;
    const portCore = addCyl(group, rimMat, corridorSideX, 0.09, 0, 0.15, 0.04);
    portCore.castShadow = false;

    // Subtle glowing floor aura ring around the room's central rug when active/hovered/selected.
    const roomHaloMat = new THREE.MeshBasicMaterial({
      color: palette.glow,
      transparent: true,
      opacity: 0.16,
    });
    const roomHalo = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.04, 8, 56), roomHaloMat);
    roomHalo.rotation.x = Math.PI / 2;
    roomHalo.position.set(0, 0.042, 0.02);
    group.add(roomHalo);

    // Cozy interior potted plant inside the back corner.
    addPlant(group, -2.88, -1.88, 0.76, true);

    // Build interior Tool-Bot workstations.
    const bots = new Map();
    room.tools.forEach((tool, tIdx) => {
      const botView = buildToolBotStation(group, room, tool, tIdx, room.tools.length, palette);
      bots.set(tool.id, botView);
    });

    // Invisible click hit volume covering the room footprint for accurate top-down raycast picking.
    const roomHit = new THREE.Mesh(geos.unitBox, mats.porcelain);
    roomHit.scale.set(7.0, 2.2, 5.2);
    roomHit.position.set(0, 1.0, 0);
    roomHit.visible = false;
    roomHit.userData = { type: 'room', roomId: room.id };
    group.add(roomHit);
    raycastTargets.push(roomHit);

    // Compute world-space corridor conduit port & floating room sign positions.
    group.updateMatrixWorld(true);
    const portWorld = new THREE.Vector3(corridorSideX, 0.09, 0);
    group.localToWorld(portWorld);

    // Position floating room header neatly above the back wall crown so it never covers the 3D wall dashboard!
    const signWorld = new THREE.Vector3(0, 2.48, -2.64);
    group.localToWorld(signWorld);

    roomViews.set(room.id, {
      room,
      palette,
      group,
      bay,
      pos: new THREE.Vector3(bay.x, 0, bay.z),
      rotY: bay.rotY,
      portWorld,
      signWorld,
      rimMat,
      roomHalo,
      roomHaloMat,
      bots,
      status: 'idle',
    });
  }

  // Illuminated floor-level glass workflow conduit routing cleanly along the central terrazzo corridors!
  function buildConduit(edge) {
    const fromView = roomViews.get(edge.from);
    const toView = roomViews.get(edge.to);
    if (!fromView || !toView) return;

    const start = fromView.portWorld.clone();
    const end = toView.portWorld.clone();
    const mid = start.clone().lerp(end, 0.5);
    // Keep all conduits gracefully inside the central terrazzo spine, curving neatly around the central Workflow Hub!
    const sameSideX = Math.sign(start.x) === Math.sign(end.x) && Math.abs(start.x) < 2.2;
    const sameRowZ = Math.abs(start.z - end.z) < 0.8;
    if (sameSideX) {
      mid.x = Math.sign(start.x) * 0.92;
      mid.z = (start.z + end.z) * 0.5;
    } else if (sameRowZ) {
      mid.x = 0;
      mid.z = start.z + (start.z < 0 ? 0.55 : -0.55);
    } else {
      mid.x = (start.x + end.x) * 0.25;
      mid.z = (start.z + end.z) * 0.25;
    }
    mid.y = 0.085;

    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const pts = curve.getPoints(30);
    const trackGroup = new THREE.Group();
    conduitsContainer.add(trackGroup);

    const lineMat = new THREE.MeshBasicMaterial({
      color: fromView.palette.color,
      transparent: true,
      opacity: 0.9,
    });

    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const p = a.clone().lerp(b, 0.5);
      const segLen = a.distanceTo(b) + 0.035;

      const housing = new THREE.Mesh(geos.unitBox, mats.conduitTrack);
      housing.position.set(p.x, 0.032, p.z);
      housing.lookAt(b.x, 0.032, b.z);
      housing.scale.set(0.24, 0.026, segLen);
      trackGroup.add(housing);

      const core = new THREE.Mesh(geos.unitBox, lineMat);
      core.position.set(p.x, 0.056, p.z);
      core.lookAt(b.x, 0.056, b.z);
      core.scale.set(0.095, 0.032, segLen);
      trackGroup.add(core);
    }

    const beadMat = new THREE.MeshBasicMaterial({ color: fromView.palette.glow });
    const beads = [];
    for (let k = 0; k < 3; k++) {
      const bead = new THREE.Mesh(geos.unitSphere, beadMat);
      bead.scale.setScalar(0.115);
      trackGroup.add(bead);
      beads.push({ mesh: bead, offset: k / 3 });
    }

    conduitViews.push({
      edge,
      fromId: edge.from,
      toId: edge.to,
      curve,
      beads,
      lineMat,
      themeColor: fromView.palette.color,
    });
  }

  function clearGroup(grp) {
    while (grp.children.length > 0) grp.remove(grp.children[0]);
  }

  let selectedRoomId = null;
  let hoveredRoomId = null;
  let hoveredBotKey = null;
  let hoveredEmptySlot = null;
  let connectSourceId = null;
  let camTransition = null;
  let activeViewMode = '3d';
  let saved3dCamera = null;

  function resize() {
    const w = Math.max(container.clientWidth || window.innerWidth, 320);
    const h = Math.max(container.clientHeight || window.innerHeight, 320);
    camera.aspect = w / h;
    camera.fov = w / h < 0.85 ? 54 : 42;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  // High-Angle Top-Down Full-Bleed Architectural Overview: Rooms fill the entire screen from above!
  function focusOverview(immediate = false, lambda = 5.6) {
    const isNarrow = (container.clientWidth || window.innerWidth) < 680;
    const targetPos = new THREE.Vector3(0, isNarrow ? 22.8 : 17.8, isNarrow ? 16.4 : 13.4);
    const targetLook = new THREE.Vector3(0, 0.2, -0.2);
    const targetFov = isNarrow ? 54 : 42;
    if (immediate) {
      camera.position.copy(targetPos);
      controls.target.copy(targetLook);
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
      controls.update();
      camTransition = null;
    } else {
      camTransition = { targetPos, targetLook, targetFov, lambda };
    }
  }

  // High-Angle Top-Down Room Focus: Centers cleanly over the selected room inside the docked SaaS canvas pane!
  function focusRoom(roomId, lambda = 6.2) {
    const rv = roomViews.get(roomId);
    if (!rv) return;
    rv.group.updateMatrixWorld(true);

    const isNarrow = (container.clientWidth || window.innerWidth) < 680;
    const targetPos = new THREE.Vector3(
      rv.pos.x,
      isNarrow ? 11.2 : 9.4,
      rv.pos.z + (isNarrow ? 8.2 : 7.2),
    );
    const targetLook = new THREE.Vector3(rv.pos.x, 0.55, rv.pos.z - 0.12);

    const targetFov = isNarrow ? 52 : 42;
    camTransition = { targetPos, targetLook, targetFov, lambda };
  }

  // Pure Top-Down Plan Vantage for seamless 3D -> 2D Node Blueprint transitions!
  function focusBlueprintOverhead() {
    const targetPos = new THREE.Vector3(0, 22.8, 2.2);
    const targetLook = new THREE.Vector3(0, 0.0, 0.2);
    camTransition = { targetPos, targetLook, targetFov: 42, lambda: 7.2 };
  }

  function setViewMode(mode) {
    if (mode === activeViewMode) return;
    activeViewMode = mode;
    if (mode === 'graph') {
      saved3dCamera = {
        pos: (camTransition ? camTransition.targetPos : camera.position).clone(),
        look: (camTransition ? camTransition.targetLook : controls.target).clone(),
        fov: camTransition ? camTransition.targetFov : camera.fov,
      };
      focusBlueprintOverhead();
    } else if (selectedRoomId) {
      focusRoom(selectedRoomId, 5.4);
    } else if (saved3dCamera) {
      camTransition = {
        targetPos: saved3dCamera.pos.clone(),
        targetLook: saved3dCamera.look.clone(),
        targetFov: saved3dCamera.fov,
        lambda: 5.4,
      };
      saved3dCamera = null;
    } else {
      focusOverview(false, 5.4);
    }
  }

  function zoomBy(factor) {
    const basePos = (camTransition ? camTransition.targetPos : camera.position).clone();
    const baseLook = (camTransition ? camTransition.targetLook : controls.target).clone();
    const offset = basePos.clone().sub(baseLook);
    const nextDist = THREE.MathUtils.clamp(offset.length() / factor, 7.2, 24.5);
    offset.setLength(nextDist);
    camTransition = {
      targetPos: baseLook.clone().add(offset),
      targetLook: baseLook,
      targetFov: camTransition ? camTransition.targetFov : camera.fov,
      lambda: 8.2,
    };
  }

  controls.addEventListener('start', () => {
    camTransition = null;
  });

  // Optional smooth interior WASD / Arrow-Key walking (stays safely inside the building walls!).
  const keysHeld = new Set();
  function onKeyDown(e) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      keysHeld.add(k);
      camTransition = null;
    }
  }
  function onKeyUp(e) {
    keysHeld.delete(e.key.toLowerCase());
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  function buildEmptySlotPad(slotIdx, bay) {
    const g = new THREE.Group();
    g.position.set(bay.x, 0, bay.z);
    g.rotation.y = bay.rotY;
    roomsContainer.add(g);

    const padMat = new THREE.MeshStandardMaterial({
      color: 0x162033,
      roughness: 0.9,
      metalness: 0.04,
      transparent: true,
      opacity: 0.68,
    });
    const borderMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.34,
    });

    const base = addBox(g, padMat, 0, 0.012, 0, 6.8, 0.02, 4.9, 0.03);
    base.castShadow = false;
    // Subtle corner/edge architectural border bars.
    addBox(g, borderMat, 0, 0.025, -2.42, 6.72, 0.014, 0.06).castShadow = false;
    addBox(g, borderMat, 0, 0.025, 2.42, 6.72, 0.014, 0.06).castShadow = false;
    addBox(g, borderMat, -3.36, 0.025, 0, 0.06, 0.014, 4.9).castShadow = false;
    addBox(g, borderMat, 3.36, 0.025, 0, 0.06, 0.014, 4.9).castShadow = false;

    // Subtle corner L-brackets framing the available architectural bay.
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addBox(g, borderMat, sx * 2.95, 0.028, sz * 2.42, 0.9, 0.014, 0.07).castShadow = false;
        addBox(g, borderMat, sx * 3.36, 0.028, sz * 2.02, 0.07, 0.014, 0.85).castShadow = false;
      }
    }

    const slotHit = new THREE.Mesh(geos.unitBox, mats.porcelain);
    slotHit.scale.set(6.8, 0.6, 4.9);
    slotHit.position.set(0, 0.25, 0);
    slotHit.visible = false;
    slotHit.userData = { type: 'empty_slot', slot: slotIdx };
    g.add(slotHit);
    raycastTargets.push(slotHit);

    g.updateMatrixWorld(true);
    const signWorld = new THREE.Vector3(0, 0.36, 0);
    g.localToWorld(signWorld);

    emptySlotViews.set(slotIdx, {
      slot: slotIdx,
      bay,
      padMat,
      borderMat,
      signWorld,
    });
  }

  function setWorkflow(workflow, { keepCamera = false } = {}) {
    clearGroup(roomsContainer);
    clearGroup(conduitsContainer);
    clearGroup(packetsContainer);
    roomViews.clear();
    emptySlotViews.clear();
    conduitViews.length = 0;
    activePackets.length = 0;
    raycastTargets.length = 0;

    const rooms = Array.isArray(workflow?.rooms) ? workflow.rooms : [];
    const edges = Array.isArray(workflow?.edges) ? workflow.edges : [];

    rooms.forEach((room, idx) => buildAgentRoom(room, idx));
    const usedSlots = new Set(rooms.map((r) => r.slot));
    SUITE_BAYS.forEach((bay, slotIdx) => {
      if (!usedSlots.has(slotIdx)) buildEmptySlotPad(slotIdx, bay);
    });
    edges.forEach((edge) => buildConduit(edge));

    resize();
    if (!keepCamera) focusOverview(true);
  }

  function setSelectedRoom(roomId) {
    selectedRoomId = roomId;
    if (roomId) focusRoom(roomId);
    else focusOverview(false);
  }

  function setConnectSource(roomId) {
    connectSourceId = roomId;
  }

  function setRoomStatus(roomId, status) {
    const rv = roomViews.get(roomId);
    if (rv) rv.status = status;
  }

  function setBotStatus(roomId, toolId, status) {
    const rv = roomViews.get(roomId);
    const bv = rv?.bots.get(toolId);
    if (!bv) return;
    bv.status = status;
    const showHappy = status === 'done';
    bv.eyeMeshes.forEach((m) => (m.visible = !showHappy));
    bv.sparkMeshes?.forEach((m) => (m.visible = !showHappy && status !== 'disabled'));
    bv.happyEyes?.forEach((m) => (m.visible = showHappy));

    if (status === 'disabled') {
      bv.eyeMat.color.setHex(0x475569);
      bv.statusStripMat?.color.setHex(0x64748b);
      bv.statusStripMat?.emissive.setHex(0x000000);
      if (bv.statusStripMat) bv.statusStripMat.emissiveIntensity = 0;
    } else if (status === 'done') {
      bv.eyeMat.color.setHex(0x34d399);
      bv.statusStripMat?.color.setHex(0x10b981);
      bv.statusStripMat?.emissive.setHex(0x10b981);
      if (bv.statusStripMat) bv.statusStripMat.emissiveIntensity = 0.65;
    } else if (status === 'running') {
      bv.eyeMat.color.setHex(0xfbbf24);
      bv.statusStripMat?.color.setHex(0xf59e0b);
      bv.statusStripMat?.emissive.setHex(0xf59e0b);
      if (bv.statusStripMat) bv.statusStripMat.emissiveIntensity = 0.9;
    } else {
      bv.eyeMat.color.setHex(bv.palette.glow);
      bv.statusStripMat?.color.setHex(bv.palette.color);
      bv.statusStripMat?.emissive.setHex(bv.palette.color);
      if (bv.statusStripMat) bv.statusStripMat.emissiveIntensity = 0.35;
    }
  }

  function setHoveredBot(roomId, toolId) {
    hoveredBotKey = roomId && toolId ? `${roomId}:${toolId}` : null;
  }

  function launchPacket(fromId, toId) {
    const conduit = conduitViews.find((c) => c.fromId === fromId && c.toId === toId);
    if (!conduit) return;
    const grp = new THREE.Group();
    const core = new THREE.Mesh(geos.unitSphere, new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    core.scale.setScalar(0.18);
    grp.add(core);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.032, 8, 24),
      new THREE.MeshBasicMaterial({ color: conduit.themeColor }),
    );
    grp.add(ring);
    packetsContainer.add(grp);
    activePackets.push({
      group: grp,
      ring,
      curve: conduit.curve,
      progress: 0,
      speed: 1.05,
      targetRoomId: toId,
      color: conduit.themeColor,
    });
  }

  function spawnArrivalWave(roomId, colorHex) {
    const rv = roomViews.get(roomId);
    if (!rv) return;
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex || rv.palette.glow,
      transparent: true,
      opacity: 0.78,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.055, 8, 48), mat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(rv.pos.x, 0.25, rv.pos.z);
    packetsContainer.add(ring);
    arrivalWaves.push({ mesh: ring, mat, age: 0 });
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const downPos = { x: 0, y: 0 };

  function pickAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(raycastTargets, false);
    if (!hits.length) return null;
    const botHit = hits.find((h) => h.object.userData.type === 'bot');
    if (botHit && selectedRoomId === botHit.object.userData.roomId) return botHit.object.userData;
    const roomHit = hits.find((h) => h.object.userData.type === 'room');
    if (roomHit) return roomHit.object.userData;
    const slotHit = hits.find((h) => h.object.userData.type === 'empty_slot');
    return slotHit ? slotHit.object.userData : hits[0].object.userData;
  }

  canvas.addEventListener('pointerdown', (e) => {
    downPos.x = e.clientX;
    downPos.y = e.clientY;
  });

  let lastHoverCheck = 0;
  canvas.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - lastHoverCheck < 45) return;
    lastHoverCheck = now;
    const hit = pickAt(e.clientX, e.clientY);
    canvas.style.cursor = hit ? 'pointer' : 'grab';
    const nextRoom = hit?.roomId || null;
    const nextBot = hit?.type === 'bot' ? `${hit.roomId}:${hit.toolId}` : null;
    hoveredEmptySlot = hit?.type === 'empty_slot' ? hit.slot : null;
    if (nextRoom !== hoveredRoomId || nextBot !== hoveredBotKey) {
      hoveredRoomId = nextRoom;
      hoveredBotKey = nextBot;
      onHoverChange?.(nextRoom, hit?.toolId || null);
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 7) return;
    const hit = pickAt(e.clientX, e.clientY);
    if (!hit) return;
    if (hit.type === 'bot' && selectedRoomId === hit.roomId) {
      onSelectBot?.(hit.roomId, hit.toolId);
    } else if (hit.roomId) {
      onSelectRoom?.(hit.roomId);
    } else if (hit.type === 'empty_slot') {
      onSelectEmptySlot?.(hit.slot);
    }
  });

  // Pre-allocated scratch vectors (zero GC in render loop).
  const _proj = new THREE.Vector3();
  const _camForward = new THREE.Vector3();
  const _camRight = new THREE.Vector3();
  const _toPoint = new THREE.Vector3();
  const _moveStep = new THREE.Vector3();
  const _upAxis = new THREE.Vector3(0, 1, 0);

  const clock = new THREE.Clock();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frameId = 0;
  let disposed = false;

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) frameId = window.setTimeout(poll, 8);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 8);
    } else {
      frameId = window.setTimeout(cb, 85);
    }
  }

  function stepScene(dt, elapsed) {
    const animScale = reducedMotion.matches ? 0 : 1;

    // Optional WASD / Arrow walk inside the interior studio envelope.
    if (keysHeld.size > 0 && activeViewMode === '3d') {
      camera.getWorldDirection(_camForward);
      _camForward.y = 0;
      if (_camForward.lengthSq() > 0.0001) _camForward.normalize();
      _camRight.crossVectors(_camForward, _upAxis).normalize();
      _moveStep.set(0, 0, 0);
      if (keysHeld.has('w') || keysHeld.has('arrowup')) _moveStep.add(_camForward);
      if (keysHeld.has('s') || keysHeld.has('arrowdown')) _moveStep.sub(_camForward);
      if (keysHeld.has('d') || keysHeld.has('arrowright')) _moveStep.add(_camRight);
      if (keysHeld.has('a') || keysHeld.has('arrowleft')) _moveStep.sub(_camRight);
      if (_moveStep.lengthSq() > 0) {
        _moveStep.normalize().multiplyScalar(5.5 * dt);
        camera.position.add(_moveStep);
        controls.target.add(_moveStep);
      }
    }

    if (camTransition) {
      const baseK = camTransition.lambda || 6.0;
      const k = reducedMotion.matches ? 40 : isSoftwareGl ? Math.max(baseK * 1.45, 9.5) : baseK;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, camTransition.targetPos.x, k, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, camTransition.targetPos.y, k, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, camTransition.targetPos.z, k, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, camTransition.targetLook.x, k, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, camTransition.targetLook.y, k, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, camTransition.targetLook.z, k, dt);
      if (camTransition.targetFov) {
        camera.fov = THREE.MathUtils.damp(camera.fov, camTransition.targetFov, k, dt);
        camera.updateProjectionMatrix();
      }
      if (
        camera.position.distanceTo(camTransition.targetPos) < 0.04 &&
        controls.target.distanceTo(camTransition.targetLook) < 0.04 &&
        (!camTransition.targetFov || Math.abs(camera.fov - camTransition.targetFov) < 0.1)
      ) {
        camera.position.copy(camTransition.targetPos);
        controls.target.copy(camTransition.targetLook);
        if (camTransition.targetFov) {
          camera.fov = camTransition.targetFov;
          camera.updateProjectionMatrix();
        }
        camTransition = null;
      }
    }

    controls.update();

    // Clamp target & camera cleanly over the full-bleed architectural floorplan so rooms always fill the viewport!
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -13.5, 13.5);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.0, 1.8);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -8.5, 8.5);
    camera.position.y = Math.max(camera.position.y, 4.6);

    coreGlobe.rotation.y = elapsed * 0.4 * animScale;
    coreOrbPivot.position.y = 0.82 + Math.sin(elapsed * 1.7) * 0.055 * animScale;
    if (coreSpinners[0]) coreSpinners[0].rotation.y = elapsed * 0.65 * animScale;
    if (coreSpinners[1]) coreSpinners[1].rotation.y = -elapsed * 0.45 * animScale;

    camera.getWorldDirection(_camForward);

    const roomProjections = [];
    const botProjections = [];
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    roomViews.forEach((rv, roomId) => {
      const isSelected = selectedRoomId === roomId;
      const isHovered = hoveredRoomId === roomId;
      const isSource = connectSourceId === roomId;
      const isRunning = rv.status === 'running';
      const isDone = rv.status === 'done';

      const targetHaloOpacity = isRunning
        ? 0.58 + Math.sin(elapsed * 6) * 0.2
        : isSource
          ? 0.85
          : isSelected
            ? 0.66
            : isHovered
              ? 0.46
              : isDone
                ? 0.36
                : 0.14;
      rv.roomHaloMat.opacity = THREE.MathUtils.damp(rv.roomHaloMat.opacity, targetHaloOpacity, 8, dt);
      rv.rimMat.emissiveIntensity = isRunning || isSource ? 0.95 : isSelected ? 0.65 : isHovered ? 0.52 : 0.34;

      rv.bots.forEach((bv, toolId) => {
        const t = elapsed + bv.phase;
        const isBotHovered = hoveredBotKey === `${roomId}:${toolId}`;
        if (bv.status === 'disabled') {
          bv.head.position.y = THREE.MathUtils.damp(bv.head.position.y, 0.78, 8, dt);
          bv.head.rotation.x = THREE.MathUtils.damp(bv.head.rotation.x, 0.28, 8, dt);
          bv.head.rotation.y = THREE.MathUtils.damp(bv.head.rotation.y, 0, 8, dt);
          bv.haloMat.opacity = THREE.MathUtils.damp(bv.haloMat.opacity, 0, 8, dt);
          bv.pulseRingMat.opacity = THREE.MathUtils.damp(bv.pulseRingMat.opacity, 0, 8, dt);
        } else if (bv.status === 'running') {
          bv.head.position.y = 0.88 + Math.sin(t * 7.8) * 0.036 * animScale;
          bv.head.rotation.x = 0.08 + Math.sin(t * 6) * 0.08 * animScale;
          bv.head.rotation.y = Math.sin(t * 3.8) * 0.2 * animScale;
          bv.hands[0].position.y = 0.34 + Math.sin(t * 17) * 0.046 * animScale;
          bv.hands[1].position.y = 0.34 + Math.cos(t * 17) * 0.046 * animScale;
          bv.haloMat.color.setHex(0xf59e0b);
          bv.haloMat.opacity = 0.76 + Math.sin(elapsed * 8) * 0.2;
          bv.pulseRingMat.color.setHex(0xf59e0b);
          const wave = (elapsed * 1.45 + bv.phase) % 1;
          bv.pulseRing.position.y = 0.24 + wave * 0.98;
          bv.pulseRing.scale.setScalar(0.85 + wave * 0.58);
          bv.pulseRingMat.opacity = (1 - wave) * 0.78;
        } else {
          const hoverLift = isBotHovered ? 0.055 : 0;
          bv.head.position.y = THREE.MathUtils.damp(
            bv.head.position.y,
            0.85 + hoverLift + Math.sin(t * 2.1) * 0.024 * animScale,
            10,
            dt,
          );
          bv.head.rotation.x = THREE.MathUtils.damp(bv.head.rotation.x, isBotHovered ? -0.14 : 0, 8, dt);
          bv.head.rotation.y = Math.sin(t * 0.95) * 0.16 * animScale;
          bv.hands[0].position.y = 0.32 + Math.sin(t * 2.4) * 0.012 * animScale;
          bv.hands[1].position.y = 0.32 + Math.cos(t * 2.4) * 0.012 * animScale;
          bv.haloMat.color.setHex(bv.status === 'done' ? 0x10b981 : bv.palette.glow);
          const wantHalo = bv.status === 'done' ? 0.56 : isBotHovered ? 0.68 : 0.0;
          bv.haloMat.opacity = THREE.MathUtils.damp(bv.haloMat.opacity, wantHalo, 8, dt);
          bv.pulseRingMat.opacity = THREE.MathUtils.damp(bv.pulseRingMat.opacity, 0, 8, dt);
        }

        // Signature animated accessory micro-motion (radar sweep, spark spin, sprout sway).
        if (bv.animatedAcc && bv.status !== 'disabled') {
          const spd = bv.status === 'running' ? 2.4 : 1.0;
          if (bv.animatedAcc.type === 'scan') {
            bv.animatedAcc.node.rotation.y = Math.sin(t * 1.4 * spd) * 0.55 * animScale;
          } else if (bv.animatedAcc.type === 'spin') {
            bv.animatedAcc.node.rotation.y = t * 1.6 * spd * animScale;
            bv.animatedAcc.node.position.y = 0.42 + Math.sin(t * 2.8) * 0.025 * animScale;
          } else if (bv.animatedAcc.type === 'sway') {
            bv.animatedAcc.node.rotation.z = Math.sin(t * 2.2 * spd) * 0.12 * animScale;
          }
        }

        const blink = bv.status !== 'disabled' && bv.status !== 'done' && (t % 4.6) > 4.46 ? 0.14 : 1;
        bv.eyeMeshes[0].scale.y = 0.076 * blink;
        bv.eyeMeshes[1].scale.y = 0.076 * blink;

        if (isSelected) {
          _proj.set(0, 2.24, 0);
          bv.stationGroup.localToWorld(_proj);
          _toPoint.subVectors(_proj, camera.position);
          if (_toPoint.dot(_camForward) > 0.65) {
            _proj.project(camera);
            if (_proj.z >= -1 && _proj.z <= 1) {
              botProjections.push({
                roomId,
                toolId,
                x: (_proj.x * 0.5 + 0.5) * w,
                y: (-_proj.y * 0.5 + 0.5) * h,
              });
            }
          }
        }
      });

      // Project room doorway signage only when the doorway is in front of the interior camera!
      _proj.copy(rv.signWorld);
      _toPoint.subVectors(_proj, camera.position);
      if (_toPoint.dot(_camForward) > 1.2) {
        _proj.project(camera);
        if (_proj.z >= -1 && _proj.z <= 1 && Math.abs(_proj.x) <= 1.02 && Math.abs(_proj.y) <= 0.96) {
          roomProjections.push({
            roomId,
            x: (_proj.x * 0.5 + 0.5) * w,
            y: (-_proj.y * 0.5 + 0.5) * h,
          });
        }
      }
    });

    conduitViews.forEach((cv) => {
      const fromBusy = roomViews.get(cv.fromId)?.status === 'running';
      const speed = fromBusy ? 0.44 : 0.18;
      cv.lineMat.opacity = fromBusy ? 0.98 : 0.8;
      cv.beads.forEach((b) => {
        const u = (b.offset + elapsed * speed * animScale) % 1;
        cv.curve.getPoint(u, b.mesh.position);
      });
    });

    for (let i = activePackets.length - 1; i >= 0; i--) {
      const pkt = activePackets[i];
      pkt.progress += dt * pkt.speed;
      if (pkt.progress >= 1) {
        packetsContainer.remove(pkt.group);
        spawnArrivalWave(pkt.targetRoomId, pkt.color);
        activePackets.splice(i, 1);
      } else {
        pkt.curve.getPoint(pkt.progress, pkt.group.position);
        pkt.group.position.y += 0.36 + Math.sin(pkt.progress * Math.PI) * 0.48;
        pkt.ring.rotation.x += dt * 4.5;
        pkt.ring.rotation.y += dt * 3.5;
      }
    }

    for (let i = arrivalWaves.length - 1; i >= 0; i--) {
      const wv = arrivalWaves[i];
      wv.age += dt * 1.6;
      if (wv.age >= 1) {
        packetsContainer.remove(wv.mesh);
        wv.mat.dispose();
        arrivalWaves.splice(i, 1);
      } else {
        wv.mesh.scale.setScalar(1 + wv.age * 0.65);
        wv.mat.opacity = (1 - wv.age) * 0.74;
      }
    }

    const emptySlotProjections = [];
    if (!selectedRoomId) {
      emptySlotViews.forEach((sv, slotIdx) => {
        const isSlotHover = hoveredEmptySlot === slotIdx;
        sv.padMat.opacity = THREE.MathUtils.damp(sv.padMat.opacity, isSlotHover ? 0.78 : 0.48, 8, dt);
        sv.borderMat.opacity = THREE.MathUtils.damp(sv.borderMat.opacity, isSlotHover ? 0.72 : 0.24, 8, dt);
        _proj.copy(sv.signWorld);
        _toPoint.subVectors(_proj, camera.position);
        if (_toPoint.dot(_camForward) > 1.2) {
          _proj.project(camera);
          if (_proj.z >= -1 && _proj.z <= 1 && Math.abs(_proj.x) <= 0.96 && Math.abs(_proj.y) <= 0.92) {
            emptySlotProjections.push({
              slot: slotIdx,
              x: (_proj.x * 0.5 + 0.5) * w,
              y: (-_proj.y * 0.5 + 0.5) * h,
            });
          }
        }
      });
    } else {
      emptySlotViews.forEach((sv) => {
        sv.padMat.opacity = THREE.MathUtils.damp(sv.padMat.opacity, 0.25, 8, dt);
        sv.borderMat.opacity = THREE.MathUtils.damp(sv.borderMat.opacity, 0.14, 8, dt);
      });
    }

    onProjectLabels?.(roomProjections, botProjections, emptySlotProjections);
  }

  function tick() {
    if (disposed) return;
    const dt = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.elapsedTime;
    stepScene(dt, elapsed);
    renderer.render(scene, camera);
    if (isSoftwareGl) afterDraw(tick);
    else frameId = window.requestAnimationFrame(tick);
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    if (!disposed) tick();
  });

  const resizeObs = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resize()) : null;
  if (resizeObs) resizeObs.observe(container);
  window.addEventListener('resize', resize);
  resize();
  tick();

  return {
    setWorkflow,
    setSelectedRoom,
    setConnectSource,
    setRoomStatus,
    setBotStatus,
    setHoveredBot,
    setViewMode,
    launchPacket,
    focusOverview,
    focusRoom,
    zoomBy,
    resize,
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObs?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.dispose();
    },
  };
};
