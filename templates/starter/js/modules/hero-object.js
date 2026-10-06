// Objeto 3D protagonista que viaja entre secciones (diente, botella de perfume, taza, gema, casa…).
// Todo procedural: no necesita archivos. Opcionalmente carga un .glb.
//
// Escenario (una vez por página, normalmente justo tras <body>):
//   <div class="stage-3d" data-hero3d data-shape="tooth" data-material="porcelain"
//        data-color="#ffffff" data-autorotate="0.25"></div>
//   data-shape: tooth | bottle | cup | gem | ring | capsule | house | blob | knot | sphere | cube
//   data-model="assets/models/x.glb"  → usa el modelo en lugar de la forma procedural
//   data-material: porcelain | glass | metal | gold | silver | matte | clay  (data-color lo tiñe)
//   data-rim="0.4"  → borde luminoso permanente (por defecto 0.45 en glass, 0 en el resto)
//   data-autorotate="0.25" → giro automático (rad/s)
//
// Estaciones: cualquier sección con data-hero-* define dónde está el objeto cuando esa sección
// llega arriba. Entre estaciones se interpola con el scroll.
//   <section data-hero-x="0.25" data-hero-y="0" data-hero-scale="1" data-hero-rot="180"
//            data-hero-tilt="10" data-hero-xray="1" data-hero-opacity="1">
//   x, y: fracción del viewport (-0.5 … 0.5). rot: grados en Y. tilt: grados en X. xray: 0–1.
//
// Zona para agarrar y girar con el ratón/dedo: cualquier elemento con [data-hero-drag].
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { gsap, ScrollTrigger, prefersReduced, opt, cssVar, isMobile } from '../core.js';

