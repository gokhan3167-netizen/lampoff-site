// Sahne sayfasındaki 3D görüntüleyici: döndür ve içinde gez.
// Paketleme: _kurulum/sahne3d/README.md
import { Scene, Color, PerspectiveCamera, WebGLRenderer, HemisphereLight, DirectionalLight, GridHelper, Box3, Vector3, SRGBColorSpace, ACESFilmicToneMapping, FogExp2, SpotLight, Object3D, Group, Mesh, CylinderGeometry, ShaderMaterial, AdditiveBlending, DoubleSide, SphereGeometry, MeshBasicMaterial } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export async function mount(el, url, T) {
  el.innerHTML = `<div class="s3-bar"><button type="button" class="btn s3-home">${T.reset}</button><button type="button" class="btn s3-lights" aria-pressed="true">${T.lights}</button><button type="button" class="btn s3-full">${T.full}</button></div>
    <div class="s3-stage"><canvas></canvas><p class="s3-hint"></p><p class="s3-load">${T.loading}</p></div>`;
  const stage = el.querySelector('.s3-stage'), canvas = el.querySelector('canvas'), hint = el.querySelector('.s3-hint');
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

  // Gösteri ışığı: haze + sabit hüzmeler (LampOff Studio havası).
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
  // Sabit duruş: dıştaki kafalar içe, hepsi biraz sahneye doğru.
  const tmp = new Vector3();
  fixtures.forEach((f, i) => {
    f.head.rotation.set(0.15, 0, -(i / (N - 1) - 0.5) * 0.6);
    if (f.spot) { tmp.set(0, -beamLen, 0).applyEuler(f.head.rotation).add(f.head.position); f.spot.target.position.copy(tmp); }
  });
  let show = false;   // renkli gösteri ışıkları varsayılan kapalı (Melis), Işıklar düğmesiyle açılır
  const setShow = (on) => {
    show = on; rig.visible = on; fixtures.forEach((f) => f.spot && (f.spot.visible = on));
    scene.fog = on ? new FogExp2(0x1a2029, 0.007) : null;
    hemi.intensity = on ? 1.5 : 2.4; sun.intensity = on ? 0.7 : 1.6; grid.visible = !on;
    el.querySelector('.s3-lights').setAttribute('aria-pressed', String(on));
  };
  el.querySelector('.s3-lights').addEventListener('click', () => setShow(!show));
  setShow(false);

  // Tek mod: sol tuş döndür, tekerlek imlecin olduğu yere yaklaşır (salonun içine girilebilir), sağ tuş / iki parmak kaydırır.
  orbit.zoomToCursor = true; orbit.screenSpacePanning = true; orbit.minDistance = 0.3; orbit.maxDistance = span * 4;
  orbit.listenToKeyEvents(canvas); canvas.tabIndex = 0;
  const orbitHome = () => { cam.position.set(ctr.x + span * 0.9, Math.max(size.y, 3) * 1.2 + span * 0.35, ctr.z + span * 1.1); orbit.target.set(ctr.x, size.y * 0.3, ctr.z); orbit.update(); };
  orbitHome(); hint.textContent = T.orbitHint;
  el.querySelector('.s3-home').addEventListener('click', orbitHome);
  el.querySelector('.s3-full').addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen?.()));

  const resize = () => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(stage); resize();
  renderer.setAnimationLoop(() => { orbit.update(); renderer.render(scene, cam); });
}
