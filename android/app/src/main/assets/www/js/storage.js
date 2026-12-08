(function () {
  window.MyGym = window.MyGym || {};

  var STORAGE_KEY = "mygym_coach_v1";

  function getDefaultState() {
    return {
      version: 1,
      onboardingDone: false,
      profile: {
        name: "Athlete",
        age: 26,
        sex: "male",
        heightCm: 175,
        startWeightLbs: 185,
        currentWeightLbs: 185,
        goalWeightLbs: 168,
        startWaistIn: 37,
        currentWaistIn: 37,
        goalWaistIn: 32,
        experience: "beginner",
        splitId: "ul_ppl_5",
        unit: "lbs",
        keepScreenOn: true,
        timerSound: true,
        timerVibrate: true
      },
      coach: {
        currentDayIndex: 0,
        weekNumber: 1,
        hardWeeksSinceDeload: 0,
        deloadActive: false,
        customBanner: "",
        calorieAdjust: 0,
        proteinOverrideG: null,
        exerciseOverrides: {},
        exerciseSwaps: {}
      },
      exerciseProgress: {},
      workouts: [],
      bodyLogs: [],
      activeSession: null
    };
  }

  function deepMerge(target, source) {
    if (!source || typeof source !== "object") return target;
    var out = Array.isArray(target) ? target.slice() : Object.assign({}, target);
    Object.keys(source).forEach(function (key) {
      var val = source[key];
      if (val && typeof val === "object" && !Array.isArray(val) && target[key] && typeof target[key] === "object" && !Array.isArray(target[key])) {
        out[key] = deepMerge(target[key], val);
      } else {
        out[key] = val;
      }
    });
    return out;
  }

  function migrateState(rawState) {
    var base = getDefaultState();
    var merged = rawState && typeof rawState === "object" ? deepMerge(base, rawState) : base;

    if (merged.activeSession && Array.isArray(merged.activeSession.items) && window.MyGym.Engine && typeof window.MyGym.Engine.getExerciseMap === "function") {
      var exMap = window.MyGym.Engine.getExerciseMap();
      merged.activeSession.items.forEach(function (item) {
        var ex = exMap[item.exerciseId];
        if (!ex || !ex.weightStackLbs || !ex.weightStackLbs.length || !Array.isArray(item.sets)) return;
        item.sets.forEach(function (s) {
          if (!s.done && typeof s.weightLbs === "number") {
            s.weightLbs = window.MyGym.Engine.snapToExerciseWeight(ex, s.weightLbs);
          }
        });
      });
    }

    merged.version = 3;
    return merged;
  }

  function loadState() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return migrateState(getDefaultState());
      var parsed = JSON.parse(raw);
      return migrateState(parsed);
    } catch (e) {
      return migrateState(getDefaultState());
    }
  }

  function saveState(state) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function resetAllState() {
    var fresh = getDefaultState();
    saveState(fresh);
    return fresh;
  }

  window.MyGym.Storage = {
    STORAGE_KEY: STORAGE_KEY,
    getDefaultState: getDefaultState,
    migrateState: migrateState,
    loadState: loadState,
    saveState: saveState,
    resetAllState: resetAllState
  };
})();
