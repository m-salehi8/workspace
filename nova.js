// A small independent scene keeps Nova facing the user while the room camera orbits.
function createNova({ openPalette, local, spatial }) {
    const { THREE, RoundedBoxGeometry } = OfficeScene;
    const host = document.createElement('aside');
    host.id = 'nova';
    host.innerHTML = `
        <button id="nova-face" popovertarget="nova-help" aria-label="راهنمای نوا">
            <span hidden aria-live="polite"></span>
        </button>
        <div id="nova-help" class="surface" popover>
            <strong>نوا · همیار تو</strong>
            <p></p>
            <button data-next="request" hidden></button>
            <button data-next="tools">پیدا کردن ابزار</button>
            <button data-next="btn-plans">تنظیم یادآور و قاعده</button>
            <button data-next="fit">بازگشت به نمای کلی</button>
            <button data-next="motion">توقف حرکت نوا</button>
        </div>`;
    document.body.append(host);
    const face = host.querySelector('button');
    const bubble = face.querySelector('span');
    const help = host.querySelector('#nova-help');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const motion = help.querySelector('[data-next=motion]');
    let paused = reduced.matches;
    function pause(value) {
        paused = value;
        motion.textContent = paused ? 'فعال کردن حرکت نوا' : 'توقف حرکت نوا';
        dirty = true;
    }
    let dirty = true;
    pause(paused);
    reduced.addEventListener('change', () => pause(reduced.matches));
    const input = document.getElementById('request-input');
    help.addEventListener('beforetoggle', () => {
        const send = help.querySelector('[data-next=request]');
        send.hidden = !input.value.trim() || getComputedStyle(input).visibility !== 'visible';
        const dest = document.querySelector('.node-overlay.destination');
        send.textContent = dest ? 'ادامه با ' + dest.dataset.title : 'انتخاب ابزار برای درخواستم';
        const message = document.querySelector('#workspace-drawer:not([inert]) #ws-title');
        help.querySelector('p').textContent = message
            ? 'الان کنار دستیار ' + message.textContent + ' هستی. از پیشنهادهای بالای گفت‌وگو شروع کن.'
            : local ? 'ابزارها و قالب‌ها روی همین دستگاه کار می‌کنن. موضوع رو بعد از دو نقطه بنویس یا یک نمونه رو امتحان کن.'
                    : 'درخواستت رو بنویس و دستیار مناسب رو انتخاب کن تا گفتگو رو ادامه بدی.';
    });
    help.onclick = (e) => {
        const id = e.target.dataset.next;
        if (!id) return;
        help.hidePopover();
        if (id === 'request') input.form.requestSubmit();
        else if (id === 'motion') pause(!paused);
        else if (id === 'tools') openPalette();
        else {
            if (id === 'fit') {
                document.getElementById('btn-back-3d').click();
                document.getElementById('btn-close-drawer').click();
            }
            document.getElementById(id).click();
        }
    };

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-2, 2, 2, -2, .1, 20);
    camera.position.z = 8;
    const canvas = document.createElement('canvas');
    const context = spatial && canvas.getContext('webgl2', {alpha:true, antialias:true});
    if (!context) {
        motion.hidden = true;
        help.querySelector('[data-next=fit]').hidden = !spatial;
        face.classList.add('static-nova');
        return {say(text) { bubble.hidden = !text; bubble.textContent = text; }};
    }
    const renderer = new THREE.WebGLRenderer({canvas, context, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    face.append(renderer.domElement);
    let size = face.clientWidth;
    renderer.setSize(size, size, false);
    new ResizeObserver(() => {
        if (!face.clientWidth || size === face.clientWidth) return;
        size = face.clientWidth;
        renderer.setSize(size, size, false);
        renderer.render(scene, camera);
    }).observe(face);

    // Warm/cool studio 3-point lighting for crisp ceramic & metallic reflections.
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb2d2e5, 1.48));
    for (const [x,y,z,power,color] of [[-3,6,5,1.65,0xfffbf5],[4.5,3,-2,3.4,0xd4f8ff],[-4.5,-1,-2,1.8,0xffe8cc]]) {
        const light = new THREE.DirectionalLight(color, power);
        light.position.set(x,y,z);
        scene.add(light);
    }

    function add(parent, x, y, z, geo, mat) {
        const m = geo ? new THREE.Mesh(geo, mat) : new THREE.Group();
        parent.add(m);
        m.position.set(x, y, z);
        return m;
    }
    const glossy = (color, roughness = .22, metalness = .08) =>
        new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const pearl = glossy(0xffffff, .2, .06);
    const turquoise = glossy(0x0d9488, .24, .16);
    const gold = glossy(0xe5a853, .26, .28);
    const screen = glossy(0x071326, .14, .18);
    const led = new THREE.MeshBasicMaterial({ color: 0x48fff2 });
    const catchlight = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const blush = new THREE.MeshBasicMaterial({ color: 0xff8fab, transparent: true, opacity: .62 });
    const sphere = new THREE.SphereGeometry(1, 36, 24);
    function oval(parent, mat, x, y, z, w, h = w, d = w) {
        const mesh = add(parent, x,y,z, sphere, mat);
        mesh.scale.set(w,h,d);
        return mesh;
    }
    // Dimensional 4-point sparkle star geometry.
    const star = sphere.clone();
    const pos = star.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        pos.setXYZ(i, x * (1 - .85 * Math.abs(y)), y * (1 - .85 * Math.abs(x)), pos.getZ(i) * .38);
    }
    star.computeVertexNormals();

    const bot = add(scene, -.08, 0, 0);
    const head = add(bot, 0, .53, 0);
    const shell = new RoundedBoxGeometry(2.35, 1.77, 1.56, 9, .76);
    add(head,0,0,0,shell,pearl).scale.y = .92;
    add(head,0,-.02,.38,shell,screen).scale.set(.86,.75,.65);

    const eyes = add(head, 0, 0, .89);
    for (const side of [-1,1]) {
        oval(head,turquoise,side*1.16,0,0,.19,.38,.38);
        oval(head,gold,side*1.23,0,0,.14,.345,.35);
        oval(head,pearl,side*1.28,0,0,.105,.31,.31);
        oval(head,led,side*1.33,0,0,.05,.18,.18);
        // Expressive eyes with sparkle catchlights.
        oval(eyes,led,side*.34,.04,0,.128,.224,.04);
        oval(eyes,catchlight,side*.34+.04,.12,.038,.04,.046,.02);
        // Cute rosy cheek blush.
        oval(head,blush,side*.52,-.14,.87,.11,.055,.02);
    }
    const smile = add(head,0,-.12,.905,new THREE.TorusGeometry(.18,.027,10,32,2.02),led);
    smile.rotation.z = Math.PI * 1.5 - 1.01;
    // Sleek gold-tipped antenna with glowing pearl beacon.
    oval(head,gold,0,.89,0,.042,.2,.042);
    oval(head,turquoise,0,1.08,0,.155);
    oval(head,led,0,1.11,.08,.07);

    // Sculpted neck collar & pearl torso with golden star emblem.
    oval(bot,screen,0,-.28,0,.32,.18,.32);
    add(bot,0,-.38,0,new THREE.TorusGeometry(.36,.04,10,32),gold).rotation.x = Math.PI / 2;
    oval(bot,pearl,0,-.91,0,.62,.77,.56);
    add(bot,0,-.77,.56,star,gold).scale.setScalar(.26);
    oval(bot,turquoise,-.55,-.68,0,.175);
    oval(bot,pearl,-.79,-.89,0,.19,.43,.19).rotation.z = -.79;

    const arm = add(bot,.53,-.66,.17);
    oval(arm,turquoise,0,0,0,.18);
    oval(arm,pearl,.36,0,0,.39,.16,.16);
    oval(arm,gold,.63,0,0,.095,.185,.185);
    const hand = add(arm,.86,0,0);
    oval(hand,pearl,0,0,0,.245,.21,.16);
    for (let i=-1;i<=1;i++) oval(hand,pearl,.21,i*.137,0,.21-Math.abs(i)*.04,.088,.09).rotation.z = i*.26;
    oval(hand,pearl,.01,.19,0,.096,.16,.1).rotation.z = .25;

    // Dual delicate orbital rings (teal + champagne gold).
    const orbit = add(scene,0,-.7,0,new THREE.TorusGeometry(1.88,.016,8,100),glossy(0x14b8a6,.2,.2));
    orbit.rotation.x = 1.33;
    const orbitGold = add(scene,0,-.62,0,new THREE.TorusGeometry(1.66,.011,8,90),gold);
    orbitGold.rotation.x = 1.5;
    orbitGold.rotation.y = .32;

    const sparkles = [-1,1].map((s, idx) => add(scene,s*1.62,-.14-s*1.07,.7,star,idx ? gold : turquoise));
    oval(scene,gold,-1.62,-.3,0,.085);
    oval(scene,turquoise,1.58,.82,0,.105);

    let tx = 0, ty = 0, last = 0, since = performance.now(), mood = 'hello';
    function say(text, state = 'hello') {
        if (bubble.textContent === text && state === 'listen') return;
        bubble.hidden = !text; bubble.textContent = text;
        mood = state;
        since = performance.now();
        dirty = true;
    }
    face.onpointerenter = () => { since = performance.now(); };
    window.addEventListener('pointermove', (e) => {
        tx = e.clientX / innerWidth - .7;
        ty = e.clientY / innerHeight - .6;
    });
    input.addEventListener('input', () => {
        const dest = document.querySelector('.node-overlay.destination');
        say(dest ? 'بسپریم به ' + dest.dataset.title + '؟' : input.value ? 'دارم گوش می‌دم…' : 'از کجا شروع کنیم؟', 'listen');
    });
    function tick(now) {
        requestAnimationFrame(tick);
        if (document.hidden || (!dirty && (paused || now - last < 32 || document.querySelector('dialog[open]')))) return;
        dirty = false;
        last = now;
        const t = paused ? 0 : now / 1000;
        const age = paused ? 4 : (now - since) / 1000;
        const wave = Math.max(0, 1 - Math.max(0, age) / 2);
        const busy = mood === 'busy';
        const bounce = mood === 'done' ? wave * Math.abs(Math.sin(age*7)) : 0;
        bot.position.y = -.04 + .065*Math.sin(2.6*t) + .16*bounce;
        bot.rotation.z = .11 + .04*Math.sin(2*t);
        head.rotation.z = .09 + (busy ? .13*Math.sin(t*7) : .04*Math.sin(t*2.3));
        head.rotation.y += ((paused ? -.16 : -.15 + tx*.42) - head.rotation.y)*.18;
        head.rotation.x += ((paused ? 0 : .37*ty) - head.rotation.x)*.18;
        arm.rotation.z = .4 + .24*wave*Math.sin(age*10);
        hand.rotation.z = .76 + wave*.46*Math.sin(age*10-.3);
        eyes.scale.y = t%4.6 > 4.48 ? .09 : busy ? .45 : 1;
        led.color.set(mood === 'done' ? 0x67ffdb : 0x48fff2);
        orbit.rotation.y = -.23 + .11*Math.sin(t*1.8);
        orbitGold.rotation.y = .32 - .09*Math.sin(t*1.4);
        sparkles.forEach((star,i) => {
            star.rotation.y = t*1.45 + i;
            star.scale.setScalar(.26 + .06*Math.sin(3*t+i) + .1*bounce);
        });
        renderer.render(scene,camera);
    }
    requestAnimationFrame(tick);
    return {say};
}
