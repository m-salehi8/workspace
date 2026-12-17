// Full-Bleed Interior Multi-Room Architectural Workflow Studio (Three.js via OfficeScene).
// True inside-the-building eye-level PerspectiveCamera experience: continuous oak/terrazzo studio floor,
// coffered skylight ceiling, adjoining glass-walled Agent Rooms with open archways, larger sculpted Tool-Bots,
// overhead glowing ceiling conduits, smooth room-to-room walk-through glides, and WASD/drag interior look.

window.createWorkflowCampus = function createWorkflowCampus({
  container,
  engine,
  onSelectRoom,
  onDoubleClickRoom,
  onSelectBot,
  onSelectAIManager,
  onSelectConduit,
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
    renderer.toneMappingExposure = 1.16;
  }
  const presets = window.NovaStudioPresets || null;
  let currentAtmosphere = 'atelier';
  let currentCameraPreset = 'aisle';
  let autoOrbitEnabled = false;
  let soundEnabled = false;
  let audioCtx = null;

  function playStudioChime(kind = 'select') {
    if (!soundEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const notes =
        kind === 'done'
          ? [523.25, 659.25, 783.99]
          : kind === 'packet'
            ? [440, 587.33]
            : kind === 'atmosphere'
              ? [392, 523.25]
              : [493.88];
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = kind === 'done' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.065);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.045, now + idx * 0.065 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.28);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.065);
        osc.stop(now + idx * 0.065 + 0.3);
      });
    } catch {
      // Ignore audio errors if autoplay policy blocks sound
    }
  }

  const initAtm = presets ? presets.getAtmospherePreset(currentAtmosphere) : null;
  renderer.setClearColor(initAtm ? initAtm.clearColor : 0x090f1d, 1);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.dataset.atmosphere = currentAtmosphere;
  container.dataset.cameraPreset = currentCameraPreset;

  const scene = new THREE.Scene();
  if (typeof THREE.FogExp2 !== 'undefined') {
    scene.fog = new THREE.FogExp2(initAtm ? initAtm.clearColor : 0xe7eef6, initAtm && initAtm.fogDensity ? initAtm.fogDensity : 0.006);
  }
  const initW = Math.max(container.clientWidth || window.innerWidth, 320);
  const initH = Math.max(container.clientHeight || window.innerHeight, 320);
  const camera = createPerspectiveCamera(42, initW / initH, 0.3, 140);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.08;
  controls.enablePan = true;
  controls.enableZoom = true;
  controls.minDistance = 2.15;
  controls.maxDistance = 28;
  controls.minPolarAngle = 0.02;
  controls.maxPolarAngle = 1.52;
  controls.rotateSpeed = 0.58;
  controls.panSpeed = 0.85;

  // Balanced 3-point + warm rim architectural studio rig (adapts across Nocturne / Daylight / Golden Hour).
  const hemi = new THREE.HemisphereLight(
    initAtm ? initAtm.hemiSky : 0xdbe6f5,
    initAtm ? initAtm.hemiGround : 0x3b2a22,
    initAtm ? initAtm.hemiIntensity : 1.46,
  );
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(
    initAtm ? initAtm.keyColor : 0xffebd0,
    initAtm ? initAtm.keyIntensity : 1.68,
  );
  keyLight.position.set(...(initAtm ? initAtm.keyPos : [10, 18, 12]));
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

  const fillLight = new THREE.DirectionalLight(
    initAtm ? initAtm.fillColor : 0x67b8f7,
    initAtm ? initAtm.fillIntensity : 0.86,
  );
  fillLight.position.set(...(initAtm ? initAtm.fillPos : [-12, 11, -12]));
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(
    initAtm && initAtm.rimColor ? initAtm.rimColor : 0xf5c07a,
    initAtm && initAtm.rimIntensity ? initAtm.rimIntensity : 0.54,
  );
  rimLight.position.set(...(initAtm && initAtm.rimPos ? initAtm.rimPos : [0, 9, -15]));
  scene.add(rimLight);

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

  function buildFloorTexture(atm) {
    const tex = paint(512, 512, (ctx, w, h) => {
      ctx.fillStyle = atm ? atm.floorBase : '#211813';
      ctx.fillRect(0, 0, w, h);
      const [r0, g0, b0] = atm ? atm.floorPlankRgb : [46, 34, 26];
      const grainColor = (atm && atm.floorGrainColor) || 'rgba(18, 11, 7, 0.26)';
      const plankH = 32;
      for (let row = 0; row < h / plankH; row++) {
        const y = row * plankH;
        const offset = (row % 2) * 128 + ((row * 37) % 48);
        for (let x = -256; x < w + 256; x += 256) {
          const seed = Math.abs(row * 17 + x * 13);
          const shade = (seed % 15) - 7;
          const r = Math.max(0, Math.min(255, r0 + shade));
          const g = Math.max(0, Math.min(255, g0 + Math.round(shade * 0.85)));
          const b = Math.max(0, Math.min(255, b0 + Math.round(shade * 0.72)));
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
          ctx.fillRect(x + offset, y, 255, plankH - 1);

          // Subtle horizontal wood grain streaks for natural walnut/oak warmth
          ctx.strokeStyle = grainColor;
          ctx.lineWidth = 1;
          for (let gl = 0; gl < 3; gl++) {
            const gy = y + 6 + gl * 9 + ((seed + gl * 5) % 4);
            ctx.beginPath();
            ctx.moveTo(x + offset + 4, gy);
            ctx.bezierCurveTo(
              x + offset + 84,
              gy + (gl % 2 === 0 ? 1.8 : -1.8),
              x + offset + 172,
              gy + (gl % 2 === 0 ? -1.4 : 1.4),
              x + offset + 250,
              gy,
            );
            ctx.stroke();
          }

          // Top micro-highlight bevel per plank
          ctx.fillStyle = 'rgba(255, 244, 224, 0.035)';
          ctx.fillRect(x + offset + 1, y + 1, 253, 2);

          ctx.strokeStyle = atm ? atm.floorStroke : 'rgba(14, 9, 6, 0.36)';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(x + offset, y, 256, plankH);
        }
      }
    });
    const REPEAT_WRAP = THREE.RepeatWrapping || 1000;
    tex.wrapS = REPEAT_WRAP;
    tex.wrapT = REPEAT_WRAP;
    tex.repeat.set(9, 9);
    return tex;
  }

  function buildCorridorTexture(atm) {
    const tex = paint(512, 512, (ctx, w, h) => {
      ctx.fillStyle = atm ? atm.corridorBase : '#1d222e';
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural terrazzo stone mineral flecks
      for (let i = 0; i < 320; i++) {
        const fx = ((i * 97 + 23) % 508) + 2;
        const fy = ((i * 151 + 41) % 508) + 2;
        const rad = 1.1 + (i % 3) * 0.7;
        ctx.fillStyle =
          i % 4 === 0
            ? 'rgba(235, 198, 128, 0.14)'
            : i % 3 === 0
              ? 'rgba(248, 250, 252, 0.08)'
              : 'rgba(15, 23, 42, 0.14)';
        ctx.beginPath();
        ctx.arc(fx, fy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = atm ? atm.corridorGrid : 'rgba(227, 180, 94, 0.14)';
      ctx.lineWidth = 1.6;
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
      // Inlaid champagne-brass architectural diamond pins at tile intersections
      ctx.fillStyle = 'rgba(235, 194, 114, 0.42)';
      for (let y = 64; y < h; y += 128) {
        for (let x = 64; x < w; x += 128) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-3.2, -3.2, 6.4, 6.4);
          ctx.restore();
        }
      }
    });
    const REPEAT_WRAP = THREE.RepeatWrapping || 1000;
    tex.wrapS = REPEAT_WRAP;
    tex.wrapT = REPEAT_WRAP;
    tex.repeat.set(3, 3);
    return tex;
  }

  function buildOakDeskTexture() {
    return paint(256, 128, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, '#b58454');
      grad.addColorStop(0.5, '#c49363');
      grad.addColorStop(1, '#ae7d4d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(72, 42, 18, 0.18)';
      ctx.lineWidth = 1.4;
      for (let y = 6; y < h; y += 11) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.33, y + ((y % 2) ? 2 : -2), w * 0.66, y + ((y % 2) ? -2 : 2), w, y);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255, 247, 232, 0.08)';
      ctx.fillRect(0, 0, w, 8);
    });
  }

  const glowPoolCache = new Map();
  function getGlowPoolMat(hexStr = '#ffdfa6', opacity = 0.28) {
    const key = `${hexStr}_${opacity.toFixed(2)}`;
    if (glowPoolCache.has(key)) return glowPoolCache.get(key);
    const mat = new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      map: paint(256, 256, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
        g.addColorStop(0, hexStr);
        g.addColorStop(0.45, hexStr + '66');
        g.addColorStop(1, hexStr + '00');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }),
      opacity,
    });
    glowPoolCache.set(key, mat);
    return mat;
  }

  function addLightPool(parent, x, z, sx, sz, hexStr = '#ffdfa6', opacity = 0.3, y = 0.022) {
    const m = new THREE.Mesh(geos.unitPlane, getGlowPoolMat(hexStr, opacity));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.scale.set(sx, sz, 1);
    parent.add(m);
    return m;
  }

  // Dynamic architectural studio materials (adapt seamlessly across Nocturne, Nordic Daylight, Golden Hour).
  const mats = {
    studioFloor: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.06,
      map: buildFloorTexture(initAtm),
    }),
    galleryRunner: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.66,
      metalness: 0.08,
      map: buildCorridorTexture(initAtm),
    }),
    pendantGlow: new THREE.MeshBasicMaterial({
      color: initAtm ? initAtm.pendantGlow : 0xffe4a8,
    }),
    warmCove: new THREE.MeshBasicMaterial({
      color: 0xffdfa2,
      transparent: true,
      opacity: 0.88,
    }),
    ambientMote: new THREE.MeshBasicMaterial({
      color: initAtm ? initAtm.moteColor : 0xf5d08a,
      transparent: true,
      opacity: 0.62,
    }),
    ceiling: new THREE.MeshStandardMaterial({
      color: 0x161925,
      emissive: 0x0d0f18,
      emissiveIntensity: 0.36,
      roughness: 0.86,
      metalness: 0.04,
    }),
    skylightGlow: new THREE.MeshBasicMaterial({ color: 0x1e293b }),
    windowSky: new THREE.MeshBasicMaterial({
      side: 2,
      map: paint(512, 256, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#090d16');
        g.addColorStop(0.55, '#141a29');
        g.addColorStop(0.85, '#1d2436');
        g.addColorStop(1, '#272a3a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }),
    }),
    outerWall: new THREE.MeshStandardMaterial({
      color: 0x1a1e2a,
      emissive: 0x11121a,
      emissiveIntensity: 0.24,
      roughness: 0.78,
      metalness: 0.04,
    }),
    warmPlaster: new THREE.MeshStandardMaterial({
      color: initAtm ? initAtm.wallColor : 0x222736,
      emissive: initAtm ? initAtm.wallEmissive : 0x14131d,
      emissiveIntensity: initAtm ? initAtm.wallEmissiveIntensity : 0.24,
      roughness: 0.72,
      metalness: 0.04,
    }),
    timberSlat: new THREE.MeshStandardMaterial({ color: 0x8b613c, roughness: 0.56, metalness: 0.04 }),
    walnutDark: new THREE.MeshStandardMaterial({ color: 0x4b3220, roughness: 0.58, metalness: 0.05 }),
    ceilingBeam: new THREE.MeshStandardMaterial({
      color: 0x6e4d31,
      emissive: 0x24160b,
      emissiveIntensity: 0.24,
      roughness: 0.62,
      metalness: 0.04,
    }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xf5f4f0, roughness: 0.2, metalness: 0.08 }),
    creamCeramic: new THREE.MeshStandardMaterial({ color: 0xede6da, roughness: 0.42, metalness: 0.04 }),
    softShell: new THREE.MeshStandardMaterial({ color: 0xd6dce5, roughness: 0.5, metalness: 0.05 }),
    warmOak: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: buildOakDeskTexture(),
      roughness: 0.52,
      metalness: 0.04,
    }),
    oakDark: new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.6, metalness: 0.04 }),
    deskPad: new THREE.MeshStandardMaterial({ color: 0x1d2330, roughness: 0.86, metalness: 0.04 }),
    bronzeFrame: new THREE.MeshStandardMaterial({ color: 0x3b3d4a, roughness: 0.34, metalness: 0.34 }),
    darkVisor: new THREE.MeshStandardMaterial({ color: 0x090c14, roughness: 0.06, metalness: 0.24 }),
    brushedSilver: new THREE.MeshStandardMaterial({ color: 0xaab4c4, roughness: 0.26, metalness: 0.32 }),
    champagneGold: new THREE.MeshStandardMaterial({
      color: 0xe6be72,
      emissive: 0x4a3412,
      emissiveIntensity: 0.16,
      roughness: 0.24,
      metalness: 0.46,
    }),
    glass: new THREE.MeshStandardMaterial({
      color: initAtm ? initAtm.glassColor : 0x7dd3fc,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: initAtm ? initAtm.glassOpacity : 0.14,
      depthWrite: false,
      side: 2,
    }),
    chairFabric: new THREE.MeshStandardMaterial({ color: 0x333c4f, roughness: 0.82, metalness: 0.02 }),
    velvetLounge: new THREE.MeshStandardMaterial({ color: 0x2d4a53, roughness: 0.84, metalness: 0.04 }),
    velvetTerracotta: new THREE.MeshStandardMaterial({ color: 0x9a5844, roughness: 0.82, metalness: 0.03 }),
    leafDark: new THREE.MeshStandardMaterial({ color: 0x175940, roughness: 0.68, metalness: 0.02 }),
    leafBright: new THREE.MeshStandardMaterial({ color: 0x339364, roughness: 0.58, metalness: 0.02 }),
    leafSage: new THREE.MeshStandardMaterial({ color: 0x62a87c, roughness: 0.62, metalness: 0.02 }),
    potTerracotta: new THREE.MeshStandardMaterial({ color: 0xc2724d, roughness: 0.72, metalness: 0.02 }),
    whiteSpark: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    rosyBlush: new THREE.MeshBasicMaterial({ color: 0xfca5a5, transparent: true, opacity: 0.82 }),
    lensTint: new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.24 }),
    conduitTrack: new THREE.MeshStandardMaterial({ color: 0x252b3b, roughness: 0.38, metalness: 0.26 }),
    shadowPlane: new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      map: paint(256, 256, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 16, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(6, 5, 10, 0.54)');
        g.addColorStop(0.58, 'rgba(6, 5, 10, 0.22)');
        g.addColorStop(1, 'rgba(6, 5, 10, 0)');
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
    addShadow(g, 0, 0, 1.5, 1.5, 0.018);

    // Mid-century walnut planter stand legs with subtle brass foot caps.
    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 2 + Math.PI / 4;
      addCyl(g, mats.walnutDark, Math.cos(ang) * 0.26, 0.16, Math.sin(ang) * 0.26, 0.032, 0.32);
      addCyl(g, mats.champagneGold, Math.cos(ang) * 0.26, 0.025, Math.sin(ang) * 0.26, 0.036, 0.04).castShadow = false;
    }
    const pot = new THREE.Mesh(geos.taperPot, warmPot ? mats.potTerracotta : mats.creamCeramic);
    pot.position.set(0, 0.36, 0);
    pot.castShadow = !isSoftwareGl;
    g.add(pot);
    addCyl(g, mats.champagneGold, 0, 0.6, 0, 0.332, 0.03);
    addCyl(g, mats.walnutDark, 0, 0.585, 0, 0.27, 0.02);
    addCyl(g, mats.timberSlat, 0, 0.85, 0, 0.048, 0.54);

    // Lush three-tone botanical crown with natural leaf silhouettes.
    const leafMats = [mats.leafDark, mats.leafBright, mats.leafSage];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const leaf = addBall(
        g,
        leafMats[i % 3],
        Math.cos(a) * 0.3,
        1.02 + (i % 2) * 0.13,
        Math.sin(a) * 0.3,
        0.25,
        0.11,
        0.18,
      );
      leaf.rotation.y = -a;
      leaf.rotation.z = -0.32;
    }
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 + 0.35;
      const leaf = addBall(
        g,
        leafMats[(i + 1) % 3],
        Math.cos(a) * 0.17,
        1.27 + (i % 2) * 0.08,
        Math.sin(a) * 0.17,
        0.2,
        0.11,
        0.15,
      );
      leaf.rotation.y = -a;
      leaf.rotation.z = -0.2;
    }
    addBall(g, mats.leafSage, 0, 1.43, 0, 0.15, 0.13, 0.15);
    return g;
  }

  function addLoungeNook(parent, x, z, rotY = 0) {
    const nook = new THREE.Group();
    nook.position.set(x, 0, z);
    nook.rotation.y = rotY;
    parent.add(nook);
    addShadow(nook, 0, 0, 3.6, 1.4, 0.016);
    addLightPool(nook, 0, 0, 3.8, 2.2, '#ffd899', 0.16, 0.019);

    // Sleek mid-century walnut & velvet architectural bench
    addBox(nook, mats.walnutDark, 0, 0.28, 0, 2.55, 0.09, 0.82, 0.03);
    addBox(nook, mats.velvetLounge, 0, 0.4, 0, 2.38, 0.16, 0.72, 0.06);
    // Two warm terracotta accent throw pillows
    const pillL = addBox(nook, mats.velvetTerracotta, -0.82, 0.56, -0.1, 0.38, 0.24, 0.16, 0.06);
    pillL.rotation.z = 0.18;
    const pillR = addBox(nook, mats.creamCeramic, 0.82, 0.55, -0.1, 0.36, 0.22, 0.16, 0.06);
    pillR.rotation.z = -0.16;
    for (const lx of [-1.05, 1.05]) {
      for (const lz of [-0.28, 0.28]) {
        addCyl(nook, mats.champagneGold, lx, 0.14, lz, 0.032, 0.28);
      }
    }

    // Companion round brass-rimmed ceramic side table beside the bench
    addCyl(nook, mats.champagneGold, 1.72, 0.21, 0.06, 0.035, 0.42);
    addCyl(nook, mats.walnutDark, 1.72, 0.03, 0.06, 0.24, 0.05);
    addCyl(nook, mats.creamCeramic, 1.72, 0.43, 0.06, 0.36, 0.045);
    addCyl(nook, mats.champagneGold, 1.72, 0.456, 0.06, 0.368, 0.014).castShadow = false;
    // Tiny warm glowing lantern candle on side table
    addCyl(nook, mats.pendantGlow, 1.72, 0.53, 0.06, 0.065, 0.12).castShadow = false;
  }

  // === Full-Bleed Top-Down Cutaway Architectural Floorplan (No Roof Obstruction, Zero Floating Void!) ===
  const WALL_H = 2.1;
  const staticGroup = new THREE.Group();
  scene.add(staticGroup);

  // Seamless edge-to-edge roasted-walnut architectural studio floor.
  const mainFloor = addBox(staticGroup, mats.studioFloor, 0, -0.08, 0, 76, 0.16, 76);
  mainFloor.castShadow = false;

  // Smoked-terrazzo central cross-corridors with brushed champagne-brass architectural edge inlays.
  const crossNS = addBox(staticGroup, mats.galleryRunner, 0, 0.008, 0, 2.38, 0.016, 26);
  crossNS.castShadow = false;
  const crossEW = addBox(staticGroup, mats.galleryRunner, 0, 0.009, 0, 34, 0.016, 2.38);
  crossEW.castShadow = false;

  for (const bx of [-1.2, 1.2]) {
    addBox(staticGroup, mats.champagneGold, bx, 0.017, -7.2, 0.04, 0.012, 11.4).castShadow = false;
    addBox(staticGroup, mats.champagneGold, bx, 0.017, 7.2, 0.04, 0.012, 11.4).castShadow = false;
  }
  for (const bz of [-1.2, 1.2]) {
    addBox(staticGroup, mats.champagneGold, -9.4, 0.017, bz, 15.8, 0.012, 0.04).castShadow = false;
    addBox(staticGroup, mats.champagneGold, 9.4, 0.017, bz, 15.8, 0.012, 0.04).castShadow = false;
  }

  // North Architectural Feature Gallery Wall with warm walnut acoustic ribs & recessed golden cove wash.
  const northPerimeter = addBox(staticGroup, mats.warmPlaster, 0, WALL_H / 2, -7.8, 34, WALL_H, 0.24);
  northPerimeter.castShadow = false;
  addBox(staticGroup, mats.walnutDark, 0, WALL_H + 0.035, -7.8, 34.2, 0.07, 0.3).castShadow = false;
  addBox(staticGroup, mats.warmCove, 0, WALL_H - 0.04, -7.65, 32.8, 0.045, 0.04).castShadow = false;
  for (let wx = -15.5; wx <= 15.5; wx += 1.0) {
    addBox(staticGroup, mats.timberSlat, wx, WALL_H / 2, -7.66, 0.09, WALL_H - 0.14, 0.06).castShadow = false;
  }

  // Architectural Perimeter Pergola & Warm Suspended Pendant Lamps (framing depth without blocking top-down views).
  const pergolaGroup = new THREE.Group();
  staticGroup.add(pergolaGroup);
  for (const px of [-14.2, -9.2, 0, 9.2, 14.2]) {
    addBox(pergolaGroup, mats.bronzeFrame, px, 2.3, -7.55, 0.16, 4.6, 0.16).castShadow = false;
    addCyl(pergolaGroup, mats.champagneGold, px, 0.08, -7.55, 0.13, 0.12).castShadow = false;
    if (px !== 0) {
      addBox(pergolaGroup, mats.bronzeFrame, px, 4.45, -7.0, 0.08, 0.08, 1.15).castShadow = false;
      addCyl(pergolaGroup, mats.champagneGold, px, 4.22, -6.5, 0.02, 0.42).castShadow = false;
      addCyl(pergolaGroup, mats.champagneGold, px, 4.08, -6.5, 0.11, 0.04).castShadow = false;
      addBall(pergolaGroup, mats.pendantGlow, px, 3.94, -6.5, 0.18).castShadow = false;
      addLightPool(staticGroup, px, -6.5, 3.6, 3.6, '#ffe0a3', 0.22, 0.021);
    }
  }
  addBox(pergolaGroup, mats.ceilingBeam, 0, 4.58, -7.55, 29.2, 0.18, 0.24).castShadow = false;
  addBox(pergolaGroup, mats.champagneGold, 0, 4.47, -7.45, 28.6, 0.03, 0.03).castShadow = false;

  // Four architectural brass & frosted-glass bollards framing the central atrium plaza (with warm floor light pools!).
  for (const [bx, bz] of [
    [-1.56, -1.56],
    [1.56, -1.56],
    [-1.56, 1.56],
    [1.56, 1.56],
  ]) {
    addLightPool(staticGroup, bx, bz, 2.2, 2.2, '#ffd991', 0.32, 0.024);
    addCyl(staticGroup, mats.walnutDark, bx, 0.28, bz, 0.09, 0.56).castShadow = false;
    addCyl(staticGroup, mats.pendantGlow, bx, 0.61, bz, 0.072, 0.16).castShadow = false;
    addCyl(staticGroup, mats.champagneGold, bx, 0.71, bz, 0.11, 0.035).castShadow = false;
  }

  // Lush gallery planters & side-promenade mid-century velvet lounge nooks (100% unclipped & clear of all bays).
  addPlant(staticGroup, -9.2, -6.4, 0.98, false);
  addPlant(staticGroup, 9.2, -6.4, 0.98, false);
  addPlant(staticGroup, -9.2, 6.4, 0.98, true);
  addPlant(staticGroup, 9.2, 6.4, 0.98, true);
  addLoungeNook(staticGroup, -10.1, -4.1, Math.PI / 2);
  addLoungeNook(staticGroup, 10.1, -4.1, -Math.PI / 2);
  addLoungeNook(staticGroup, -10.1, 4.1, Math.PI / 2);
  addLoungeNook(staticGroup, 10.1, 4.1, -Math.PI / 2);

  // Elevated Central Terrazzo Plaza & Workflow Hub Orrery Sculpture right at the corridor intersection (0, 0, 0).
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, 0, 0);
  staticGroup.add(coreGroup);
  addCyl(coreGroup, mats.galleryRunner, 0, 0.014, 0, 2.05, 0.024).castShadow = false;
  const plazaOuterRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.04, 0.03, 8, 64),
    mats.champagneGold,
  );
  plazaOuterRing.rotation.x = Math.PI / 2;
  plazaOuterRing.position.y = 0.026;
  coreGroup.add(plazaOuterRing);
  addLightPool(coreGroup, 0, 0, 3.9, 3.9, '#38d9c0', 0.24, 0.028);
  addShadow(coreGroup, 0, 0, 2.7, 2.7, 0.029);

  addCyl(coreGroup, mats.walnutDark, 0, 0.08, 0, 1.06, 0.14);
  addCyl(coreGroup, mats.champagneGold, 0, 0.165, 0, 0.95, 0.032);
  addCyl(coreGroup, mats.creamCeramic, 0, 0.27, 0, 0.72, 0.19);
  addCyl(coreGroup, mats.champagneGold, 0, 0.37, 0, 0.74, 0.022).castShadow = false;
  const nexusFloorRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.024, 8, 56),
    new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.62 }),
  );
  nexusFloorRing.rotation.x = Math.PI / 2;
  nexusFloorRing.position.y = 0.036;
  coreGroup.add(nexusFloorRing);

  const coreOrbPivot = new THREE.Group();
  coreOrbPivot.position.y = 1.02;
  coreGroup.add(coreOrbPivot);
  const coreGlobe = addBall(
    coreOrbPivot,
    new THREE.MeshStandardMaterial({
      color: 0x14b8a6,
      emissive: 0x2dd4bf,
      emissiveIntensity: 0.65,
      roughness: 0.14,
      metalness: 0.26,
    }),
    0,
    0,
    0,
    0.27,
  );
  coreGlobe.castShadow = false;
  const coreCrown = addBox(coreOrbPivot, mats.champagneGold, 0, 0, 0, 0.36, 0.36, 0.36, 0.04);
  coreCrown.rotation.set(Math.PI / 4, Math.PI / 4, 0);
  coreCrown.castShadow = false;

  const coreSpinners = [];
  for (const [tz, tx, rad, col] of [
    [-0.32, 0.16, 0.56, 0x2dd4bf],
    [0.28, -0.14, 0.7, 0xf2c97d],
    [0.08, 0.42, 0.84, 0x7dd3fc],
  ]) {
    const p = new THREE.Group();
    p.rotation.z = tz;
    p.rotation.x = tx;
    coreOrbPivot.add(p);
    const sp = new THREE.Group();
    p.add(sp);
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(rad, 0.017, 8, 52),
      new THREE.MeshBasicMaterial({ color: col }),
    );
    r.rotation.x = Math.PI / 2;
    sp.add(r);
    addBall(sp, new THREE.MeshBasicMaterial({ color: col }), rad, 0, 0, 0.056).castShadow = false;
    coreSpinners.push(sp);
  }

  // Gentle Ambient Floating Golden Motes drifting gracefully around the studio
  const ambientMotes = [];
  for (let m = 0; m < 18; m++) {
    const ang = (m / 18) * Math.PI * 2;
    const radius = 1.8 + (m % 4) * 2.3;
    const baseY = 0.85 + (m % 5) * 0.46;
    const mote = addBall(staticGroup, mats.ambientMote, Math.cos(ang) * radius, baseY, Math.sin(ang) * radius, 0.038);
    mote.castShadow = false;
    ambientMotes.push({ mesh: mote, ang, radius, baseY, speed: 0.16 + (m % 3) * 0.08, phase: m * 0.8 });
  }

  const coreHit = new THREE.Mesh(geos.unitSphere, mats.porcelain);
  coreHit.scale.setScalar(1.18);
  coreHit.position.set(0, 1.05, 0);
  coreHit.visible = false;
  coreHit.userData = { type: 'ai_manager' };
  coreGroup.add(coreHit);
  let hoveredAIManager = false;
  let performanceMode = 'high';

  // Full-Bleed Adjoining Room Suite Grid (scales dynamically up to 12 rooms while preserving slots 0-5).
  const SUITE_BAYS = [
    { x: -4.75, z: -3.85, rotY: 0 }, // Slot 0: Top-Left Suite
    { x: 4.75, z: -3.85, rotY: 0 },  // Slot 1: Top-Right Suite
    { x: -4.75, z: 3.85, rotY: 0 },  // Slot 2: Bottom-Left Suite
    { x: 4.75, z: 3.85, rotY: 0 },   // Slot 3: Bottom-Right Suite
    { x: -12.6, z: 0, rotY: 0 },     // Slot 4: West Expansion Suite
    { x: 12.6, z: 0, rotY: 0 },      // Slot 5: East Expansion Suite
    { x: -12.6, z: -6.8, rotY: 0 },  // Slot 6: North-West Wing
    { x: 12.6, z: -6.8, rotY: 0 },   // Slot 7: North-East Wing
    { x: -12.6, z: 6.8, rotY: 0 },   // Slot 8: South-West Wing
    { x: 12.6, z: 6.8, rotY: 0 },    // Slot 9: South-East Wing
    { x: -4.75, z: -10.5, rotY: 0 }, // Slot 10: North Annex Left
    { x: 4.75, z: -10.5, rotY: 0 },  // Slot 11: North Annex Right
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
  const celebrationSparks = [];
  const raycastTargets = [];

  // Cached woven Nordic designer area rug texture tailored to each room's theme hue.
  const rugTexCache = new Map();
  function makeRugTexture(palette) {
    if (rugTexCache.has(palette.hex)) return rugTexCache.get(palette.hex);
    const tex = paint(512, 384, (ctx, w, h) => {
      // Soft woven charcoal-taupe wool base
      ctx.fillStyle = '#20222c';
      ctx.fillRect(0, 0, w, h);

      // Subtle tactile woven textile cross-hatch threads
      ctx.strokeStyle = 'rgba(255, 248, 236, 0.045)';
      ctx.lineWidth = 1;
      for (let y = 4; y < h; y += 6) {
        ctx.beginPath();
        ctx.moveTo(14, y);
        ctx.lineTo(w - 14, y);
        ctx.stroke();
      }
      for (let x = 16; x < w - 16; x += 10) {
        ctx.beginPath();
        ctx.moveTo(x, 8);
        ctx.lineTo(x, h - 8);
        ctx.stroke();
      }

      // Soft inner theme-tinted field wash
      const fieldGrad = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.56);
      fieldGrad.addColorStop(0, palette.hex + '38');
      fieldGrad.addColorStop(1, palette.hex + '16');
      ctx.fillStyle = fieldGrad;
      ctx.fillRect(22, 18, w - 44, h - 36);

      // Outer theme woven border band
      ctx.strokeStyle = palette.hex + 'aa';
      ctx.lineWidth = 10;
      ctx.strokeRect(24, 20, w - 48, h - 40);

      // Inner champagne-gold architectural hairline border
      ctx.strokeStyle = 'rgba(235, 198, 128, 0.42)';
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 36, w - 84, h - 72);

      // Delicate geometric diamond weave accent lines across center
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.075)';
      ctx.lineWidth = 1.5;
      for (let cx = 96; cx < w - 64; cx += 80) {
        ctx.beginPath();
        ctx.moveTo(cx, 56);
        ctx.lineTo(cx + 36, h / 2);
        ctx.lineTo(cx, h - 56);
        ctx.lineTo(cx - 36, h / 2);
        ctx.closePath();
        ctx.stroke();
      }

      // Subtle warm woven end fringes along left & right edges
      ctx.fillStyle = 'rgba(232, 222, 206, 0.36)';
      for (let fy = 18; fy < h - 18; fy += 9) {
        ctx.fillRect(4, fy, 11, 3);
        ctx.fillRect(w - 15, fy, 11, 3);
      }
    });
    rugTexCache.set(palette.hex, tex);
    return tex;
  }

  // Minimalist framed gallery artwork texture for the back-right timber wall wing.
  function makeGalleryArtTex(palette, index) {
    return paint(256, 192, (ctx, w, h) => {
      ctx.fillStyle = '#f3ede2';
      ctx.fillRect(0, 0, w, h);
      // Warm archival mat margin
      ctx.fillStyle = '#181c26';
      ctx.fillRect(20, 18, w - 40, h - 36);

      if (index % 3 === 0) {
        ctx.fillStyle = palette.hex;
        ctx.beginPath();
        ctx.arc(w * 0.42, h * 0.52, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e6be72';
        ctx.fillRect(w * 0.52, 36, 56, 86);
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(42, h - 42);
        ctx.lineTo(w - 42, 46);
        ctx.stroke();
      } else if (index % 3 === 1) {
        ctx.fillStyle = '#e6be72';
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.65, 58, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = palette.hex;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.45, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(248,250,252,0.55)';
        ctx.lineWidth = 3;
        ctx.strokeRect(42, 34, w - 84, h - 68);
      } else {
        ctx.fillStyle = palette.hex;
        ctx.fillRect(38, 34, 62, h - 68);
        ctx.fillStyle = '#d98a5b';
        ctx.beginPath();
        ctx.arc(w * 0.66, h * 0.46, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f3ede2';
        ctx.fillRect(w * 0.48, h * 0.64, 72, 22);
      }
    });
  }

  // Procedural dark-glass Room Dashboard display mounted on each room's back wall.
  function makeWallDashboardTex(room, palette, index) {
    return paint(512, 224, (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0d1320');
      bg.addColorStop(0.6, '#151d2e');
      bg.addColorStop(1, '#1c2438');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural micro-grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let gx = 32; gx < w; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 12);
        ctx.lineTo(gx, h - 12);
        ctx.stroke();
      }

      // Luminous top accent bar + warm gold highlight dot
      const topGrad = ctx.createLinearGradient(0, 0, w, 0);
      topGrad.addColorStop(0, palette.hex);
      topGrad.addColorStop(0.75, palette.hex);
      topGrad.addColorStop(1, '#e6be72');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, w, 8);

      // Step badge with soft glow ring
      ctx.fillStyle = palette.hex + '28';
      ctx.beginPath();
      ctx.roundRect(20, 28, 74, 74, 18);
      ctx.fill();
      ctx.fillStyle = palette.hex;
      ctx.beginPath();
      ctx.roundRect(26, 34, 62, 62, 14);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 32px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(index + 1).padStart(2, '0'), 57, 66);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 31px Vazirmatn, Tahoma, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(room.title.slice(0, 22), w - 26, 58);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 19px Vazirmatn, Tahoma, sans-serif';
      ctx.fillText(room.role.slice(0, 32), w - 26, 98);

      // Soft glowing sparkline area + crisp metric bars
      const bars = [0.46, 0.78, 0.58, 0.92, 0.7, 0.86, 0.62, 0.95];
      ctx.beginPath();
      bars.forEach((v, i) => {
        const bx = 36 + i * 62;
        const by = h - 22 - v * 66;
        if (i === 0) ctx.moveTo(bx, by);
        else ctx.lineTo(bx, by);
      });
      ctx.strokeStyle = palette.hex;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      bars.forEach((v, i) => {
        const bx = 24 + i * 62;
        const bh = v * 58;
        ctx.fillStyle = i % 2 === 0 ? palette.hex + 'cc' : 'rgba(230, 190, 114, 0.34)';
        ctx.beginPath();
        ctx.roundRect(bx, h - 20 - bh, 26, bh, 5);
        ctx.fill();
      });
    });
  }

  function makeMonitorScreenTex(palette, toolIdx) {
    return paint(256, 160, (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0b111e');
      bg.addColorStop(1, '#172236');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Sleek window top chrome bar + traffic dots
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(0, 0, w, 22);
      ['#f87171', '#fbbf24', '#34d399'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(14 + i * 12, 11, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = palette.hex;
      ctx.fillRect(16, 32, 82, 9);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(16, 48, 144, 6);

      if (toolIdx % 3 === 0) {
        [40, 68, 52, 82, 62, 74].forEach((bh, i) => {
          ctx.fillStyle = i === 3 || i === 5 ? palette.hex : '#60a5fa';
          ctx.beginPath();
          ctx.roundRect(18 + i * 37, h - 16 - bh, 24, bh, 4);
          ctx.fill();
        });
      } else if (toolIdx % 3 === 1) {
        for (let r = 0; r < 3; r++) {
          ctx.fillStyle = 'rgba(255,255,255,0.09)';
          ctx.beginPath();
          ctx.roundRect(16, 62 + r * 28, w - 32, 20, 5);
          ctx.fill();
          ctx.fillStyle = r === 0 ? '#e6be72' : palette.hex;
          ctx.beginPath();
          ctx.roundRect(w - 42, 66 + r * 28, 18, 12, 3);
          ctx.fill();
        }
      } else {
        [palette.hex, '#2dd4bf', '#e6be72'].forEach((c, i) => {
          ctx.fillStyle = c + 'd8';
          ctx.beginPath();
          ctx.roundRect(18 + i * 74, 64, 62, 76, 8);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(26 + i * 74, 74, 34, 6);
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
      emissiveIntensity: tool.enabled ? 0.42 : 0.05,
      roughness: 0.24,
      metalness: 0.14,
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
    const deskHalo = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.038, 8, 44), haloMat);
    deskHalo.rotation.x = Math.PI / 2;
    deskHalo.position.set(0, 0.032, 0.05);
    stationGroup.add(deskHalo);

    // Sculpted Mid-Century Scandinavian Oak Desk with dark-walnut architectural A-legs & brass foot ferrules.
    addBox(stationGroup, mats.warmOak, 0, 0.74, 0.28, 1.76, 0.085, 0.86, 0.03);
    addBox(stationGroup, mats.champagneGold, 0, 0.695, 0.705, 1.72, 0.016, 0.016).castShadow = false;
    addBox(stationGroup, mats.deskPad, 0.06, 0.79, 0.22, 0.98, 0.012, 0.46, 0.01).castShadow = false;
    // Soft warm desk-lamp light pool kissing the desk mat!
    addLightPool(stationGroup, 0.44, 0.28, 0.74, 0.64, '#ffe2a8', 0.28, 0.799);

    // Sleek wireless keyboard + mouse
    addBox(stationGroup, mats.brushedSilver, 0.08, 0.805, 0.14, 0.56, 0.018, 0.2, 0.008).castShadow = false;
    addBox(stationGroup, mats.darkVisor, 0.08, 0.816, 0.14, 0.5, 0.008, 0.15, 0.005).castShadow = false;
    addBox(stationGroup, mats.creamCeramic, 0.44, 0.805, 0.14, 0.08, 0.022, 0.12, 0.01).castShadow = false;

    // Live glowing status bar nestled neatly under front oak apron
    addBox(stationGroup, statusStripMat, 0, 0.675, 0.685, 1.56, 0.03, 0.03, 0.01);

    // Airy walnut trestle desk legs with brushed brass ferrules + recessed modesty drawer tray
    addBox(stationGroup, mats.walnutDark, 0, 0.645, 0.28, 1.44, 0.08, 0.64, 0.02);
    for (const lx of [-0.74, 0.74]) {
      for (const lz of [-0.04, 0.6]) {
        addCyl(stationGroup, mats.walnutDark, lx, 0.35, lz, 0.034, 0.68);
        addCyl(stationGroup, mats.champagneGold, lx, 0.055, lz, 0.038, 0.1).castShadow = false;
      }
      addBox(stationGroup, mats.walnutDark, lx, 0.24, 0.28, 0.04, 0.04, 0.62).castShadow = false;
    }

    // Studio monitor angled to the side so the character's sculpted face & visor remain 100% clear!
    const mon = new THREE.Group();
    mon.position.set(-0.56, 0.79, 0.42);
    mon.rotation.y = 0.44;
    stationGroup.add(mon);
    addBox(mon, mats.champagneGold, 0, 0.018, 0, 0.28, 0.022, 0.19, 0.01);
    addBox(mon, mats.brushedSilver, 0, 0.14, -0.02, 0.04, 0.23, 0.03);
    addBox(mon, mats.bronzeFrame, 0, 0.36, 0, 0.76, 0.46, 0.042, 0.022);
    addBox(mon, accentMat, 0, 0.36, 0.024, 0.14, 0.14, 0.014, 0.01).castShadow = false;
    const screen = new THREE.Mesh(
      geos.unitPlane,
      new THREE.MeshBasicMaterial({ map: makeMonitorScreenTex(palette, idx) }),
    );
    screen.scale.set(0.7, 0.4, 1);
    screen.position.set(0, 0.36, -0.024);
    screen.rotation.y = Math.PI;
    mon.add(screen);

    // Sculpted brass architect desk lamp + ceramic coffee mug + mini desktop succulent pot
    addCyl(stationGroup, mats.walnutDark, 0.64, 0.8, 0.46, 0.088, 0.032);
    addCyl(stationGroup, mats.champagneGold, 0.64, 0.96, 0.46, 0.018, 0.32);
    const shade = addCyl(stationGroup, accentMat, 0.57, 1.12, 0.4, 0.105, 0.125);
    shade.rotation.z = 0.34;
    addBall(stationGroup, mats.pendantGlow, 0.55, 1.07, 0.39, 0.042).castShadow = false;

    // Ceramic mug on saucer + tiny terracotta desk succulent
    addCyl(stationGroup, mats.creamCeramic, 0.5, 0.796, 0.12, 0.084, 0.014);
    addCyl(stationGroup, accentMat, 0.5, 0.855, 0.12, 0.06, 0.11);
    addCyl(stationGroup, mats.potTerracotta, 0.72, 0.835, 0.12, 0.056, 0.09);
    addBall(stationGroup, mats.leafSage, 0.72, 0.905, 0.12, 0.052, 0.044, 0.052).castShadow = false;
    addBall(stationGroup, mats.leafBright, 0.74, 0.925, 0.13, 0.032, 0.032, 0.032).castShadow = false;

    // Ergonomic mid-century velvet swivel chair behind desk with 5-star brass base
    addCyl(stationGroup, mats.champagneGold, 0, 0.22, -0.38, 0.048, 0.42);
    for (let sp = 0; sp < 5; sp++) {
      const sa = (sp / 5) * Math.PI * 2;
      const leg = addBox(stationGroup, mats.bronzeFrame, Math.cos(sa) * 0.16, 0.05, -0.38 + Math.sin(sa) * 0.16, 0.3, 0.032, 0.04, 0.01);
      leg.rotation.y = -sa;
      leg.castShadow = false;
    }
    addBox(stationGroup, mats.chairFabric, 0, 0.46, -0.38, 0.64, 0.11, 0.56, 0.045);
    addBox(stationGroup, mats.creamCeramic, 0, 0.8, -0.66, 0.62, 0.66, 0.13, 0.055);
    addBox(stationGroup, accentMat, 0, 1.06, -0.65, 0.36, 0.052, 0.145, 0.02).castShadow = false;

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
    addBox(head, accentMat, 0, 0.286, -0.02, 0.22, 0.032, 0.44, 0.014).castShadow = false;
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

      const happyArc = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.016, 6, 16, Math.PI), eyeMat);
      happyArc.position.set(s * 0.132, 0.012, 0.336);
      happyArc.visible = false;
      head.add(happyArc);
      happyEyes.push(happyArc);

      const cheek = addBall(head, mats.rosyBlush, s * 0.205, -0.072, 0.332, 0.038, 0.021, 0.012);
      cheek.castShadow = false;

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
      addBox(stationGroup, mats.porcelain, -0.24, 0.804, 0.1, 0.26, 0.016, 0.18, 0.005).castShadow = false;
      addBox(stationGroup, accentMat, -0.24, 0.813, 0.1, 0.014, 0.006, 0.175).castShadow = false;
    } else {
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

    const holoMat = new THREE.MeshBasicMaterial({
      color: palette.glow,
      transparent: true,
      opacity: 0,
    });
    const holoGroup = new THREE.Group();
    holoGroup.position.set(-0.56, 1.55, 0.42);
    stationGroup.add(holoGroup);
    const holoPrism = addBox(holoGroup, holoMat, 0, 0, 0, 0.22, 0.22, 0.22, 0.03);
    holoPrism.rotation.set(Math.PI / 4, Math.PI / 4, 0);
    holoPrism.castShadow = false;
    const holoRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.015, 6, 24), holoMat);
    holoRing.rotation.x = Math.PI / 2;
    holoGroup.add(holoRing);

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
      holoGroup,
      holoMat,
      animatedAcc,
      palette,
      status: tool.enabled ? 'idle' : 'disabled',
      phase: idx * 1.45 + (room.slot || 0) * 0.7,
    };
  }

  // Bespoke 3-10 part procedural 3D signature sculpture per room theme (placed in the back-right corner).
  function buildRoomSignatureProp(parent, theme, palette) {
    const sig = presets ? presets.getRoomSignature(theme) : { propType: 'holo_chart', artStyle: 'waves' };
    const propGroup = new THREE.Group();
    propGroup.position.set(2.74, 0.03, -1.78);
    parent.add(propGroup);
    addShadow(propGroup, 0, 0, 1.38, 1.38, 0.015);
    addLightPool(propGroup, 0, 0, 1.85, 1.85, palette.hex, 0.24, 0.019);

    const accentMat = new THREE.MeshStandardMaterial({
      color: palette.color,
      emissive: palette.color,
      emissiveIntensity: 0.36,
      roughness: 0.26,
      metalness: 0.18,
    });
    const glowMat = new THREE.MeshBasicMaterial({
      color: palette.glow,
      transparent: true,
      opacity: 0.88,
    });

    let animatedNode = null;
    let animKind = null;

    if (sig.propType === 'studio_easel') {
      const easel = new THREE.Group();
      easel.rotation.y = -0.45;
      propGroup.add(easel);
      const legL = addBox(easel, mats.warmOak, -0.26, 0.65, 0.05, 0.05, 1.36, 0.05);
      legL.rotation.z = -0.14;
      legL.rotation.x = -0.14;
      const legR = addBox(easel, mats.warmOak, 0.26, 0.65, 0.05, 0.05, 1.36, 0.05);
      legR.rotation.z = 0.14;
      legR.rotation.x = -0.14;
      const legBack = addBox(easel, mats.walnutDark, 0, 0.56, -0.34, 0.05, 1.24, 0.05);
      legBack.rotation.x = 0.36;
      addBox(easel, mats.warmOak, 0, 0.68, 0.12, 0.82, 0.05, 0.08, 0.015);
      const canvasFrame = addBox(easel, mats.creamCeramic, 0, 1.05, 0.06, 0.78, 0.66, 0.05, 0.015);
      canvasFrame.rotation.x = -0.16;
      const artTex = paint(256, 200, (ctx, w, h) => {
        ctx.fillStyle = '#121826';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = palette.hex;
        ctx.beginPath();
        ctx.arc(w * 0.36, h * 0.45, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(w * 0.54, 28, 78, 92);
        ctx.fillStyle = '#e6be72';
        ctx.fillRect(36, h - 52, w - 72, 22);
      });
      const artPlane = new THREE.Mesh(geos.unitPlane, new THREE.MeshBasicMaterial({ map: artTex }));
      artPlane.scale.set(0.7, 0.58, 1);
      artPlane.position.set(0, 1.05, 0.095);
      artPlane.rotation.x = -0.16;
      easel.add(artPlane);
    } else if (sig.propType === 'neural_crystal') {
      addCyl(propGroup, mats.walnutDark, 0, 0.44, 0, 0.34, 0.88);
      addCyl(propGroup, mats.champagneGold, 0, 0.9, 0, 0.36, 0.032);
      const pivot = new THREE.Group();
      pivot.position.set(0, 1.38, 0);
      propGroup.add(pivot);
      const prism = addBox(pivot, accentMat, 0, 0, 0, 0.32, 0.32, 0.32, 0.04);
      prism.rotation.set(Math.PI / 4, Math.PI / 4, 0);
      const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.018, 8, 32), mats.champagneGold);
      ringA.rotation.x = Math.PI / 3;
      pivot.add(ringA);
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.014, 8, 32), glowMat);
      ringB.rotation.y = Math.PI / 3;
      pivot.add(ringB);
      animatedNode = pivot;
      animKind = 'spin_float';
    } else if (sig.propType === 'server_rack') {
      addBox(propGroup, mats.bronzeFrame, 0, 0.72, 0, 0.72, 1.44, 0.58, 0.04);
      addBox(propGroup, mats.champagneGold, 0, 1.44, 0, 0.74, 0.03, 0.6, 0.01).castShadow = false;
      addBox(propGroup, mats.darkVisor, 0, 0.72, 0.28, 0.58, 1.24, 0.04, 0.02).castShadow = false;
      for (let b = 0; b < 5; b++) {
        addBox(propGroup, b % 2 === 0 ? glowMat : accentMat, -0.06, 0.28 + b * 0.22, 0.305, 0.38, 0.04, 0.02).castShadow = false;
        addBall(propGroup, mats.whiteSpark, 0.2, 0.28 + b * 0.22, 0.308, 0.022).castShadow = false;
      }
      const beacon = addCyl(propGroup, glowMat, 0, 1.5, 0, 0.12, 0.06);
      beacon.castShadow = false;
      animatedNode = beacon;
      animKind = 'pulse_y';
    } else {
      addCyl(propGroup, mats.walnutDark, 0, 0.38, 0, 0.36, 0.76);
      addCyl(propGroup, mats.champagneGold, 0, 0.77, 0, 0.38, 0.032);
      const chartPivot = new THREE.Group();
      chartPivot.position.set(0, 0.84, 0);
      propGroup.add(chartPivot);
      const heights = [0.28, 0.54, 0.42, 0.68];
      heights.forEach((bh, i) => {
        const x = -0.18 + i * 0.12;
        addBox(chartPivot, i === 3 ? glowMat : accentMat, x, bh / 2, 0, 0.08, bh, 0.08, 0.015).castShadow = false;
      });
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.014, 8, 32), glowMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.36;
      chartPivot.add(halo);
      animatedNode = chartPivot;
      animKind = 'slow_spin';
    }

    return { group: propGroup, animatedNode, animKind };
  }

  // Build cozy floating walnut bookshelf niche with curated books & ceramics (back-left wall wing).
  function addWallBookshelf(parent, palette) {
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(-2.46, 0, -2.38);
    parent.add(shelfGroup);

    const accentBook = new THREE.MeshStandardMaterial({
      color: palette.color,
      roughness: 0.48,
      metalness: 0.06,
    });
    const bookPalette = [accentBook, mats.creamCeramic, mats.velvetTerracotta, mats.velvetLounge, mats.champagneGold];

    // Two floating walnut shelves mounted cleanly above the corner plant
    for (const sy of [1.34, 1.68]) {
      addBox(shelfGroup, mats.walnutDark, 0, sy, 0, 1.04, 0.045, 0.19, 0.012);
      addBox(shelfGroup, mats.champagneGold, 0, sy - 0.025, 0.085, 1.0, 0.012, 0.012).castShadow = false;
    }

    // Bottom shelf: neat row of art books + tiny cream ceramic vessel
    for (let b = 0; b < 5; b++) {
      const bh = 0.19 + (b % 3) * 0.035;
      addBox(shelfGroup, bookPalette[b % bookPalette.length], -0.36 + b * 0.085, 1.362 + bh / 2, 0, 0.064, bh, 0.14, 0.008).castShadow = false;
    }
    addCyl(shelfGroup, mats.creamCeramic, 0.28, 1.44, 0, 0.072, 0.15).castShadow = false;
    addCyl(shelfGroup, mats.champagneGold, 0.28, 1.52, 0, 0.042, 0.03).castShadow = false;

    // Top shelf: tiny sculptural brass sphere + leaning notebook + miniature succulent
    addBall(shelfGroup, mats.champagneGold, -0.26, 1.775, 0, 0.068).castShadow = false;
    const leaning = addBox(shelfGroup, accentBook, 0.04, 1.79, 0, 0.22, 0.16, 0.045, 0.008);
    leaning.rotation.z = -0.14;
    leaning.castShadow = false;
    addCyl(shelfGroup, mats.potTerracotta, 0.34, 1.745, 0, 0.055, 0.085).castShadow = false;
    addBall(shelfGroup, mats.leafBright, 0.34, 1.81, 0, 0.062, 0.05, 0.062).castShadow = false;
  }

  // Build a warm designer brass floor lamp with pleated warm linen drum shade & floor light pool (front-left corner).
  function addCornerFloorLamp(parent) {
    const lamp = new THREE.Group();
    lamp.position.set(-2.96, 0.03, 1.88);
    parent.add(lamp);
    addLightPool(lamp, 0, 0, 2.35, 2.35, '#ffe0a3', 0.34, 0.022);
    addShadow(lamp, 0, 0, 0.72, 0.72, 0.018);

    addCyl(lamp, mats.walnutDark, 0, 0.035, 0, 0.22, 0.06);
    addCyl(lamp, mats.champagneGold, 0, 0.075, 0, 0.19, 0.02);
    addCyl(lamp, mats.champagneGold, 0, 0.68, 0, 0.022, 1.2);
    // Warm frosted linen drum shade + glowing bulb core + brass finial
    addCyl(lamp, mats.creamCeramic, 0, 1.32, 0, 0.2, 0.26).castShadow = false;
    addCyl(lamp, mats.champagneGold, 0, 1.45, 0, 0.206, 0.018).castShadow = false;
    addCyl(lamp, mats.champagneGold, 0, 1.19, 0, 0.206, 0.018).castShadow = false;
    addBall(lamp, mats.pendantGlow, 0, 1.28, 0, 0.13).castShadow = false;
    addBall(lamp, mats.champagneGold, 0, 1.49, 0, 0.035).castShadow = false;
  }

  // Build a cozy boutique velvet pouf & tiny brass coffee tray (front-right corner).
  function addCornerPouf(parent, palette) {
    const pouf = new THREE.Group();
    pouf.position.set(2.96, 0.03, 1.88);
    parent.add(pouf);
    addShadow(pouf, 0, 0, 0.96, 0.96, 0.018);

    const poufMat = new THREE.MeshStandardMaterial({
      color: palette.color,
      roughness: 0.86,
      metalness: 0.03,
    });
    addCyl(pouf, mats.champagneGold, 0, 0.04, 0, 0.34, 0.07);
    addCyl(pouf, poufMat, 0, 0.22, 0, 0.35, 0.3);
    addBall(pouf, poufMat, 0, 0.35, 0, 0.34, 0.09, 0.34);
    addBox(pouf, mats.creamCeramic, 0.02, 0.435, -0.02, 0.26, 0.022, 0.2, 0.008).castShadow = false;
    addCyl(pouf, mats.champagneGold, -0.04, 0.465, 0.02, 0.04, 0.045).castShadow = false;
  }

  // Sleek low mid-century studio coffee table & lounge pillows for 1-3 bot rooms (fills the open rug center cleanly!).
  function addStudioCoffeeTable(parent, palette) {
    const tbl = new THREE.Group();
    tbl.position.set(0, 0.052, 1.56);
    parent.add(tbl);
    addShadow(tbl, 0, 0, 1.9, 1.05, 0.006);

    const accentMat = new THREE.MeshStandardMaterial({
      color: palette.color,
      roughness: 0.45,
      metalness: 0.06,
    });

    // Sculpted walnut frame + recessed glass tabletop + champagne-gold tapered legs
    addBox(tbl, mats.walnutDark, 0, 0.31, 0, 1.48, 0.055, 0.72, 0.025);
    addBox(tbl, mats.champagneGold, 0, 0.342, 0, 1.38, 0.014, 0.62, 0.01).castShadow = false;
    addBox(tbl, mats.deskPad, 0, 0.348, 0, 1.32, 0.01, 0.56, 0.008).castShadow = false;
    for (const lx of [-0.6, 0.6]) {
      for (const lz of [-0.26, 0.26]) {
        addCyl(tbl, mats.champagneGold, lx, 0.15, lz, 0.024, 0.3);
      }
    }

    // Curated tabletop styling: stacked design book + ceramic tea tray + mini warm tealight candle
    addBox(tbl, mats.creamCeramic, -0.34, 0.37, 0.04, 0.34, 0.032, 0.24, 0.006).castShadow = false;
    addBox(tbl, accentMat, -0.34, 0.398, 0.02, 0.28, 0.022, 0.2, 0.006).castShadow = false;
    addCyl(tbl, mats.creamCeramic, 0.28, 0.365, -0.02, 0.19, 0.018).castShadow = false;
    addCyl(tbl, mats.champagneGold, 0.24, 0.42, -0.04, 0.068, 0.09).castShadow = false;
    addCyl(tbl, mats.potTerracotta, 0.36, 0.4, 0.04, 0.042, 0.055).castShadow = false;
    addCyl(tbl, mats.pendantGlow, 0.02, 0.395, -0.08, 0.038, 0.075).castShadow = false;
  }

  // Build one open-top architectural cutaway Agent Room Bay on the continuous studio floorplan.
  function buildAgentRoom(room, index) {
    const bay = SUITE_BAYS[room.slot] || SUITE_BAYS[index % SUITE_BAYS.length];
    const palette = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;

    const group = new THREE.Group();
    group.position.set(bay.x, 0, bay.z);
    group.rotation.y = bay.rotY;
    roomsContainer.add(group);

    // Warm chamfered architectural room plinth + brass perimeter inlay + woven designer area rug.
    const floorBase = addBox(group, mats.warmPlaster, 0, 0.018, 0, 7.16, 0.036, 5.26, 0.02);
    floorBase.castShadow = false;
    // Sleek brass room perimeter bezel framing the suite
    addBox(group, mats.champagneGold, -3.56, 0.038, 0, 0.035, 0.01, 5.24).castShadow = false;
    addBox(group, mats.champagneGold, 3.56, 0.038, 0, 0.035, 0.01, 5.24).castShadow = false;

    const rugMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: makeRugTexture(palette),
      roughness: 0.92,
      metalness: 0.0,
    });
    const rug = addBox(group, rugMat, 0, 0.044, 0.08, 6.22, 0.016, 4.26, 0.03);
    rug.castShadow = false;

    // Glowing architectural identity strip along doorway threshold & back wall crown + warm recessed cove strip.
    const rimMat = new THREE.MeshStandardMaterial({
      color: palette.color,
      emissive: palette.color,
      emissiveIntensity: 0.48,
      roughness: 0.24,
      metalness: 0.16,
    });
    addBox(group, rimMat, 0, 0.038, 2.58, 7.1, 0.034, 0.1).castShadow = false;
    addBox(group, mats.walnutDark, 0, WALL_H + 0.045, -2.6, 7.22, 0.075, 0.24).castShadow = false;
    addBox(group, rimMat, 0, WALL_H + 0.095, -2.6, 7.14, 0.032, 0.12).castShadow = false;

    // Open-Top Cutaway Back Interior Feature Wall (z = -2.6): warm plaster + acoustic honey-oak slats + warm LED cove!
    addBox(group, mats.warmPlaster, 0, WALL_H / 2, -2.6, 7.16, WALL_H, 0.16).castShadow = false;
    addBox(group, mats.warmCove, 0, WALL_H - 0.05, -2.49, 6.96, 0.042, 0.035).castShadow = false;
    addBox(group, mats.walnutDark, 0, 0.08, -2.49, 7.12, 0.14, 0.06).castShadow = false;
    for (let s = 0; s < 6; s++) {
      addBox(group, mats.timberSlat, -3.22 + s * 0.22, WALL_H / 2, -2.49, 0.085, WALL_H - 0.16, 0.065);
      addBox(group, mats.timberSlat, 3.22 - s * 0.22, WALL_H / 2, -2.49, 0.085, WALL_H - 0.16, 0.065);
    }

    // Crisp glowing dark-glass Room Dashboard in champagne-brass frame on the back wall.
    const dashFrame = addBox(group, mats.champagneGold, 0, 1.44, -2.47, 3.48, 1.08, 0.08, 0.03);
    dashFrame.castShadow = false;
    const dashInnerBezel = addBox(group, mats.bronzeFrame, 0, 1.44, -2.455, 3.38, 1.0, 0.075, 0.025);
    dashInnerBezel.castShadow = false;
    const dashPlane = new THREE.Mesh(
      geos.unitPlane,
      new THREE.MeshBasicMaterial({ map: makeWallDashboardTex(room, palette, index) }),
    );
    dashPlane.scale.set(3.26, 0.92, 1);
    dashPlane.position.set(0, 1.44, -2.41);
    group.add(dashPlane);
    // Soft luminous accent bar beneath the wall dashboard
    addBox(group, rimMat, 0, 0.87, -2.47, 2.2, 0.025, 0.035).castShadow = false;

    // Curated Back-Left Floating Walnut Bookshelf & Back-Right Framed Minimalist Gallery Art Print + Picture Light!
    addWallBookshelf(group, palette);
    const artFrame = addBox(group, mats.champagneGold, 2.58, 1.54, -2.44, 0.98, 0.72, 0.045, 0.015);
    artFrame.castShadow = false;
    const artCanvas = new THREE.Mesh(
      geos.unitPlane,
      new THREE.MeshBasicMaterial({ map: makeGalleryArtTex(palette, index) }),
    );
    artCanvas.scale.set(0.88, 0.62, 1);
    artCanvas.position.set(2.58, 1.54, -2.412);
    group.add(artCanvas);
    // Sleek brass gallery picture light above the artwork
    addBox(group, mats.champagneGold, 2.58, 1.95, -2.38, 0.44, 0.03, 0.06, 0.01).castShadow = false;
    addBox(group, mats.warmCove, 2.58, 1.93, -2.37, 0.38, 0.016, 0.025).castShadow = false;

    // Per-room glass so a focused bay can stay clear while the others dim.
    const glassMats = [];

    // Low Cutaway Architectural Glass Side Partition Walls with warm walnut baseboards & brushed-brass handrails!
    const GLASS_H = 1.38;
    for (const sx of [-3.54, 3.54]) {
      addBox(group, mats.walnutDark, sx, 0.08, 0, 0.1, 0.14, 5.22).castShadow = false;
      addBox(group, mats.champagneGold, sx, GLASS_H, 0, 0.085, 0.06, 5.22).castShadow = false;
      for (const mz of [-2.58, 0, 2.58]) {
        addBox(group, mats.bronzeFrame, sx, GLASS_H / 2, mz, 0.078, GLASS_H, 0.078).castShadow = false;
        addCyl(group, mats.champagneGold, sx, GLASS_H + 0.04, mz, 0.052, 0.04).castShadow = false;
      }
      const sideGlass = new THREE.Mesh(geos.unitPlane, mats.glass.clone());
      sideGlass.material.userData.baseOpacity = mats.glass.opacity;
      glassMats.push(sideGlass.material);
      sideGlass.scale.set(5.08, GLASS_H - 0.18, 1);
      sideGlass.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      sideGlass.position.set(sx, GLASS_H / 2 + 0.03, 0);
      group.add(sideGlass);
    }

    // Open Front Glass Wing Panels flanking Wide 4.8m Archway + Brass Entrance Pillars with Warm Lantern Caps!
    for (const fx of [-2.96, 2.96]) {
      addBox(group, mats.walnutDark, fx, 0.08, 2.58, 1.18, 0.14, 0.1).castShadow = false;
      addBox(group, mats.champagneGold, fx, GLASS_H, 2.58, 1.18, 0.06, 0.085).castShadow = false;
      const fGlass = new THREE.Mesh(geos.unitPlane, mats.glass.clone());
      fGlass.material.userData.baseOpacity = mats.glass.opacity;
      glassMats.push(fGlass.material);
      fGlass.scale.set(1.12, GLASS_H - 0.18, 1);
      fGlass.position.set(fx, GLASS_H / 2 + 0.03, 2.58);
      group.add(fGlass);
    }
    for (const px of [-2.38, 2.38]) {
      addBox(group, mats.bronzeFrame, px, GLASS_H / 2, 2.58, 0.09, GLASS_H, 0.1).castShadow = false;
      addBall(group, mats.pendantGlow, px, GLASS_H + 0.09, 2.58, 0.065).castShadow = false;
      addCyl(group, mats.champagneGold, px, GLASS_H + 0.03, 2.58, 0.07, 0.03).castShadow = false;
      addLightPool(group, px, 2.62, 1.1, 1.1, '#ffe0a3', 0.24, 0.041);
    }

    // Corridor-Facing Glowing Workflow Conduit Port mounted on the inner corridor edge.
    const corridorSideX = bay.x < 0 ? 3.66 : -3.66;
    const portBase = addCyl(group, mats.champagneGold, corridorSideX, 0.05, 0, 0.3, 0.07);
    portBase.castShadow = false;
    const portCore = addCyl(group, rimMat, corridorSideX, 0.092, 0, 0.16, 0.042);
    portCore.castShadow = false;

    // Sleek rectangular architectural floor glow frame hugging the woven area rug cleanly when active/selected.
    const roomHaloMat = new THREE.MeshBasicMaterial({
      color: palette.glow,
      transparent: true,
      opacity: 0.08,
    });
    const roomHalo = new THREE.Group();
    roomHalo.position.set(0, 0.052, 0.08);
    addBox(roomHalo, roomHaloMat, 0, 0, -2.16, 6.32, 0.012, 0.055).castShadow = false;
    addBox(roomHalo, roomHaloMat, 0, 0, 2.16, 6.32, 0.012, 0.055).castShadow = false;
    addBox(roomHalo, roomHaloMat, -3.14, 0, 0, 0.055, 0.012, 4.36).castShadow = false;
    addBox(roomHalo, roomHaloMat, 3.14, 0, 0, 0.055, 0.012, 4.36).castShadow = false;
    group.add(roomHalo);

    const dimVeilMat = new THREE.MeshBasicMaterial({
      color: 0x10141c,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const dimVeil = new THREE.Mesh(geos.unitBox, dimVeilMat);
    dimVeil.scale.set(6.7, 2.15, 4.85);
    dimVeil.position.set(0, 1.12, 0.05);
    dimVeil.castShadow = false;
    dimVeil.receiveShadow = false;
    group.add(dimVeil);

    // Cozy interior botanical plant + bespoke signature sculpture + designer corner floor lamp + velvet pouf + coffee table!
    addPlant(group, -2.92, -1.86, 0.74, true);
    const sigProp = buildRoomSignatureProp(group, room.theme, palette);
    addCornerFloorLamp(group);
    addCornerPouf(group, palette);
    if ((room.tools?.length || 0) <= 3) {
      addStudioCoffeeTable(group, palette);
    }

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
    const portWorld = new THREE.Vector3(corridorSideX, 0.092, 0);
    group.localToWorld(portWorld);

    // Position floating room header neatly above the back wall crown so it never covers the 3D wall dashboard!
    const signWorld = new THREE.Vector3(0, 2.54, -2.64);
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
      glassMats,
      dimVeilMat,
      sigProp,
      bots,
      status: 'idle',
    });
  }

  // Illuminated floor-level architectural glass & brass workflow conduit routing cleanly along the central terrazzo corridors!
  function buildConduit(edge) {
    const fromView = roomViews.get(edge.from);
    const toView = roomViews.get(edge.to);
    if (!fromView || !toView) return;

    const start = fromView.portWorld.clone();
    const end = toView.portWorld.clone();
    const mid = start.clone().lerp(end, 0.5);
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
    const pts = curve.getPoints(32);
    const trackGroup = new THREE.Group();
    conduitsContainer.add(trackGroup);

    const lineMat = new THREE.MeshBasicMaterial({
      color: fromView.palette.color,
      transparent: true,
      opacity: 0.92,
    });

    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const p = a.clone().lerp(b, 0.5);
      const segLen = a.distanceTo(b) + 0.032;

      const housing = new THREE.Mesh(geos.unitBox, mats.conduitTrack);
      housing.position.set(p.x, 0.034, p.z);
      housing.lookAt(b.x, 0.034, b.z);
      housing.scale.set(0.22, 0.024, segLen);
      trackGroup.add(housing);

      const core = new THREE.Mesh(geos.unitBox, lineMat);
      core.position.set(p.x, 0.056, p.z);
      core.lookAt(b.x, 0.056, b.z);
      core.scale.set(0.085, 0.03, segLen);
      trackGroup.add(core);
    }

    const beadMat = new THREE.MeshBasicMaterial({ color: fromView.palette.glow });
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
    });
    const beads = [];
    for (let k = 0; k < 3; k++) {
      const beadGrp = new THREE.Group();
      const bead = new THREE.Mesh(geos.unitSphere, beadMat);
      bead.scale.setScalar(0.095);
      beadGrp.add(bead);
      const bRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.015, 6, 18), ringMat);
      bRing.rotation.x = Math.PI / 2;
      beadGrp.add(bRing);
      trackGroup.add(beadGrp);
      beads.push({ mesh: beadGrp, offset: k / 3 });
    }

    const conduitHitPos = curve.getPoint(0.5);
    const conduitHit = new THREE.Mesh(geos.unitBox, mats.porcelain);
    conduitHit.position.set(conduitHitPos.x, 0.22, conduitHitPos.z);
    conduitHit.scale.set(0.95, 0.45, 0.95);
    conduitHit.visible = false;
    conduitHit.userData = { type: 'conduit', edge, fromId: edge.from, toId: edge.to, label: edge.label || '' };
    trackGroup.add(conduitHit);
    raycastTargets.push(conduitHit);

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
    if (!camTransition) {
      const cfg = presets ? presets.getCameraPreset(currentCameraPreset) : null;
      const narrow = w < 680;
      if (selectedRoomId) camera.fov = narrow ? 54 : 46;
      else if (cfg) camera.fov = narrow ? cfg.fovNarrow : cfg.fovDesktop;
      else camera.fov = narrow ? 56 : 48;
      camera.updateProjectionMatrix();
    }
    renderer.setSize(w, h, false);
  }

  function setAtmosphere(mode) {
    const atm = presets ? presets.getAtmospherePreset(mode) : null;
    if (!atm) return currentAtmosphere;
    currentAtmosphere = atm.id;
    container.dataset.atmosphere = currentAtmosphere;

    renderer.setClearColor(atm.clearColor, 1);
    if (scene.fog) scene.fog.color.setHex(atm.clearColor);
    hemi.color.setHex(atm.hemiSky);
    hemi.groundColor.setHex(atm.hemiGround);
    hemi.intensity = atm.hemiIntensity;
    keyLight.color.setHex(atm.keyColor);
    keyLight.intensity = atm.keyIntensity;
    keyLight.position.set(...atm.keyPos);
    fillLight.color.setHex(atm.fillColor);
    fillLight.intensity = atm.fillIntensity;
    fillLight.position.set(...atm.fillPos);
    if (atm.rimColor) rimLight.color.setHex(atm.rimColor);
    if (typeof atm.rimIntensity === 'number') rimLight.intensity = atm.rimIntensity;
    if (atm.rimPos) rimLight.position.set(...atm.rimPos);

    if (mats.studioFloor.map) mats.studioFloor.map.dispose();
    mats.studioFloor.map = buildFloorTexture(atm);
    mats.studioFloor.needsUpdate = true;

    if (mats.galleryRunner.map) mats.galleryRunner.map.dispose();
    mats.galleryRunner.map = buildCorridorTexture(atm);
    mats.galleryRunner.needsUpdate = true;

    mats.warmPlaster.color.setHex(atm.wallColor);
    mats.warmPlaster.emissive.setHex(atm.wallEmissive);
    mats.warmPlaster.emissiveIntensity = atm.wallEmissiveIntensity;
    mats.glass.color.setHex(atm.glassColor);
    mats.glass.opacity = atm.glassOpacity;
    mats.pendantGlow.color.setHex(atm.pendantGlow);
    mats.ambientMote.color.setHex(atm.moteColor);
    if (scene.fog && typeof atm.fogDensity === 'number') scene.fog.density = atm.fogDensity;
    roomViews.forEach((rv) => {
      (rv.glassMats || []).forEach((m) => {
        m.color.copy(mats.glass.color);
        m.userData.baseOpacity = atm.glassOpacity;
        if (!selectedRoomId || selectedRoomId === rv.room.id) m.opacity = atm.glassOpacity;
      });
    });

    playStudioChime('atmosphere');
    return currentAtmosphere;
  }

  function setCameraPreset(presetId, immediate = false) {
    const cfg = presets ? presets.getCameraPreset(presetId) : null;
    currentCameraPreset = cfg ? cfg.id : 'aisle';
    container.dataset.cameraPreset = currentCameraPreset;
    const isNarrow = (container.clientWidth || window.innerWidth) < 680;
    const posArr = cfg ? (isNarrow ? cfg.posNarrow : cfg.posDesktop) : [isNarrow ? 4.4 : 6.2, isNarrow ? 3.05 : 2.45, isNarrow ? 12.4 : 10.6];
    const lookArr = cfg ? cfg.look : [0, 1.05, 0.2];
    const targetPos = new THREE.Vector3(...posArr);
    const targetLook = new THREE.Vector3(...lookArr);
    const targetFov = cfg ? (isNarrow ? cfg.fovNarrow : cfg.fovDesktop) : isNarrow ? 56 : 48;
    selectedRoomId = null;

    if (immediate) {
      camera.position.copy(targetPos);
      controls.target.copy(targetLook);
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
      controls.update();
      camTransition = null;
    } else {
      camTransition = { targetPos, targetLook, targetFov, lambda: 5.8 };
    }
    return currentCameraPreset;
  }

  function setAutoOrbit(enabled) {
    autoOrbitEnabled = Boolean(enabled);
    container.dataset.autoOrbit = String(autoOrbitEnabled);
    return autoOrbitEnabled;
  }

  function setSoundEnabled(enabled) {
    soundEnabled = Boolean(enabled);
    if (soundEnabled) playStudioChime('select');
    return soundEnabled;
  }

  // Standing three-quarter view down the aisle. This is the office-wide camera.
  function focusOverview(immediate = false, lambda = 5.6) {
    setCameraPreset('aisle', immediate);
    if (!immediate && camTransition) camTransition.lambda = lambda;
  }

  // Doorway vantage: eye height just outside the bay, looking in.
  function focusRoom(roomId, lambda = 6.2) {
    const rv = roomViews.get(roomId);
    if (!rv) return;
    rv.group.updateMatrixWorld(true);
    autoOrbitEnabled = false;
    container.dataset.autoOrbit = 'false';
    selectedRoomId = roomId;

    const isNarrow = (container.clientWidth || window.innerWidth) < 680;
    const door = new THREE.Vector3(0, 1.15, 2.7);
    rv.group.localToWorld(door);
    const outward = new THREE.Vector3(0, 0, 1).applyQuaternion(rv.group.quaternion);
    const targetPos = door.clone().addScaledVector(outward, isNarrow ? 3.35 : 2.85);
    targetPos.y = isNarrow ? 1.78 : 1.62;
    const targetLook = rv.pos.clone();
    targetLook.y = 1.05;
    const targetFov = isNarrow ? 54 : 46;
    camTransition = { targetPos, targetLook, targetFov, lambda };
    playStudioChime('select');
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
    const nextDist = THREE.MathUtils.clamp(offset.length() / factor, 2.3, 26.5);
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
    if (autoOrbitEnabled) {
      autoOrbitEnabled = false;
      container.dataset.autoOrbit = 'false';
    }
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
      color: 0x1d202b,
      roughness: 0.88,
      metalness: 0.04,
      transparent: true,
      opacity: 0.66,
    });
    const borderMat = new THREE.MeshBasicMaterial({
      color: 0xe6be72,
      transparent: true,
      opacity: 0.36,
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
    raycastTargets.push(coreHit);

    const rooms = Array.isArray(workflow?.rooms) ? workflow.rooms : [];
    const edges = Array.isArray(workflow?.edges) ? workflow.edges : Array.isArray(workflow?.connections) ? workflow.connections : [];

    rooms.forEach((room, idx) => buildAgentRoom(room, idx));
    const usedSlots = new Set(rooms.map((r) => r.slot));
    const visibleSlotLimit = Math.max(6, Math.min(SUITE_BAYS.length, rooms.length + 2));
    SUITE_BAYS.slice(0, visibleSlotLimit).forEach((bay, slotIdx) => {
      if (!usedSlots.has(slotIdx)) buildEmptySlotPad(slotIdx, bay);
    });
    edges.forEach((edge) => buildConduit(edge));

    // Apply initial agent statuses from room.tools if provided
    rooms.forEach((rm) => {
      (rm.tools || []).forEach((tl) => {
        if (tl.status && tl.status !== 'idle') setBotStatus(rm.id, tl.id, tl.status);
      });
    });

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

  const STATUS_HEX = {
    idle: 0x94a3b8,
    working: 0x3b82f6,
    running: 0x3b82f6,
    thinking: 0xa855f7,
    reading: 0x0ea5e9,
    communicating: 0x14b8a6,
    waiting: 0xf59e0b,
    approval_required: 0xf97316,
    completed: 0x10b981,
    done: 0x10b981,
    error: 0xef4444,
    disabled: 0x64748b,
  };

  function setBotStatus(roomId, toolId, status) {
    const rv = roomViews.get(roomId);
    const bv = rv?.bots.get(toolId);
    if (!bv) return;
    bv.status = status || 'idle';
    const isDone = bv.status === 'done' || bv.status === 'completed';
    bv.eyeMeshes.forEach((m) => (m.visible = !isDone));
    bv.sparkMeshes?.forEach((m) => (m.visible = !isDone && bv.status !== 'disabled'));
    bv.happyEyes?.forEach((m) => (m.visible = isDone));

    const hex = STATUS_HEX[bv.status] ?? bv.palette.glow;
    if (bv.status === 'disabled') {
      bv.eyeMat.color.setHex(0x475569);
      bv.statusStripMat?.color.setHex(0x64748b);
      bv.statusStripMat?.emissive.setHex(0x000000);
      if (bv.statusStripMat) bv.statusStripMat.emissiveIntensity = 0;
    } else if (isDone) {
      bv.eyeMat.color.setHex(0x34d399);
      bv.statusStripMat?.color.setHex(0x10b981);
      bv.statusStripMat?.emissive.setHex(0x10b981);
      if (bv.statusStripMat) bv.statusStripMat.emissiveIntensity = 0.65;
      spawnBotCelebration(bv);
      playStudioChime('done');
    } else if (bv.status === 'idle') {
      bv.eyeMat.color.setHex(bv.palette.glow);
      bv.statusStripMat?.color.setHex(0x94a3b8);
      bv.statusStripMat?.emissive.setHex(bv.palette.color);
      if (bv.statusStripMat) bv.statusStripMat.emissiveIntensity = 0.25;
    } else {
      bv.eyeMat.color.setHex(hex);
      bv.statusStripMat?.color.setHex(hex);
      bv.statusStripMat?.emissive.setHex(hex);
      if (bv.statusStripMat) bv.statusStripMat.emissiveIntensity = 0.92;
    }
  }

  function spawnBotCelebration(bv) {
    if (!bv?.stationGroup) return;
    bv.stationGroup.updateMatrixWorld(true);
    const origin = new THREE.Vector3(0, 1.85, 0);
    bv.stationGroup.localToWorld(origin);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xfbbf24 : 0x34d399,
        transparent: true,
        opacity: 0.92,
      });
      const spark = new THREE.Mesh(geos.unitBox, mat);
      spark.scale.setScalar(0.085);
      spark.position.copy(origin);
      packetsContainer.add(spark);
      celebrationSparks.push({
        mesh: spark,
        mat,
        vx: Math.cos(ang) * 1.15,
        vy: 1.5 + (i % 2) * 0.45,
        vz: Math.sin(ang) * 1.15,
        age: 0,
      });
    }
  }

  function setHoveredBot(roomId, toolId) {
    hoveredBotKey = roomId && toolId ? `${roomId}:${toolId}` : null;
  }

  function launchPacket(fromId, toId) {
    const conduit = conduitViews.find((c) => c.fromId === fromId && c.toId === toId);
    if (!conduit) return;
    playStudioChime('packet');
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
    const managerHit = hits.find((h) => h.object.userData.type === 'ai_manager');
    if (managerHit) return managerHit.object.userData;
    const botHit = hits.find((h) => h.object.userData.type === 'bot');
    if (botHit) return botHit.object.userData;
    const conduitHit = hits.find((h) => h.object.userData.type === 'conduit');
    if (conduitHit) return conduitHit.object.userData;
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
    hoveredAIManager = hit?.type === 'ai_manager';
    const nextRoom = hit?.roomId || null;
    const nextBot = hit?.type === 'bot' ? `${hit.roomId}:${hit.toolId}` : null;
    hoveredEmptySlot = hit?.type === 'empty_slot' ? hit.slot : null;
    if (nextRoom !== hoveredRoomId || nextBot !== hoveredBotKey || hit?.type === 'ai_manager' || hit?.type === 'conduit') {
      hoveredRoomId = nextRoom;
      hoveredBotKey = nextBot;
      onHoverChange?.(nextRoom, hit?.toolId || null, hit);
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 7) return;
    const hit = pickAt(e.clientX, e.clientY);
    if (!hit) return;
    if (hit.type === 'ai_manager') {
      playStudioChime('select');
      onSelectAIManager?.();
    } else if (hit.type === 'bot') {
      onSelectBot?.(hit.roomId, hit.toolId);
    } else if (hit.type === 'conduit') {
      onSelectConduit?.(hit.edge);
    } else if (hit.roomId) {
      onSelectRoom?.(hit.roomId);
    } else if (hit.type === 'empty_slot') {
      onSelectEmptySlot?.(hit.slot);
    }
  });

  canvas.addEventListener('dblclick', (e) => {
    const hit = pickAt(e.clientX, e.clientY);
    if (hit?.roomId) {
      focusRoom(hit.roomId, 7.0);
      onDoubleClickRoom?.(hit.roomId);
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

  function setPerformanceMode(mode) {
    performanceMode = ['low', 'medium', 'high', 'reduced_motion'].includes(mode) ? mode : 'high';
    container.dataset.performance = performanceMode;
    const pr = isSoftwareGl ? 1 : performanceMode === 'low' ? 1 : performanceMode === 'medium' ? Math.min(window.devicePixelRatio || 1, 1.4) : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr);
    renderer.shadowMap.enabled = !isSoftwareGl && performanceMode === 'high';
    ambientMotes.forEach((m, idx) => {
      m.mesh.visible = performanceMode === 'high' ? true : performanceMode === 'medium' ? idx % 2 === 0 : false;
    });
    return performanceMode;
  }

  function stepScene(dt, elapsed) {
    const animScale = reducedMotion.matches || performanceMode === 'reduced_motion' ? 0 : performanceMode === 'low' ? 0.55 : 1;
    coreGlobe.material.emissiveIntensity = hoveredAIManager ? 1.35 : 0.65 + Math.sin(elapsed * 2.2) * 0.14 * animScale;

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

    // Optional gentle cinematic turntable orbit around studio when toggled on
    if (autoOrbitEnabled && !camTransition && !selectedRoomId && animScale > 0) {
      const ox = camera.position.x - controls.target.x;
      const oz = camera.position.z - controls.target.z;
      const stepAng = dt * 0.22;
      const ca = Math.cos(stepAng);
      const sa = Math.sin(stepAng);
      camera.position.x = controls.target.x + ox * ca - oz * sa;
      camera.position.z = controls.target.z + ox * sa + oz * ca;
    }

    controls.update();

    // Eye-level aisle and doorway views stay low. The plan camera stays above the roof.
    const camCfg = presets ? presets.getCameraPreset(currentCameraPreset) : null;
    const minCamY = selectedRoomId ? 1.42 : (camCfg && camCfg.minY ? camCfg.minY : 1.55);
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -16, 16);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.0, 2.4);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -14, 14);
    camera.position.y = Math.max(camera.position.y, minCamY);

    coreGlobe.rotation.y = elapsed * 0.45 * animScale;
    coreCrown.rotation.y = -elapsed * 0.6 * animScale;
    coreCrown.rotation.x = Math.PI / 4 + Math.sin(elapsed * 1.2) * 0.14 * animScale;
    coreOrbPivot.position.y = 0.98 + Math.sin(elapsed * 1.7) * 0.065 * animScale;
    if (coreSpinners[0]) coreSpinners[0].rotation.y = elapsed * 0.65 * animScale;
    if (coreSpinners[1]) coreSpinners[1].rotation.y = -elapsed * 0.48 * animScale;
    if (coreSpinners[2]) coreSpinners[2].rotation.y = elapsed * 0.34 * animScale;

    for (let m = 0; m < ambientMotes.length; m++) {
      const mt = ambientMotes[m];
      const a = mt.ang + elapsed * mt.speed * 0.28 * animScale;
      mt.mesh.position.x = Math.cos(a) * mt.radius;
      mt.mesh.position.z = Math.sin(a) * mt.radius;
      mt.mesh.position.y = mt.baseY + Math.sin(elapsed * 1.4 + mt.phase) * 0.24 * animScale;
    }

    camera.getWorldDirection(_camForward);

    const roomProjections = [];
    const botProjections = [];
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    roomViews.forEach((rv, roomId) => {
      const isSelected = selectedRoomId === roomId;
      const isHovered = hoveredRoomId === roomId;
      const isSource = connectSourceId === roomId;
      const isRunning = rv.status === 'running' || rv.status === 'working';
      const isProblem = rv.status === 'error' || rv.status === 'approval_required';
      const isDone = rv.status === 'done';
      const dimOthers = Boolean(selectedRoomId) && !isSelected;

      if (rv.dimVeilMat) {
        rv.dimVeilMat.opacity = THREE.MathUtils.damp(rv.dimVeilMat.opacity, dimOthers ? 0.46 : 0, 6, dt);
      }
      if (rv.glassMats) {
        const glassBase = rv.glassMats[0]?.userData.baseOpacity ?? mats.glass.opacity;
        const glassTarget = dimOthers ? 0.045 : glassBase;
        rv.glassMats.forEach((m) => {
          m.opacity = THREE.MathUtils.damp(m.opacity, glassTarget, 6, dt);
        });
      }

      const targetHaloOpacity = isRunning
        ? 0.62 + Math.sin(elapsed * 6) * 0.22
        : isProblem
          ? 0.5
          : isSource
            ? 0.82
            : isSelected
              ? 0.42
              : isHovered
                ? 0.34
                : isDone
                  ? 0.28
                  : dimOthers
                    ? 0.02
                    : 0.08;
      rv.roomHaloMat.color.setHex(isProblem ? (rv.status === 'error' ? 0xef4444 : 0xf97316) : rv.palette.glow);
      rv.roomHaloMat.opacity = THREE.MathUtils.damp(rv.roomHaloMat.opacity, targetHaloOpacity, 8, dt);
      const rimTarget = dimOthers ? 0.08 : isRunning || isSource ? 0.95 : isSelected ? 0.72 : isHovered ? 0.54 : 0.38;
      rv.rimMat.emissiveIntensity = THREE.MathUtils.damp(rv.rimMat.emissiveIntensity, rimTarget, 6, dt);

      // Animate bespoke room signature prop!
      if (rv.sigProp?.animatedNode && animScale > 0) {
        const speedBoost = isRunning ? 2.4 : 1.0;
        if (rv.sigProp.animKind === 'spin_float') {
          rv.sigProp.animatedNode.rotation.y = elapsed * 0.85 * speedBoost;
          rv.sigProp.animatedNode.position.y = 1.38 + Math.sin(elapsed * 2.1) * 0.06;
        } else if (rv.sigProp.animKind === 'slow_spin') {
          rv.sigProp.animatedNode.rotation.y = elapsed * 0.52 * speedBoost;
        } else if (rv.sigProp.animKind === 'pulse_y') {
          rv.sigProp.animatedNode.scale.y = 1 + Math.sin(elapsed * 3.6 * speedBoost) * 0.28;
        }
      }

      rv.bots.forEach((bv, toolId) => {
        const t = elapsed + bv.phase;
        const isBotHovered = hoveredBotKey === `${roomId}:${toolId}`;
        const st = bv.status || 'idle';
        const isActiveWork = st === 'working' || st === 'running';
        const isThinking = st === 'thinking';
        const isReading = st === 'reading';
        const isComm = st === 'communicating';
        const isApproval = st === 'approval_required';
        const isError = st === 'error';
        const isWaiting = st === 'waiting';
        const isDone = st === 'done' || st === 'completed';

        if (st === 'disabled') {
          bv.head.position.y = THREE.MathUtils.damp(bv.head.position.y, 0.78, 8, dt);
          bv.head.rotation.x = THREE.MathUtils.damp(bv.head.rotation.x, 0.28, 8, dt);
          bv.head.rotation.y = THREE.MathUtils.damp(bv.head.rotation.y, 0, 8, dt);
          bv.haloMat.opacity = THREE.MathUtils.damp(bv.haloMat.opacity, 0, 8, dt);
          bv.pulseRingMat.opacity = THREE.MathUtils.damp(bv.pulseRingMat.opacity, 0, 8, dt);
          if (bv.holoMat) bv.holoMat.opacity = THREE.MathUtils.damp(bv.holoMat.opacity, 0, 8, dt);
        } else if (isActiveWork || isThinking || isReading || isComm || isApproval || isError || isWaiting) {
          const hex = STATUS_HEX[st] ?? 0x3b82f6;
          if (isActiveWork) {
            bv.head.position.y = 0.88 + Math.sin(t * 7.8) * 0.036 * animScale;
            bv.head.rotation.x = 0.08 + Math.sin(t * 6) * 0.08 * animScale;
            bv.head.rotation.y = Math.sin(t * 3.8) * 0.2 * animScale;
            bv.hands[0].position.y = 0.34 + Math.sin(t * 17) * 0.048 * animScale;
            bv.hands[1].position.y = 0.34 + Math.cos(t * 17) * 0.048 * animScale;
          } else if (isThinking) {
            bv.head.position.y = 0.9 + Math.sin(t * 2.4) * 0.03 * animScale;
            bv.head.rotation.x = -0.14;
            bv.head.rotation.y = Math.sin(t * 1.6) * 0.34 * animScale;
            bv.hands[0].position.y = 0.38;
            bv.hands[1].position.y = 0.32;
          } else if (isReading) {
            bv.head.position.y = 0.85;
            bv.head.rotation.x = 0.22;
            bv.head.rotation.y = Math.sin(t * 3.1) * 0.26 * animScale;
          } else if (isComm) {
            bv.head.position.y = 0.89 + Math.sin(t * 5.2) * 0.025 * animScale;
            bv.head.rotation.y = Math.sin(t * 2.8) * 0.28 * animScale;
            bv.hands[0].position.y = 0.42 + Math.sin(t * 7.5) * 0.06 * animScale;
          } else if (isApproval || isError) {
            bv.head.position.y = 0.91 + Math.sin(t * 4.5) * 0.04 * animScale;
            bv.head.rotation.x = -0.1;
            bv.head.rotation.y = Math.sin(t * 5.5) * 0.14 * animScale;
          } else {
            bv.head.position.y = 0.85 + Math.sin(t * 2.0) * 0.02 * animScale;
          }
          bv.haloMat.color.setHex(hex);
          bv.haloMat.opacity = (isApproval || isError ? 0.84 : 0.72) + Math.sin(elapsed * 7) * 0.18;
          bv.pulseRingMat.color.setHex(hex);
          const wave = (elapsed * (isApproval ? 1.7 : 1.35) + bv.phase) % 1;
          bv.pulseRing.position.y = 0.24 + wave * 1.02;
          bv.pulseRing.scale.setScalar(0.85 + wave * 0.6);
          bv.pulseRingMat.opacity = (1 - wave) * 0.78;
          if (bv.holoGroup && bv.holoMat) {
            bv.holoMat.opacity = THREE.MathUtils.damp(bv.holoMat.opacity, isWaiting ? 0.35 : 0.82, 8, dt);
            bv.holoGroup.position.y = 1.56 + Math.sin(t * 4.2) * 0.07 * animScale;
            bv.holoGroup.rotation.y = t * 2.2 * animScale;
          }
        } else {
          const hoverLift = isBotHovered ? 0.055 : 0;
          bv.head.position.y = THREE.MathUtils.damp(bv.head.position.y, 0.85 + hoverLift + Math.sin(t * 2.1) * 0.024 * animScale, 10, dt);
          bv.head.rotation.x = THREE.MathUtils.damp(bv.head.rotation.x, isBotHovered ? -0.14 : 0, 8, dt);
          bv.head.rotation.y = Math.sin(t * 0.95) * 0.16 * animScale;
          bv.hands[0].position.y = 0.32 + Math.sin(t * 2.4) * 0.012 * animScale;
          bv.hands[1].position.y = 0.32 + Math.cos(t * 2.4) * 0.012 * animScale;
          bv.haloMat.color.setHex(isDone ? 0x10b981 : bv.palette.glow);
          const wantHalo = isDone ? 0.56 : isBotHovered ? 0.68 : 0.0;
          bv.haloMat.opacity = THREE.MathUtils.damp(bv.haloMat.opacity, wantHalo, 8, dt);
          bv.pulseRingMat.opacity = THREE.MathUtils.damp(bv.pulseRingMat.opacity, 0, 8, dt);
          if (bv.holoMat) bv.holoMat.opacity = THREE.MathUtils.damp(bv.holoMat.opacity, 0, 8, dt);
        }

        if (bv.animatedAcc && st !== 'disabled') {
          const spd = isActiveWork ? 2.4 : 1.0;
          if (bv.animatedAcc.type === 'scan') bv.animatedAcc.node.rotation.y = Math.sin(t * 1.4 * spd) * 0.55 * animScale;
          else if (bv.animatedAcc.type === 'spin') {
            bv.animatedAcc.node.rotation.y = t * 1.6 * spd * animScale;
            bv.animatedAcc.node.position.y = 0.42 + Math.sin(t * 2.8) * 0.025 * animScale;
          } else if (bv.animatedAcc.type === 'sway') bv.animatedAcc.node.rotation.z = Math.sin(t * 2.2 * spd) * 0.12 * animScale;
        }

        const blink = st !== 'disabled' && !isDone && (t % 4.6) > 4.46 ? 0.14 : 1;
        bv.eyeMeshes[0].scale.y = 0.076 * blink;
        bv.eyeMeshes[1].scale.y = 0.076 * blink;

        if (isSelected || isBotHovered || isActiveWork || isApproval || isError) {
          _proj.set(0, 2.24, 0);
          bv.stationGroup.localToWorld(_proj);
          _toPoint.subVectors(_proj, camera.position);
          if (_toPoint.dot(_camForward) > 0.65) {
            _proj.project(camera);
            if (_proj.z >= -1 && _proj.z <= 1) {
              botProjections.push({
                roomId,
                toolId,
                status: st,
                hovered: isBotHovered,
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
            id: roomId,
            roomId,
            hovered: isHovered,
            status: rv.status,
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

    for (let i = celebrationSparks.length - 1; i >= 0; i--) {
      const sp = celebrationSparks[i];
      sp.age += dt * 1.35;
      if (sp.age >= 1) {
        packetsContainer.remove(sp.mesh);
        sp.mat.dispose();
        celebrationSparks.splice(i, 1);
      } else {
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        sp.vy -= 2.2 * dt;
        sp.mesh.rotation.x += dt * 5;
        sp.mesh.rotation.y += dt * 4;
        sp.mat.opacity = (1 - sp.age) * 0.9;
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

    let managerProjection = null;
    _proj.set(0, 2.05, 0);
    _toPoint.subVectors(_proj, camera.position);
    if (_toPoint.dot(_camForward) > 1.0) {
      _proj.project(camera);
      if (_proj.z >= -1 && _proj.z <= 1 && Math.abs(_proj.x) <= 0.96 && Math.abs(_proj.y) <= 0.92) {
        managerProjection = {
          x: (_proj.x * 0.5 + 0.5) * w,
          y: (-_proj.y * 0.5 + 0.5) * h,
          hovered: hoveredAIManager,
        };
      }
    }

    onProjectLabels?.(roomProjections, botProjections, emptySlotProjections, managerProjection);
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
    setAtmosphere,
    setCameraPreset,
    setAutoOrbit,
    setSoundEnabled,
    setPerformanceMode,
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