export default function initHeroObject(root = document) {
  const host = root.querySelector('[data-hero3d]');
  if (!host) return;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile() ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 8);

  const accent = new THREE.Color(cssVar('--accent') || '#c8a96a');
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 4, 5);
  const rim = new THREE.DirectionalLight(accent, 3);
  rim.position.set(-4, 1, -3);
  scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.25));

  // Pivotes: drag (rotación del usuario) dentro de scroll (rotación por estaciones).
  const scrollPivot = new THREE.Group();
  const dragPivot = new THREE.Group();
  scrollPivot.add(dragPivot);
  scene.add(scrollPivot);

  const material = makeMaterial(host.dataset.material || 'porcelain', host.dataset.color);
  const xrayMat = makeXrayMaterial(cssVar('--glow') || cssVar('--accent') || '#7fd4ff');
  let blobGeo = null;

  const addGeometry = (geo) => {
    geo.computeBoundingSphere();
    const r = geo.boundingSphere.radius || 1;
    geo.translate(...geo.boundingSphere.center.clone().negate().toArray());
    geo.scale(1.25 / r, 1.25 / r, 1.25 / r);
    dragPivot.add(new THREE.Mesh(geo, material), new THREE.Mesh(geo, xrayMat));
  };

  if (host.dataset.model) {
    new GLTFLoader().load(host.dataset.model, (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3()).length();
      model.position.sub(box.getCenter(new THREE.Vector3()));
      const wrap = new THREE.Group();
      wrap.add(model);
      wrap.scale.setScalar(2.5 / size);
      if (host.dataset.material) model.traverse((o) => { if (o.isMesh) o.material = material; });
      dragPivot.add(wrap);
    });
  } else {
    const shape = host.dataset.shape || 'sphere';
    const geo = SHAPES[shape] ? SHAPES[shape]() : SHAPES.sphere();
    if (shape === 'blob') blobGeo = geo;
    addGeometry(geo);
  }

  // --- Estado animable por scroll ---
  const keys = ['x', 'y', 'scale', 'rot', 'tilt', 'xray', 'opacity'];
  const defaults = { x: 0, y: 0, scale: 1, rot: 0, tilt: 0, xray: 0, opacity: 1 };
  const readStation = (el) => Object.fromEntries(keys.map((k) => [k, opt(el, 'hero' + k[0].toUpperCase() + k.slice(1), defaults[k])]));
  const stations = [...root.querySelectorAll('[data-hero-x],[data-hero-y],[data-hero-scale],[data-hero-rot],[data-hero-xray],[data-hero-opacity]')];
  const state = stations.length ? readStation(stations[0]) : { ...defaults };

  {
    for (let i = 1; i < stations.length; i++) {
      const from = readStation(stations[i - 1]);
      const to = readStation(stations[i]);
      // Rellena valores no declarados con los de la estación anterior.
      keys.forEach((k) => {
        const attr = 'hero' + k[0].toUpperCase() + k.slice(1);
        if (stations[i].dataset[attr] === undefined) to[k] = from[k];
      });
      Object.assign(stations[i].dataset, Object.fromEntries(keys.map((k) => ['hero' + k[0].toUpperCase() + k.slice(1), to[k]])));
      if (prefersReduced) {
        // Sin interpolación: el objeto cambia de estación de golpe (sin movimiento), pero no tapa el contenido.
        ScrollTrigger.create({
          trigger: stations[i], start: 'top 50%',
          onEnter: () => Object.assign(state, to), onLeaveBack: () => Object.assign(state, from),
        });
        continue;
      }
      gsap.fromTo(state, from, {
        ...to,
        ease: 'power2.inOut',
        immediateRender: false,
        scrollTrigger: { trigger: stations[i], start: 'top 85%', end: 'top 15%', scrub: 1.2 },
      });
    }
  }

  // --- Interacción: arrastrar para girar con inercia + parallax del ratón ---
  const drag = { active: false, lastX: 0, lastY: 0, vx: 0, vy: 0 };
  const pointer = { x: 0, y: 0 };
  addEventListener('pointerdown', (e) => {
    if (!e.target.closest('[data-hero-drag]')) return;
    drag.active = true; drag.lastX = e.clientX; drag.lastY = e.clientY;
    document.body.classList.add('is-grabbing');
  });
  addEventListener('pointermove', (e) => {
    pointer.x = e.clientX / innerWidth - 0.5;
    pointer.y = e.clientY / innerHeight - 0.5;
    if (!drag.active) return;
    drag.vx = (e.clientX - drag.lastX) * 0.008;
    drag.vy = (e.clientY - drag.lastY) * 0.006;
    drag.lastX = e.clientX; drag.lastY = e.clientY;
  });
  addEventListener('pointerup', () => { drag.active = false; document.body.classList.remove('is-grabbing'); });

  // --- Render loop (se pausa fuera de pantalla / pestaña oculta) ---
  const autorotate = prefersReduced ? 0 : opt(host, 'autorotate', 0.25);
  // Brillo de borde permanente (0–1). Por defecto activo solo en cristal.
  const rimBase = opt(host, 'rim', host.dataset.material === 'glass' ? 0.45 : 0);
  let last = performance.now(), elapsed = 0;
  let visible = true;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; });

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  const viewH = () => 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;

  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now; elapsed += dt;
    const t = elapsed;
    const vh = viewH(), vw = vh * camera.aspect;
    const mobileScale = isMobile() ? 0.75 : 1;

    scrollPivot.position.set(state.x * vw * (isMobile() ? 0.4 : 1), -state.y * vh + Math.sin(t * 0.8) * 0.06, 0);
    scrollPivot.scale.setScalar(state.scale * mobileScale);
    scrollPivot.rotation.set(THREE.MathUtils.degToRad(state.tilt) + pointer.y * 0.15, THREE.MathUtils.degToRad(state.rot) + pointer.x * 0.25, 0);

    if (!drag.active) { drag.vx *= 0.94; drag.vy *= 0.94; }
    dragPivot.rotation.y += drag.vx + autorotate * dt;
    dragPivot.rotation.x = THREE.MathUtils.clamp(dragPivot.rotation.x + drag.vy, -0.8, 0.8) * (drag.active ? 1 : 0.98);
    if (drag.active) { drag.vx *= 0.5; drag.vy *= 0.5; }

    material.opacity = material.userData.baseOpacity * state.opacity * (1 - state.xray * 0.85);
    xrayMat.uniforms.uOpacity.value = Math.max(state.xray, rimBase) * state.opacity;
    xrayMat.uniforms.uTime.value = t;
    if (blobGeo) animateBlob(blobGeo, t);

    renderer.render(scene, camera);
  });
}

