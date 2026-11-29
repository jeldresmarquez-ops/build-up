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
};
