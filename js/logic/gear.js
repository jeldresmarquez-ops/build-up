// Your equipment → which exercises you can do, a workout built from it, and upgrades for normal plans.
import { db, save } from '../store.js';
import { EX, EXERCISES } from '../data/exercises.js';

export const G = () => db.equipment;
export const has = id => G().items.includes(id);
export const canDo = exId => { const e = EX[exId]; return !!e && (!e.gear || e.gear.some(has)); };
// exercises that only work because of your equipment
export const gearExercises = () => EXERCISES.filter(e => e.gear && e.gear.some(has));
export const hasUsefulGear = () => gearExercises().length > 0;
export const usesGearInPlans = () => G().usePlans !== false && hasUsefulGear();

export function setItems(ids) {
  G().items = [...new Set(ids)];
  save();
}

// Normal workouts: swap a bodyweight exercise for an equipment exercise (first option you own wins).
const SWAP = {
  full: { squat: ['goblet-squat'], superman: ['db-row', 'band-row', 'pullup'], 'jumping-jack': ['jump-rope'] },
  upper: { 'incline-pushup': ['db-press', 'chair-dip'], superman: ['pullup', 'db-row', 'band-row'], 'mountain-climber': ['db-curl', 'band-pull-apart'], plank: ['chair-dip', 'db-kickback'] },
  lower: { squat: ['goblet-squat'], 'calf-raise': ['step-up'], 'wall-sit': ['kb-swing'] },
  football: { 'high-knees': ['jump-rope', 'ball-toe-taps'], 'skater-jump': ['cone-shuffle'], 'calf-raise': ['ball-toe-taps', 'jump-rope'] },
  general: { 'jumping-jack': ['jump-rope'], 'high-knees': ['ball-toe-taps'], 'glute-bridge': ['kb-swing'] },
};

export function upgradePool(catId, pool, level) {
  const map = SWAP[catId];
  if (!map || !usesGearInPlans()) return { pool, swapped: [] };
  const used = new Set(pool);
  const swapped = [];
  const out = pool.map(id => {
    const pick = (map[id] || []).find(x => canDo(x) && !used.has(x) && !(level === 'beginner' && EX[x].difficulty >= 3));
    if (!pick) return id;
    used.add(pick); swapped.push([id, pick]);
    return pick;
  });
  return { pool: out, swapped };
}

// "With my equipment" workout: one slot per movement, equipment first, bodyweight as fallback.
const SLOTS = [
  ['jump-rope', 'ball-toe-taps', 'jumping-jack'],
  ['goblet-squat', 'step-up', 'squat'],
  ['db-press', 'chair-dip', 'pushup'],
  ['pullup', 'db-row', 'band-row', 'superman'],
  ['kb-swing', 'lunge'],
  ['db-curl', 'db-kickback', 'band-pull-apart', null],
  ['cone-shuffle', null],
  ['plank'],
];
export function gearPool(level) {
  const out = [];
  for (const slot of SLOTS) {
    const pick = slot.find(x => x === null || (canDo(x) && !out.includes(x) && !(level === 'beginner' && EX[x].difficulty >= 3)));
    if (pick) out.push(pick);
  }
  return out;
}
