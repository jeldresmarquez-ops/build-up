// Training equipment the user can own. `net` = ImageNet classes (MobileNet) that point to this item,
// so a photo can suggest it. Items without `net` can't be recognised reliably and are ticked by hand.
import { L } from '../i18n.js';

export const GEAR = [
  { id: 'dumbbells', icon: 'workout', emoji: '🏋️', name: L('Dumbbells', 'Kurzhanteln'), net: [543], weight: true },
  { id: 'kettlebell', icon: 'kettlebell', emoji: '🔔', name: L('Kettlebell', 'Kettlebell'), net: [], weight: true },
  { id: 'barbell', icon: 'barbell', emoji: '🏋️‍♂️', name: L('Barbell', 'Langhantel'), net: [422], weight: true },
  { id: 'band', icon: 'band', emoji: '🎗️', name: L('Resistance band', 'Widerstands­band'), net: [] },
  { id: 'pullup', icon: 'pullup', emoji: '🪜', name: L('Pull-up bar', 'Klimmzug­stange'), net: [602, 702] },
  { id: 'chair', icon: 'chair', emoji: '🪑', name: L('Chair / bench', 'Stuhl / Bank'), net: [559, 765, 703] },
  { id: 'cones', icon: 'cones', emoji: '🔺', name: L('Cones', 'Hütchen'), net: [] },
  { id: 'ball', icon: 'ball', emoji: '⚽', name: L('Ball', 'Ball'), net: [805, 430, 890, 768, 852] },
  { id: 'rope', icon: 'rope', emoji: '🪢', name: L('Skipping rope', 'Springseil'), net: [] },
  { id: 'mat', icon: 'mat', emoji: '🧘', name: L('Exercise mat', 'Matte'), net: [539, 741] },
];
export const GEAR_BY_ID = Object.fromEntries(GEAR.map(g => [g.id, g]));
