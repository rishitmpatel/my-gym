import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const wwwDir = path.resolve("android/app/src/main/assets/www");
const context = {
  window: {},
  console,
  Date,
  Math,
  JSON,
  Object,
  Array,
  String,
  Number,
  Boolean,
  parseInt,
  parseFloat,
  isNaN
};
context.window = context;
context.globalThis = context;
vm.createContext(context);

for (const file of ["js/equipment.js", "js/exercises.js", "js/programs.js", "js/storage.js", "js/engine.js", "js/charts.js", "js/animations.js"]) {
  const code = fs.readFileSync(path.join(wwwDir, file), "utf8");
  vm.runInContext(code, context, { filename: file });
}

const { Storage, Engine, Charts, Animations, EXERCISES } = context.MyGym;

// 1. Default state & nutrition math
let state = Storage.getDefaultState();
const targets = Engine.calculateRecompTargets(state);
assert.ok(targets.calories >= 1600 && targets.calories < targets.tdee, "Should compute a fat-loss recomposition deficit");
assert.ok(targets.proteinG >= 120, "Should prescribe high protein target");

// 2. Build workout & verify Set 1 calibration
let session = Engine.buildWorkoutSession("ulppl_d1", state, "normal");
assert.equal(session.items.length, 6);
const chestItem = session.items[0]; // vr1_chest_press (step 10)
const startW = chestItem.sets[0].weightLbs;
chestItem.sets[0].feel = "easy";
chestItem.sets[0].done = true;
const exMap = Engine.getExerciseMap();
Engine.calibrateRemainingSets(chestItem, 0, exMap[chestItem.exerciseId], "lbs");
assert.equal(chestItem.sets[1].weightLbs, startW + 10, "Easy Set 1 should bump remaining sets by +10 lb");

// 3. Complete workout -> verify progression & history
session.items.forEach((it) => {
  it.sets.forEach((s) => {
    s.reps = exMap[it.exerciseId].maxReps;
    s.feel = "good";
    s.done = true;
  });
});
session.cardio.done = true;

const doneRes = Engine.completeWorkout(state, session);
state = doneRes.state;
assert.equal(state.workouts.length, 1);
assert.equal(state.coach.currentDayIndex, 1);
const nextChestRx = Engine.getTargetPrescription("vr1_chest_press", state, "normal");
assert.equal(nextChestRx.targetWeightLbs, startW + 20, "Hitting maxReps at calibrated 40 lb should progress to 50 lb next workout");

// 4. Readiness modifiers
const tiredRx = Engine.getTargetPrescription("vr1_chest_press", state, "tired");
assert.ok(tiredRx.targetSets < nextChestRx.targetSets || tiredRx.targetSets === 2);

// 5. Plateau detection after 3 flat hard sessions
state.exerciseProgress.vr1_pulldown = {
  sessionsCount: 3,
  lastWeightLbs: 60,
  lastMinReps: 8,
  lastAvgReps: 8,
  lastFeel: "hard",
  prE1RM: 76,
  prWeightLbs: 60,
  history: [
    { bestE1RM: 76, avgFeel: "hard", missedReps: 2 },
    { bestE1RM: 76, avgFeel: "hard", missedReps: 2 },
    { bestE1RM: 76, avgFeel: "hard", missedReps: 2 }
  ]
};
assert.equal(Engine.detectPlateau(state.exerciseProgress.vr1_pulldown), true);

// 6. AI Coach Report & Update Patch round-trip
const report = Engine.generateCoachReport(state, 14);
assert.ok(report.includes("MYGYM COACH CHECK-IN"));
const patchRes = Engine.applyCoachUpdate(state, JSON.stringify({
  calorieAdjust: -100,
  customBanner: "Focus on slow chest press negatives",
  exerciseSwaps: { vr1_chest_press: "flat_db_press" }
}));
assert.equal(patchRes.ok, true);
assert.equal(patchRes.state.coach.calorieAdjust, -100);
assert.equal(patchRes.state.coach.exerciseSwaps.vr1_chest_press, "flat_db_press");
assert.equal(patchRes.state.workouts.length, 1, "Workout history must remain intact");

// 7. Verify all 40 exercise animations & muscle maps + ring chart
for (const ex of EXERCISES) {
  assert.ok(Animations.EXERCISE_ANIM_MAP[ex.id], `Missing animation map for ${ex.id}`);
  const animHtml = Animations.renderExerciseAnimation(ex.id, { paused: false, slow: true, phase: "auto" });
  assert.ok(animHtml.includes("<svg") && animHtml.includes("anim-svg"), `Invalid animation SVG for ${ex.id}`);
  const muscleHtml = Animations.renderMuscleMapSvg(ex.primaryMuscle, ex.secondaryMuscles);
  assert.ok(muscleHtml.includes("<svg") && muscleHtml.includes("FRONT") && muscleHtml.includes("BACK"), `Invalid muscle map SVG for ${ex.id}`);
}
const ringHtml = Charts.buildRingSvg(75, "3/4", "Weekly", "#22C55E");
assert.ok(ringHtml.includes("<svg") && ringHtml.includes("3/4"));

console.log("ALL ENGINE & ANIMATION UNIT TESTS PASSED!");
