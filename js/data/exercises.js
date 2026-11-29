import { lang } from '../i18n.js';
import { EXERCISES_DE, MUSCLES_DE } from './exercises-de.js';
import { GEAR_EXERCISES, GEAR_EXERCISES_DE, GEAR_MUSCLES_DE } from './exercises-gear.js';
import { MORE_EXERCISES, MORE_EXERCISES_DE, MORE_MUSCLES_DE } from './exercises-more.js';

// BUILD UP exercise library.
// dose: [sets, reps or seconds] per level (b = beginner, i = intermediate, a = advanced)
// video: set to a file path (e.g. 'media/exercises/pushup.mp4') once a real video exists.
const DE = lang === 'de';
export const AREAS = DE
  ? { upper: 'Oberkörper', lower: 'Unterkörper', core: 'Rumpf', cardio: 'Kondition', mobility: 'Dehnen' }
  : { upper: 'Upper Body', lower: 'Lower Body', core: 'Core', cardio: 'Conditioning', mobility: 'Stretching' };

export const DIFFICULTY = DE ? ['', 'Leicht', 'Mittel', 'Schwer'] : ['', 'Easy', 'Medium', 'Hard'];

export const EXERCISES = [
  {
    id: 'pushup', name: 'Push-ups', area: 'upper', difficulty: 2, type: 'reps',
    muscles: ['Chest', 'Triceps', 'Shoulders', 'Core'],
    dose: { b: [2, 6], i: [3, 12], a: [3, 18] }, rest: 60,
    desc: 'The classic upper-body builder. Strength for chest, arms and shoulders.',
    technique: [
      'Hands slightly wider than your shoulders.',
      'Body in one straight line from head to heels.',
      'Lower your chest until it is just above the floor.',
      'Press back up and fully extend your arms.',
    ],
    mistakes: ['Hips sagging or piking up.', 'Elbows flared out at 90°.', 'Only going halfway down.'],
    safety: ['Keep elbows at about 45° to your body.', 'Switch to incline push-ups if your form breaks.'],
    video: null,
  },
  {
    id: 'incline-pushup', name: 'Incline Push-ups', area: 'upper', difficulty: 1, type: 'reps',
    muscles: ['Chest', 'Triceps', 'Shoulders'],
    dose: { b: [2, 8], i: [3, 12], a: [3, 20] }, rest: 45,
    desc: 'Push-ups with hands on a stable surface. Perfect to build up to the full version.',
    technique: [
      'Place your hands on a sturdy table, bench or step.',
      'Walk your feet back until your body is straight.',
      'Lower your chest to the edge with control.',
      'Push away until your arms are straight.',
    ],
    mistakes: ['Using a surface that slides.', 'Letting the hips drop.', 'Rushing the lowering part.'],
    safety: ['Make sure the surface cannot move.', 'The higher the surface, the easier the exercise.'],
    video: null,
  },
  {
    id: 'crunch', name: 'Crunches', area: 'core', difficulty: 1, type: 'reps',
    muscles: ['Abdominals'],
    dose: { b: [2, 12], i: [3, 15], a: [3, 20] }, rest: 40,
    desc: 'A short, controlled movement that targets the front of your core.',
    technique: [
      'Lie on your back, knees bent, feet flat.',
      'Hands lightly at your temples or crossed on your chest.',
      'Lift your shoulder blades off the floor by tightening your abs.',
      'Lower slowly back down.',
    ],
    mistakes: ['Pulling on your neck.', 'Using momentum.', 'Holding your breath.'],
    safety: ['Keep your chin slightly tucked.', 'Breathe out as you lift.'],
    video: null,
  },
  {
    id: 'situp', name: 'Sit-ups', area: 'core', difficulty: 2, type: 'reps',
    muscles: ['Abdominals', 'Hip flexors'],
    dose: { b: [2, 8], i: [3, 12], a: [3, 18] }, rest: 45,
    desc: 'A full range core movement from lying to sitting.',
    technique: [
      'Lie on your back with knees bent and feet anchored or flat.',
      'Arms crossed on your chest.',
      'Curl up one vertebra at a time until you sit upright.',
      'Roll back down with control.',
    ],
    mistakes: ['Jerking up with the arms.', 'Dropping back down fast.', 'Rounding the neck forward.'],
    safety: ['Stop if you feel lower back pain.', 'Crunches are a gentler alternative.'],
    video: null,
  },
  {
    id: 'plank', name: 'Plank', area: 'core', difficulty: 1, type: 'time',
    muscles: ['Core', 'Shoulders', 'Glutes'],
    dose: { b: [2, 20], i: [3, 35], a: [3, 60] }, rest: 45,
    desc: 'Hold a strong, straight line. Builds core stability for every sport.',
    technique: [
      'Forearms on the floor, elbows under your shoulders.',
      'Legs straight, weight on your toes.',
      'Squeeze your glutes and brace your belly.',
      'Hold the position and breathe calmly.',
    ],
    mistakes: ['Hips too high or too low.', 'Looking up and straining the neck.', 'Holding your breath.'],
    safety: ['Quality over time – stop when your form breaks.', 'Drop to your knees to make it easier.'],
    video: null,
  },
  {
    id: 'side-plank', name: 'Side Plank', area: 'core', difficulty: 2, type: 'time', perSide: true,
    muscles: ['Obliques', 'Glutes', 'Shoulders'],
    dose: { b: [2, 15], i: [3, 25], a: [3, 40] }, rest: 40,
    desc: 'Builds lateral core strength – key for balance and changes of direction.',
    technique: [
      'Lie on your side, elbow under your shoulder.',
      'Stack your feet or stagger them.',
      'Lift your hips until your body forms a straight line.',
      'Hold, then switch sides.',
    ],
    mistakes: ['Hips sinking toward the floor.', 'Rolling forward or back.', 'Shrugging the shoulder.'],
    safety: ['Bend the bottom knee to make it easier.', 'Push the floor away with your forearm.'],
    video: null,
  },
  {
    id: 'squat', name: 'Squats', area: 'lower', difficulty: 1, type: 'reps',
    muscles: ['Quads', 'Glutes', 'Hamstrings', 'Core'],
    dose: { b: [2, 10], i: [3, 15], a: [3, 20] }, rest: 60,
    desc: 'The foundation of leg strength. Stronger legs, better movement.',
    technique: [
      'Feet shoulder-width apart, toes slightly out.',
      'Push your hips back and bend your knees.',
      'Go down until your thighs are about parallel to the floor.',
      'Drive through your whole foot to stand up.',
    ],
    mistakes: ['Knees caving inwards.', 'Heels lifting off the floor.', 'Rounding the back.'],
    safety: ['Keep knees in line with your toes.', 'Only go as deep as you can with good form.'],
    video: null,
  },
  {
    id: 'lunge', name: 'Lunges', area: 'lower', difficulty: 2, type: 'reps', perSide: true,
    muscles: ['Quads', 'Glutes', 'Hamstrings'],
    dose: { b: [2, 6], i: [3, 10], a: [3, 12] }, rest: 60,
    desc: 'Single-leg strength and balance. Great for running and football.',
    technique: [
      'Stand tall, feet hip-width apart.',
      'Step forward and lower until both knees are about 90°.',
      'Keep your upper body upright.',
      'Push back to the start and switch legs.',
    ],
    mistakes: ['Front knee shooting past the toes.', 'Steps that are too short.', 'Leaning forward.'],
    safety: ['Hold a wall or chair for balance if needed.', 'Lower the back knee gently – don’t slam it.'],
    video: null,
  },
  {
    id: 'calf-raise', name: 'Calf Raises', area: 'lower', difficulty: 1, type: 'reps',
    muscles: ['Calves', 'Ankles'],
    dose: { b: [2, 12], i: [3, 15], a: [3, 20] }, rest: 40,
    desc: 'Strong calves and ankles for sprinting, jumping and stability.',
    technique: [
      'Stand tall, feet hip-width apart.',
      'Rise up onto the balls of your feet.',
      'Pause for one second at the top.',
      'Lower slowly back down.',
    ],
    mistakes: ['Bouncing quickly.', 'Rolling onto the outer edge of the foot.', 'Not using full range.'],
    safety: ['Touch a wall for balance.', 'Use a step edge only when you feel stable.'],
    video: null,
  },
  {
    id: 'wall-sit', name: 'Wall Sit', area: 'lower', difficulty: 2, type: 'time',
    muscles: ['Quads', 'Glutes'],
    dose: { b: [2, 20], i: [3, 30], a: [3, 45] }, rest: 60,
    desc: 'A static hold that builds leg endurance and mental toughness.',
    technique: [
      'Lean your back flat against a wall.',
      'Slide down until your knees are at about 90°.',
      'Knees above your ankles, weight in your heels.',
      'Hold and breathe steadily.',
    ],
    mistakes: ['Hands pushing on the thighs.', 'Knees in front of the toes.', 'Sitting too high.'],
    safety: ['Sit a little higher if your knees feel uncomfortable.', 'Stand up slowly when finished.'],
    video: null,
  },
  {
    id: 'jumping-jack', name: 'Jumping Jacks', area: 'cardio', difficulty: 1, type: 'time',
    muscles: ['Full body', 'Calves', 'Shoulders'],
    dose: { b: [2, 30], i: [3, 40], a: [3, 45] }, rest: 30,
    desc: 'Raise your heart rate and warm up your whole body.',
    technique: [
      'Start with feet together, arms by your sides.',
      'Jump your feet out while raising your arms overhead.',
      'Jump back to the start position.',
      'Find a steady rhythm.',
    ],
    mistakes: ['Landing on flat, stiff legs.', 'Half arm movements.', 'Going too fast too soon.'],
    safety: ['Land softly on the balls of your feet.', 'Step out side to side for a low-impact version.'],
    video: null,
  },
  {
    id: 'burpee', name: 'Burpees', area: 'cardio', difficulty: 3, type: 'reps',
    muscles: ['Full body', 'Legs', 'Chest', 'Core'],
    dose: { b: [2, 5], i: [3, 8], a: [3, 12] }, rest: 60,
    desc: 'A full-body power move for strength and conditioning.',
    technique: [
      'Squat down and place your hands on the floor.',
      'Jump or step your feet back into a plank.',
      'Bring your feet back under your hips.',
      'Stand up and jump with arms overhead.',
    ],
    mistakes: ['Sagging hips in the plank.', 'Landing heavily.', 'Losing form when tired.'],
    safety: ['Step back instead of jumping to make it easier.', 'Take breaks as needed – control first.'],
    video: null,
  },
  {
    id: 'mountain-climber', name: 'Mountain Climbers', area: 'cardio', difficulty: 2, type: 'time',
    muscles: ['Core', 'Shoulders', 'Hip flexors'],
    dose: { b: [2, 20], i: [3, 30], a: [3, 40] }, rest: 40,
    desc: 'Fast knee drives from a plank. Core and conditioning in one.',
    technique: [
      'Start in a high plank, hands under shoulders.',
      'Drive one knee toward your chest.',
      'Switch legs in a running rhythm.',
      'Keep your hips level.',
    ],
    mistakes: ['Hips bouncing up and down.', 'Hands too far forward.', 'Tiny knee movements.'],
    safety: ['Slow down to keep control.', 'Place hands on a step to reduce wrist load.'],
    video: null,
  },
  {
    id: 'glute-bridge', name: 'Glute Bridges', area: 'lower', difficulty: 1, type: 'reps',
    muscles: ['Glutes', 'Hamstrings', 'Lower back'],
    dose: { b: [2, 12], i: [3, 15], a: [3, 20] }, rest: 40,
    desc: 'Activates the glutes and supports a healthy lower back.',
    technique: [
      'Lie on your back, knees bent, feet flat near your hips.',
      'Press through your heels and lift your hips.',
      'Squeeze your glutes at the top.',
      'Lower slowly back down.',
    ],
    mistakes: ['Overarching the lower back.', 'Pushing through the toes.', 'Rushing the movement.'],
    safety: ['Lift until your body forms a straight line – not higher.', 'Keep your ribs down.'],
    video: null,
  },
  {
    id: 'superman', name: 'Superman', area: 'core', difficulty: 1, type: 'reps',
    muscles: ['Lower back', 'Glutes', 'Upper back'],
    dose: { b: [2, 10], i: [3, 12], a: [3, 15] }, rest: 40,
    desc: 'Strengthens the back of your body for good posture.',
    technique: [
      'Lie face down, arms stretched forward.',
      'Lift arms, chest and legs slightly off the floor.',
      'Hold for one to two seconds.',
      'Lower with control.',
    ],
    mistakes: ['Lifting too high.', 'Cranking the neck upward.', 'Moving too fast.'],
    safety: ['Keep your gaze on the floor.', 'Small, controlled movements are enough.'],
    video: null,
  },
  {
    id: 'standing-twist', name: 'Standing Torso Twists', area: 'core', difficulty: 1, type: 'time',
    muscles: ['Obliques', 'Abdominals', 'Shoulders'],
    dose: { b: [2, 30], i: [3, 40], a: [3, 45] }, rest: 30,
    desc: 'Rotate your upper body from side to side with arms extended. Wakes up the core and loosens the spine.',
    technique: [
      'Stand with feet wider than hip-width, knees soft.',
      'Extend your arms forward at chest height.',
      'Rotate your upper body to one side, hips stay facing forward.',
      'Turn smoothly to the other side and keep a steady rhythm.',
    ],
    mistakes: ['Swinging wildly with momentum.', 'Turning the hips along with the shoulders.', 'Holding your breath.'],
    safety: ['Rotate only as far as feels comfortable.', 'Keep the movement controlled, especially with back problems.'],
    video: null,
  },
  {
    id: 'high-knees', name: 'High Knees', area: 'cardio', difficulty: 2, type: 'time',
    muscles: ['Hip flexors', 'Quads', 'Calves'],
    dose: { b: [2, 20], i: [3, 30], a: [3, 40] }, rest: 40,
    desc: 'Running on the spot with high knees. Speed and coordination.',
    technique: [
      'Stand tall and run on the spot.',
      'Drive your knees up to hip height.',
      'Pump your arms like a sprinter.',
      'Stay light on the balls of your feet.',
    ],
    mistakes: ['Leaning back.', 'Landing on the heels.', 'Low knees.'],
    safety: ['March instead of running for a low-impact version.', 'Wear shoes on hard floors.'],
    video: null,
  },
  {
    id: 'skater-jump', name: 'Skater Jumps', area: 'cardio', difficulty: 2, type: 'reps',
    muscles: ['Glutes', 'Quads', 'Calves'],
    dose: { b: [2, 10], i: [3, 16], a: [3, 20] }, rest: 45,
    desc: 'Side-to-side bounds for power and agility. Count both sides together.',
    technique: [
      'Stand on one leg, slightly bent.',
      'Jump sideways and land on the other leg.',
      'Swing the free leg behind you.',
      'Stick the landing, then jump back.',
    ],
    mistakes: ['Landing with a straight knee.', 'Knee caving inward.', 'Jumping too far too early.'],
    safety: ['Start with small hops.', 'Make sure you have enough space and a non-slip floor.'],
    video: null,
  },
];

// exercises that need equipment (only used in plans when you own the item)
EXERCISES.push(...MORE_EXERCISES.map(e => ({ video: null, ...e })), ...GEAR_EXERCISES);

if (DE) {
  for (const e of EXERCISES) {
    Object.assign(e, EXERCISES_DE[e.id] || GEAR_EXERCISES_DE[e.id] || MORE_EXERCISES_DE[e.id] || {});
    e.muscles = e.muscles.map(m => MUSCLES_DE[m] || GEAR_MUSCLES_DE[m] || MORE_MUSCLES_DE[m] || m);
  }
}

export const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
