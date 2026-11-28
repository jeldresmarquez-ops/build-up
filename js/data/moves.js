// Exercise movements for the 3D avatar (metres, avatar faces +X, +Z = avatar's right side).
// Built on js/skeleton.js. Every pose of one exercise uses the same fields so blending is smooth.
// Form checked against ACE Exercise Library, NASM, Physitrack, Healthline, StrengthLog (see docs/uebungen-quellen.md).
const A = 0.07;                         // ankle joint height with the foot flat on the floor
const hang = { sw: [0.02, -0.565, 0.03] };
const both = x => [x, x];
// ankle height so that the toes just touch the floor for a given foot angle
const onToes = toe => +(0.19 * Math.sin((-toe * Math.PI) / 180) + 0.004).toFixed(3);
const FWD = [1, 0, 0];

// Mirror a pose left ↔ right (swap limbs, flip the world Z axis).
function mirror(p) {
  const fz = a => (a ? [a[0], a[1], -a[2]] : a);
  const limb = l => ({ ...l, ...(l.p ? { p: fz(l.p) } : {}), ...(l.pw ? { pw: fz(l.pw) } : {}), ...(l.dir ? { dir: fz(l.dir) } : {}) });
  return {
    ...p,
    pelvis: fz(p.pelvis),
    ...(p.yaw ? { yaw: -p.yaw } : {}), ...(p.roll ? { roll: -p.roll } : {}),
    ...(p.basis ? { basis: { u: fz(p.basis.u), f: fz(p.basis.f) } } : {}),
    ...(p.spine ? { spine: { ...p.spine, yaw: -(p.spine.yaw || 0), roll: -(p.spine.roll || 0) } } : {}),
    ...(p.headTurn ? { headTurn: { ...p.headTurn, yaw: -(p.headTurn.yaw || 0) } } : {}),
    hands: [limb(p.hands[1]), limb(p.hands[0])],
    feet: [limb(p.feet[1]), limb(p.feet[0])],
  };
}

// ---------- standing basics ----------
const STAND = {
  pelvis: [0, 0.945, 0], pitch: 0, spine: { pitch: 0, yaw: 0 }, headTurn: { pitch: 0, yaw: 0 },
  hands: both(hang),
  feet: [{ p: [0.0, A, 0.11], toe: -21, yaw: 6, pl: [1, 0, 0.2] }, { p: [0.0, A, -0.11], toe: -21, yaw: 6, pl: [1, 0, 0.2] }],
};

// ---------- 1. Squat (ACE) ----------
const squatUp = {
  ...STAND,
  hands: both({ sw: [0.04, -0.56, 0.03] }),
  feet: [{ p: [0.02, A, 0.16], toe: -21, yaw: 15, pl: [1, 0, 0.35] }, { p: [0.02, A, -0.16], toe: -21, yaw: 15, pl: [1, 0, 0.35] }],
};
const squatDown = {
  ...squatUp,
  pelvis: [-0.22, 0.56, 0], pitch: 38, spine: { pitch: -6, yaw: 0 }, headTurn: { pitch: -22, yaw: 0 },
  hands: both({ sw: [0.56, 0.02, 0.02] }),
};

// ---------- 2. Forward lunge (ACE) ----------
const lungeStand = { ...STAND, feet: [{ p: [0, A, 0.1], toe: -21, yaw: 4, pl: [1, 0, 0.2] }, { p: [0, A, -0.1], toe: -21, yaw: 4, pl: [1, 0, 0.2] }] };
const lungeStepR = {
  ...lungeStand, pelvis: [0.15, 0.93, 0],
  feet: [{ p: [0.38, 0.18, 0.11], toe: -10, yaw: 4, pl: [1, 0, 0.2] }, { p: [0, A, -0.1], toe: -21, yaw: 4, pl: [1, -0.4, 0.2] }],
};
const lungeDownR = {
  ...lungeStand, pelvis: [0.38, 0.54, 0],
  feet: [{ p: [0.75, A, 0.11], toe: -21, yaw: 4, pl: [1, 0, 0.2] }, { p: [-0.08, 0.16, -0.1], toe: -52, yaw: 4, pl: [0, -1, 0] }],
};

