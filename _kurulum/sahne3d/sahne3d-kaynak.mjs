// Sahne sayfasındaki 3D görüntüleyici: döndür ve içinde gez.
// Paketleme: _kurulum/sahne3d/README.md
import { Scene, Color, PerspectiveCamera, WebGLRenderer, HemisphereLight, DirectionalLight, GridHelper, Box3, Vector3, Euler, Clock, SRGBColorSpace, ACESFilmicToneMapping } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export async function mount(el, url, T) {
  el.innerHTML = `<div class="s3-bar"><button type="button" class="btn s3-orbit" aria-pressed="true">${T.orbit}</button><button type="button" class="btn s3-walk" aria-pressed="false">${T.walk}</button><button type="button" class="btn s3-full">${T.full}</button></div>
    <div class="s3-stage"><canvas></canvas><p class="s3-hint"></p><div class="s3-pad" hidden><button type="button" data-m="f" aria-label="${T.fwd}">▲</button><button type="button" data-m="l" aria-label="${T.left}">◀</button><button type="button" data-m="b" aria-label="${T.back}">▼</button><button type="button" data-m="r" aria-label="${T.right}">▶</button></div><p class="s3-load">${T.loading}</p></div>`;
  const stage = el.querySelector('.s3-stage'), canvas = el.querySelector('canvas'), hint = el.querySelector('.s3-hint'), pad = el.querySelector('.s3-pad');
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene(); scene.background = new Color(0x0b0d10);
  scene.add(new HemisphereLight(0xffffff, 0x445566, 2.4));
  const sun = new DirectionalLight(0xffffff, 1.6); sun.position.set(8, 15, 10); scene.add(sun);
  const cam = new PerspectiveCamera(55, 1, 0.05, 2000);
  const orbit = new OrbitControls(cam, canvas); orbit.enableDamping = true;

  const gltf = await new GLTFLoader().loadAsync(url);
  const model = gltf.scene;
  model.traverse((o) => { if (o.isMesh && !o.geometry.attributes.normal) o.geometry.computeVertexNormals(); });
  const box = new Box3().setFromObject(model);
  model.position.y -= box.min.y; box.setFromObject(model);
  scene.add(model);
  const size = box.getSize(new Vector3()), ctr = box.getCenter(new Vector3());
  const span = Math.max(size.x, size.z, 4);
  const grid = new GridHelper(Math.ceil(span * 2), Math.ceil(span * 2), 0x3a3f46, 0x1d2126); grid.position.set(ctr.x, 0.001, ctr.z); scene.add(grid);
  el.querySelector('.s3-load').remove();

  const orbitHome = () => { cam.position.set(ctr.x + span * 0.9, Math.max(size.y, 3) * 1.2 + span * 0.35, ctr.z + span * 1.1); orbit.target.set(ctr.x, size.y * 0.3, ctr.z); orbit.update(); };
  orbitHome();

  // İçinde gez: sürükle bak, WASD / oklar ya da ekrandaki tuşlarla yürü.
  const EYE = 1.7, look = new Euler(0, 0, 0, 'YXZ'), keys = new Set();
  let walking = false, drag = null;
  const setMode = (w) => {
    walking = w; orbit.enabled = !w; pad.hidden = !w;
    el.querySelector('.s3-orbit').setAttribute('aria-pressed', String(!w)); el.querySelector('.s3-walk').setAttribute('aria-pressed', String(w));
    hint.textContent = w ? T.walkHint : T.orbitHint;
    if (w) { cam.position.set(ctr.x, EYE, box.max.z + Math.max(2, size.z * 0.25)); look.set(0, 0, 0); cam.quaternion.setFromEuler(look); }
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
  const clock = new Clock(), fwd = new Vector3(), side = new Vector3();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.1);
    if (walking && keys.size) {
      cam.getWorldDirection(fwd); fwd.y = 0; fwd.normalize(); side.crossVectors(fwd, cam.up).normalize();
      const v = 2.5 * dt;
      if (keys.has('f')) cam.position.addScaledVector(fwd, v);
      if (keys.has('b')) cam.position.addScaledVector(fwd, -v);
      if (keys.has('r')) cam.position.addScaledVector(side, v);
      if (keys.has('l')) cam.position.addScaledVector(side, -v);
      cam.position.y = EYE;
    }
    if (!walking) orbit.update();
    renderer.render(scene, cam);
  });
}
