// The office uses Y as up. The open corner faces the default camera (+X, +Z).
function createOffice(scene, targets, redraw) {
    const { THREE, RoundedBoxGeometry } = OfficeScene;

    // Curated architectural studio palette with distinct PBR roughness & metalness contrast.
    const oak = new THREE.MeshStandardMaterial({ color: 0xe6d2bc, roughness: 0.56, metalness: 0.04 });
    const warmWood = new THREE.MeshStandardMaterial({ color: 0xd3b89c, roughness: 0.62, metalness: 0.03 });
    const alabaster = new THREE.MeshStandardMaterial({ color: 0xf7f9fc, roughness: 0.44, metalness: 0.04 });
    const porcelain = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0.06 });
    const ivory = new THREE.MeshStandardMaterial({ color: 0xeaf0f6, roughness: 0.54, metalness: 0.04 });
    const slateMetal = new THREE.MeshStandardMaterial({ color: 0x8d9fb3, roughness: 0.34, metalness: 0.26 });
    const graphite = new THREE.MeshStandardMaterial({ color: 0x5d6e82, roughness: 0.38, metalness: 0.22 });
    const brushedSilver = new THREE.MeshStandardMaterial({ color: 0xc2cedb, roughness: 0.28, metalness: 0.28 });
    const champagneGold = new THREE.MeshStandardMaterial({ color: 0xdfa258, roughness: 0.3, metalness: 0.28 });
    const visorGlass = new THREE.MeshStandardMaterial({ color: 0x0a1528, roughness: 0.14, metalness: 0.18 });
    const darkTrim = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.34, metalness: 0.2 });
    const deskMat = new THREE.MeshStandardMaterial({ color: 0xd6e1ec, roughness: 0.84, metalness: 0.0 });
    const chairFabric = new THREE.MeshStandardMaterial({ color: 0x627387, roughness: 0.86, metalness: 0.0 });
    const lampWarm = new THREE.MeshBasicMaterial({ color: 0xfff3d4 });
    const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const cyan = new THREE.MeshBasicMaterial({ color: 0x22e8dc });
    const cyanSoft = new THREE.MeshBasicMaterial({ color: 0x6ff7ee });

    const materials = new Map();
    const geometry = new Map();

    function group(parent, x = 0, y = 0, z = 0, angle = 0) {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        g.rotation.y = angle;
        parent.add(g);
        return g;
    }

    function mesh(parent, geo, color, x, y, z) {
        if (!materials.has(color)) {
            materials.set(
                color,
                color && color.isMaterial
                    ? color
                    : new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.04 }),
            );
        }
        const m = new THREE.Mesh(geo, materials.get(color));
        m.position.set(x, y, z);
        m.castShadow = m.receiveShadow = true;
        parent.add(m);
        return m;
    }

    const cube = new THREE.BoxGeometry();
    const sphere = new THREE.SphereGeometry(1, 20, 14);

    function box(parent, color, x, y, z, w, h, d, r = 0, segs = 3) {
        if (!r) {
            const m = mesh(parent, cube, color, x, y, z);
            m.scale.set(w, h, d);
            return m;
        }
        const k = [w, h, d, r, segs].join();
        if (!geometry.has(k)) geometry.set(k, new RoundedBoxGeometry(w, h, d, segs, r));
        return mesh(parent, geometry.get(k), color, x, y, z);
    }

    function ball(parent, color, x, y, z, w, h = w, d = w) {
        const m = mesh(parent, sphere, color, x, y, z);
        m.scale.set(w, h, d);
        return m;
    }

    function cyl(parent, color, x, y, z, r, h, base = r) {
        const k = 'tube' + (base / r).toFixed(3);
        if (!geometry.has(k)) geometry.set(k, new THREE.CylinderGeometry(1, base / r, 1, 24));
        const m = mesh(parent, geometry.get(k), color, x, y, z);
        m.scale.set(r, h, r);
        return m;
    }

    function torus(parent, color, x, y, z, r, tube, radial = 10, tubular = 28, arc = Math.PI * 2) {
        const k = ['tor', r, tube, radial, tubular, arc.toFixed(3)].join();
        if (!geometry.has(k)) geometry.set(k, new THREE.TorusGeometry(r, tube, radial, tubular, arc));
        return mesh(parent, geometry.get(k), color, x, y, z);
    }

    function paint(w, h, draw) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        draw(c.getContext('2d'));
        const map = new THREE.CanvasTexture(c);
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = 4;
        return map;
    }

    const shade = new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: paint(128, 128, (c) => {
            const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
            g.addColorStop(0, 'rgba(30, 48, 72, 0.38)');
            g.addColorStop(0.55, 'rgba(36, 56, 82, 0.16)');
            g.addColorStop(1, 'rgba(36, 56, 82, 0)');
            c.fillStyle = g;
            c.fillRect(0, 0, 128, 128);
        }),
    });

    const plane = new THREE.PlaneGeometry();
    function shadow(parent, x, y, z, w, d) {
        const m = mesh(parent, plane, shade, x, y + 0.012, z);
        m.rotation.x = -Math.PI / 2;
        m.scale.set(w, d, 1);
        m.castShadow = m.receiveShadow = false;
    }

    function panel(parent, map, x, y, z, w, h) {
        const m = mesh(parent, plane, new THREE.MeshBasicMaterial({ map }), x, y, z);
        m.scale.set(w, h, 1);
        m.castShadow = false;
        return m;
    }

    // Lush studio plants in satin ceramic planters with champagne-gold collars.
    function plant(parent, x, y, z, size = 1) {
        const g = group(parent, x, y, z);
        g.scale.setScalar(size);
        shadow(g, 0, 0, 0, 1.25, 1.25);
        cyl(g, alabaster, 0, 0.28, 0, 0.37, 0.56, 0.28);
        cyl(g, champagneGold, 0, 0.12, 0, 0.34, 0.045, 0.32);
        cyl(g, 0x5c3c2e, 0, 0.562, 0, 0.315, 0.02);
        const greens = [0x2b6e4e, 0x43915a, 0x62ab52, 0x1f5942];
        for (let i = 0; i < 16; i++) {
            const stem = group(g, 0, 0.51, 0, i * 2.399);
            const height = 0.96 - (i % 5) * 0.12;
            const leaf = ball(
                stem,
                greens[i % 4],
                0,
                height * 0.78,
                0.15 + (i % 5) * 0.058,
                0.142,
                height * 0.8,
                0.062,
            );
            leaf.rotation.x = 0.25 + (i % 5) * 0.2;
            leaf.rotation.y = i * 0.5;
        }
    }

    function mug(parent, x, y, z, color) {
        cyl(parent, color, x, y + 0.105, z, 0.102, 0.21, 0.092);
        cyl(parent, 0x4b2e28, x, y + 0.212, z, 0.078, 0.008);
        torus(parent, color, x + 0.104, y + 0.114, z, 0.054, 0.016, 8, 16);
    }

    function deskLamp(parent, x, y, z, accentMat) {
        const l = group(parent, x, y, z, -0.45);
        cyl(l, brushedSilver, 0, 0.02, 0, 0.16, 0.04, 0.17);
        cyl(l, champagneGold, 0, 0.045, 0, 0.09, 0.018);
        const arm = cyl(l, brushedSilver, 0, 0.34, -0.05, 0.022, 0.62);
        arm.rotation.x = -0.18;
        const neck = cyl(l, brushedSilver, 0, 0.62, 0.05, 0.02, 0.26);
        neck.rotation.x = 1.05;
        const shadeMesh = cyl(l, accentMat, 0, 0.62, 0.19, 0.08, 0.18, 0.17);
        shadeMesh.rotation.x = 0.38;
        const bulb = ball(l, lampWarm, 0, 0.56, 0.21, 0.085, 0.055, 0.085);
        bulb.castShadow = false;
    }

    // Architectural honed-alabaster ceramic floor with soft sunlit diagonal sheen and refined nexus glow.
    const floorTexture = paint(1536, 1536, (c) => {
        const bg = c.createLinearGradient(0, 0, 1536, 1536);
        bg.addColorStop(0, '#cfdbe8');
        bg.addColorStop(0.28, '#eef5fc');
        bg.addColorStop(0.55, '#dfe9f3');
        bg.addColorStop(0.82, '#f4f8fc');
        bg.addColorStop(1, '#d6e2ee');
        c.fillStyle = bg;
        c.fillRect(0, 0, 1536, 1536);

        // Subtle warm daylight beam from the panoramic windows.
        const sun = c.createRadialGradient(540, 480, 40, 540, 480, 760);
        sun.addColorStop(0, 'rgba(255, 251, 240, 0.52)');
        sun.addColorStop(0.55, 'rgba(255, 252, 246, 0.18)');
        sun.addColorStop(1, 'rgba(255, 255, 255, 0)');
        c.fillStyle = sun;
        c.fillRect(0, 0, 1536, 1536);

        // Clean architectural large-format tile grout lines.
        for (let i = 0; i < 1536; i += 128) {
            c.fillStyle = 'rgba(100, 116, 139, 0.18)';
            c.fillRect(0, i, 1536, 2);
            c.fillRect(i, 0, 2, 1536);
            c.fillStyle = 'rgba(255, 255, 255, 0.65)';
            c.fillRect(0, i + 2, 1536, 1.5);
            c.fillRect(i + 2, 0, 1.5, 1536);
        }

        // Refined soft holographic pool under the central globe.
        const glow = c.createRadialGradient(1138, 1138, 12, 1138, 1138, 340);
        glow.addColorStop(0, 'rgba(20, 224, 212, 0.62)');
        glow.addColorStop(0.45, 'rgba(13, 196, 188, 0.24)');
        glow.addColorStop(1, 'rgba(13, 196, 188, 0)');
        c.fillStyle = glow;
        c.fillRect(0, 0, 1536, 1536);
    });

    // Architectural studio slab & subtle brushed champagne-gold inset line.
    box(scene, brushedSilver, 0, -0.23, 0, 13.42, 0.44, 13.42, 0.09);
    box(scene, champagneGold, 0, -0.1, 0, 13.45, 0.032, 13.45, 0.015);
    const floor = mesh(scene, plane, new THREE.MeshStandardMaterial({ map: floorTexture, roughness: 0.36, metalness: 0.04 }), 0, 0, 0);
    floor.scale.set(13.28, 13.28, 1);
    floor.rotation.x = -Math.PI / 2;
    floor.castShadow = false;

    const skyline = new THREE.TextureLoader().load(officeSky, redraw);
    skyline.colorSpace = THREE.SRGBColorSpace;

    function wall(angle) {
        const g = group(scene, 0, 0, 0, angle);
        if (angle) g.scale.x = -1;
        const windowPane = panel(g, skyline, 1.32, 2.49, -6.52, 10.18, 4.16);
        const uv = windowPane.geometry.clone();
        windowPane.geometry = uv;
        const coords = uv.attributes.uv;
        for (let i = 0; i < coords.count; i++) {
            coords.setX(i, angle ? 0.71 * (1 - coords.getX(i)) : 0.29 + 0.71 * coords.getX(i));
        }

        // Architectural framing & mullions.
        box(g, alabaster, -5.18, 2.37, -6.52, 2.98, 4.74, 0.28);
        box(g, alabaster, 1.33, 0.21, -6.52, 10.17, 0.42, 0.3);
        box(g, brushedSilver, 0, 4.62, -6.52, 13.36, 0.24, 0.38, 0.055);
        box(g, porcelain, 0, 4.76, -6.52, 13.36, 0.055, 0.36, 0.024);
        box(g, alabaster, 6.49, 2.33, -6.52, 0.34, 4.66, 0.38, 0.05);
        box(g, champagneGold, 6.5, 2.35, -6.32, 0.032, 4.58, 0.032);

        for (let i = 0; i < 5; i++) {
            box(g, slateMetal, -3.71 + i * 2, 2.48, -6.45, 0.064, 4.14, 0.12);
        }
        box(g, brushedSilver, 1.32, 0.45, -6.44, 10.14, 0.085, 0.42, 0.025);

        // Warm Nordic oak bookshelf with curated studio books & indoor plants.
        const shelf = group(g, -4.7, 0, -6.08);
        box(shelf, warmWood, 0, 2.32, -0.25, 1.84, 4.6, 0.08);
        for (const x of [-0.95, 0.95]) box(shelf, porcelain, x, 2.32, 0, 0.095, 4.65, 0.72);
        const bookPalette = [0x2a6f77, 0xdc8850, 0xf2e6d8, 0x3b4d6b, 0x5c8f78];
        for (let i = 0; i < 5; i++) {
            box(shelf, oak, 0, 0.37 + i * 0.94, 0, 1.86, 0.082, 0.7);
            box(shelf, champagneGold, 0, 0.32 + i * 0.94, 0.22, 1.82, 0.02, 0.04);
            if (i === 4 || i === 2) {
                plant(shelf, 0.34, 0.42 + i * 0.94, 0, 0.42);
                // Small ceramic art object next to shelf plant.
                ball(shelf, brushedSilver, -0.42, 0.56 + i * 0.94, 0.04, 0.14, 0.16, 0.14);
                continue;
            }
            for (let j = 0; j < 6; j++) {
                const h = 0.38 + 0.21 * Math.abs(Math.sin(i + j * 1.3));
                box(shelf, bookPalette[(i + j) % bookPalette.length], -0.71 + j * 0.185, 0.41 + i * 0.94 + h / 2, 0, 0.155, h, 0.36);
            }
        }
        plant(g, 5.94, 0, -5.86, 1.24);
    }

    wall(0);
    wall(Math.PI / 2);

    // Architectural centerpiece brand wall plaque.
    const brand = group(scene, -5.14, 2.39, -5.14, Math.PI / 4);
    box(brand, porcelain, 0, 0, 0, 2.18, 4.78, 0.2, 0.055);
    box(brand, champagneGold, 0, 0.5, 0.105, 1.56, 0.028, 0.02);
    panel(
        brand,
        paint(512, 512, (c) => {
            const bg = c.createLinearGradient(0, 0, 512, 512);
            bg.addColorStop(0, '#ffffff');
            bg.addColorStop(1, '#eef5fa');
            c.fillStyle = bg;
            c.fillRect(0, 0, 512, 512);

            // Soft teal aura behind the brand mark.
            const halo = c.createRadialGradient(256, 195, 10, 256, 195, 145);
            halo.addColorStop(0, 'rgba(13, 148, 136, 0.16)');
            halo.addColorStop(1, 'rgba(13, 148, 136, 0)');
            c.fillStyle = halo;
            c.fillRect(0, 0, 512, 512);

            // Crisp four-point star emblem.
            const starGrad = c.createLinearGradient(170, 95, 342, 295);
            starGrad.addColorStop(0, '#14b8a6');
            starGrad.addColorStop(1, '#0f766e');
            c.fillStyle = starGrad;
            c.beginPath();
            c.moveTo(256, 78);
            c.quadraticCurveTo(266, 185, 368, 195);
            c.quadraticCurveTo(266, 205, 256, 312);
            c.quadraticCurveTo(246, 205, 144, 195);
            c.quadraticCurveTo(246, 185, 256, 78);
            c.closePath();
            c.fill();

            c.fillStyle = '#0f172a';
            c.font = '800 54px system-ui, -apple-system, sans-serif';
            c.textAlign = 'center';
            c.fillText('Nova Studio', 256, 392);

            c.fillStyle = '#64748b';
            c.font = '600 24px system-ui, -apple-system, sans-serif';
            c.fillText('AI WORKSPACE', 256, 434);
        }),
        0,
        1.48,
        0.106,
        1.76,
        1.76,
    );

    function chair(parent, x, z, angle, accentMat) {
        const g = group(parent, x, 0, z, angle);
        shadow(g, 0, 0, 0, 1.48, 1.48);
        cyl(g, graphite, 0, 0.35, 0, 0.08, 0.56);
        for (let i = 0; i < 5; i++) {
            const leg = group(g, 0, 0.16, 0, (i * 2 * Math.PI) / 5);
            box(leg, graphite, 0, 0, 0.23, 0.068, 0.06, 0.5);
            ball(leg, darkTrim, 0, -0.06, 0.46, 0.078);
        }
        box(g, chairFabric, 0, 0.605, 0, 0.98, 0.18, 0.92, 0.088);
        box(g, porcelain, 0, 1.03, -0.42, 0.96, 0.96, 0.19, 0.095).rotation.x = -0.12;
        box(g, chairFabric, 0, 1.09, -0.5, 0.86, 0.76, 0.15, 0.078).rotation.x = -0.12;
        // Subtle role-colored accent stripe on backrest shell.
        box(g, accentMat, 0, 1.38, -0.56, 0.36, 0.04, 0.04, 0.015).rotation.x = -0.12;
    }

    // Central Holographic Nexus (pick target for workflows).
    const hub = group(scene, 3.2, 0, 3.2, Math.PI / 4);
    shadow(hub, 0, 0, 0, 4.6, 4.6);
    cyl(hub, brushedSilver, 0, 0.15, 0, 1.32, 0.28, 1.5);
    cyl(hub, champagneGold, 0, 0.295, 0, 1.325, 0.024, 1.335);
    cyl(hub, porcelain, 0, 0.36, 0, 1.12, 0.11, 1.24);
    cyl(hub, cyan, 0, 0.425, 0, 0.92, 0.025);

    function ring(parent, r, y, tilt, material, thickness = 0.013) {
        const m = torus(parent, material, 0, y, 0, r, thickness, 10, 90);
        m.rotation.x = Math.PI / 2 + tilt;
        m.castShadow = false;
        return m;
    }

    ring(hub, 1.72, 0.024, 0, cyan, 0.014);
    ring(hub, 1.94, 0.024, 0, cyanSoft, 0.008);
    ring(hub, 2.24, 0.024, 0, cyan, 0.01);

    const projection = group(hub, 0, 1.8, 0);
    const map = paint(1024, 512, (c) => {
        const sea = c.createLinearGradient(0, 0, 0, 512);
        sea.addColorStop(0, '#0a6f7d');
        sea.addColorStop(0.5, '#0c8896');
        sea.addColorStop(1, '#085e6c');
        c.fillStyle = sea;
        c.fillRect(0, 0, 1024, 512);
        for (let i = 0; i < 1024; i += 32) {
            c.fillStyle = 'rgba(120, 255, 250, 0.24)';
            c.fillRect(i, 0, 1, 512);
            c.fillRect(0, i, 1024, 1);
        }
        const land = new Path2D('M475 218L497 169 549 158 590 175 653 162 692 213 647 257 616 334 575 383 552 371 540 302 513 264 480 253Z M483 149L506 110 545 103 534 86 583 49 678 72 755 41 920 66 998 98 917 127 895 163 857 184 829 232 795 184 750 193 731 245 681 184 656 202 618 148 581 142 555 165 533 133Z M829 320L877 295 902 303 925 344 903 370 869 350 819 356Z M39 81L187 39 330 71 303 111 237 134 239 176 190 174 223 232 182 213 125 135 91 104Z M221 237L275 227 304 254 360 284 321 344 285 377 259 422 247 327 213 277Z M332 39L445 24 417 69 361 97Z');
        c.strokeStyle = '#c8fffc';
        c.lineWidth = 2.5;
        c.stroke(land);
        c.clip(land);
        c.fillStyle = '#9cfef7';
        for (let y = 0; y < 512; y += 6) {
            for (let x = 0; x < 1024; x += 6) c.fillRect(x, y, 3.6, 3.6);
        }
    });

    const globe = mesh(
        projection,
        new THREE.SphereGeometry(1.04, 64, 40),
        new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.92 }),
        0,
        0,
        0,
    );
    globe.castShadow = false;

    const orbitSpinners = [];
    for (const [tiltZ, tiltX, radius, mat, orbMat] of [
        [-0.24, 0.1, 1.62, cyan, cyanSoft],
        [0.2, -0.08, 1.74, champagneGold, champagneGold],
    ]) {
        const pivot = group(projection, 0, 0, 0);
        pivot.rotation.z = tiltZ;
        pivot.rotation.x = tiltX;
        const spinner = group(pivot, 0, 0, 0);
        ring(spinner, radius, 0, 0, mat, 0.013);
        const orb = ball(spinner, orbMat, radius, 0, 0, 0.062);
        orb.castShadow = false;
        orbitSpinners.push(spinner);
    }

    const beam = cyl(
        hub,
        new THREE.MeshBasicMaterial({ color: 0x22ece4, transparent: true, opacity: 0.16, depthWrite: false }),
        0,
        0.86,
        0,
        0.95,
        0.84,
        0.56,
    );
    beam.castShadow = false;
    for (let i = 0; i < 20; i++) {
        const ray = group(hub, 0, 0, 0, (i * Math.PI) / 10);
        const rMesh = cyl(ray, cyanSoft, 0, 0.82, 0.68, 0.005, 0.9);
        rMesh.rotation.x = 0.45;
        rMesh.castShadow = false;
    }
    const rim = ring(projection, 1.05, 0, -Math.PI / 2, cyanSoft, 0.014);
    rim.rotation.x = -0.2;

    hub.traverse((m) => {
        if (m.isMesh && m.material !== shade) {
            m.userData.action = 'open_journey';
            targets.push(m);
        }
    });

    // Shared handoff document icon.
    const documentIcon = paint(96, 112, (c) => {
        c.lineWidth = 6;
        c.fillStyle = '#ffffff';
        c.strokeStyle = '#0f766e';
        c.beginPath();
        c.moveTo(12, 8);
        c.lineTo(60, 8);
        c.lineTo(84, 32);
        c.lineTo(84, 104);
        c.lineTo(12, 104);
        c.closePath();
        c.fill();
        c.stroke();
        for (const y of [46, 63, 80]) {
            c.beginPath();
            c.moveTo(26, y);
            c.lineTo(70, y);
            c.stroke();
        }
    });

    station.packet = (curve) => {
        const path = group(scene);
        const points = curve.getPoints(24);
        const stroke = new THREE.MeshBasicMaterial({ color: 0x0d9488 });
        const geo = new THREE.BoxGeometry();
        for (let i = 1; i < points.length; i++) {
            const a = points[i - 1], b = points[i], p = a.clone().lerp(b, 0.5);
            const segment = mesh(path, geo, stroke, p.x, p.y, p.z);
            segment.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
            segment.scale.set(0.052, 0.024, a.distanceTo(b) + 0.008);
            segment.castShadow = false;
        }
        const icon = panel(scene, documentIcon, 0, 0, 0, 0.44, 0.51);
        icon.material.transparent = true;
        return {
            move(t, camera) {
                icon.position.copy(curve.getPoint(t));
                icon.position.y += 0.34;
                icon.quaternion.copy(camera.quaternion);
            },
            dispose() {
                scene.remove(icon, path);
                geo.dispose();
                stroke.dispose();
                icon.material.dispose();
            },
        };
    };

    station.update = (time) => {
        globe.rotation.y = -2.8 + time * 0.1;
        projection.position.y = 1.8 + 0.04 * Math.sin(time * 1.6);
        if (orbitSpinners[0]) orbitSpinners[0].rotation.y = time * 0.45;
        if (orbitSpinners[1]) orbitSpinners[1].rotation.y = -time * 0.32;
    };

    // Per-bot signature studio themes (distinct, expressive, legible at overview & close-up).
    const BOT_STYLES = [
        { accent: 0x0ea5e9, accentHex: '#0ea5e9', led: 0x45e8ff, pastel: 0xbae6fd, blush: 0x7dd3fc }, // 0: Research / Pargar (Sky Azure)
        { accent: 0x6366f1, accentHex: '#6366f1', led: 0x8cb8ff, pastel: 0xc7d2fe, blush: 0xa5b4fc }, // 1: Analysis / Didehban (Royal Indigo)
        { accent: 0x10b981, accentHex: '#10b981', led: 0x3ef7c8, pastel: 0xa7f3d0, blush: 0x6ee7b7 }, // 2: Planning / HR (Fresh Emerald)
        { accent: 0xf97316, accentHex: '#f97316', led: 0xffcf5c, pastel: 0xfed7aa, blush: 0xfda4af }, // 3: Design / Portal (Warm Coral-Amber)
        { accent: 0x0d9488, accentHex: '#0d9488', led: 0x48fff2, pastel: 0x99f6e4, blush: 0x5eead4 }, // 4: Writing / Agentic (Hero Studio Teal)
    ];

    function monitor(g, style, index) {
        const display = group(g, index === 4 ? -0.72 : -0.53, 1.19, -0.3, 0.2);
        display.scale.setScalar(0.86);
        // Brushed aluminum stand & ultra-slim dark slate bezel.
        box(display, brushedSilver, 0, 0.028, 0, 0.48, 0.045, 0.34, 0.018);
        box(display, brushedSilver, 0, 0.26, -0.02, 0.085, 0.5, 0.07, 0.02);
        box(display, darkTrim, 0, 0.65, 0, 1.42, 0.9, 0.08, 0.042);
        box(display, brushedSilver, 0, 0.65, -0.036, 1.38, 0.86, 0.02, 0.03);

        // Glowing back emblem on monitor shell.
        const backEmblem = new THREE.MeshBasicMaterial({ color: style.accent });
        ball(display, backEmblem, 0, 0.65, -0.052, 0.038, 0.125, 0.012).castShadow = false;
        ball(display, backEmblem, 0, 0.65, -0.052, 0.125, 0.038, 0.012).castShadow = false;

        // Custom crisp studio dashboard UI painted on each screen.
        const screen = paint(320, 192, (c) => {
            const darkScreen = index === 4 || index === 1;
            c.fillStyle = darkScreen ? '#0f172a' : '#f8fafc';
            c.fillRect(0, 0, 320, 192);
            // Top bar & sidebar
            c.fillStyle = darkScreen ? '#1e293b' : '#ffffff';
            c.fillRect(0, 0, 320, 26);
            c.fillStyle = style.accentHex;
            c.fillRect(0, 0, 320, 4);
            c.fillRect(10, 10, 10, 10);
            c.fillStyle = darkScreen ? '#162033' : '#f1f5f9';
            c.fillRect(0, 26, 48, 166);

            if (index === 3) {
                // Design bot: color swatches & layout artboard
                const pal = ['#f97316', '#0d9488', '#6366f1', '#f59e0b', '#ec4899'];
                pal.forEach((col, i) => {
                    c.fillStyle = col;
                    c.fillRect(64 + i * 48, 42, 38, 52);
                });
                c.fillStyle = '#e2e8f0';
                c.fillRect(64, 110, 230, 62);
                c.fillStyle = style.accentHex;
                c.fillRect(76, 124, 110, 12);
                c.fillStyle = '#94a3b8';
                c.fillRect(76, 144, 180, 8);
            } else if (index === 1 || index === 2) {
                // Analysis & Planning: clean bar chart & metric tiles
                for (let i = 0; i < 6; i++) {
                    const h = 38 + ((i * 43 + index * 19) % 86);
                    c.fillStyle = i % 2 === 0 ? style.accentHex : darkScreen ? '#38bdf8' : '#94a3b8';
                    c.fillRect(66 + i * 39, 174 - h, 26, h);
                }
            } else {
                // Research & Writing: crisp document lines & callout card
                for (let i = 0; i < 6; i++) {
                    c.fillStyle = i === 0 ? style.accentHex : darkScreen ? '#334155' : '#cbd5e1';
                    c.fillRect(68 + (i % 2) * 10, 44 + i * 22, 200 - (i % 3) * 34, 10);
                }
            }
        });
        const screenPanel = mesh(display, plane, new THREE.MeshBasicMaterial({ map: screen }), 0, 0.65, 0.044);
        screenPanel.scale.set(1.3, 0.78, 1);
        screenPanel.castShadow = false;

        // Desk mat, slim keyboard & ergonomic mouse.
        box(g, deskMat, -0.1, 1.196, 0.25, 1.48, 0.012, 0.54, 0.005);
        box(g, porcelain, -0.27, 1.22, 0.25, 0.9, 0.042, 0.31, 0.018);
        for (let i = 0; i < 3; i++) box(g, slateMetal, -0.27, 1.246, 0.16 + i * 0.088, 0.79, 0.01, 0.042);
        ball(g, porcelain, 0.44, 1.23, 0.28, 0.092, 0.06, 0.135);
    }

    const deskGlow = new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: paint(128, 128, (c) => {
            const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
            g.addColorStop(0, 'rgba(249, 115, 22, 0.75)');
            g.addColorStop(0.55, 'rgba(245, 158, 11, 0.28)');
            g.addColorStop(1, 'rgba(245, 158, 11, 0)');
            c.fillStyle = g;
            c.fillRect(0, 0, 128, 128);
        }),
    });

    function station(cfg, index) {
        const root = group(scene, ...cfg.islandPos.toArray(), [1.57, 0, 1.57, 0, 0.785][index]);
        if (index === 1 || index === 3) root.scale.x = -1;

        const roleIdx = ['research', 'analysis', 'planning', 'design', 'writing'].indexOf(cfg.id);
        const styleIdx = roleIdx >= 0 ? roleIdx : index % BOT_STYLES.length;
        const style = BOT_STYLES[styleIdx];

        const accentMat = new THREE.MeshStandardMaterial({ color: style.accent, roughness: 0.26, metalness: 0.14 });
        const pastelMat = new THREE.MeshStandardMaterial({ color: style.pastel, roughness: 0.34, metalness: 0.06 });
        const glowMat = new THREE.MeshBasicMaterial({ color: style.led });
        const blushMat = new THREE.MeshBasicMaterial({ color: style.blush, transparent: true, opacity: 0.55 });

        shadow(root, 0, 0, 0, 4.9, 3.95);
        const haloRing = box(
            root,
            new THREE.MeshBasicMaterial({ color: style.accent, transparent: true, opacity: 0 }),
            0,
            1.05,
            1.066,
            2.96,
            0.065,
            0.032,
        );
        haloRing.castShadow = false;

        // Warm Nordic oak + satin alabaster studio desk.
        const desk = group(root, 0, 0, 0.42, Math.PI);
        box(desk, oak, 0, 1.11, 0, 3.08, 0.15, 1.28, 0.068);
        box(desk, alabaster, 0, 0.56, -0.4, 3.0, 0.96, 0.42, 0.05);
        box(desk, brushedSilver, 0, 0.08, -0.4, 2.94, 0.14, 0.38, 0.02);
        // Subtle per-bot accent inlay bar across the desk front edge.
        box(desk, accentMat, 0, 1.078, -0.642, 2.9, 0.026, 0.018);

        // Drawer pedestal with brushed gold pulls.
        box(desk, ivory, -0.99, 0.595, 0, 0.7, 0.94, 0.95, 0.05);
        for (let i = 0; i < 3; i++) {
            box(desk, porcelain, -0.99, 0.33 + i * 0.28, 0.479, 0.64, 0.258, 0.044, 0.018);
            box(desk, champagneGold, -0.99, 0.38 + i * 0.28, 0.509, 0.22, 0.026, 0.018);
        }

        plant(desk, -1.26, 1.185, -0.06, 0.36);
        mug(desk, 1.16, 1.185, 0.28, accentMat);
        deskLamp(desk, 1.18, 1.185, -0.34, accentMat);
        monitor(desk, style, styleIdx);

        chair(root, -0.35, -0.76, index === 4 ? 0 : -0.32, accentMat);

        // === SCULPTED STUDIO BOT ===
        const body = group(root, -0.35, 0.08, -0.67, index === 4 ? 0 : -0.32);
        const hands = [];

        // Sleek sculpted torso + collar + luminous chest emblem.
        ball(body, porcelain, 0, 1.12, 0, 0.37, 0.48, 0.34);
        cyl(body, darkTrim, 0, 1.48, 0, 0.16, 0.11, 0.18);
        torus(body, champagneGold, 0, 1.43, 0, 0.21, 0.022, 10, 24).rotation.x = Math.PI / 2;
        // Luminous chest badge matching role color.
        box(body, darkTrim, 0, 1.18, 0.31, 0.22, 0.14, 0.06, 0.04);
        box(body, glowMat, 0, 1.18, 0.342, 0.12, 0.055, 0.015, 0.015).castShadow = false;

        // Articulated shoulder joints, soft pastel sleeves & porcelain hands.
        for (const s of [-1, 1]) {
            ball(body, accentMat, s * 0.34, 1.29, 0.04, 0.105);
            ball(body, pastelMat, s * 0.35, 1.21, 0.16, 0.128, 0.138, 0.255).rotation.x = 0.38;
            hands.push(ball(body, porcelain, s * 0.346, 1.14, 0.41, 0.122));
        }

        // Expressive sculpted head with porcelain shell, obsidian visor, glowing eyes + catchlights & cheek blush.
        const head = group(body, 0, 1.81, 0);
        head.userData.hands = hands;
        head.scale.setScalar(1.22);

        box(head, porcelain, 0, 0, 0, 1.06, 0.84, 0.86, 0.365, 4);
        box(head, visorGlass, 0, -0.012, 0.355, 0.875, 0.585, 0.235, 0.118, 3);

        // Glowing expressive eyes with crisp white catchlight dots.
        const eyes = group(head, 0, 0, 0.478);
        for (const s of [-1, 1]) {
            const eye = ball(eyes, glowMat, s * 0.195, 0.024, 0, 0.062, 0.112, 0.026);
            eye.castShadow = false;
            const spark = ball(eyes, catchlightMat, s * 0.195 + 0.018, 0.068, 0.022, 0.02, 0.024, 0.012);
            spark.castShadow = false;
            // Subtle warm/tinted cheek glow ovals.
            const cheek = ball(head, blushMat, s * 0.28, -0.095, 0.475, 0.052, 0.026, 0.01);
            cheek.castShadow = false;
        }
        // Friendly smile arc.
        const smile = torus(head, glowMat, 0, -0.055, 0.479, 0.082, 0.014, 8, 20, 2.05);
        smile.rotation.z = 3.68;
        smile.castShadow = false;

        // Brushed metallic + role-accented ear pods.
        for (const s of [-1, 1]) {
            ball(head, accentMat, s * 0.51, 0, 0, 0.115, 0.21, 0.215);
            ball(head, porcelain, s * 0.555, 0, 0, 0.095, 0.175, 0.18);
            ball(head, glowMat, s * 0.59, 0, 0, 0.032, 0.095, 0.095).castShadow = false;
        }

        // Distinct sculpted role silhouettes (readable at room overview & delightful up close).
        if (styleIdx === 0) {
            // Research: Sleek explorer glasses + glowing top antenna beacon.
            for (const s of [-1, 1]) {
                const frame = torus(head, champagneGold, s * 0.197, 0.024, 0.502, 0.158, 0.018, 10, 28);
                frame.castShadow = false;
            }
            box(head, champagneGold, 0, 0.04, 0.502, 0.072, 0.022, 0.02);
            cyl(head, brushedSilver, 0, 0.48, 0, 0.02, 0.16);
            ball(head, glowMat, 0, 0.59, 0, 0.068).castShadow = false;
        } else if (styleIdx === 1) {
            // Analysis: Hexagonal analytic HUD lenses + sleek data fin crest.
            for (const s of [-1, 1]) {
                const hex = torus(head, glowMat, s * 0.197, 0.024, 0.502, 0.158, 0.019, 8, 6);
                hex.castShadow = false;
            }
            box(head, glowMat, 0, 0.04, 0.502, 0.07, 0.022, 0.02).castShadow = false;
            box(head, accentMat, 0, 0.44, -0.02, 0.055, 0.14, 0.36, 0.02);
            box(head, glowMat, 0, 0.51, 0.06, 0.03, 0.03, 0.18).castShadow = false;
        } else if (styleIdx === 2) {
            // Planning: Twin luminous emerald sprout antennae + gold crown band.
            for (const s of [-1, 1]) {
                const leaf = ball(head, glowMat, s * 0.095, 0.57, 0, 0.062, 0.155, 0.038);
                leaf.rotation.z = -s * 0.72;
                leaf.castShadow = false;
            }
            torus(head, champagneGold, 0, 0.25, 0, 0.49, 0.018, 8, 28, Math.PI).rotation.y = 0;
        } else if (styleIdx === 3) {
            // Design: Sculpted coral-amber artist beret with brushed gold pin.
            const cap = group(head, 0.02, 0.37, 0, 0.22);
            cap.rotation.z = 0.19;
            ball(cap, accentMat, 0, 0, 0, 0.5, 0.155, 0.43);
            torus(cap, porcelain, 0, -0.06, 0, 0.42, 0.026, 8, 24).rotation.x = Math.PI / 2;
            ball(cap, champagneGold, 0, 0.16, 0, 0.065);
            ball(cap, glowMat, 0.28, 0.05, 0.24, 0.045).castShadow = false;
        } else {
            // Writing (Center Hero): Luxury studio headphones + boom mic + golden crest dot.
            const band = torus(head, accentMat, 0, 0.02, 0, 0.555, 0.045, 10, 32, Math.PI);
            band.scale.y = 0.87;
            const innerBand = torus(head, champagneGold, 0, 0.02, 0, 0.52, 0.018, 8, 28, Math.PI);
            innerBand.scale.y = 0.87;
            for (const s of [-1, 1]) {
                ball(head, accentMat, s * 0.585, 0, 0, 0.092, 0.195, 0.2);
                ball(head, glowMat, s * 0.625, 0, 0, 0.03, 0.11, 0.11).castShadow = false;
            }
            // Sleek mic boom on right cheek.
            const boom = cyl(head, darkTrim, 0.42, -0.18, 0.36, 0.014, 0.34);
            boom.rotation.z = 1.15;
            boom.rotation.y = -0.45;
            ball(head, glowMat, 0.26, -0.22, 0.51, 0.032).castShadow = false;
        }

        // Single invisible picking volume covering the entire workstation.
        const hit = box(root, porcelain, 0, 1.15, 0, 3.36, 2.25, 2.54);
        hit.visible = false;
        hit.userData.sysId = cfg.id;
        targets.push(hit);

        const light = mesh(root, plane, deskGlow, 0, 1.208, 0.38);
        light.rotation.x = -Math.PI / 2;
        light.scale.set(3.4, 1.48, 1);
        light.castShadow = false;
        light.visible = false;
        haloRing.userData.light = light;

        return { root, haloRing, head, eyes };
    }

    return station;
}