// ---------- 3. Calf raise (ACE) ----------
const calfDown = { ...STAND };
const calfUp = {
  ...STAND, pelvis: [0.068, 1.033, 0],
  feet: [{ p: [0.068, 0.158, 0.11], toe: -55, yaw: 6, pl: [1, 0, 0.2] }, { p: [0.068, 0.158, -0.11], toe: -55, yaw: 6, pl: [1, 0, 0.2] }],
};

// ---------- 4. Wall sit (Physitrack) ----------
const wallSit = {
  ...STAND, pelvis: [-0.25, 0.52, 0],
  hands: both({ p: null }), // replaced below (world targets on the thighs)
  feet: [{ p: [0.2, A, 0.15], toe: -21, yaw: 10, pl: [1, 0, 0.2] }, { p: [0.2, A, -0.15], toe: -21, yaw: 10, pl: [1, 0, 0.2] }],
};
wallSit.hands = [{ p: [0.06, 0.6, 0.17] }, { p: [0.06, 0.6, -0.17] }];
const wallSitB = { ...wallSit, pelvis: [-0.25, 0.515, 0], spine: { pitch: 2, yaw: 0 }, hands: [{ p: [0.06, 0.595, 0.17] }, { p: [0.06, 0.595, -0.17] }] };

// ---------- 5. Push-up (ACE) ----------
const elbowsBackOut = { pl: [-0.3, -1, 0.7] };      // chest frame: away from floor, toward feet, outward ≈ 45°
const pushUp = {
  pelvis: [-0.43, 0.44, 0], pitch: 68.5, heading: FWD, spine: { pitch: 0, yaw: 0 }, headTurn: { pitch: 0, yaw: 0 },
  hands: [{ p: [0.0, 0.03, 0.22], flat: true, ...elbowsBackOut }, { p: [0.0, 0.03, -0.22], flat: true, ...elbowsBackOut }],
  feet: [{ p: [-1.247, onToes(-64), 0.09], toe: -64, yaw: 0, pl: [1, 0, 0.1] }, { p: [-1.247, onToes(-64), -0.09], toe: -64, yaw: 0, pl: [1, 0, 0.1] }],
};
const pushDown = {
  ...pushUp, pelvis: [-0.36, 0.215, 0], pitch: 86,
  feet: [{ p: [-1.247, onToes(-72), 0.09], toe: -72, yaw: 0, pl: [1, 0, 0.1] }, { p: [-1.247, onToes(-72), -0.09], toe: -72, yaw: 0, pl: [1, 0, 0.1] }],
};

// ---------- 6. Incline push-up (NASM) – hands on a box ----------
const inclineUp = {
  ...pushUp, pelvis: [-0.334, 0.728, 0], pitch: 47.8,
  hands: [{ p: [0.0, 0.47, 0.24], flat: true, ...elbowsBackOut }, { p: [0.0, 0.47, -0.24], flat: true, ...elbowsBackOut }],
  feet: [{ p: [-0.993, onToes(-55), 0.09], toe: -55, yaw: 0, pl: [1, 0, 0.1] }, { p: [-0.993, onToes(-55), -0.09], toe: -55, yaw: 0, pl: [1, 0, 0.1] }],
};
const inclineDown = { ...inclineUp, pelvis: [-0.176, 0.482, 0], pitch: 66.7 };

// ---------- 7. Crunch (Healthline) / 8. Sit-up (StrengthLog) – lying on the back ----------
const crossArms = { s: [0.1, -0.12, -0.3], pl: [0.6, -0.2, 0.8] };   // hands across the chest, elbows out
const lieBack = {
  pelvis: [0, 0.11, 0], pitch: -90, heading: FWD, spine: { pitch: 0, yaw: 0, lumbar: 0.12 }, headTurn: { pitch: 0, yaw: 0 },
  hands: both(crossArms),
  feet: [{ p: [0.48, A, 0.12], toe: -21, yaw: 0, pl: [1, 0, 0.15] }, { p: [0.48, A, -0.12], toe: -21, yaw: 0, pl: [1, 0, 0.15] }],
};
const crunchUp = { ...lieBack, spine: { pitch: 32, yaw: 0, lumbar: 0.12 }, headTurn: { pitch: 12, yaw: 0 } };
const situpUp = { ...lieBack, pitch: -20, spine: { pitch: 14, yaw: 0, lumbar: 0.12 }, headTurn: { pitch: 6, yaw: 0 } };

