// Sporty 3D avatar (three.js) driven by the BUILD UP skeleton (js/skeleton.js).
// Style after the reference: teal fitted T-shirt, navy shorts, navy running shoes with white soles
// and teal laces, short dark hair, neutral face. Every body part is attached to a joint of the
// skeleton, so arms, legs and head always stay connected with constant bone lengths.
import { solve, sample, duration, BONE } from './skeleton.js';
import { MOVES } from './data/moves.js';

const COL = {
  skin: 0xc98f66, skinDark: 0xb07a55, shirt: 0x17958b, shirtDark: 0x127a72, shorts: 0x26365f,
  shoe: 0x223260, sole: 0xf2f2f2, lace: 0x3fd6c6, sock: 0xf4f4f4, hair: 0x2e2018, brow: 0x2a1c14,
  eye: 0x1c1410, lip: 0x9a5e4a, muscle: 0xff5a2e, prop: 0x3b3d43,
};

export function createAvatarScene(T, el, id, opts = {}) {
  const M = MOVES[id];
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%';
  el.appendChild(renderer.domElement);

  const scene = new T.Scene();
  scene.add(new T.HemisphereLight(0xffffff, 0x404048, 1.0));
  const key = new T.DirectionalLight(0xffffff, 1.9); key.position.set(2.2, 3.5, 3.0); scene.add(key);
  const fill = new T.DirectionalLight(0xdfe8ff, 0.55); fill.position.set(-3, 1.5, 2); scene.add(fill);
  const rim = new T.DirectionalLight(0xffffff, 0.8); rim.position.set(-1.5, 2.5, -3); scene.add(rim);

  const disposables = [];
  const mat = (color, o = {}) => { const m = new T.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.02, ...o }); disposables.push(m); return m; };
  const MAT = {
    skin: mat(COL.skin, { roughness: 0.55 }), shirt: mat(COL.shirt, { roughness: 0.7 }), shirtDark: mat(COL.shirtDark, { roughness: 0.7 }),
    shorts: mat(COL.shorts, { roughness: 0.75 }), shoe: mat(COL.shoe, { roughness: 0.5 }), sole: mat(COL.sole, { roughness: 0.6 }),
    lace: mat(COL.lace), sock: mat(COL.sock, { roughness: 0.8 }), hair: mat(COL.hair, { roughness: 0.85 }), brow: mat(COL.brow),
    eye: mat(COL.eye, { roughness: 0.3 }), lip: mat(COL.lip), prop: mat(COL.prop, { roughness: 0.7 }),
    muscle: mat(COL.muscle, { transparent: true, opacity: 0.42, emissive: 0xff3300, emissiveIntensity: 0.25, depthWrite: false }),
  };
  const geo = g => { disposables.push(g); return g; };
  const add = (g, m, parent = scene) => { const mesh = new T.Mesh(g, m); parent.add(mesh); return mesh; };
  // Lathe along +Y from profile [[y, r], ...]
  const lathe = (prof, seg = 16) => geo(new T.LatheGeometry(prof.map(([y, r]) => new T.Vector2(r, y)), seg));
  const sphere = (r = 1, w = 18, h = 12) => geo(new T.SphereGeometry(r, w, h));
  const hl = new Set(M.hl || []);

  // ---------- body parts (each in its own group, positioned per frame) ----------
  const G = () => { const g = new T.Group(); scene.add(g); return g; };
  // pelvis / shorts
  const gPelvis = G();
  add(lathe([[-0.11, 0.0], [-0.1, 0.1], [-0.06, 0.15], [0.0, 0.168], [0.07, 0.16], [0.085, 0.0]]), MAT.shorts, gPelvis).scale.set(0.7, 1, 1);
  // lower torso (shirt), follows the waist frame
  const gWaist = G();
  add(lathe([[-0.17, 0.0], [-0.16, 0.152], [-0.08, 0.158], [0.0, 0.154], [0.06, 0.0]]), MAT.shirt, gWaist).scale.set(0.66, 1, 1);
  // upper torso (shirt), chest frame, origin at the waist joint
  const gChest = G();
  add(lathe([[-0.02, 0.0], [-0.01, 0.152], [0.08, 0.162], [0.16, 0.178], [0.23, 0.19], [0.28, 0.18], [0.31, 0.13], [0.325, 0.0]]), MAT.shirt, gChest).scale.set(0.62, 1, 1);
  // collar seam
  add(geo(new T.TorusGeometry(0.052, 0.008, 6, 18)), MAT.shirtDark, gChest).position.set(0, 0.318, 0);
  gChest.children[1].rotation.x = Math.PI / 2;
  // neck + head
  const gNeck = G();
  add(lathe([[0, 0.048], [0.06, 0.046], [0.13, 0.044], [0.14, 0.0]]), MAT.skin, gNeck);
  const gHead = G();
  const skull = add(sphere(1, 24, 18), MAT.skin, gHead); skull.scale.set(0.098, 0.118, 0.086);
  const jaw = add(sphere(1, 18, 12), MAT.skin, gHead); jaw.scale.set(0.082, 0.07, 0.07); jaw.position.set(0.012, -0.055, 0);
  const hair = add(geo(new T.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52)), MAT.hair, gHead);
  hair.scale.set(0.104, 0.122, 0.092); hair.position.set(-0.008, 0.012, 0); hair.rotation.z = 0.22;
  [1, -1].forEach(s => {
    const ear = add(sphere(1, 10, 8), MAT.skin, gHead); ear.scale.set(0.018, 0.03, 0.012); ear.position.set(-0.005, -0.005, s * 0.086);
    const eye = add(sphere(0.0105, 10, 8), MAT.eye, gHead); eye.position.set(0.084, 0.012, s * 0.031);
    const brow = add(geo(new T.BoxGeometry(0.006, 0.006, 0.03)), MAT.brow, gHead); brow.position.set(0.088, 0.034, s * 0.032); brow.rotation.x = s * 0.12;
  });
  const nose = add(sphere(1, 10, 8), MAT.skin, gHead); nose.scale.set(0.022, 0.026, 0.016); nose.position.set(0.093, -0.012, 0);
  const mouth = add(geo(new T.BoxGeometry(0.004, 0.005, 0.03)), MAT.lip, gHead); mouth.position.set(0.087, -0.048, 0);

  const limbs = [0, 1].map(() => {
    const L = {};
    L.delt = add(sphere(0.064, 16, 12), MAT.shirt);
    L.upper = G(); add(lathe([[0, 0.062], [0.06, 0.06], [0.13, 0.056], [0.135, 0.0]]), MAT.shirt, L.upper);
    add(lathe([[0.1, 0.05], [0.17, 0.049], [0.24, 0.041], [0.3, 0.036]]), MAT.skin, L.upper);
    L.elbow = add(sphere(0.037, 12, 10), MAT.skin);
    L.fore = G(); add(lathe([[0, 0.04], [0.06, 0.043], [0.17, 0.034], [0.27, 0.027]]), MAT.skin, L.fore);
    L.hand = G();
    const palm = add(sphere(1, 12, 10), MAT.skin, L.hand); palm.scale.set(0.02, 0.05, 0.042); palm.position.set(0, 0.045, 0);
    const thumb = add(sphere(1, 8, 6), MAT.skin, L.hand); thumb.scale.set(0.014, 0.026, 0.012); thumb.position.set(0.012, 0.03, 0.035);
    L.thigh = G();
    add(lathe([[-0.02, 0.1], [0.08, 0.099], [0.2, 0.093], [0.215, 0.0]]), MAT.shorts, L.thigh);
    add(lathe([[0.18, 0.083], [0.28, 0.075], [0.38, 0.06], [0.45, 0.05]]), MAT.skin, L.thigh);
    L.knee = add(sphere(0.051, 14, 10), MAT.skin);
    L.shin = G();
    add(lathe([[0, 0.048], [0.11, 0.056], [0.22, 0.045], [0.33, 0.035], [0.36, 0.034]]), MAT.skin, L.shin);
    add(lathe([[0.33, 0.037], [0.44, 0.036]]), MAT.sock, L.shin);
    L.shoe = G();
    const upperShoe = add(sphere(1, 18, 12), MAT.shoe, L.shoe); upperShoe.scale.set(0.135, 0.05, 0.05); upperShoe.position.set(0.06, 0.0, 0);
    const sole = add(geo(new T.BoxGeometry(0.275, 0.022, 0.095)), MAT.sole, L.shoe); sole.position.set(0.06, -0.045, 0);
    const lace = add(geo(new T.BoxGeometry(0.07, 0.008, 0.03)), MAT.lace, L.shoe); lace.position.set(0.09, 0.045, 0); lace.rotation.z = -0.35;
    // muscle highlights (semi-transparent orange shells)
    if (hl.has('shoulders')) L.deltM = add(sphere(0.07, 16, 12), MAT.muscle);
    if (hl.has('triceps') || hl.has('biceps')) { L.upperM = G(); add(lathe([[0.12, 0.054], [0.18, 0.054], [0.27, 0.042]]), MAT.muscle, L.upperM); }
    if (hl.has('forearms')) { L.foreM = G(); add(lathe([[0.03, 0.046], [0.1, 0.046], [0.18, 0.038]]), MAT.muscle, L.foreM); }
    if (hl.has('quads') || hl.has('hamstrings')) { L.thighM = G(); add(lathe([[0.22, 0.088], [0.3, 0.08], [0.4, 0.064]]), MAT.muscle, L.thighM); }
    if (hl.has('hipflex')) { L.hipM = G(); add(lathe([[0.0, 0.106], [0.17, 0.1]]), MAT.muscle, L.hipM); }
    if (hl.has('calves')) { L.shinM = G(); add(lathe([[0.04, 0.054], [0.12, 0.061], [0.24, 0.048]]), MAT.muscle, L.shinM); }
    return L;
  });
  const chestM = hl.has('chest') ? add(sphere(1), MAT.muscle, gChest) : null;
  if (chestM) { chestM.scale.set(0.05, 0.08, 0.15); chestM.position.set(0.1, 0.2, 0); }
  const absM = hl.has('abs') || hl.has('obliques') ? add(sphere(1), MAT.muscle, gChest) : null;
  if (absM) { absM.scale.set(0.055, 0.13, hl.has('obliques') ? 0.15 : 0.1); absM.position.set(0.085, 0.05, 0); }
  const backM = hl.has('back') ? add(sphere(1), MAT.muscle, gChest) : null;
  if (backM) { backM.scale.set(0.05, 0.13, 0.15); backM.position.set(-0.09, 0.16, 0); }
  const glutes = hl.has('glutes') ? [1, -1].map(s => { const g = add(sphere(1), MAT.muscle, gPelvis); g.scale.set(0.045, 0.07, 0.07); g.position.set(-0.085, -0.03, s * 0.065); return g; }) : [];

  // props
  (M.props || []).forEach(p => {
    if (p.type === 'wall') { const w = add(geo(new T.BoxGeometry(0.08, 2.3, 1.5)), MAT.prop); w.position.set(p.x - 0.04, 1.15, 0); }
    if (p.type === 'box') { const b = add(geo(new T.BoxGeometry(p.x1 - p.x0, p.h, p.d)), MAT.prop); b.position.set((p.x0 + p.x1) / 2, p.h / 2, 0); }
  });
  // soft contact shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const g2 = sc.getContext('2d'); const grd = g2.createRadialGradient(64, 64, 2, 64, 64, 64);
  grd.addColorStop(0, 'rgba(0,0,0,.5)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = grd; g2.fillRect(0, 0, 128, 128);
  const shadowTex = new T.CanvasTexture(sc); disposables.push(shadowTex);
  const shadowMat = new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }); disposables.push(shadowMat);
  const shadow = add(geo(new T.PlaneGeometry(1, 1)), shadowMat); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002;

  // ---------- placing parts ----------
  const V = a => new T.Vector3(a[0], a[1], a[2]);
  const basis = (obj, origin, x, y, z) => {
    obj.position.copy(V(origin));
    obj.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(x), V(y), V(z)));
  };
  // Orient a group so its +Y runs from a to b, with +X towards ref (keeps limbs from spinning).
  const along = (obj, a, b, ref) => {
    if (!obj) return;
    const y = V(b).sub(V(a)).normalize();
    let x = V(ref).sub(y.clone().multiplyScalar(V(ref).dot(y)));
    if (x.lengthSq() < 1e-6) x = Math.abs(y.y) < 0.9 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0);
    x.normalize();
    const z = new T.Vector3().crossVectors(x, y);
    obj.position.copy(V(a));
    obj.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  };
  const frameBasis = (obj, origin, F) => basis(obj, origin, F.f, F.u, F.r);

  function apply(s) {
    frameBasis(gPelvis, s.pelvis, s.P);
    frameBasis(gWaist, s.waist, s.W);
    frameBasis(gChest, s.waist, s.C);
    along(gNeck, s.neckBase, s.neckTop, s.H.f);
    frameBasis(gHead, s.head, s.H);
    s.arms.forEach((a, i) => {
      const L = limbs[i];
      L.delt.position.copy(V(a.shoulder)); if (L.deltM) L.deltM.position.copy(V(a.shoulder));
      along(L.upper, a.shoulder, a.elbow, a.pole); along(L.upperM, a.shoulder, a.elbow, a.pole);
      L.elbow.position.copy(V(a.elbow));
      along(L.fore, a.elbow, a.wrist, a.pole); along(L.foreM, a.elbow, a.wrist, a.pole);
      // hand: palm faces the floor when flat, otherwise follows the forearm
      const hdEnd = [a.wrist[0] + a.handDir[0], a.wrist[1] + a.handDir[1], a.wrist[2] + a.handDir[2]];
      along(L.hand, a.wrist, hdEnd, a.flat ? [0, 1, 0] : a.pole);
    });
    s.legs.forEach((l, i) => {
      const L = limbs[i];
      along(L.thigh, l.hip, l.knee, l.pole); along(L.thighM, l.hip, l.knee, l.pole); along(L.hipM, l.hip, l.knee, l.pole);
      L.knee.position.copy(V(l.knee));
      along(L.shin, l.knee, l.ankle, l.pole); along(L.shinM, l.knee, l.ankle, l.pole);
      // shoe: sole parallel to the foot's ground plane (toe angle relative to a flat foot)
      const fd = V(l.fd), up = new T.Vector3(0, 1, 0);
      const side = new T.Vector3().crossVectors(fd, up).normalize();
      const pitch = Math.atan2(l.toe[1] - l.ankle[1], Math.hypot(l.toe[0] - l.ankle[0], l.toe[2] - l.ankle[2])) - (BONE.footFlat * Math.PI) / 180;
      const fwd = fd.clone().applyAxisAngle(side, pitch);
      const top = new T.Vector3().crossVectors(side, fwd).normalize();
      L.shoe.position.copy(V(l.ankle));
      L.shoe.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(fwd, top, side));
    });
  }

  // ---------- camera framing over the whole movement ----------
  const box = new T.Box3();
  const total = duration(M);
  for (let t = 0; t < total; t += total / 24) {
    const s = solve(sample(M, t));
    [s.head, s.pelvis, s.neckBase, ...s.arms.flatMap(a => [a.hand, a.elbow]), ...s.legs.flatMap(l => [l.knee, l.toe, l.heel])].forEach(p => box.expandByPoint(V(p)));
  }
  (M.props || []).forEach(p => { if (p.type === 'box') box.expandByPoint(new T.Vector3(p.x1, p.h, 0)); });
  box.expandByScalar(0.12);
  box.min.y = Math.min(box.min.y, 0);
  const center = box.getCenter(new T.Vector3());
  const size = box.getSize(new T.Vector3());
  shadow.position.set(center.x, 0.002, center.z);
  shadow.scale.set(Math.max(size.x, 0.7) * 1.25, Math.max(size.z, 0.6) * 1.6, 1);
  const camera = new T.PerspectiveCamera(28, 1, 0.05, 40);
  const az = ((M.cam?.az ?? 30) * Math.PI) / 180, el2 = ((M.cam?.el ?? 10) * Math.PI) / 180;
  const dir = new T.Vector3(Math.sin(az) * Math.cos(el2), Math.sin(el2), Math.cos(az) * Math.cos(el2));
  // width of the scene as seen from the camera
  const right = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), dir).normalize();
  const corners = [];
  for (const x of [box.min.x, box.max.x]) for (const z of [box.min.z, box.max.z]) corners.push(new T.Vector3(x, 0, z));
  const widthSeen = Math.max(...corners.map(c => c.dot(right))) - Math.min(...corners.map(c => c.dot(right)));

  let posed = false;
  function resize() {
    const w = el.clientWidth || 300, h = el.clientHeight || 200;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const vFov = (camera.fov * Math.PI) / 180;
    const needH = size.y * 1.04, needW = widthSeen * 1.04;
    const dist = Math.max(needH / 2 / Math.tan(vFov / 2), needW / 2 / (Math.tan(vFov / 2) * camera.aspect)) + 0.5;
    camera.position.copy(center).add(dir.clone().multiplyScalar(dist));
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    if (posed) renderer.render(scene, camera);
  }

  function renderAt(ms) {
    apply(solve(sample(M, ms)));
    posed = true;
    renderer.render(scene, camera);
  }
  resize();
  renderAt(opts.at ?? 0);
  const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
  ro?.observe(el);

  function dispose() {
    ro?.disconnect();
    disposables.forEach(d => d.dispose());
    renderer.dispose(); renderer.forceContextLoss?.();
  }
  return { renderAt, dispose, total };
}
