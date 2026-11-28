// BUILD UP skeleton: one consistent 3D skeleton with fixed bone lengths.
// Pure math (no three.js), so it can be tested automatically.
//
// World: metres, Y up, the avatar faces +X when standing, +Z is the avatar's RIGHT side.
// Side index 0 = right, 1 = left.
//
// A pose spec describes the pelvis (position + orientation), how the chest and head are turned
// relative to it, and where hands/feet should be. Arms and legs are solved with two-bone IK
// with a pole direction (elbows/knees always bend the anatomical way). Bone lengths never change.

export const BONE = {
  waist: 0.2, chest: 0.3,           // pelvis → waist → neck base
  neck: 0.1, head: 0.11,            // neck base → neck top → head centre
  shoulderW: 0.19, shoulderDrop: 0.05, hipW: 0.095,
  upper: 0.3, fore: 0.27, hand: 0.08,
  thigh: 0.45, shin: 0.44, foot: 0.19, footFlat: -21,
};

// ---------- vector helpers ----------
export const v = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
const rad = d => (d * Math.PI) / 180;

// Rotate vector p around unit axis k by angle a (Rodrigues).
function rot(p, k, a) {
  const c = Math.cos(a), s = Math.sin(a);
  const kxp = v.cross(k, p), kdp = v.dot(k, p);
  return [p[0] * c + kxp[0] * s + k[0] * kdp * (1 - c), p[1] * c + kxp[1] * s + k[1] * kdp * (1 - c), p[2] * c + kxp[2] * s + k[2] * kdp * (1 - c)];
}

// A frame = { f: forward, u: up, r: right } (orthonormal, r = f × u).
function frameFromAngles(yaw = 0, pitch = 0, roll = 0) {
  let f = [1, 0, 0], u = [0, 1, 0], r = [0, 0, 1];
  // roll around forward, then pitch around right (positive = lean forward), then yaw around world up
  if (roll) { u = rot(u, f, rad(roll)); r = rot(r, f, rad(roll)); }
  if (pitch) { u = rot(u, r, -rad(pitch)); f = rot(f, r, -rad(pitch)); }
  if (yaw) { f = rot(f, [0, 1, 0], rad(yaw)); u = rot(u, [0, 1, 0], rad(yaw)); r = rot(r, [0, 1, 0], rad(yaw)); }
  return { f, u, r };
}
function frameFromVectors(u, f) {
  u = v.norm(u);
  f = v.norm(v.sub(f, v.mul(u, v.dot(f, u))));
  return { f, u, r: v.cross(f, u) };
}
// Turn a frame by local angles (pitch: lean forward, yaw: turn left/right, roll: side bend).
function turn(F, pitch = 0, yaw = 0, roll = 0) {
  let { f, u, r } = F;
  if (yaw) { f = rot(f, u, rad(yaw)); r = rot(r, u, rad(yaw)); }
  if (pitch) { u = rot(u, r, -rad(pitch)); f = rot(f, r, -rad(pitch)); }
  if (roll) { u = rot(u, f, rad(roll)); r = rot(r, f, rad(roll)); }
  return { f, u, r };
}
const local = (F, o) => v.add(v.add(v.mul(F.f, o[0]), v.mul(F.u, o[1])), v.mul(F.r, o[2]));

// Two-bone IK. Returns joint, end, and how far the end misses the target.
export function ik(S, T, a, b, pole) {
  const toT = v.sub(T, S);
  const dRaw = v.len(toT);
  const d = Math.min(Math.max(dRaw, Math.abs(a - b) + 1e-4), a + b - 1e-4);
  const dir = v.norm(toT);
  let bend = v.sub(pole, v.mul(dir, v.dot(pole, dir)));
  if (v.len(bend) < 1e-6) bend = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  bend = v.norm(bend);
  const cosA = (a * a + d * d - b * b) / (2 * a * d);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const joint = v.add(S, v.add(v.mul(dir, a * cosA), v.mul(bend, a * sinA)));
  const end = v.add(S, v.mul(dir, d));
  return { joint, end, miss: Math.max(0, dRaw - d) };
}