// ---------- 9. Front plank (ACE) – on the forearms ----------
const elbowDown = { pl: [1, -0.2, 0.1] };   // chest frame: towards the floor
const plank = {
  pelvis: [-0.443, 0.285, 0], pitch: 80.1, heading: FWD, spine: { pitch: 0, yaw: 0 }, headTurn: { pitch: 0, yaw: 0 },
  hands: [{ p: [0.25, 0.035, 0.12], ...elbowDown }, { p: [0.25, 0.035, -0.12], ...elbowDown }],
  feet: [{ p: [-1.32, onToes(-68), 0.09], toe: -68, yaw: 0, pl: [1, 0, 0.1] }, { p: [-1.32, onToes(-68), -0.09], toe: -68, yaw: 0, pl: [1, 0, 0.1] }],
};
const plankB = { ...plank, pelvis: [-0.443, 0.29, 0] };

// ---------- 10. Side plank (ACE) – on the left forearm, body facing the camera ----------
const sideUp = {
  pelvis: [-0.437, 0.401, 0], basis: { u: [0.947, 0.321, 0], f: [0, 0, 1] }, spine: { pitch: 0, yaw: 0 }, headTurn: { pitch: 0, yaw: 0 },
  hands: [{ sw: [0, 0.56, 0], pl: [-1, 0, 0.3] }, { p: [0.06, 0.04, 0.26], pw: [0, -1, 0] }],
  feet: [{ p: [-1.27, 0.165, 0], dir: [0, 0, 1], toe: -10, pw: [0, 0, 1] }, { p: [-1.25, 0.075, 0], dir: [0, 0, 1], toe: -10, pw: [0, 0, 1] }],
};
const sideDown = { ...sideUp, pelvis: [-0.42, 0.22, 0], basis: { u: [0.804, 0.594, 0], f: [0, 0, 1] } };

// ---------- 11. Jumping jacks (NASM) ----------
const jjClosed = {
  ...STAND, hands: both({ sw: [0, -0.56, 0.04], pl: [-1, 0, 0.3] }),
  feet: [{ p: [0.01, A, 0.08], toe: -21, yaw: 5, pl: [1, 0, 0.2] }, { p: [0.01, A, -0.08], toe: -21, yaw: 5, pl: [1, 0, 0.2] }],
};
const jjAir = {
  ...jjClosed, pelvis: [0, 1.02, 0], hands: both({ sw: [0, -0.02, 0.56], pl: [-1, 0, 0.3] }),
  feet: [{ p: [0.01, 0.16, 0.2], toe: -35, yaw: 10, pl: [1, 0, 0.2] }, { p: [0.01, 0.16, -0.2], toe: -35, yaw: 10, pl: [1, 0, 0.2] }],
};
const jjOpen = {
  ...jjClosed, pelvis: [0, 0.91, 0], hands: both({ sw: [0.02, 0.55, 0.13], pl: [-1, 0, 0.3] }),
  feet: [{ p: [0.01, A, 0.36], toe: -21, yaw: 15, pl: [1, 0, 0.25] }, { p: [0.01, A, -0.36], toe: -21, yaw: 15, pl: [1, 0, 0.25] }],
};

