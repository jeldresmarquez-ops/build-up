// Training equipment the user can own. `net` = ImageNet classes (MobileNet) that point to this item,
// so a photo can suggest it. Items without `net` can't be recognised reliably and are ticked by hand.
import { L } from '../i18n.js';

export const GEAR = [
  { id: 'dumbbells', emoji: '🏋️', name: L('Dumbbells', 'Kurzhanteln'), net: [543], weight: true },
  { id: 'kettlebell', emoji: '🔔', name: L('Kettlebell', 'Kettlebell'), net: [], weight: true },
  { id: 'barbell', emoji: '🏋️‍♂️', name: L('Barbell', 'Langhantel'), net: [422], weight: true },
  { id: 'band', emoji: '🎗️', name: L('Resistance band', 'Widerstands­band'), net: [] },
  { id: 'pullup', emoji: '🪜', name: L('Pull-up bar', 'Klimmzug­stange'), net: [602, 702] },
  { id: 'chair', emoji: '🪑', name: L('Chair / bench', 'Stuhl / Bank'), net: [559, 765, 703] },
  { id: 'cones', emoji: '🔺', name: L('Cones', 'Hütchen'), net: [] },
  { id: 'ball', emoji: '⚽', name: L('Ball', 'Ball'), net: [805, 430, 890, 768, 852] },
  { id: 'rope', emoji: '🪢', name: L('Skipping rope', 'Springseil'), net: [] },
  { id: 'mat', emoji: '🧘', name: L('Exercise mat', 'Matte'), net: [539, 741] },
];
export const GEAR_BY_ID = Object.fromEntries(GEAR.map(g => [g.id, g]));
