// Sahne sayfasındaki 3D görüntüleyici: döndür ve içinde gez.
// Paketleme: _kurulum/sahne3d/README.md
import { Scene, Color, PerspectiveCamera, WebGLRenderer, HemisphereLight, DirectionalLight, GridHelper, Box3, Vector3, Euler, Clock, SRGBColorSpace, ACESFilmicToneMapping, FogExp2, SpotLight, Object3D, Group, Mesh, CylinderGeometry, ShaderMaterial, AdditiveBlending, DoubleSide, SphereGeometry, MeshBasicMaterial, Raycaster } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export async function mount(el, url, T) {
  el.innerHTML = `<div class="s3-bar"><button type="button" class="btn s3-orbit" aria-pressed="true">${T.orbit}</button><button type="button" class="btn s3-walk" aria-pressed="false">${T.walk}</button><button type="button" class="btn s3-lights" aria-pressed="true">${T.lights}</button><button type="button" class="btn s3-full">${T.full}</button></div>
    <div class="s3-stage"><canvas></canvas><p class="s3-hint"></p><div class="s3-pad" hidden><button type="button" data-m="f" aria-label="${T.fwd}">▲</button><button type="button" data-m="l" aria-label="${T.left}">◀</button><button type="button" data-m="b" aria-label="${T.back}">▼</button><button type="button" data-m="r" aria-label="${T.right}">▶</button></div><p class="s3-load">${T.loading}</p></div>`;
  const stage = el.querySelector('.s3-stage'), canvas = el.querySelector('canvas'), hint = el.querySelector('.s3-hint'), pad = el.querySelector('.s3-pad');
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene(); scene.background = new Color(0x0b0d10);
  const hemi = new HemisphereLight(0xffffff, 0x445566, 2.4); scene.add(hemi);
  const sun = new DirectionalLight(0xffffff, 1.6); sun.position.set(8, 15, 10); scene.add(sun);
  const cam = new PerspectiveCamera(55, 1, 0.05, 2000);
  const orbit = new OrbitControls(cam, canvas); orbit.enableDamping = true;

  const gltf = url instanceof ArrayBuffer ? await new GLTFLoader().parseAsync(url, '') : await new GLTFLoader().loadAsync(url);
  const model = gltf.scene;
  model.traverse((o) => { if (o.isMesh && !o.geometry.attributes.normal) o.geometry.computeVertexNormals(); });
  const box = new Box3().setFromObject(model);
  model.position.y -= box.min.y; box.setFromObject(model);
  scene.add(model);
  const size = box.getSize(new Vector3()), ctr = box.getCenter(new Vector3());
  const span = Math.max(size.x, size.z, 4);
  const grid = new GridHelper(Math.ceil(span * 2), Math.ceil(span * 2), 0x3a3f46, 0x1d2126); grid.position.set(ctr.x, 0.001, ctr.z); scene.add(grid);
  el.querySelector('.s3-load').remove();

  // Gösteri ışığı: haze + hareketli hüzmeler (LampOff Studio havası).
  // Asma yerleri şimdilik modelin üst arka bölgesinden tahmin edilir; ileride LampOff projesindeki gerçek fikstür yerleri kullanılabilir.
  const rig = new Group(); scene.add(rig);
  const beamMat = (col) => new ShaderMaterial({
    uniforms: { c: { value: new Color(col) }, a: { value: 0.5 } },
    vertexShader: 'varying float vy; void main(){ vy = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 c; uniform float a; varying float vy; void main(){ gl_FragColor = vec4(c, a * pow(vy, 1.6)); }',
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
  });
  const COLS = [0xff3d6e, 0x3da8ff, 0xffb23d, 0x9b5cff, 0x3dffb5, 0xffffff];
  const N = Math.max(4, Math.min(8, Math.round(size.x / 2.5)));
  const hY = Math.max(4, box.max.y * 0.82), hZ = ctr.z - size.z * 0.22, beamLen = hY * 1.25;
  const fixtures = [];
  for (let i = 0; i < N; i++) {
    const col = COLS[i % COLS.length];
    const head = new Object3D(); head.position.set(ctr.x + (i / (N - 1) - 0.5) * size.x * 0.7, hY, hZ); rig.add(head);
    const cone = new Mesh(new CylinderGeometry(0.06, Math.tan(0.13) * beamLen, beamLen, 32, 1, true), beamMat(col));
    cone.geometry.translate(0, -beamLen / 2, 0); head.add(cone);
    head.add(new Mesh(new SphereGeometry(0.16, 12, 8), new MeshBasicMaterial({ color: col })));
    let spot = null;
    if (i % 2 === 0) { spot = new SpotLight(col, 900, beamLen * 1.3, 0.16, 0.5, 2); spot.position.copy(head.position); scene.add(spot); scene.add(spot.target); }
    fixtures.push({ head, cone, spot, ph: i * 0.9, col });
  }
  const tmp = new Vector3();
  const aimRig = (t) => {
    for (const f of fixtures) {
      const rx = Math.sin(t * 0.45 + f.ph) * 0.55, rz = Math.cos(t * 0.33 + f.ph * 1.3) * 0.35;
      f.head.rotation.set(rz, 0, rx);
      if (f.spot) { tmp.set(0, -beamLen, 0).applyEuler(f.head.rotation).add(f.head.position); f.spot.target.position.copy(tmp); }
    }
  };
  let show = true;
  const setShow = (on) => {
    show = on; rig.visible = on; fixtures.forEach((f) => f.spot && (f.spot.visible = on));
    scene.fog = on ? new FogExp2(0x1a2029, 0.007) : null;
    hemi.intensity = on ? 1.5 : 2.4; sun.intensity = on ? 0.7 : 1.6; grid.visible = !on;
    el.querySelector('.s3-lights').setAttribute('aria-pressed', String(on));
  };
  el.querySelector('.s3-lights').addEventListener('click', () => setShow(!show));
  setShow(true);

  const orbitHome = () => { cam.position.set(ctr.x + span * 0.9, Math.max(size.y, 3) * 1.2 + span * 0.35, ctr.z + span * 1.1); orbit.target.set(ctr.x, size.y * 0.3, ctr.z); orbit.update(); };
  orbitHome();

  // İçinde gez: sürükle bak, WASD / oklar ya da ekrandaki tuşlarla yürü.
  const EYE = 1.7, look = new Euler(0, 0, 0, 'YXZ'), keys = new Set();
  let walking = false, drag = null, feet = 0;
  // zemin takibi: basamak ve rampaları çık (en çok 0,5 m), duvardan geçme
  const ray = new Raycaster(), DOWN = new Vector3(0, -1, 0), from = new Vector3(), dir = new Vector3();
  const groundAt = (x, z, top) => { from.set(x, top, z); ray.set(from, DOWN); ray.far = Infinity; return ray.intersectObject(model, true).map((h) => h.point.y); };
  const spawn = () => {
    const x = ctr.x, z = box.max.z - Math.min(2, size.z * 0.1);
    const ys = groundAt(x, z, box.max.y + 1).filter((y) => y < box.min.y + 4);
    feet = ys.length ? ys[0] : box.min.y; cam.position.set(x, feet + EYE, z);
  };
  const blocked = (v) => {
    if (v.lengthSq() < 1e-8) return false;
    from.set(cam.position.x, feet + 1.1, cam.position.z); dir.copy(v).normalize(); ray.set(from, dir); ray.far = v.length() + 0.35;
    return ray.intersectObject(model, true).length > 0;
  };
  const setMode = (w) => {
    walking = w; orbit.enabled = !w; pad.hidden = !w;
    el.querySelector('.s3-orbit').setAttribute('aria-pressed', String(!w)); el.querySelector('.s3-walk').setAttribute('aria-pressed', String(w));
    hint.textContent = w ? T.walkHint : T.orbitHint;
    if (w) { spawn(); look.set(0, 0, 0); cam.quaternion.setFromEuler(look); }
    else orbitHome();
  };
  canvas.addEventListener('pointerdown', (e) => { if (walking) { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', (e) => {
    if (!walking || !drag) return;
    look.y -= (e.clientX - drag.x) * 0.004; look.x = Math.max(-1.3, Math.min(1.3, look.x - (e.clientY - drag.y) * 0.004));
    cam.quaternion.setFromEuler(look); drag = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointerup', () => { drag = null; });
  const keyMap = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', (e) => { if (walking && keyMap[e.code]) { keys.add(keyMap[e.code]); e.preventDefault(); } });
  canvas.addEventListener('keyup', (e) => keys.delete(keyMap[e.code]));
  pad.querySelectorAll('button').forEach((b) => {
    const m = b.dataset.m;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); keys.add(m); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => keys.delete(m)));
  });
  el.querySelector('.s3-orbit').addEventListener('click', () => setMode(false));
  el.querySelector('.s3-walk').addEventListener('click', () => { setMode(true); canvas.focus({ preventScroll: true }); });
  el.querySelector('.s3-full').addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen?.()));
  setMode(false);

  const resize = () => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(stage); resize();
  const clock = new Clock(), fwd = new Vector3(), side = new Vector3(), mv = new Vector3();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.1);
    if (walking && keys.size) {
      cam.getWorldDirection(fwd); fwd.y = 0; fwd.normalize(); side.crossVectors(fwd, cam.up).normalize();
      const v = 2.5 * dt;
      mv.set(0, 0, 0);
      if (keys.has('f')) mv.addScaledVector(fwd, v);
      if (keys.has('b')) mv.addScaledVector(fwd, -v);
      if (keys.has('r')) mv.addScaledVector(side, v);
      if (keys.has('l')) mv.addScaledVector(side, -v);
      if (!blocked(mv)) {
        const ys = groundAt(cam.position.x + mv.x, cam.position.z + mv.z, feet + 0.5);
        if (ys.length) { cam.position.add(mv); feet = ys[0]; }
      }
    }
    if (walking) cam.position.y += (feet + EYE - cam.position.y) * Math.min(1, dt * 12);
    if (show) aimRig(clock.elapsedTime);
    if (!walking) orbit.update();
    renderer.render(scene, cam);
  });
}