// ---------- 12. Burpee (standard form) ----------
const bp = (pelvis, pitch, hands, feet, extra = {}) => ({ pelvis, pitch, heading: FWD, spine: { pitch: 0, yaw: 0 }, headTurn: { pitch: 0, yaw: 0 }, hands, feet, ...extra });
const bpHandsHang = [{ p: [0.02, 0.83, 0.22], pl: [-1, -0.15, 0.55] }, { p: [0.02, 0.83, -0.22], pl: [-1, -0.15, 0.55] }];
const bpHandsFloor = [{ p: [0.34, 0.03, 0.2], flat: true, pl: [-0.3, -1, 0.6] }, { p: [0.34, 0.03, -0.2], flat: true, pl: [-0.3, -1, 0.6] }];
// knees point forward when standing, towards the chest when the body is folded/horizontal
const bpFeet = (x, y, toe, pl = [1, 0, 0.2]) => [{ p: [x, y, 0.12], toe, yaw: 0, pl }, { p: [x, y, -0.12], toe, yaw: 0, pl }];
const CHEST = [0.2, 1, 0.2];
const burpeeStand = bp([0, 0.945, 0], 0, bpHandsHang, bpFeet(0, A, -21));
const burpeeCrouch = bp([-0.06, 0.45, 0], 75, bpHandsFloor, bpFeet(0, A, -21, CHEST), { headTurn: { pitch: -25, yaw: 0 } });
const burpeeKick = bp([-0.05, 0.47, 0], 76, bpHandsFloor, bpFeet(-0.6, 0.35, -50, CHEST));
const burpeePlank = bp([-0.09, 0.435, 0], 68.5, bpHandsFloor, bpFeet(-0.907, onToes(-64), -64, CHEST));
const burpeeBend = bp([-0.12, 0.74, 0], 48, [{ p: [0.3, 0.42, 0.21], pl: [-0.6, -1, 0.6] }, { p: [0.3, 0.42, -0.21], pl: [-0.6, -1, 0.6] }], bpFeet(0, A, -21));
const burpeeReach = bp([0, 1.0, 0], 0, [{ p: [0.5, 1.6, 0.18], pl: [-0.5, -1, 0.5] }, { p: [0.5, 1.6, -0.18], pl: [-0.5, -1, 0.5] }], bpFeet(0, onToes(-35), -35));
const burpeeJump = bp([0, 1.12, 0], 0, [{ p: [0.08, 2.1, 0.15], pl: [-1, 0, 0.5] }, { p: [0.08, 2.1, -0.15], pl: [-1, 0, 0.5] }], bpFeet(0, 0.24, -45));

// ---------- 13. Mountain climber (ACE / Healthline) ----------
const mcHands = [{ p: [0.0, 0.03, 0.2], flat: true, ...elbowsBackOut }, { p: [0.0, 0.03, -0.2], flat: true, ...elbowsBackOut }];
const mcA = {
  pelvis: [-0.43, 0.52, 0], pitch: 82, heading: FWD, spine: { pitch: 0, yaw: 0 }, headTurn: { pitch: 0, yaw: 0 }, hands: mcHands,
  feet: [{ p: [-0.45, onToes(-50), 0.12], toe: -50, yaw: 0, pl: [0.35, 1, 0.1] }, { p: [-1.25, onToes(-70), -0.09], toe: -70, yaw: 0, pl: [0.35, 1, 0.1] }],
};
const mcB = mirror(mcA);

// ---------- 14. Glute bridge (ACE) ----------
const bridgeDown = {
  pelvis: [0, 0.11, 0], basis: { u: [-1, 0, 0], f: [0, 1, 0] }, heading: FWD, spine: { pitch: 0, yaw: 0 }, headTurn: { pitch: 0, yaw: 0 },
  hands: [{ p: [-0.04, 0.03, 0.3], flat: true, hd: [1, 0, 0], pw: [0, 1, 0] }, { p: [-0.04, 0.03, -0.3], flat: true, hd: [1, 0, 0], pw: [0, 1, 0] }],
  feet: [{ p: [0.47, A, 0.13], toe: -21, yaw: 0, pl: [1, 0, 0.15] }, { p: [0.47, A, -0.13], toe: -21, yaw: 0, pl: [1, 0, 0.15] }],
};
const bridgeUp = { ...bridgeDown, pelvis: [-0.02, 0.33, 0], basis: { u: [-0.914, -0.406, 0], f: [-0.406, 0.914, 0] }, headTurn: { pitch: 24, yaw: 0 } };

// ---------- 15. Superman (ACE) – prone, head stays in line ----------
const supDown = {
  pelvis: [0, 0.11, 0], pitch: 90, heading: [-1, 0, 0], spine: { pitch: 0, yaw: 0 }, headTurn: { pitch: 0, yaw: 0 },
  hands: [{ p: [1.0, 0.07, 0.14], pl: [0, 1, 0.3] }, { p: [1.0, 0.07, -0.14], pl: [0, 1, 0.3] }],
  feet: [{ p: [-0.885, 0.08, 0.1], toe: -5, yaw: 0, pl: [1, 0, 0.1] }, { p: [-0.885, 0.08, -0.1], toe: -5, yaw: 0, pl: [1, 0, 0.1] }],
};
const supUp = {
  ...supDown, spine: { pitch: -6, yaw: 0 },
  hands: [{ p: [0.99, 0.19, 0.14], pl: [0, 1, 0.3] }, { p: [0.99, 0.19, -0.14], pl: [0, 1, 0.3] }],
  feet: [{ p: [-0.88, 0.19, 0.1], toe: -5, yaw: 0, pl: [1, 0, 0.1] }, { p: [-0.88, 0.19, -0.1], toe: -5, yaw: 0, pl: [1, 0, 0.1] }],
};