// ---------- solve a pose ----------
export function solve(p) {
  const P = p.basis ? frameFromVectors(p.basis.u, p.basis.f) : frameFromAngles(p.yaw, p.pitch, p.roll);
  const sp = p.spine || {};
  const lum = sp.lumbar ?? 0.4;                                                          // share of the bend in the low back
  const W = turn(P, (sp.pitch || 0) * lum, (sp.yaw || 0) * lum, (sp.roll || 0) * lum);   // lumbar part
  const C = turn(P, sp.pitch || 0, sp.yaw || 0, sp.roll || 0);                          // chest frame
  const hd = p.headTurn || {};
  const H = turn(C, hd.pitch || 0, hd.yaw || 0, 0);

  const pelvis = p.pelvis;
  const waist = v.add(pelvis, v.mul(W.u, BONE.waist));
  const neckBase = v.add(waist, v.mul(C.u, BONE.chest));
  const neckTop = v.add(neckBase, v.mul(H.u, BONE.neck));
  const head = v.add(neckTop, v.add(v.mul(H.u, BONE.head), v.mul(H.f, 0.015)));

  const side = i => (i === 0 ? 1 : -1);
  const shoulders = [0, 1].map(i => v.add(neckBase, local(C, [0, -BONE.shoulderDrop, side(i) * BONE.shoulderW])));
  const hips = [0, 1].map(i => v.add(pelvis, local(P, [0, 0, side(i) * BONE.hipW])));

  // horizontal heading of the body (used for feet and world-relative hand offsets)
  // Horizontal heading of the body. Floor exercises set it explicitly (no guessing → no flips).
  let heading = p.heading ? [p.heading[0], 0, p.heading[2]] : [P.f[0], 0, P.f[2]];
  if (v.len(heading) < 0.3) heading = [-P.u[0], 0, -P.u[2]];
  heading = v.norm(heading);
  const Hw = { f: heading, u: [0, 1, 0], r: v.cross(heading, [0, 1, 0]) };

  const arms = [0, 1].map(i => {
    const h = (p.hands || [])[i] || {};
    const S = shoulders[i];
    let T;
    if (h.p) T = h.p;
    else if (h.s) T = v.add(S, local(C, [h.s[0], h.s[1], side(i) * h.s[2]]));
    else if (h.sw) T = v.add(S, local(Hw, [h.sw[0], h.sw[1], side(i) * h.sw[2]]));
    else T = v.add(S, local(C, [0.02, -0.565, side(i) * 0.03]));
    const pole = h.pw ? h.pw : local(C, h.pl ? [h.pl[0], h.pl[1], side(i) * h.pl[2]] : [-1, -0.15, side(i) * 0.55]);
    const r = ik(S, T, BONE.upper, BONE.fore, pole);
    // palm flat on the floor/box: hand points forward horizontally, otherwise it continues the forearm
    const dirF = h.flat ? (h.hd ? v.norm(h.hd) : heading) : v.norm(v.sub(r.end, r.joint));
    const handEnd = v.add(r.end, v.mul(dirF, BONE.hand));
    return { shoulder: S, elbow: r.joint, wrist: r.end, hand: handEnd, handDir: dirF, target: T, miss: r.miss, pole: v.norm(pole), flat: !!h.flat };
  });

  const legs = [0, 1].map(i => {
    const ft = (p.feet || [])[i] || {};
    const S = hips[i];
    const T = ft.p || v.add(S, [0, -0.88, 0]);
    const pole = ft.pw ? ft.pw : local(P, ft.pl ? [ft.pl[0], ft.pl[1], side(i) * ft.pl[2]] : [1, 0, side(i) * 0.2]);
    const r = ik(S, T, BONE.thigh, BONE.shin, pole);
    // foot: heading turned by yaw (outward positive), pitched by toe angle
    const yaw = (ft.yaw ?? 0) * side(i);
    let fd = rot(Hw.f, [0, 1, 0], -rad(yaw));
    if (ft.dir) fd = v.norm(ft.dir);
    const fr = v.norm(v.cross(fd, [0, 1, 0]));
    const pitch = ft.toe ?? BONE.footFlat;
    const toeDir = rot(fd, fr, rad(pitch));
    const toe = v.add(r.end, v.mul(toeDir, BONE.foot));
    const heel = v.add(r.end, v.add(v.mul(toeDir, -0.06), v.mul(rot([0, -1, 0], fr, rad(pitch - BONE.footFlat)), 0.05)));
    return { hip: S, knee: r.joint, ankle: r.end, toe, heel, toeDir, fd, target: T, miss: r.miss, pole: v.norm(pole) };
  });

  return { P, W, C, H, pelvis, waist, neckBase, neckTop, head, shoulders, hips, arms, legs };
}

// ---------- animation ----------
const ease = t => t * t * (3 - 2 * t);
function mixAny(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => mixAny(x, b[i], t));
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const o = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      o[k] = k in a && k in b ? mixAny(a[k], b[k], t) : (k in a ? a[k] : b[k]);
    }
    return o;
  }
  return t < 0.5 ? a : b;
}

// keys: [{ pose, ms }] – blend from this pose to the next over ms; loops.
// Body angles are blended as numbers; hand/foot targets, bending directions and foot directions
// are blended in WORLD space (solved per key pose), so limbs never flip or teleport.
const solved = new WeakMap();
const solveCached = p => { if (!solved.has(p)) solved.set(p, solve(p)); return solved.get(p); };
export function sample(move, timeMs) {
  const keys = move.keys;
  const total = keys.reduce((s, k) => s + k.ms, 0);
  let t = ((timeMs % total) + total) % total, i = 0;
  while (i < keys.length - 1 && t >= keys[i].ms) { t -= keys[i].ms; i++; }
  const a = move.poses[keys[i].pose], b = move.poses[keys[(i + 1) % keys.length].pose];
  const k = ease(keys[i].ms ? t / keys[i].ms : 1);
  const mix = mixAny(a, b, k);
  const sa = solveCached(a), sb = solveCached(b);
  const blendDir = (x, y) => v.norm(v.lerp(x, y, k));
  mix.hands = [0, 1].map(n => ({
    p: v.lerp(sa.arms[n].target, sb.arms[n].target, k),
    pw: blendDir(sa.arms[n].pole, sb.arms[n].pole),
    flat: k < 0.5 ? sa.arms[n].flat : sb.arms[n].flat,
    hd: blendDir(sa.arms[n].handDir, sb.arms[n].handDir),
  }));
  mix.feet = [0, 1].map(n => ({
    p: v.lerp(sa.legs[n].target, sb.legs[n].target, k),
    pw: blendDir(sa.legs[n].pole, sb.legs[n].pole),
    dir: blendDir(sa.legs[n].fd, sb.legs[n].fd),
    toe: (a.feet[n].toe ?? BONE.footFlat) + ((b.feet[n].toe ?? BONE.footFlat) - (a.feet[n].toe ?? BONE.footFlat)) * k,
  }));
  return mix;
}
export const duration = move => move.keys.reduce((s, k) => s + k.ms, 0);
