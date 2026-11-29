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

  function loadState() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return getDefaultState();
      var parsed = JSON.parse(raw);
      return deepMerge(getDefaultState(), parsed);
    } catch (e) {
      return getDefaultState();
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
    loadState: loadState,
    saveState: saveState,
    resetAllState: resetAllState
  };
})();