// ---------- 16. High knees (ACE: run in place, knees to hip height, pump arms) ----------
const hkA = {
  ...STAND, pelvis: [0, 0.93, 0], headTurn: { pitch: 0, yaw: 0 },
  hands: [{ sw: [-0.22, -0.42, 0.04], pl: [-1, -0.3, 0.3] }, { sw: [0.3, -0.22, 0.02], pl: [-1, -0.3, 0.3] }],
  feet: [{ p: [0.3, 0.52, 0.1], toe: -40, yaw: 0, pl: [1, 0, 0.1] }, { p: [0.0, onToes(-40), -0.1], toe: -40, yaw: 0, pl: [1, 0, 0.1] }],
};
const hkB = mirror(hkA);

// ---------- 17. Skater jumps (Physitrack lateral bounds) ----------
const skR = {
  pelvis: [0, 0.8, 0.42], pitch: 28, spine: { pitch: 0, yaw: 0 }, headTurn: { pitch: -15, yaw: 0 },
  hands: [{ sw: [-0.25, -0.4, 0.12], pl: [-1, -0.2, 0.4] }, { sw: [0.3, -0.3, -0.1], pl: [-1, -0.2, 0.4] }],
  feet: [{ p: [0.03, A, 0.5], toe: -21, yaw: 10, pl: [1, 0, 0.15] }, { p: [-0.3, Math.max(0.16, onToes(-40)), 0.3], toe: -40, yaw: 0, pl: [1, 0, -0.1] }],
};
const skMid = {
  ...skR, pelvis: [0, 0.95, 0], pitch: 15, headTurn: { pitch: -8, yaw: 0 },
  hands: both({ sw: [0.05, -0.5, 0.1], pl: [-1, -0.2, 0.4] }),
  feet: [{ p: [0, 0.2, 0.12], toe: -30, yaw: 5, pl: [1, 0, 0.15] }, { p: [0, 0.2, -0.12], toe: -30, yaw: 5, pl: [1, 0, -0.1] }],
};
const skL = mirror(skR);

// ---------- 18. Standing torso twist (Physitrack; arms-forward variant as in the app) ----------
const twist = yaw => ({
  ...STAND, pelvis: [0, 0.93, 0], spine: { pitch: 0, yaw }, headTurn: { pitch: 0, yaw: yaw * 0.25 },
  hands: both({ s: [0.55, 0.0, -0.08], pl: [-0.2, -1, 0.2] }),
  feet: [{ p: [0.02, A, 0.12], toe: -21, yaw: 8, pl: [1, 0, 0.2] }, { p: [0.02, A, -0.12], toe: -21, yaw: 8, pl: [1, 0, 0.2] }],
});

