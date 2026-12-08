(function () {
  window.MyGym = window.MyGym || {};

  function getExerciseMap() {
    var map = {};
    (window.MyGym.EXERCISES || []).forEach(function (ex) {
      map[ex.id] = ex;
    });
    return map;
  }

  function getEquipmentMap() {
    var map = {};
    (window.MyGym.EQUIPMENT || []).forEach(function (eq) {
      map[eq.id] = eq;
    });
    return map;
  }

  function lbsToKg(lbs) {
    return lbs * 0.45359237;
  }

  function kgToLbs(kg) {
    return kg / 0.45359237;
  }

  function roundToStep(lbs, step) {
    if (!step || step <= 0) return Math.round(lbs);
    return Math.max(0, Math.round(lbs / step) * step);
  }

  function toDisplayWeight(lbs, unit) {
    if (lbs === null || lbs === undefined || isNaN(lbs)) return 0;
    if (unit === "kg") return Math.round(lbsToKg(lbs) * 2) / 2;
    return Math.round(lbs * 10) / 10;
  }

  function findNearestStackIndex(stack, lbs) {
    if (!stack || !stack.length) return -1;
    var bestIdx = 0;
    var bestDiff = Math.abs(stack[0] - lbs);
    for (var i = 1; i < stack.length; i++) {
      var diff = Math.abs(stack[i] - lbs);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function snapToExerciseWeight(ex, lbs) {
    if (ex && ex.weightStackLbs && ex.weightStackLbs.length) {
      var idx = findNearestStackIndex(ex.weightStackLbs, lbs);
      return ex.weightStackLbs[idx];
    }
    return roundToStep(lbs, (ex && ex.stepLbs) || 5);
  }

  function stepExerciseWeight(ex, currentLbs, direction) {
    var dir = direction >= 0 ? 1 : -1;
    if (ex && ex.weightStackLbs && ex.weightStackLbs.length) {
      var stack = ex.weightStackLbs;
      var idx = findNearestStackIndex(stack, currentLbs);
      var nextIdx = Math.max(0, Math.min(stack.length - 1, idx + dir));
      return stack[nextIdx];
    }
    var step = (ex && ex.stepLbs) || 5;
    return Math.max(0, roundToStep(currentLbs + dir * step, step));
  }

  function toDisplayWeightForExercise(ex, lbs, unit) {
    if (unit === "kg" && ex && ex.weightStackLbs && ex.weightStackKg && ex.weightStackLbs.length === ex.weightStackKg.length) {
      var idx = findNearestStackIndex(ex.weightStackLbs, lbs);
      if (idx >= 0 && Math.abs(ex.weightStackLbs[idx] - lbs) <= 0.5) {
        return ex.weightStackKg[idx];
      }
    }
    return toDisplayWeight(lbs, unit);
  }

  function fromDisplayWeight(val, unit) {
    var num = parseFloat(val);
    if (isNaN(num)) return 0;
    if (unit === "kg") return Math.round(kgToLbs(num));
    return Math.round(num);
  }

  function formatWeight(lbs, unit, loadMode, ex) {
    if (loadMode === "bodyweight") return "Bodyweight";
    if (loadMode === "timed") return "Timed";
    var u = unit === "kg" ? "kg" : "lb";
    var v = ex ? toDisplayWeightForExercise(ex, lbs, unit) : toDisplayWeight(lbs, unit);
    if (loadMode === "dumbbell_each") return v + " " + u + " each";
    if (loadMode === "dumbbell_single") return v + " " + u + " (1 DB)";
    if (loadMode === "dumbbell_unilateral") return v + " " + u + " (1 DB/side)";
    return v + " " + u;
  }

  function getPhaseInfo(state) {
    var totalWorkouts = (state.workouts || []).length;
    var split = window.MyGym.PROGRAMS[state.profile.splitId] || window.MyGym.PROGRAMS.ul_ppl_5;
    var weekNum = Math.max(1, Math.floor(totalWorkouts / split.daysPerWeek) + 1);
    if (state.coach && state.coach.weekNumber > weekNum) {
      weekNum = state.coach.weekNumber;
    }
    if (state.coach && state.coach.deloadActive) {
      return {
        phase: "Deload & Recovery",
        phaseNumber: 0,
        weekNumber: weekNum,
        badge: "Deload Week",
        summary: "Weights -15% & fewer sets so joints & muscles recover stronger."
      };
    }
    if (weekNum <= 4) {
      return {
        phase: "Phase 1: Foundation",
        phaseNumber: 1,
        weekNumber: weekNum,
        badge: "Week " + weekNum + " • Foundation",
        summary: "Lock in clean Cybex machine & dumbbell form while building daily calorie burn."
      };
    }
    if (weekNum <= 12) {
      return {
        phase: "Phase 2: Muscle & Fat Loss",
        phaseNumber: 2,
        weekNumber: weekNum,
        badge: "Week " + weekNum + " • Sculpt",
        summary: "+1 bonus set on key compound lifts + progressive overload to reshape your frame."
      };
    }
    return {
      phase: "Phase 3: Athletic Recomp",
      phaseNumber: 3,
      weekNumber: weekNum,
      badge: "Week " + weekNum + " • Athletic",
      summary: "Maintain high protein, chase PRs, and push waist definition."
    };
  }

  function calculateRecompTargets(state) {
    var p = state.profile || {};
    var weightKg = lbsToKg(p.currentWeightLbs || 185);
    var heightCm = p.heightCm || 175;
    var age = p.age || 26;
    var s = p.sex === "female" ? -161 : 5;
    var bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + s;

    var split = window.MyGym.PROGRAMS[p.splitId] || window.MyGym.PROGRAMS.ul_ppl_5;
    var mult = split.daysPerWeek >= 5 ? 1.48 : split.daysPerWeek === 4 ? 1.42 : 1.36;
    var tdee = Math.round(bmr * mult);

    var deltaLbs = (p.currentWeightLbs || 185) - (p.goalWeightLbs || 168);
    var baseDeficit = deltaLbs > 15 ? 425 : deltaLbs > 3 ? 350 : 200;
    var coachAdj = (state.coach && state.coach.calorieAdjust) || 0;
    var minSafe = p.sex === "female" ? 1350 : 1600;
    var targetCalories = Math.max(minSafe, Math.round((tdee - baseDeficit + coachAdj) / 25) * 25);

    var refLbs = Math.min(p.currentWeightLbs || 185, Math.max(120, (p.goalWeightLbs || 168) + 8));
    var proteinG = (state.coach && state.coach.proteinOverrideG) || Math.round(refLbs * 0.9);
    proteinG = Math.max(100, Math.min(230, proteinG));

    var fatG = Math.round((targetCalories * 0.27) / 9);
    var carbsG = Math.max(60, Math.round((targetCalories - proteinG * 4 - fatG * 9) / 4));
    var waterLiters = Math.round(Math.max(2.5, (p.currentWeightLbs || 185) * 0.016) * 10) / 10;

    return {
      bmr: Math.round(bmr),
      tdee: tdee,
      calories: targetCalories,
      proteinG: proteinG,
      carbsG: carbsG,
      fatG: fatG,
      waterLiters: waterLiters,
      stepsTarget: 8500
    };
  }

  function analyzeRecompTrend(state) {
    var logs = (state.bodyLogs || []).slice().sort(function (a, b) {
      return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
    });
    if (logs.length < 3) {
      return {
        status: "collecting",
        headline: "Building your baseline trend",
        advice: "Log your morning weight & waist 3–4 times this week so the coach can calibrate your fat-loss pace.",
        weightDeltaLbs: 0,
        waistDeltaIn: 0
      };
    }

    var latest = logs.slice(-3);
    var earlier = logs.slice(0, Math.min(3, Math.floor(logs.length / 2) || 1));
    var avg = function (arr, key) {
      var valid = arr.filter(function (x) { return typeof x[key] === "number" && !isNaN(x[key]); });
      if (!valid.length) return null;
      return valid.reduce(function (sum, x) { return sum + x[key]; }, 0) / valid.length;
    };

    var wNow = avg(latest, "weightLbs");
    var wOld = avg(earlier, "weightLbs");
    var waistNow = avg(latest, "waistIn");
    var waistOld = avg(earlier, "waistIn");
    var wDelta = wNow !== null && wOld !== null ? Math.round((wNow - wOld) * 10) / 10 : 0;
    var waistDelta = waistNow !== null && waistOld !== null ? Math.round((waistNow - waistOld) * 10) / 10 : 0;

    if (waistDelta <= -0.3 && wDelta >= -1.0) {
      return {
        status: "recomp_win",
        headline: "Textbook Body Recomposition!",
        advice: "Waist is shrinking (" + waistDelta + " in) while weight stays steady — you are burning belly fat and gaining lean muscle simultaneously.",
        weightDeltaLbs: wDelta,
        waistDeltaIn: waistDelta
      };
    }
    if (logs.length >= 6 && wDelta >= 0.4 && waistDelta >= 0) {
      return {
        status: "stall",
        headline: "Fat-loss pace has slowed",
        advice: "Scale & waist haven't dropped recently. Add +3 min to your post-workout incline walk or Arc Trainer, and aim for 9,000+ daily steps.",
        weightDeltaLbs: wDelta,
        waistDeltaIn: waistDelta
      };
    }
    if (wDelta < -2.5) {
      return {
        status: "too_fast",
        headline: "Dropping weight very quickly",
        advice: "Make sure you hit your full daily protein target so you lose pure belly fat rather than hard-earned muscle.",
        weightDeltaLbs: wDelta,
        waistDeltaIn: waistDelta
      };
    }
    return {
      status: "on_track",
      headline: "Steady fat loss & strength momentum",
      advice: "Keep lifting progressively and hitting your post-workout cardio finishers.",
      weightDeltaLbs: wDelta,
      waistDeltaIn: waistDelta
    };
  }

  function estimate1RM(weightLbs, reps) {
    if (!weightLbs || weightLbs <= 0 || !reps || reps <= 0) return 0;
    if (reps === 1) return weightLbs;
    return Math.round(weightLbs * (1 + reps / 30));
  }

  function detectPlateau(prog) {
    if (!prog || !prog.history || prog.history.length < 3) return false;
    var last3 = prog.history.slice(-3);
    var e1 = last3.map(function (h) { return h.bestE1RM || 0; });
    var maxE = Math.max.apply(null, e1);
    var minE = Math.min.apply(null, e1);
    var hadHard = last3.some(function (h) { return h.avgFeel === "hard" || h.avgFeel === "too_heavy" || h.missedReps > 0; });
    return maxE > 0 && (maxE - minE) <= 2 && hadHard;
  }

  function getTargetPrescription(exerciseId, state, readiness) {
    var exMap = getExerciseMap();
    var ex = exMap[exerciseId];
    if (!ex) return null;

    var phase = getPhaseInfo(state);
    var prog = (state.exerciseProgress && state.exerciseProgress[exerciseId]) || null;
    var override = (state.coach && state.coach.exerciseOverrides && state.coach.exerciseOverrides[exerciseId]) || null;

    var baseSets = ex.defaultSets;
    if (phase.phaseNumber >= 2 && ex.type === "compound") {
      baseSets = Math.min(4, ex.defaultSets + 1);
    }

    var targetWeight = ex.beginnerStartLbs;
    var targetReps = ex.minReps;
    var coachReason = "Starter weight — adjust on Set 1 if too light or heavy.";
    var isFirstTime = !prog || !prog.lastWeightLbs && ex.loadMode !== "bodyweight" && ex.loadMode !== "timed";
    var plateaued = detectPlateau(prog);

    if (prog && (prog.sessionsCount > 0)) {
      isFirstTime = false;
      var lastW = prog.lastWeightLbs || 0;
      var lastMinReps = prog.lastMinReps || ex.minReps;
      var lastAvgReps = prog.lastAvgReps || ex.minReps;
      var feel = prog.lastFeel || "good";

      if (ex.loadMode === "bodyweight" || ex.loadMode === "timed") {
        targetWeight = 0;
        if (lastMinReps >= ex.maxReps && feel !== "too_heavy") {
          targetReps = ex.maxReps;
          coachReason = "You mastered " + ex.maxReps + " " + (ex.loadMode === "timed" ? "sec" : "reps") + " — slow down tempo or add 1–2 extra reps.";
        } else if (feel === "easy") {
          targetReps = Math.min(ex.maxReps, Math.round(lastAvgReps) + 2);
          coachReason = "Last session felt easy — pushing target to " + targetReps + ".";
        } else {
          targetReps = Math.min(ex.maxReps, Math.max(ex.minReps, Math.round(lastAvgReps) + 1));
          coachReason = "Adding +1 rep over last session (" + lastAvgReps + ").";
        }
      } else {
        var step = ex.stepLbs || 5;
        var minPlate = ex.weightStackLbs && ex.weightStackLbs.length ? ex.weightStackLbs[0] : step;
        if (feel === "too_heavy" || lastMinReps < Math.max(4, ex.minReps - 2)) {
          targetWeight = Math.max(minPlate, stepExerciseWeight(ex, lastW, -1));
          targetReps = ex.minReps;
          coachReason = "Lightened to " + formatWeight(targetWeight, state.profile.unit, ex.loadMode, ex) + " to restore clean form & rep range.";
        } else if (lastMinReps >= ex.maxReps && feel !== "too_heavy") {
          targetWeight = stepExerciseWeight(ex, lastW, 1);
          targetReps = ex.minReps;
          coachReason = "Progression! Hit " + ex.maxReps + " reps last time -> +1 step weight, reset to " + ex.minReps + " reps.";
        } else if (feel === "easy") {
          if (lastAvgReps >= ex.maxReps - 1) {
            targetWeight = stepExerciseWeight(ex, lastW, 1);
            targetReps = ex.minReps;
            coachReason = "Last set felt easy near top of range -> stepped weight up!";
          } else {
            targetWeight = snapToExerciseWeight(ex, lastW);
            targetReps = Math.min(ex.maxReps, Math.round(lastAvgReps) + 2);
            coachReason = "Felt easy -> holding weight, jumping +2 reps.";
          }
        } else if (lastMinReps >= ex.minReps) {
          targetWeight = snapToExerciseWeight(ex, lastW);
          targetReps = Math.min(ex.maxReps, Math.round(lastAvgReps) + 1);
          coachReason = "Double progression: same weight, push for " + targetReps + " reps.";
        } else {
          targetWeight = snapToExerciseWeight(ex, lastW);
          targetReps = ex.minReps;
          coachReason = "Consolidating " + formatWeight(targetWeight, state.profile.unit, ex.loadMode, ex) + " until all sets hit " + ex.minReps + "+ reps.";
        }
      }
    }

    if (override) {
      if (typeof override.weightLbs === "number") targetWeight = snapToExerciseWeight(ex, override.weightLbs);
      if (typeof override.reps === "number") targetReps = override.reps;
      if (typeof override.sets === "number") baseSets = override.sets;
      if (override.note) coachReason = override.note;
    }

    // Apply Deload
    if (state.coach && state.coach.deloadActive) {
      if (targetWeight > 0 && (ex.stepLbs > 0 || (ex.weightStackLbs && ex.weightStackLbs.length))) {
        var minDeloadPlate = ex.weightStackLbs && ex.weightStackLbs.length ? ex.weightStackLbs[0] : ex.stepLbs;
        targetWeight = Math.max(minDeloadPlate, snapToExerciseWeight(ex, targetWeight * 0.85));
      }
      baseSets = Math.max(2, baseSets - 1);
      coachReason = "Deload Week: -15% weight & lighter volume for full recovery.";
    }

    // Apply Daily Readiness Modifiers
    var restSec = ex.restSec;
    if (readiness === "tired") {
      baseSets = Math.max(2, baseSets - 1);
      restSec = ex.restSec > 0 ? ex.restSec + 15 : 0;
      coachReason += " (Tired mode: -1 set)";
    } else if (readiness === "express_30") {
      baseSets = 2;
      restSec = ex.restSec > 0 ? Math.max(45, ex.restSec - 20) : 0;
      coachReason += " (30m Express: 2 focused sets)";
    } else if (readiness === "great" && !state.coach.deloadActive && ex.type === "compound" && phase.phaseNumber >= 2) {
      coachReason += " (Great energy — chase top rep!)";
    }

    if (plateaued && !state.coach.deloadActive) {
      coachReason = "Plateau detected (3 flat sessions) — try swapping machine or resetting -10%!";
    }

    return {
      exerciseId: ex.id,
      targetWeightLbs: targetWeight,
      targetReps: targetReps,
      targetSets: baseSets,
      restSec: restSec,
      coachReason: coachReason,
      isFirstTime: isFirstTime,
      plateaued: plateaued
    };
  }

  function getWarmupSets(exercise, workingWeightLbs) {
    if (!exercise || exercise.type !== "compound" || exercise.loadMode === "bodyweight" || exercise.loadMode === "timed") {
      return [];
    }
    if (!workingWeightLbs || workingWeightLbs < 35) return [];
    var step = exercise.stepLbs || 5;
    var minPlate = exercise.weightStackLbs && exercise.weightStackLbs.length ? exercise.weightStackLbs[0] : step;
    var w1 = Math.max(minPlate, snapToExerciseWeight(exercise, workingWeightLbs * 0.5));
    if (w1 >= workingWeightLbs) return [];
    return [{ weightLbs: w1, reps: 8, label: "Warm-up Set" }];
  }

  function buildWorkoutSession(dayId, state, readiness) {
    var split = window.MyGym.PROGRAMS[state.profile.splitId] || window.MyGym.PROGRAMS.ul_ppl_5;
    var day = split.days.find(function (d) { return d.id === dayId; }) || split.days[state.coach.currentDayIndex % split.days.length];
    var exMap = getExerciseMap();
    var swaps = (state.coach && state.coach.exerciseSwaps) || {};

    var items = day.exercises.map(function (origId) {
      var activeId = swaps[origId] && exMap[swaps[origId]] ? swaps[origId] : origId;
      var ex = exMap[activeId];
      var rx = getTargetPrescription(activeId, state, readiness);
      var sets = [];
      for (var i = 0; i < rx.targetSets; i++) {
        sets.push({
          setNumber: i + 1,
          weightLbs: rx.targetWeightLbs,
          reps: rx.targetReps,
          feel: "good",
          done: false
        });
      }
      return {
        originalId: origId,
        exerciseId: activeId,
        coachReason: rx.coachReason,
        isFirstTime: rx.isFirstTime,
        plateaued: rx.plateaued,
        restSec: rx.restSec,
        warmups: getWarmupSets(ex, rx.targetWeightLbs),
        sets: sets,
        calibrationBanner: ""
      };
    });

    var cardioMins = day.cardioMinutes || 12;
    if (readiness === "express_30") cardioMins = 6;
    else if (readiness === "tired") cardioMins = Math.max(8, cardioMins - 3);
    else if (readiness === "great") cardioMins = cardioMins + 3;

    var cardioId = swaps[day.cardioFinisher] && exMap[swaps[day.cardioFinisher]] ? swaps[day.cardioFinisher] : day.cardioFinisher;

    return {
      sessionId: "sess_" + Date.now(),
      startedAt: new Date().toISOString(),
      dayId: day.id,
      dayNumber: day.dayNumber,
      title: day.title,
      warmupDone: false,
      warmupText: day.warmup,
      readiness: readiness || "normal",
      items: items,
      cardio: {
        exerciseId: cardioId,
        targetMinutes: cardioMins,
        completedMinutes: cardioMins,
        done: false
      }
    };
  }

  function calibrateRemainingSets(item, setIndex, exercise, unit) {
    if (!item || !exercise || !item.sets || !item.sets[setIndex]) return item;
    var loggedSet = item.sets[setIndex];
    if (!loggedSet.done) return item;

    var step = exercise.stepLbs || 5;
    if (exercise.loadMode === "bodyweight" || exercise.loadMode === "timed" || step <= 0) {
      return item;
    }

    var deltaDir = 0;
    var reason = "";
    var missedBadly = loggedSet.reps <= Math.max(3, exercise.minReps - 3);

    if (loggedSet.feel === "too_heavy" || missedBadly) {
      deltaDir = -1;
    } else if (loggedSet.feel === "easy" && (setIndex === 0 || item.isFirstTime)) {
      deltaDir = 1;
    }

    if (deltaDir !== 0) {
      var nextWeight = stepExerciseWeight(exercise, loggedSet.weightLbs, deltaDir);
      var minPlate = exercise.weightStackLbs && exercise.weightStackLbs.length ? exercise.weightStackLbs[0] : step;
      nextWeight = Math.max(minPlate, nextWeight);
      if (nextWeight !== loggedSet.weightLbs) {
        if (deltaDir < 0) {
          reason = "Set " + (setIndex + 1) + " was heavy — lowered remaining sets to " + formatWeight(nextWeight, unit, exercise.loadMode, exercise) + " to protect your form.";
        } else {
          reason = "Set " + (setIndex + 1) + " felt easy — bumped remaining sets to " + formatWeight(nextWeight, unit, exercise.loadMode, exercise) + "!";
        }
        for (var i = setIndex + 1; i < item.sets.length; i++) {
          if (!item.sets[i].done) {
            item.sets[i].weightLbs = nextWeight;
          }
        }
        item.calibrationBanner = reason;
      }
    }
    return item;
  }

  function completeWorkout(state, session) {
    var exMap = getExerciseMap();
    var next = JSON.parse(JSON.stringify(state));
    var newPRs = [];
    var totalVolumeLbs = 0;
    var completedSetsCount = 0;
    var hardItemsCount = 0;
    var progressionSummary = [];

    session.items.forEach(function (item) {
      var ex = exMap[item.exerciseId];
      if (!ex) return;
      var doneSets = item.sets.filter(function (s) { return s.done; });
      if (!doneSets.length) return;

      completedSetsCount += doneSets.length;
      var mult = (ex.loadMode === "dumbbell_each" || ex.loadMode === "dumbbell_unilateral") ? 2 : 1;
      var bestE1RM = 0;
      var maxWeight = 0;
      var minReps = 999;
      var repSum = 0;
      var missed = 0;
      var feelScore = 0;
      var feelVals = { easy: 1, good: 2, hard: 3, too_heavy: 4 };

      doneSets.forEach(function (s) {
        var w = s.weightLbs || 0;
        var r = s.reps || 0;
        totalVolumeLbs += w * r * mult;
        maxWeight = Math.max(maxWeight, w);
        minReps = Math.min(minReps, r);
        repSum += r;
        if (r < ex.minReps) missed += (ex.minReps - r);
        feelScore += (feelVals[s.feel] || 2);
        var e1rm = ex.loadMode === "bodyweight" || ex.loadMode === "timed" ? r : estimate1RM(w, r);
        if (e1rm > bestE1RM) bestE1RM = e1rm;
      });

      var avgReps = Math.round(repSum / doneSets.length);
      var avgFeelVal = feelScore / doneSets.length;
      var avgFeel = avgFeelVal >= 3.4 ? "too_heavy" : avgFeelVal >= 2.5 ? "hard" : avgFeelVal <= 1.4 ? "easy" : "good";
      if (avgFeel === "too_heavy" || avgFeel === "hard") hardItemsCount++;

      var prev = next.exerciseProgress[item.exerciseId] || {
        sessionsCount: 0,
        prE1RM: 0,
        prWeightLbs: 0,
        history: []
      };

      if (bestE1RM > (prev.prE1RM || 0) && prev.sessionsCount > 0) {
        newPRs.push({
          exerciseId: item.exerciseId,
          name: ex.name,
          oldVal: prev.prE1RM,
          newVal: bestE1RM,
          isRepsOnly: ex.loadMode === "bodyweight" || ex.loadMode === "timed"
        });
      }

      prev.sessionsCount = (prev.sessionsCount || 0) + 1;
      prev.lastWeightLbs = maxWeight;
      prev.lastMinReps = minReps;
      prev.lastAvgReps = avgReps;
      prev.lastFeel = avgFeel;
      prev.prE1RM = Math.max(prev.prE1RM || 0, bestE1RM);
      prev.prWeightLbs = Math.max(prev.prWeightLbs || 0, maxWeight);
      prev.lastDate = new Date().toISOString();
      prev.history = (prev.history || []).concat([{
        date: prev.lastDate,
        weightLbs: maxWeight,
        avgReps: avgReps,
        minReps: minReps,
        bestE1RM: bestE1RM,
        avgFeel: avgFeel,
        missedReps: missed
      }]).slice(-15);

      next.exerciseProgress[item.exerciseId] = prev;
      // Preview next workout's target
      var nextRx = getTargetPrescription(item.exerciseId, next, "normal");
      if (nextRx) {
        progressionSummary.push({
          name: ex.name,
          nextText: formatWeight(nextRx.targetWeightLbs, next.profile.unit, ex.loadMode, ex) + " × " + nextRx.targetReps + (ex.loadMode === "timed" ? "s" : " reps"),
          reason: nextRx.coachReason
        });
      }
    });

    var finishedWorkout = {
      id: session.sessionId,
      date: new Date().toISOString(),
      dayId: session.dayId,
      dayNumber: session.dayNumber,
      title: session.title,
      readiness: session.readiness,
      setsCompleted: completedSetsCount,
      totalVolumeLbs: Math.round(totalVolumeLbs),
      cardioMinutes: session.cardio && session.cardio.done ? session.cardio.completedMinutes : 0,
      cardioId: session.cardio ? session.cardio.exerciseId : null,
      hardRatio: session.items.length ? hardItemsCount / session.items.length : 0,
      items: session.items.map(function (it) {
        return {
          exerciseId: it.exerciseId,
          sets: it.sets.filter(function (s) { return s.done; })
        };
      }).filter(function (it) { return it.sets.length > 0; })
    };

    next.workouts = (next.workouts || []).concat([finishedWorkout]);

    // Advance split day & evaluate deload
    var split = window.MyGym.PROGRAMS[next.profile.splitId] || window.MyGym.PROGRAMS.ul_ppl_5;
    next.coach.currentDayIndex = (next.coach.currentDayIndex + 1) % split.days.length;
    next.coach.weekNumber = Math.max(next.coach.weekNumber || 1, Math.floor(next.workouts.length / split.days.length) + 1);

    if (next.coach.deloadActive) {
      // End deload after completing one full rotation of split days or 3 deload workouts
      var recentDeloads = next.workouts.slice(-split.days.length).filter(function (w) { return w.readiness !== "deload_off"; });
      if (next.workouts.length % split.days.length === 0) {
        next.coach.deloadActive = false;
        next.coach.hardWeeksSinceDeload = 0;
      }
    } else {
      if (next.workouts.length % split.days.length === 0) {
        next.coach.hardWeeksSinceDeload = (next.coach.hardWeeksSinceDeload || 0) + 1;
      }
      var last3 = next.workouts.slice(-3);
      var highFatigueStreak = last3.length === 3 && last3.every(function (w) { return (w.hardRatio || 0) >= 0.6; });
      if (next.coach.hardWeeksSinceDeload >= 6 || highFatigueStreak) {
        next.coach.deloadActive = true;
      }
    }

    next.activeSession = null;

    return {
      state: next,
      summary: {
        setsCompleted: completedSetsCount,
        totalVolumeLbs: Math.round(totalVolumeLbs),
        cardioMinutes: finishedWorkout.cardioMinutes,
        newPRs: newPRs,
        deloadTriggered: next.coach.deloadActive && !state.coach.deloadActive,
        progressionSummary: progressionSummary
      }
    };
  }

  function getWeeklyMuscleVolume(state) {
    var exMap = getExerciseMap();
    var cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    var counts = {
      Chest: 0, Back: 0, Shoulders: 0, Quads: 0, Hamstrings: 0, Glutes: 0, Biceps: 0, Triceps: 0, Core: 0
    };
    (state.workouts || []).forEach(function (w) {
      if (new Date(w.date).getTime() < cutoff) return;
      (w.items || []).forEach(function (it) {
        var ex = exMap[it.exerciseId];
        if (!ex) return;
        var sCount = (it.sets || []).length;
        if (counts.hasOwnProperty(ex.primaryMuscle)) {
          counts[ex.primaryMuscle] += sCount;
        }
        (ex.secondaryMuscles || []).forEach(function (sec) {
          if (counts.hasOwnProperty(sec)) {
            counts[sec] += Math.round(sCount * 0.5);
          }
        });
      });
    });
    return counts;
  }

  function getWorkoutStreak(state) {
    var workouts = state.workouts || [];
    if (!workouts.length) return 0;
    var weeks = {};
    workouts.forEach(function (w) {
      var d = new Date(w.date);
      var startOfYear = new Date(d.getFullYear(), 0, 1);
      var weekIdx = Math.floor(((d - startOfYear) / 86400000 + startOfYear.getDay()) / 7);
      weeks[d.getFullYear() + "-" + weekIdx] = true;
    });
    return Object.keys(weeks).length;
  }

  function generateCoachReport(state, daysWindow) {
    var win = daysWindow || 14;
    var cutoff = Date.now() - win * 86400000;
    var p = state.profile;
    var targets = calculateRecompTargets(state);
    var phase = getPhaseInfo(state);
    var trend = analyzeRecompTrend(state);
    var exMap = getExerciseMap();

    var recentWorkouts = (state.workouts || []).filter(function (w) {
      return new Date(w.date).getTime() >= cutoff;
    });

    var recentBody = (state.bodyLogs || []).filter(function (b) {
      return new Date(b.date).getTime() >= cutoff;
    });

    var stalls = [];
    var prs = [];
    Object.keys(state.exerciseProgress || {}).forEach(function (id) {
      var prog = state.exerciseProgress[id];
      var ex = exMap[id];
      if (!ex) return;
      if (detectPlateau(prog)) stalls.push(ex.name);
      if (prog.prWeightLbs > 0) {
        prs.push(ex.name + ": best " + formatWeight(prog.prWeightLbs, p.unit, ex.loadMode) + " (e1RM " + toDisplayWeight(prog.prE1RM, p.unit) + " " + p.unit + ")");
      }
    });

    var lines = [
      "=== MYGYM COACH CHECK-IN (" + win + "-DAY REPORT) ===",
      "Athlete: " + p.name + " | Age " + p.age + " | Split: " + p.splitId + " | " + phase.badge,
      "Body: Start " + p.startWeightLbs + " lb (Waist " + p.startWaistIn + " in) -> Current " + p.currentWeightLbs + " lb (Waist " + p.currentWaistIn + " in) -> Goal " + p.goalWeightLbs + " lb / " + p.goalWaistIn + " in",
      "Nutrition Target: " + targets.calories + " kcal/day | Protein: " + targets.proteinG + "g | Trend: " + trend.headline,
      "Workouts Completed (" + win + "d): " + recentWorkouts.length,
      "Body Check-ins (" + win + "d): " + recentBody.length,
      "Plateaus/Stalls: " + (stalls.length ? stalls.join(", ") : "None"),
      "",
      "--- RECENT WORKOUTS ---"
    ];

    recentWorkouts.slice(-8).forEach(function (w) {
      var dateStr = (w.date || "").slice(0, 10);
      lines.push("* " + dateStr + " - " + w.title + " (" + w.setsCompleted + " sets, " + toDisplayWeight(w.totalVolumeLbs, p.unit) + " " + p.unit + " vol, cardio " + (w.cardioMinutes || 0) + "m)");
      (w.items || []).forEach(function (it) {
        var ex = exMap[it.exerciseId];
        var sTxt = (it.sets || []).map(function (s) {
          return toDisplayWeight(s.weightLbs, p.unit) + "x" + s.reps + "(" + s.feel + ")";
        }).join(", ");
        lines.push("   - " + (ex ? ex.name : it.exerciseId) + ": " + sTxt);
      });
    });

    if (prs.length) {
      lines.push("", "--- CURRENT BESTS ---");
      prs.slice(0, 10).forEach(function (row) { lines.push("* " + row); });
    }

    lines.push("", "--- ASK YOUR AI COACH ---");
    lines.push("Paste this report to your AI on Wi-Fi and ask for a JSON Coach Update Patch if you want adjusted calories, exercise swaps, or weight targets.");

    return lines.join("\n");
  }

  function applyCoachUpdate(state, rawJsonText) {
    var parsed;
    try {
      parsed = JSON.parse(rawJsonText);
    } catch (e) {
      return { ok: false, error: "Invalid JSON format. Make sure you pasted the full {...} block." };
    }
    if (!parsed || typeof parsed !== "object") {
      return { ok: false, error: "Update payload must be a JSON object." };
    }

    var next = JSON.parse(JSON.stringify(state));
    var applied = [];
    var exMap = getExerciseMap();

    if (typeof parsed.splitId === "string" && window.MyGym.PROGRAMS[parsed.splitId]) {
      next.profile.splitId = parsed.splitId;
      applied.push("Split changed to " + window.MyGym.PROGRAMS[parsed.splitId].shortName);
    }
    if (typeof parsed.calorieAdjust === "number" && parsed.calorieAdjust >= -600 && parsed.calorieAdjust <= 600) {
      next.coach.calorieAdjust = parsed.calorieAdjust;
      applied.push("Calorie adjustment set to " + (parsed.calorieAdjust >= 0 ? "+" : "") + parsed.calorieAdjust + " kcal");
    }
    if (typeof parsed.proteinOverrideG === "number" && parsed.proteinOverrideG >= 80 && parsed.proteinOverrideG <= 300) {
      next.coach.proteinOverrideG = Math.round(parsed.proteinOverrideG);
      applied.push("Protein target updated to " + next.coach.proteinOverrideG + "g");
    }
    if (typeof parsed.deloadActive === "boolean") {
      next.coach.deloadActive = parsed.deloadActive;
      applied.push("Deload mode: " + (parsed.deloadActive ? "ON" : "OFF"));
    }
    if (typeof parsed.customBanner === "string") {
      next.coach.customBanner = parsed.customBanner.slice(0, 240);
      applied.push("Coach note updated");
    }
    if (parsed.exerciseSwaps && typeof parsed.exerciseSwaps === "object") {
      Object.keys(parsed.exerciseSwaps).forEach(function (k) {
        var targetId = parsed.exerciseSwaps[k];
        if (exMap[k] && exMap[targetId]) {
          next.coach.exerciseSwaps[k] = targetId;
          applied.push("Swapped " + exMap[k].name + " -> " + exMap[targetId].name);
        }
      });
    }
    if (parsed.exerciseOverrides && typeof parsed.exerciseOverrides === "object") {
      Object.keys(parsed.exerciseOverrides).forEach(function (id) {
        if (exMap[id] && typeof parsed.exerciseOverrides[id] === "object") {
          next.coach.exerciseOverrides[id] = parsed.exerciseOverrides[id];
          applied.push("Updated prescription for " + exMap[id].name);
        }
      });
    }

    if (!applied.length) {
      return { ok: false, error: "JSON parsed, but contained no recognized coach update fields." };
    }

    return { ok: true, state: next, applied: applied };
  }

  window.MyGym.Engine = {
    getExerciseMap: getExerciseMap,
    getEquipmentMap: getEquipmentMap,
    lbsToKg: lbsToKg,
    kgToLbs: kgToLbs,
    roundToStep: roundToStep,
    toDisplayWeight: toDisplayWeight,
    toDisplayWeightForExercise: toDisplayWeightForExercise,
    snapToExerciseWeight: snapToExerciseWeight,
    stepExerciseWeight: stepExerciseWeight,
    fromDisplayWeight: fromDisplayWeight,
    formatWeight: formatWeight,
    getPhaseInfo: getPhaseInfo,
    calculateRecompTargets: calculateRecompTargets,
    analyzeRecompTrend: analyzeRecompTrend,
    estimate1RM: estimate1RM,
    detectPlateau: detectPlateau,
    getTargetPrescription: getTargetPrescription,
    getWarmupSets: getWarmupSets,
    buildWorkoutSession: buildWorkoutSession,
    calibrateRemainingSets: calibrateRemainingSets,
    completeWorkout: completeWorkout,
    getWeeklyMuscleVolume: getWeeklyMuscleVolume,
    getWorkoutStreak: getWorkoutStreak,
    generateCoachReport: generateCoachReport,
    applyCoachUpdate: applyCoachUpdate
  };
})();
