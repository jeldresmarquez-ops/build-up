// Original exercise demonstrations embedded from YouTube (not copied – played from YouTube itself).
// s / e = start and end second of the exercise in the video; the player loops this part.
// Times were measured from the on-screen exercise timers (local video files for the first two videos,
// YouTube preview frames for the others).
export const SOURCES = {
  renderfit: { id: 'dj5ddZWIYPA', channel: 'RenderFit', title: 'Start Your Day with This 20-Minute Full Body Workout' },
  musclebuilt: { id: 'W-Ku6viqTtg', channel: 'Muscle Built', title: 'Start your Day with 20 Minute Full Body Workout – No Equipment' },
  musclebuilt2: { id: 'q5VTW62eLok', channel: 'Muscle Built', title: 'Start your Day with This 20 Min Full Body Workout routine' },
  musclebuiltcore: { id: '3TGVqK9I2xc', channel: 'Muscle Built', title: '20 Minute Core Workout' },
  musclebuiltdeep: { id: 'Lj9sXMNSOhk', channel: 'Muscle Built', title: 'Deep Core Exercises Most People Skip' },
  renderfitabs: { id: 'U7yaej5qf4k', channel: 'RenderFit', title: '8 Min Six Pack Abs Workout' },
  renderfitstretch: { id: '1TlMp_uGP4k', channel: 'RenderFit', title: '13 Minute Bedtime Stretch' },
};

export const CLIPS = {
  squat:              { src: 'renderfit', s: 2, e: 41 },
  pushup:             { src: 'renderfit', s: 68, e: 96 },
  lunge:              { src: 'renderfit', s: 132, e: 160 },
  'standing-twist':   { src: 'renderfit', s: 232, e: 270 },
  crunch:             { src: 'renderfit', s: 297, e: 325 },
  plank:              { src: 'renderfit', s: 361, e: 389 },
  'high-knees':       { src: 'renderfit', s: 407, e: 435 },
  'jumping-jack':     { src: 'musclebuilt', s: 7, e: 50 },
  'skater-jump':      { src: 'musclebuilt', s: 190, e: 233 },
  'glute-bridge':     { src: 'musclebuilt', s: 391, e: 434 },
  'wall-sit':         { src: 'musclebuilt', s: 513, e: 556 },
  'mountain-climber': { src: 'musclebuilt', s: 976, e: 1019 },
  burpee:             { src: 'musclebuilt', s: 1159, e: 1202 },
  'calf-raise':       { src: 'musclebuilt2', s: 515, e: 558 },
  'incline-pushup':   { src: 'musclebuilt2', s: 655, e: 698 },
  superman:           { src: 'musclebuilt2', s: 900, e: 943 },   // shown as "Superman Hold"
  situp:              { src: 'musclebuiltcore', s: 1423, e: 1466 },
  'side-plank':       { src: 'musclebuiltdeep', s: 332, e: 375 },  // one side
  // v2.6 – more exercises from the same videos
  'hip-circles':      { src: 'musclebuilt2', s: 70, e: 113 },
  'reverse-lunge':    { src: 'musclebuilt2', s: 253, e: 296 },
  'side-lunge':       { src: 'musclebuilt2', s: 332, e: 375 },
  'sumo-squat':       { src: 'musclebuilt2', s: 454, e: 497 },
  'floor-dip':        { src: 'musclebuilt2', s: 716, e: 759 },
  'shoulder-taps':    { src: 'musclebuilt2', s: 777, e: 819 },
  'pike-pushup':      { src: 'musclebuilt2', s: 838, e: 880 },
  'leg-raise':        { src: 'musclebuilt2', s: 1162, e: 1205 },
  'russian-twist':    { src: 'musclebuilt2', s: 1223, e: 1266 },
  'dead-bug':         { src: 'musclebuilt2', s: 1302, e: 1345 },
  'butt-kicks':       { src: 'musclebuilt2', s: 1363, e: 1406 },
  'cobra-stretch':    { src: 'musclebuilt2', s: 1546, e: 1588 },
  'bicycle-crunch':   { src: 'renderfitabs', s: 45, e: 73 },
  'reverse-crunch':   { src: 'renderfitabs', s: 100, e: 127 },
  'chin-to-chest':    { src: 'renderfitstretch', s: 40, e: 78 },
  'cat-cow':          { src: 'renderfitstretch', s: 92, e: 130 },
  'thread-needle':    { src: 'renderfitstretch', s: 144, e: 182 },  // first side
  'childs-pose':      { src: 'renderfitstretch', s: 244, e: 282 },
  'seated-forward-fold': { src: 'renderfitstretch', s: 296, e: 334 },
  'knee-to-chest':    { src: 'renderfitstretch', s: 348, e: 386 },
  'figure-4':         { src: 'renderfitstretch', s: 400, e: 438 },  // first side
  'hamstring-stretch': { src: 'renderfitstretch', s: 500, e: 538 }, // first side
  'spinal-twist':     { src: 'renderfitstretch', s: 600, e: 658 },
  'happy-baby':       { src: 'renderfitstretch', s: 672, e: 710 },
  'legs-up-wall':     { src: 'renderfitstretch', s: 724, e: 782 },
};