// ---------- registry ----------
const k = (pose, ms) => ({ pose, ms });
export const MOVES = {
  squat: { cam: { az: 28, el: 10 }, hl: ['quads', 'glutes', 'hamstrings'], poses: { up: squatUp, down: squatDown }, keys: [k('up', 500), k('up', 1200), k('down', 300), k('down', 1000)] },
  lunge: {
    cam: { az: 24, el: 10 }, hl: ['quads', 'glutes', 'hamstrings'],
    poses: { stand: lungeStand, stepR: lungeStepR, downR: lungeDownR, stepL: mirror(lungeStepR), downL: mirror(lungeDownR) },
    keys: [k('stand', 400), k('stand', 450), k('stepR', 350), k('downR', 400), k('downR', 450), k('stepR', 400), k('stand', 400), k('stand', 450), k('stepL', 350), k('downL', 400), k('downL', 450), k('stepL', 400)],
  },
  'calf-raise': { cam: { az: 30, el: 6 }, hl: ['calves'], poses: { down: calfDown, up: calfUp }, keys: [k('down', 500), k('down', 700), k('up', 600), k('up', 900)] },
  'wall-sit': { cam: { az: 34, el: 8 }, handContact: true, hl: ['quads', 'glutes'], props: [{ type: 'wall', x: -0.37 }], poses: { a: wallSit, b: wallSitB }, keys: [k('a', 1400), k('b', 1400)] },
  pushup: { cam: { az: 30, el: 14 }, hl: ['chest', 'triceps', 'shoulders'], poses: { up: pushUp, down: pushDown }, keys: [k('up', 400), k('up', 900), k('down', 200), k('down', 800)] },
  'incline-pushup': {
    cam: { az: 32, el: 14 }, hl: ['chest', 'triceps', 'shoulders'], props: [{ type: 'box', x0: -0.1, x1: 0.42, h: 0.45, d: 0.8 }],
    poses: { up: inclineUp, down: inclineDown }, keys: [k('up', 400), k('up', 900), k('down', 200), k('down', 800)],
  },
  crunch: { cam: { az: 22, el: 20 }, hl: ['abs'], poses: { down: lieBack, up: crunchUp }, keys: [k('down', 400), k('down', 700), k('up', 300), k('up', 800)] },
  situp: { cam: { az: 22, el: 18 }, hl: ['abs', 'hipflex'], poses: { down: lieBack, up: situpUp }, keys: [k('down', 400), k('down', 1000), k('up', 300), k('up', 1000)] },
  plank: { cam: { az: 30, el: 14 }, hl: ['abs', 'shoulders', 'glutes'], poses: { a: plank, b: plankB }, keys: [k('a', 1600), k('b', 1600)] },
  'side-plank': { cam: { az: 8, el: 14 }, hl: ['obliques', 'shoulders', 'glutes'], poses: { down: sideDown, up: sideUp }, keys: [k('down', 400), k('down', 900), k('up', 1800), k('up', 900)] },
  'jumping-jack': {
    cam: { az: 72, el: 8 }, hl: ['shoulders', 'calves'], fast: true,
    poses: { closed: jjClosed, air: jjAir, open: jjOpen }, keys: [k('closed', 180), k('air', 180), k('open', 100), k('open', 180), k('air', 180), k('closed', 100)],
  },
  burpee: {
    cam: { az: 30, el: 12 }, hl: ['quads', 'chest', 'abs', 'shoulders'], fast: true,
    poses: { stand: burpeeStand, bend: burpeeBend, crouch: burpeeCrouch, kick: burpeeKick, plank: burpeePlank, reach: burpeeReach, jump: burpeeJump },
    keys: [k('stand', 220), k('bend', 220), k('crouch', 220), k('kick', 200), k('plank', 300), k('plank', 220), k('kick', 200), k('crouch', 220), k('bend', 300), k('reach', 260), k('jump', 260), k('reach', 260), k('stand', 220)],
  },
  'mountain-climber': { cam: { az: 30, el: 14 }, hl: ['abs', 'shoulders', 'hipflex'], fast: true, poses: { a: mcA, b: mcB }, keys: [k('a', 160), k('a', 280), k('b', 160), k('b', 280)] },
  'glute-bridge': { cam: { az: 22, el: 16 }, hl: ['glutes', 'hamstrings'], poses: { down: bridgeDown, up: bridgeUp }, keys: [k('down', 400), k('down', 800), k('up', 600), k('up', 900)] },
  superman: { cam: { az: 28, el: 16 }, hl: ['back', 'glutes'], poses: { down: supDown, up: supUp }, keys: [k('down', 400), k('down', 700), k('up', 700), k('up', 900)] },
  'high-knees': { cam: { az: 30, el: 8 }, hl: ['quads', 'hipflex', 'calves'], fast: true, poses: { a: hkA, b: hkB }, keys: [k('a', 110), k('a', 230), k('b', 110), k('b', 230)] },
  'skater-jump': {
    cam: { az: 70, el: 8 }, hl: ['glutes', 'quads', 'calves'], fast: true,
    poses: { r: skR, mid: skMid, l: skL }, keys: [k('r', 350), k('r', 220), k('mid', 220), k('l', 350), k('l', 220), k('mid', 220)],
  },
  'standing-twist': {
    cam: { az: 72, el: 10 }, hl: ['abs', 'obliques', 'shoulders'],
    poses: { left: twist(45), right: twist(-45) }, keys: [k('left', 250), k('left', 1100), k('right', 250), k('right', 1100)],
  },
};
