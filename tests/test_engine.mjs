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

// 2. Build workout & verify Set 1 calibration with Cybex VR1 15 lb stack
let session = Engine.buildWorkoutSession("ulppl_d1", state, "normal");
assert.equal(session.items.length, 6);
const chestItem = session.items[0]; // vr1_chest_press (Cybex stack: 10, 25, 40, 55...)
const startW = chestItem.sets[0].weightLbs;
assert.equal(startW, 25, "VR1 Chest Press should start at valid Cybex plate 25 lb");
chestItem.sets[0].feel = "easy";
chestItem.sets[0].done = true;
const exMap = Engine.getExerciseMap();
Engine.calibrateRemainingSets(chestItem, 0, exMap[chestItem.exerciseId], "lbs");
assert.equal(chestItem.sets[1].weightLbs, 40, "Easy Set 1 on 25 lb should bump remaining sets to next plate 40 lb");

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
assert.equal(nextChestRx.targetWeightLbs, 55, "Hitting maxReps at calibrated 40 lb should progress to 55 lb plate next workout");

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

// 7. Verify all 45 exercise form guides/animations & muscle maps + ring chart
assert.ok(EXERCISES.length >= 45, `Expected at least 45 exercises, got ${EXERCISES.length}`);
for (const ex of EXERCISES) {
  assert.ok(["low", "moderate", "high"].includes(ex.safetyRisk), `Missing valid safetyRisk for ${ex.id}`);
  assert.ok(typeof ex.healthSafetyNote === "string" && ex.healthSafetyNote.length > 10, `Missing healthSafetyNote for ${ex.id}`);
  assert.ok(Animations.EXERCISE_ANIM_MAP[ex.id], `Missing animation map for ${ex.id}`);
  const animHtml = Animations.renderExerciseAnimation(ex.id, { paused: false, slow: true, phase: "auto" });
  const hasSvg = animHtml.includes("<svg") && animHtml.includes("anim-svg");
  const hasImg = animHtml.includes("form-guide-img");
  assert.ok(hasSvg || hasImg, `Invalid form guide / animation markup for ${ex.id}`);
  const muscleHtml = Animations.renderMuscleMapSvg(ex.primaryMuscle, ex.secondaryMuscles);
  assert.ok(muscleHtml.includes("<svg") && muscleHtml.includes("FRONT") && muscleHtml.includes("BACK"), `Invalid muscle map SVG for ${ex.id}`);
}
const ringHtml = Charts.buildRingSvg(75, "3/4", "Weekly", "#22C55E");
assert.ok(ringHtml.includes("<svg") && ringHtml.includes("3/4"));

// 8. Cybex VR1 exact weight stack stepping & kg label accuracy
const vr1Chest = exMap.vr1_chest_press;
const stackArr = Array.from(vr1Chest.weightStackLbs);
assert.deepEqual(
  stackArr,
  [10, 25, 40, 55, 70, 85, 100, 115, 130, 145, 160, 175, 190, 205, 220]
);
let w = 10;
const walked = [w];
for (let i = 0; i < 14; i++) {
  w = Engine.stepExerciseWeight(vr1Chest, w, 1);
  walked.push(w);
}
assert.deepEqual(walked, stackArr, "Stepping up should traverse all 15 Cybex plates");
assert.equal(Engine.stepExerciseWeight(vr1Chest, 220, 1), 220, "Should clamp at 220 lb max plate");
assert.equal(Engine.stepExerciseWeight(vr1Chest, 10, -1), 10, "Should clamp at 10 lb min plate");
assert.equal(Engine.toDisplayWeightForExercise(vr1Chest, 10, "kg"), 4.5);
assert.equal(Engine.toDisplayWeightForExercise(vr1Chest, 25, "kg"), 11.5);
assert.equal(Engine.toDisplayWeightForExercise(vr1Chest, 40, "kg"), 18.0);
assert.equal(Engine.toDisplayWeightForExercise(vr1Chest, 55, "kg"), 25.0);
assert.equal(Engine.toDisplayWeightForExercise(vr1Chest, 220, "kg"), 100.0);

