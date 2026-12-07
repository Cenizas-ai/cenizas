// Zen's 3D model (public/zen/zen.glb), drawn with three.js. Loaded lazily so the main bundle stays small.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export const ZEN_MODEL_URL = '/zen/zen.glb';

// The model faces +X; turn it so Zen looks at the camera (+Z).
const FACE_CAMERA = -Math.PI / 2;

let modelPromise;
/** Load and parse the model once; every view shares the same geometry, material and texture. */
export function loadZenModel(url = ZEN_MODEL_URL) {
  if (!modelPromise) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    modelPromise = loader.loadAsync(url).then((gltf) => {
      const root = gltf.scene;
      root.rotation.y = FACE_CAMERA;
      root.updateMatrixWorld(true);
      // Centre on the floor: feet at y = 0, body centred on x/z.
      const box = new THREE.Box3().setFromObject(root);
      const centre = box.getCenter(new THREE.Vector3());
      root.position.set(-centre.x, -box.min.y, -centre.z);
      root.traverse((o) => {
        if (!o.isMesh) return;
        const m = o.material;
        if (m.map) { m.map.anisotropy = 8; m.map.colorSpace = THREE.SRGBColorSpace; }
        m.roughness = Math.max(m.roughness ?? 1, 0.55);
        m.metalness = Math.min(m.metalness ?? 0, 0.1);
      });
      const size = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3());
      return { root, size };
    }).catch((err) => { modelPromise = undefined; throw err; });
  }
  return modelPromise;
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch { return false; }
}

/**
 * Mount a live Zen in `host`.
 *  focus  – what to frame: 'full' (wings included), 'body' (torso, wings run off the sides) or 'head'
 *  zoom   – extra scale on top of the framing
 *  lift   – shift Zen up (+) or down (−) in the frame, as a fraction of the frame height
 *  interactive – drag to turn him, and he follows the pointer slightly
 *  motion – idle sway and float (off for reduced motion)
 * Returns { ready: Promise, setActive(bool), dispose() }.
 */
export function mountZen(host, { focus = 'full', zoom = 1, lift = 0, interactive = true, motion = true } = {}) {
  const modelReady = loadZenModel(); // start downloading before the (synchronous) WebGL setup
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.cssText = 'display:block;width:100%;height:100%;outline:none;';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  // Lights only (no environment map): Zen's materials are matte, and this keeps start-up fast.
  // Warm key from the front-left, orange rim from behind (brand glow), soft fill.
  scene.add(new THREE.HemisphereLight(0xfff3e6, 0x3a2414, 1.7));
  scene.add(new THREE.AmbientLight(0xffe8d6, 0.35));
  const fill = new THREE.DirectionalLight(0xffe6cc, 0.9); fill.position.set(1.6, 0.8, 2); scene.add(fill);
  const key = new THREE.DirectionalLight(0xfff1e0, 2.8); key.position.set(-1.2, 1.6, 2.2); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff8a36, 2.2); rim.position.set(1.5, 1.2, -2); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0xffb070, 1.2); rim2.position.set(-1.8, 0.6, -1.5); scene.add(rim2);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 50);
  const pivot = new THREE.Group(); // turned by sway / drag / pointer
  scene.add(pivot);

  let model; let size; let raf = 0; let active = true; let disposed = false;
  let width = 1; let height = 1;
  const state = { drag: 0, dragV: 0, pointerX: 0, pointerY: 0, lookX: 0, lookY: 0, dragging: false, lastX: 0, t0: performance.now() };

  function frame() {
    if (!size) return;
    const aspect = width / height;
    camera.aspect = aspect;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    // Region of the model to fit: [w, h, centreY]
    const regions = {
      full: [size.x * 1.04, size.y * 1.06, size.y * 0.5],
      body: [size.x * 0.42, size.y * 1.04, size.y * 0.52],
      head: [size.x * 0.1, size.y * 0.2, size.y * 0.775],
    };
    const [rw, rh, cy] = regions[focus] || regions.full;
    const distH = rh / 2 / Math.tan(vfov / 2);
    const distW = rw / 2 / (Math.tan(vfov / 2) * aspect);
    const dist = Math.max(distH, distW) / zoom;
    const yShift = -lift * 2 * dist * Math.tan(vfov / 2);
    camera.position.set(0, cy + yShift + rh * 0.02, dist + size.z * 0.5);
    camera.lookAt(0, cy + yShift, 0);
    camera.updateProjectionMatrix();
  }

  function resize() {
    const r = host.getBoundingClientRect();
    width = Math.max(1, r.width); height = Math.max(1, r.height);
    renderer.setSize(width, height, false);
    frame();
    if (!raf) renderer.render(scene, camera);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  // Pointer: drag to spin (fine pointers only, so touch scrolling still works), plus a subtle look-at.
  const fine = window.matchMedia('(pointer: fine)').matches;
  const onMove = (e) => {
    const r = host.getBoundingClientRect();
    state.pointerX = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1.5, 1.5);
    state.pointerY = THREE.MathUtils.clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1.5, 1.5);
    if (state.dragging) {
      const dx = e.clientX - state.lastX; state.lastX = e.clientX;
      state.dragV = dx * 0.012; state.drag += state.dragV;
    }
  };
  const onDown = (e) => { state.dragging = true; state.lastX = e.clientX; canvas.setPointerCapture?.(e.pointerId); canvas.style.cursor = 'grabbing'; };
  const onUp = () => { state.dragging = false; canvas.style.cursor = 'grab'; };
  if (interactive) {
    window.addEventListener('pointermove', onMove, { passive: true });
    if (fine) {
      canvas.style.cursor = 'grab';
      canvas.addEventListener('pointerdown', onDown);
      window.addEventListener('pointerup', onUp);
    }
  }

  function tick(now) {
    raf = 0;
    if (disposed || !active || !model) return;
    const t = (now - state.t0) / 1000;
    if (!state.dragging) {
      state.drag += state.dragV; state.dragV *= 0.92; // momentum
      state.drag *= 0.985; // drift back to facing the visitor
    }
    state.lookX += (state.pointerX - state.lookX) * 0.05;
    state.lookY += (state.pointerY - state.lookY) * 0.05;
    const sway = motion ? Math.sin(t * 0.45) * 0.22 : 0;
    pivot.rotation.y = sway + state.drag + (interactive ? state.lookX * 0.28 : 0);
    pivot.rotation.x = interactive ? state.lookY * 0.06 : 0;
    pivot.position.y = motion ? Math.sin(t * 1.1) * size.y * 0.012 : 0;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }

  const ready = modelReady.then(({ root, size: s }) => {
    if (disposed) return;
    model = root.clone(); // shares geometry/material/texture with other views
    size = s;
    pivot.add(model);
    resize();
    renderer.render(scene, camera);
    if (active && motion) raf = requestAnimationFrame(tick);
    else if (active && interactive) raf = requestAnimationFrame(tick);
  });

  return {
    ready,
    setActive(on) {
      active = on;
      if (on && !raf && model && (motion || interactive)) raf = requestAnimationFrame(tick);
      if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
    },
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointerdown', onDown);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
    /** For generating still images of Zen. */
    snapshot(type = 'image/png') { renderer.render(scene, camera); return canvas.toDataURL(type); },
    renderer,
  };
}