// ---------------- Materiales ----------------
function makeMaterial(kind, color) {
  const base = { color: new THREE.Color(color || '#ffffff') };
  const presets = {
    porcelain: { roughness: 0.18, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') },
    // Cristal "de estudio": translúcido + reflejos + borde luminoso (data-rim). Funciona sobre fondos
    // oscuros sin necesitar transmisión real (que en canvas transparente se ve gris).
    glass: { roughness: 0.02, metalness: 0.1, transparent: true, opacity: 0.38, clearcoat: 1, iridescence: 0.5, envMapIntensity: 2.4, depthWrite: false },
    metal: { roughness: 0.22, metalness: 1 },
    gold: { roughness: 0.18, metalness: 1, color: new THREE.Color(color || '#d4a64a') },
    silver: { roughness: 0.12, metalness: 1, color: new THREE.Color(color || '#e6e8ec') },
    matte: { roughness: 0.85, metalness: 0 },
    clay: { roughness: 0.6, metalness: 0, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color('#ffffff') },
  };
  const m = new THREE.MeshPhysicalMaterial({ envMapIntensity: 1.1, ...base, ...(presets[kind] || presets.porcelain) });
  m.userData.baseOpacity = m.opacity;
  m.transparent = true; // fijo: cambiarlo en caliente obligaría a recompilar el shader
  return m;
}

// Material "rayos X": borde fresnel brillante + líneas de escaneo.
function makeXrayMaterial(color) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: 0 }, uTime: { value: 0 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal);
      vV = normalize(-mv.xyz); vY = position.y; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; uniform float uTime;
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.2);
      float scan = smoothstep(0.92, 1.0, sin(vY * 40.0 - uTime * 3.0));
      float sweep = smoothstep(0.06, 0.0, abs(fract(uTime * 0.25) * 3.0 - 1.5 - vY));
      float a = (f * 0.95 + scan * 0.18 + sweep * 0.6 + 0.04) * uOpacity;
      gl_FragColor = vec4(uColor * (0.45 + f * 1.1 + sweep), a); }`,
  });
}

// ---------------- Formas procedurales ----------------
const lathe = (pts, seg = 96) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const prep = (g) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); return n; };
const merge = (...gs) => mergeGeometries(gs.map(prep));
// Normales planas → aspecto facetado (gemas, cristal tallado).
const flat = (g) => { const n = g.toNonIndexed(); n.computeVertexNormals(); return n; };

const SHAPES = {
  // Molar: corona con cúspides + dos raíces cónicas ligeramente abiertas.
  tooth() {
    const crown = new THREE.SphereGeometry(1, 96, 64);
    const p = crown.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const ang = Math.atan2(v.z, v.x);
      const top = Math.max(0, v.y);
      const cusps = 1 + 0.12 * Math.pow(Math.max(0, Math.cos(ang * 2)), 3) * top;
      const groove = top > 0.75 ? -0.18 * (top - 0.75) * (1 - Math.abs(Math.cos(ang * 2))) : 0;
      v.x *= 1.05; v.z *= 0.92;
      v.y = (v.y > 0 ? v.y * 0.72 * cusps + groove : v.y * 0.55);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    crown.computeVertexNormals();
    const root = (side) => {
      const g = new THREE.CylinderGeometry(0.42, 0.1, 1.9, 48, 8);
      const rp = g.attributes.position;
      for (let i = 0; i < rp.count; i++) { // curva la raíz hacia fuera
        const y = rp.getY(i), k = (0.95 - y) / 1.9;
        rp.setX(i, rp.getX(i) + side * k * k * 0.35);
      }
      g.translate(side * 0.45, -1.25, 0);
      g.computeVertexNormals();
      return g;
    };
    return merge(crown, root(-1), root(1));
  },
  // Frasco de perfume: cuerpo facetado + cuello + tapón.
  bottle() {
    const body = flat(lathe([[0, -1.2], [0.95, -1.2], [1.05, -1.05], [1.05, 0.55], [0.85, 0.85], [0.3, 1.0], [0.28, 1.15], [0, 1.15]], 8));
    const cap = lathe([[0, 1.15], [0.42, 1.15], [0.42, 1.9], [0.36, 1.98], [0, 1.98]], 48);
    return merge(body, cap);
  },
  // Taza con asa.
  cup() {
    const cup = lathe([[0, -0.9], [0.7, -0.9], [0.78, -0.82], [1.0, 0.8], [0.93, 0.82], [0.72, -0.72], [0, -0.72]]);
    const handle = new THREE.TorusGeometry(0.42, 0.09, 20, 48, Math.PI * 1.25);
    handle.rotateZ(-Math.PI * 0.62);
    handle.translate(1.08, 0.05, 0);
    const saucer = lathe([[0, -1.0], [1.5, -0.95], [1.6, -0.85], [1.45, -0.9], [0, -0.92]]);
    return merge(cup, handle, saucer);
  },
  // Diamante talla brillante.
  gem: () => flat(lathe([[0, -1.1], [1.0, 0.1], [1.0, 0.22], [0.6, 0.6], [0, 0.6]], 16)),
  ring() {
    const band = new THREE.TorusGeometry(1, 0.11, 32, 128);
    const stone = flat(lathe([[0, -0.3], [0.32, 0.05], [0.32, 0.1], [0.2, 0.25], [0, 0.25]], 16));
    stone.translate(0, 1.2, 0);
    return merge(band, stone);
  },
  capsule: () => new THREE.CapsuleGeometry(0.55, 1.4, 16, 48).rotateZ(Math.PI / 4),
  // Casa: prisma con tejado a dos aguas (inmobiliaria, reformas, arquitectura).
  house() {
    const s = new THREE.Shape();
    s.moveTo(-1, -0.9); s.lineTo(1, -0.9); s.lineTo(1, 0.3); s.lineTo(0, 1.15); s.lineTo(-1, 0.3); s.closePath();
    const door = new THREE.Path();
    door.moveTo(-0.22, -0.9); door.lineTo(0.22, -0.9); door.lineTo(0.22, -0.2); door.lineTo(-0.22, -0.2); door.closePath();
    s.holes.push(door);
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 });
    g.translate(0, 0, -0.7);
    return g;
  },
  blob() {
    let g = new THREE.IcosahedronGeometry(1.1, isMobile() ? 20 : 40);
    g.deleteAttribute('normal'); g.deleteAttribute('uv');
    g = mergeVertices(g); // indexada → normales suaves al deformar
    g.computeVertexNormals();
    return g;
  },
  knot: () => new THREE.TorusKnotGeometry(0.8, 0.26, 220, 32),
  sphere: () => new THREE.SphereGeometry(1, 96, 64),
  cube: () => new THREE.BoxGeometry(1.4, 1.4, 1.4, 1, 1, 1),
};

// Deformación orgánica animada para "blob".
const blobBase = new WeakMap();
function animateBlob(geo, t) {
  const p = geo.attributes.position;
  if (!blobBase.has(geo)) blobBase.set(geo, p.array.slice());
  const b = blobBase.get(geo), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(b[i * 3], b[i * 3 + 1], b[i * 3 + 2]);
    const n = Math.sin(v.x * 2.1 + t) * Math.cos(v.y * 2.3 + t * 0.8) * Math.sin(v.z * 1.9 + t * 1.1);
    v.multiplyScalar(1 + n * 0.12);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
}
