// Automated check of all exercise animations (run: node scripts/audit-moves.mjs).
// Samples every exercise at 60 fps and checks bone lengths, contacts, floor, joint angles,
// frame-to-frame jumps, loop continuity and obvious self-intersections.
import { BONE, solve, sample, duration, v } from '../js/skeleton.js';
import { MOVES } from '../js/data/moves.js';

const FPS = 60;
const near = (a, b) => Math.abs(a - b) < 1e-6;
const angleAt = (a, j, b) => {
  const x = v.norm(v.sub(a, j)), y = v.norm(v.sub(b, j));
  return (Math.acos(Math.max(-1, Math.min(1, v.dot(x, y)))) * 180) / Math.PI;
};
// distance from point p to segment ab
const segDist = (p, a, b) => {
  const ab = v.sub(b, a), t = Math.max(0, Math.min(1, v.dot(v.sub(p, a), ab) / v.dot(ab, ab)));
  return v.dist(p, v.add(a, v.mul(ab, t)));
};
function points(s) {
  return [
    ['head', s.head, 0.11], ['neckBase', s.neckBase, 0.06], ['waist', s.waist, 0.1], ['pelvis', s.pelvis, 0.105],
    ...s.arms.flatMap((a, i) => [[`shoulder${i}`, a.shoulder, 0.05], [`elbow${i}`, a.elbow, 0.035], [`wrist${i}`, a.wrist, 0.02], [`hand${i}`, a.hand, 0.015]]),
    ...s.legs.flatMap((l, i) => [[`hip${i}`, l.hip, 0.08], [`knee${i}`, l.knee, 0.05], [`ankle${i}`, l.ankle, 0.035], [`toe${i}`, l.toe, 0.0], [`heel${i}`, l.heel, 0.0]]),
  ];
}

let failures = 0;
const report = [];
for (const [id, M] of Object.entries(MOVES)) {
  const total = duration(M);
  const issues = new Set();
  let maxBone = 0, maxMiss = 0, minFloor = 9, maxStep = 0, maxKnee = 0, maxElbow = 0, prev = null;
  const stepLimit = M.fast ? 0.13 : 0.06;
  const wallX = (M.props || []).find(p => p.type === 'wall')?.x;
  for (let f = 0; f <= Math.ceil((total / 1000) * FPS); f++) {
    const s = solve(sample(M, (f * 1000) / FPS));
    // 1) bone lengths
    s.arms.forEach(a => { maxBone = Math.max(maxBone, Math.abs(v.dist(a.shoulder, a.elbow) - BONE.upper), Math.abs(v.dist(a.elbow, a.wrist) - BONE.fore)); });
    s.legs.forEach(l => { maxBone = Math.max(maxBone, Math.abs(v.dist(l.hip, l.knee) - BONE.thigh), Math.abs(v.dist(l.knee, l.ankle) - BONE.shin), Math.abs(v.dist(l.ankle, l.toe) - BONE.foot)); });
    maxBone = Math.max(maxBone, Math.abs(v.dist(s.pelvis, s.waist) - BONE.waist), Math.abs(v.dist(s.waist, s.neckBase) - BONE.chest));
    // 2) contacts
    // only real contacts count (hands/feet on the floor or on the box, hands on the thighs);
    // a hand stretched towards a point in the air is just a straight arm
    const contact = t => t[1] < 0.1 || (M.props || []).some(p => p.type === 'box' && Math.abs(t[1] - p.h) < 0.06);
    s.arms.forEach(x => { if (contact(x.target) || M.handContact) maxMiss = Math.max(maxMiss, x.miss); });
    s.legs.forEach(x => { if (x.target[1] < 0.2) maxMiss = Math.max(maxMiss, x.miss); });
    // 3) floor
    for (const [name, p, r] of points(s)) {
      const clearance = p[1] - r;
      if (clearance < minFloor) minFloor = clearance;
      if (clearance < -0.015) issues.add(`below floor: ${name} ${(clearance * 100).toFixed(1)} cm`);
    }
    if (wallX !== undefined && s.pelvis[0] - 0.1 < wallX - 0.01) issues.add('pelvis inside wall');
    // 4) joint angles (flexion 0° = straight)
    s.legs.forEach((l, i) => {
      const flex = 180 - angleAt(l.hip, l.knee, l.ankle);
      maxKnee = Math.max(maxKnee, flex);
      if (flex > 155) issues.add(`knee${i} over-bent ${flex.toFixed(0)}°`);
      if (flex > 15) {
        const mid = v.lerp(l.hip, l.ankle, 0.5), bend = v.norm(v.sub(l.knee, mid));
        if (v.dot(bend, s.P.f) < -0.35 && v.dot(bend, s.P.u) < 0.5) issues.add(`knee${i} bends backwards`);
      }
    });
    s.arms.forEach((a, i) => {
      const flex = 180 - angleAt(a.shoulder, a.elbow, a.wrist);
      maxElbow = Math.max(maxElbow, flex);
      if (flex > 155) issues.add(`elbow${i} over-bent ${flex.toFixed(0)}°`);
    });
    // 7) self-intersection: hands/knees through the trunk
    s.arms.forEach((a, i) => { if (segDist(a.wrist, s.pelvis, s.neckBase) < 0.075) issues.add(`hand${i} inside trunk`); });
    s.legs.forEach((l, i) => { if (segDist(l.knee, s.waist, s.neckBase) < 0.1) issues.add(`knee${i} inside chest`); });
    // 5) jumps between frames
    const pts = points(s).map(x => x[1]);
    if (prev) pts.forEach((p, n) => { maxStep = Math.max(maxStep, v.dist(p, prev[n])); });
    prev = pts;
  }
  // 6) loop continuity: last frame of the cycle vs first frame
  const a = points(solve(sample(M, 0))).map(x => x[1]), b = points(solve(sample(M, total - 1))).map(x => x[1]);
  const loopGap = Math.max(...a.map((p, n) => v.dist(p, b[n])));
  if (maxBone > 1e-6) issues.add(`bone length changes ${(maxBone * 1000).toFixed(2)} mm`);
  if (maxMiss > 0.01) issues.add(`contact missed by ${(maxMiss * 100).toFixed(1)} cm`);
  if (maxStep > stepLimit) issues.add(`jump ${(maxStep * 100).toFixed(1)} cm/frame`);
  if (loopGap > stepLimit) issues.add(`loop gap ${(loopGap * 100).toFixed(1)} cm`);
  if (issues.size) failures++;
  report.push(`${issues.size ? 'FAIL' : 'ok  '} ${id.padEnd(17)} bones±${(maxBone * 1000).toFixed(3)}mm  contact≤${(maxMiss * 100).toFixed(1)}cm  floor≥${(minFloor * 100).toFixed(1)}cm  step≤${(maxStep * 100).toFixed(1)}cm  knee≤${maxKnee.toFixed(0)}°  elbow≤${maxElbow.toFixed(0)}°${issues.size ? '\n       → ' + [...issues].slice(0, 6).join(' | ') : ''}`);
}
console.log(report.join('\n'));
console.log(failures ? `\n${failures} exercise(s) with problems` : '\nAll exercises passed.');
process.exitCode = failures ? 1 : 0;