// 9. 7-day v2 state migration preserves all logs, PRs, and snaps uncompleted VR1 active sets
const v2Backup = {
  version: 2,
  onboardingDone: true,
  profile: { name: "Rishit", currentWeightLbs: 182, splitId: "ul_ppl_5" },
  coach: { currentDayIndex: 2, weekNumber: 2 },
  exerciseProgress: {
    vr1_chest_press: { sessionsCount: 2, lastWeightLbs: 30, lastMinReps: 12, lastAvgReps: 12, lastFeel: "good", prE1RM: 42, prWeightLbs: 30, history: [{ bestE1RM: 42 }] },
    decline_bench_crunch: { sessionsCount: 1, lastWeightLbs: 0, lastMinReps: 12, lastAvgReps: 12, lastFeel: "good", prE1RM: 12, prWeightLbs: 0, history: [{ bestE1RM: 12 }] },
    ez_skull_crusher: { sessionsCount: 1, lastWeightLbs: 20, lastMinReps: 10, lastAvgReps: 10, lastFeel: "good", prE1RM: 27, prWeightLbs: 20, history: [{ bestE1RM: 27 }] }
  },
  workouts: new Array(7).fill(0).map((_, idx) => ({ id: "w_" + idx, date: "2026-12-0" + (idx + 1) + "T10:00:00Z", title: "Day " + (idx + 1), setsCompleted: 18, totalVolumeLbs: 5000 })),
  bodyLogs: [{ date: "2026-12-01", weightLbs: 185, waistIn: 37 }, { date: "2026-12-07", weightLbs: 182, waistIn: 36.5 }],
  activeSession: {
    sessionId: "sess_live",
    items: [
      {
        exerciseId: "vr1_chest_press",
        sets: [
          { setNumber: 1, weightLbs: 30, reps: 10, feel: "good", done: true },
          { setNumber: 2, weightLbs: 30, reps: 10, feel: "good", done: false }
        ]
      }
    ]
  }
};
const migrated = Storage.migrateState(v2Backup);
assert.equal(migrated.version, 3);
assert.equal(migrated.workouts.length, 7, "All 7 days of workout logs must be preserved");
assert.equal(migrated.bodyLogs.length, 2, "All body check-ins must be preserved");
assert.equal(migrated.exerciseProgress.decline_bench_crunch.sessionsCount, 1, "Legacy exercise PR/history must remain intact");
assert.equal(migrated.activeSession.items[0].sets[0].weightLbs, 30, "Completed set weight must remain untouched");
assert.equal(migrated.activeSession.items[0].sets[1].weightLbs, 25, "Uncompleted VR1 set should snap to nearest real plate (25 lb)");
const nextAfterOld30 = Engine.getTargetPrescription("vr1_chest_press", migrated, "normal");
assert.equal(nextAfterOld30.targetWeightLbs, 40, "Old 30 lb log hitting maxReps should step cleanly to 40 lb plate");

// 10. Single-DB vs Unilateral vs Pair dumbbell loadMode formatting & volume accuracy
assert.equal(Engine.formatWeight(20, "lbs", "dumbbell_single"), "20 lb (1 DB)");
assert.equal(Engine.formatWeight(15, "lbs", "dumbbell_unilateral"), "15 lb (1 DB/side)");
assert.equal(Engine.formatWeight(15, "lbs", "dumbbell_each"), "15 lb each");
const gobletSess = {
  sessionId: "s_gob",
  dayId: "fb3_d2",
  dayNumber: 2,
  title: "Goblet + Row Volume Test",
  readiness: "normal",
  items: [
    { exerciseId: "db_goblet_squat", sets: [{ setNumber: 1, weightLbs: 20, reps: 10, feel: "good", done: true }] },
    { exerciseId: "one_arm_db_row", sets: [{ setNumber: 1, weightLbs: 15, reps: 10, feel: "good", done: true }] }
  ],
  cardio: { exerciseId: "cardio_arc_total", targetMinutes: 10, completedMinutes: 10, done: false }
};
const volRes = Engine.completeWorkout(Storage.getDefaultState(), gobletSess);
// 20*10*1 (goblet single DB) + 15*10*2 (one-arm row both sides) = 200 + 300 = 500
assert.equal(volRes.summary.totalVolumeLbs, 500, "Single DB should count 1x and unilateral row 2x volume");

console.log("ALL ENGINE & ANIMATION UNIT TESTS PASSED!");
