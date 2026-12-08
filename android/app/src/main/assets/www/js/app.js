(function () {
  var Storage = window.MyGym.Storage;
  var Engine = window.MyGym.Engine;
  var Charts = window.MyGym.Charts;
  var Animations = window.MyGym.Animations;
  var PROGRAMS = window.MyGym.PROGRAMS;
  var EQUIPMENT = window.MyGym.EQUIPMENT;
  var EXERCISES = window.MyGym.EXERCISES;

  var state = Storage.loadState();
  var activeTab = "coach";
  var guideFilter = "all";
  var guideQuery = "";
  var selectedChartExId = "vr1_chest_press";
  var selectedReadiness = "normal";
  var reportDays = 14;
  var timerRemaining = 0;
  var timerTotal = 0;
  var timerEndTimeMs = 0;
  var timerExerciseName = "";
  var timerInterval = null;
  var sessionClockInterval = null;
  var lastBackTap = 0;

  // Form Studio modal state
  var studioState = {
    exId: null,
    tab: "anim",
    paused: false,
    slow: false,
    phase: "auto"
  };

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hasBridge() {
    return typeof window.AndroidBridge !== "undefined" && window.AndroidBridge !== null;
  }

  function applyKeepScreenOn() {
    if (hasBridge() && typeof window.AndroidBridge.setKeepScreenOn === "function") {
      try {
        window.AndroidBridge.setKeepScreenOn(Boolean(state.profile.keepScreenOn && state.activeSession));
      } catch (e) {}
    }
  }

  function showToast(msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(el._t);
    el._t = setTimeout(function () {
      el.classList.add("hidden");
    }, 2400);
  }

  function persist() {
    Storage.saveState(state);
    applyKeepScreenOn();
  }

  function playBeepFallback() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.value = 0.12;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(function () {
        osc.stop();
        ctx.close();
      }, 220);
    } catch (e) {}
  }

  function triggerAlert() {
    if (state.profile.timerVibrate) {
      if (hasBridge() && typeof window.AndroidBridge.vibrate === "function") {
        window.AndroidBridge.vibrate(250);
      } else if (navigator.vibrate) {
        navigator.vibrate(250);
      }
    }
    if (state.profile.timerSound) {
      if (hasBridge() && typeof window.AndroidBridge.playTimerBeep === "function") {
        window.AndroidBridge.playTimerBeep();
      } else {
        playBeepFallback();
      }
    }
  }

  function scheduleNativeRestNotification(sec, exName) {
    if (hasBridge() && typeof window.AndroidBridge.scheduleRestNotification === "function") {
      try {
        window.AndroidBridge.scheduleRestNotification(Math.max(1, Math.round(sec)), exName || "");
      } catch (e) {}
    }
  }

  function cancelNativeRestNotification() {
    if (hasBridge() && typeof window.AndroidBridge.cancelRestNotification === "function") {
      try {
        window.AndroidBridge.cancelRestNotification();
      } catch (e) {}
    }
  }

  function syncTimerFromClock() {
    if (!timerEndTimeMs || timerEndTimeMs <= 0) return;
    var overdueMs = Date.now() - timerEndTimeMs;
    var rem = Math.max(0, Math.ceil(-overdueMs / 1000));
    timerRemaining = rem;
    if (rem <= 0) {
      var wasVisible = typeof document === "undefined" ? true : !document.hidden;
      stopTimer(true);
      if (wasVisible && overdueMs <= 2500) {
        cancelNativeRestNotification();
        triggerAlert();
      }
      if (wasVisible) {
        showToast("Rest complete — start your next set!");
      }
    } else {
      renderTimerBar();
    }
  }

  function startTimer(sec, exName) {
    if (!sec || sec <= 0) return;
    timerRemaining = sec;
    timerTotal = sec;
    timerExerciseName = exName || "";
    timerEndTimeMs = Date.now() + sec * 1000;
    renderTimerBar();
    scheduleNativeRestNotification(sec, timerExerciseName);
    clearInterval(timerInterval);
    timerInterval = setInterval(syncTimerFromClock, 250);
  }

  function adjustTimer(delta) {
    if (!timerEndTimeMs || timerEndTimeMs <= 0) return;
    timerEndTimeMs += delta * 1000;
    var rem = Math.max(0, Math.ceil((timerEndTimeMs - Date.now()) / 1000));
    timerRemaining = rem;
    if (rem > timerTotal) timerTotal = rem;
    if (rem <= 0) {
      stopTimer(false);
    } else {
      scheduleNativeRestNotification(rem, timerExerciseName);
      renderTimerBar();
    }
  }

  function stopTimer(completedNaturally) {
    clearInterval(timerInterval);
    timerInterval = null;
    timerEndTimeMs = 0;
    timerRemaining = 0;
    timerTotal = 0;
    if (!completedNaturally) {
      cancelNativeRestNotification();
    }
    renderTimerBar();
  }

  function renderTimerBar() {
    var bar = document.getElementById("restTimerBar");
    var cd = document.getElementById("restCountdown");
    var ring = document.getElementById("restRingProgress");
    if (!bar || !cd) return;
    if (timerRemaining <= 0) {
      bar.classList.add("hidden");
      return;
    }
    var m = Math.floor(timerRemaining / 60);
    var s = timerRemaining % 60;
    cd.textContent = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    if (ring && timerTotal > 0) {
      var circ = 113.1;
      var frac = Math.max(0, Math.min(1, timerRemaining / timerTotal));
      ring.setAttribute("stroke-dashoffset", String(Math.round(circ * (1 - frac) * 10) / 10));
    }
    bar.classList.remove("hidden");
  }

  function updateSessionClock() {
    var el = document.getElementById("sessionClock");
    if (!el || !state.activeSession || !state.activeSession.startedAt) return;
    var elapsedSec = Math.max(0, Math.floor((Date.now() - new Date(state.activeSession.startedAt).getTime()) / 1000));
    var mins = Math.floor(elapsedSec / 60);
    var secs = elapsedSec % 60;
    el.textContent = (mins < 10 ? "0" : "") + mins + ":" + (secs < 10 ? "0" : "") + secs;
  }

  function syncSessionClockLoop() {
    clearInterval(sessionClockInterval);
    if (state.activeSession && activeTab === "workout") {
      updateSessionClock();
      sessionClockInterval = setInterval(updateSessionClock, 1000);
    }
  }

  function openModal(html) {
    var overlay = document.getElementById("modalOverlay");
    var sheet = document.getElementById("modalSheet");
    sheet.innerHTML = html;
    overlay.classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("modalOverlay").classList.add("hidden");
  }

  function onBackdropClick(e) {
    if (e.target && e.target.id === "modalOverlay") closeModal();
  }

  function switchTab(tab) {
    activeTab = tab;
    document.querySelectorAll(".nav-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tab);
    });
    render();
    syncTimerFromClock();
    window.scrollTo(0, 0);
  }

  function getActiveSplit() {
    return PROGRAMS[state.profile.splitId] || PROGRAMS.ul_ppl_5;
  }

  function renderHeader() {
    var phase = Engine.getPhaseInfo(state);
    var badge = document.getElementById("phaseBadge");
    var sub = document.getElementById("topSubtitle");
    badge.textContent = phase.badge;
    badge.className = "pill " + (state.coach.deloadActive ? "pill-amber" : "pill-emerald");
    sub.textContent = getActiveSplit().shortName + " • Offline Visual Coach";
  }

  // ---------------- TAB 1: COACH ----------------
  function renderCoachTab() {
    var split = getActiveSplit();
    var dayIdx = state.coach.currentDayIndex % split.days.length;
    var today = split.days[dayIdx];
    var targets = Engine.calculateRecompTargets(state);
    var trend = Engine.analyzeRecompTrend(state);
    var phase = Engine.getPhaseInfo(state);
    var unit = state.profile.unit;
    var uLbl = unit === "kg" ? "kg" : "lb";
    var curW = Engine.toDisplayWeight(state.profile.currentWeightLbs, unit);
    var goalW = Engine.toDisplayWeight(state.profile.goalWeightLbs, unit);

    // Weekly sessions done in last 7 days
    var cutoff = Date.now() - 7 * 86400000;
    var weekSessions = (state.workouts || []).filter(function (w) { return new Date(w.date).getTime() >= cutoff; }).length;
    var weekPct = Math.round((weekSessions / split.daysPerWeek) * 100);
    var lastLog = (state.bodyLogs || []).slice(-1)[0];
    var calPct = lastLog && lastLog.caloriesHit ? 100 : 65;
    var protPct = lastLog && lastLog.proteinHit ? 100 : 60;

    var dayStrip = split.days.map(function (d, idx) {
      var active = idx === dayIdx ? "active" : "";
      var doneBefore = idx < (state.workouts.length % split.days.length);
      return (
        '<div class="day-pill ' + active + '" onclick="window.MyGymApp.selectDay(' + idx + ')">' +
          '<div class="d-num">D' + d.dayNumber + (doneBefore ? " ✓" : "") + '</div>' +
          '<div class="d-name">' + esc(d.title.split(" ")[0]) + '</div>' +
        '</div>'
      );
    }).join("");

    var customBannerHtml = state.coach.customBanner
      ? '<div class="card card-warn"><div class="card-title">Coach Update Note <button class="btn-mini" onclick="window.MyGymApp.clearCustomBanner()">Dismiss</button></div><div class="small">' + esc(state.coach.customBanner) + '</div></div>'
      : "";

    var activeAlert = state.activeSession
      ? '<div class="card card-highlight"><div class="card-title">Workout In Progress <span class="pill pill-emerald">Live</span></div><p class="small muted" style="margin:0 0 10px;">' + esc(state.activeSession.title) + ' — resume where you left off.</p><button class="btn btn-primary" onclick="window.MyGymApp.switchTab(\'workout\')">Resume Active Workout</button></div>'
      : "";

    var readinessChips = [
      { id: "normal", label: "⚡ Normal" },
      { id: "great", label: "🔥 Great (+Energy)" },
      { id: "tired", label: "😴 Tired (-1 Set)" },
      { id: "express_30", label: "⏱️ 30m Express" }
    ].map(function (r) {
      return '<button class="chip ' + (selectedReadiness === r.id ? "active" : "") + '" onclick="window.MyGymApp.setReadiness(\'' + r.id + '\')">' + r.label + '</button>';
    }).join("");

    var todayPreviewHtml = !state.activeSession
      ? (
        '<div class="card card-highlight">' +
          '<div class="card-title"><span>Next Up: Day ' + today.dayNumber + ' — ' + esc(today.title) + '</span><span class="pill pill-cyan">~' + today.estMinutes + 'm</span></div>' +
          '<p class="small muted" style="margin:0 0 10px;">' + esc(today.subtitle) + ' + ' + today.cardioMinutes + 'm fat-burn finisher</p>' +
          '<div class="day-strip" style="margin-bottom:12px;">' + dayStrip + '</div>' +
          '<div class="field"><label>Today\'s Energy Readiness</label><div class="chip-row">' + readinessChips + '</div></div>' +
          '<button class="btn btn-primary" onclick="window.MyGymApp.startSessionWithReadiness(\'' + today.id + '\', \'' + selectedReadiness + '\')">Start Day ' + today.dayNumber + ' Workout</button>' +
        '</div>'
      )
      : "";

    return (
      customBannerHtml +
      activeAlert +
      '<div class="card">' +
        '<div class="card-title"><span>' + esc(phase.phase) + '</span><span class="pill pill-cyan">' + state.workouts.length + ' Total</span></div>' +
        '<p class="small muted" style="margin:0 0 8px;">' + esc(phase.summary) + '</p>' +
        '<div class="ring-row">' +
          Charts.buildRingSvg(weekPct, weekSessions + "/" + split.daysPerWeek, "Weekly Gym", "#22C55E") +
          Charts.buildRingSvg(protPct, targets.proteinG + "g", "Daily Protein", "#38BDF8") +
          Charts.buildRingSvg(calPct, String(targets.calories), "Recomp kcal", "#F59E0B") +
        '</div>' +
        '<div class="coach-reason" style="margin-top:10px;">' + esc(trend.headline) + ' — ' + esc(trend.advice) + '</div>' +
      '</div>' +
      todayPreviewHtml +
      '<div class="card">' +
        '<div class="card-title"><span>Quick Body & Habit Check-In</span><span class="small muted">' + curW + ' ' + uLbl + ' → ' + goalW + ' ' + uLbl + '</span></div>' +
        '<div class="grid-2">' +
          '<div class="field"><label>Weight (' + uLbl + ')</label><input type="number" step="0.5" id="chkWeight" value="' + curW + '"/></div>' +
          '<div class="field"><label>Belly Waist (inches)</label><input type="number" step="0.25" id="chkWaist" value="' + esc(state.profile.currentWaistIn) + '"/></div>' +
        '</div>' +
        '<div class="grid-2" style="margin-bottom:10px;">' +
          '<label class="chip" style="justify-content:center;display:flex;gap:6px;"><input type="checkbox" id="chkProtein" ' + (lastLog && lastLog.proteinHit ? "checked" : "") + '/> Hit Protein (' + targets.proteinG + 'g)</label>' +
          '<label class="chip" style="justify-content:center;display:flex;gap:6px;"><input type="checkbox" id="chkCalories" ' + (lastLog && lastLog.caloriesHit ? "checked" : "") + '/> Stayed ~' + targets.calories + ' kcal</label>' +
        '</div>' +
        '<button class="btn btn-cyan" onclick="window.MyGymApp.logBodyCheckIn()">Save Today\'s Check-In (' + state.profile.currentWaistIn + ' in)</button>' +
      '</div>'
    );
  }

  // ---------------- TAB 2: WORKOUT ----------------
  function renderWorkoutTab() {
    var split = getActiveSplit();
    if (!state.activeSession) {
      var day = split.days[state.coach.currentDayIndex % split.days.length];
      return (
        '<div class="card card-highlight">' +
          '<div class="card-title">Ready to Train?</div>' +
          '<p class="small muted">Next scheduled session: <strong>Day ' + day.dayNumber + ': ' + esc(day.title) + '</strong></p>' +
          '<div class="btn-row" style="margin-top:10px;">' +
            '<button class="btn btn-primary" onclick="window.MyGymApp.startSessionWithReadiness(\'' + day.id + '\', \'normal\')">Start Full Session</button>' +
            '<button class="btn" onclick="window.MyGymApp.startSessionWithReadiness(\'' + day.id + '\', \'express_30\')">Start 30-Min Express</button>' +
          '</div>' +
        '</div>' +
        '<div class="card">' +
          '<div class="card-title">Pick Any Split Day</div>' +
          split.days.map(function (d) {
            return (
              '<div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--border);">' +
                '<div><strong>Day ' + d.dayNumber + ': ' + esc(d.title) + '</strong><div class="dim">' + esc(d.subtitle) + '</div></div>' +
                '<button class="btn btn-sm btn-cyan" onclick="window.MyGymApp.startSessionWithReadiness(\'' + d.id + '\', \'normal\')">Start</button>' +
              '</div>'
            );
          }).join("") +
        '</div>'
      );
    }

    var sess = state.activeSession;
    var exMap = Engine.getExerciseMap();
    var eqMap = Engine.getEquipmentMap();
    var unit = state.profile.unit;
    var uLbl = unit === "kg" ? "kg" : "lb";

    var totalSets = 0;
    var doneSets = 0;
    sess.items.forEach(function (it) {
      it.sets.forEach(function (s) {
        totalSets++;
        if (s.done) doneSets++;
      });
    });
    var pctDone = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;

    var stickyBar =
      '<div class="sticky-prog-bar">' +
        '<div class="prog-head">' +
          '<span>Day ' + sess.dayNumber + ': ' + esc(sess.title) + '</span>' +
          '<span><span id="sessionClock" style="color:var(--cyan);">00:00</span> • <span style="color:var(--emerald);">' + doneSets + '/' + totalSets + ' sets</span></span>' +
        '</div>' +
        '<div class="prog-track"><div class="prog-fill" style="width:' + pctDone + '%"></div></div>' +
      '</div>';

    var headerCard =
      '<div class="card card-highlight">' +
        '<div class="small muted" style="margin-bottom:6px;"><strong>Warm-up:</strong> ' + esc(sess.warmupText) + '</div>' +
        '<div class="breath-cue" style="margin-bottom:10px;">🫁 <strong>Breathing Rule:</strong> Never hold your breath on heavy reps — exhale as you push/pull, inhale on the slow return.</div>' +
        '<div class="btn-row">' +
          '<button class="btn btn-sm ' + (sess.warmupDone ? "btn-primary" : "") + '" onclick="window.MyGymApp.toggleWarmup()">' + (sess.warmupDone ? "✓ Warm-Up Done" : "Mark Warm-Up Done") + '</button>' +
          '<button class="btn btn-sm btn-danger" onclick="window.MyGymApp.cancelActiveWorkout()">Discard</button>' +
        '</div>' +
      '</div>';

    var itemCards = sess.items.map(function (it, idx) {
      var ex = exMap[it.exerciseId];
      if (!ex) return "";
      var eq = eqMap[ex.equipmentId];
      var animInfo = (Animations.EXERCISE_ANIM_MAP && Animations.EXERCISE_ANIM_MAP[ex.id]) || null;
      var allDone = it.sets.every(function (s) { return s.done; });
      var loadLabel = ex.loadMode === "dumbbell_each"
        ? "Weight = EACH dumbbell (pair)"
        : ex.loadMode === "dumbbell_single"
          ? "1 Dumbbell (both hands)"
          : ex.loadMode === "dumbbell_unilateral"
            ? "1 Dumbbell (each side)"
            : ex.loadMode === "barbell_total"
              ? "Bar + plates total"
              : esc(eq ? eq.name : "");
      var warmupTxt = (it.warmups && it.warmups.length)
        ? '<div class="dim">Warm-up: ' + it.warmups.map(function (w) { return Engine.formatWeight(w.weightLbs, unit, ex.loadMode, ex) + ' × ' + w.reps; }).join(", ") + '</div>'
        : "";

      var rowsHtml = it.sets.map(function (s, sIdx) {
        var dispW = Engine.toDisplayWeightForExercise(ex, s.weightLbs, unit);
        var isLoadable = ex.loadMode !== "bodyweight" && ex.loadMode !== "timed";
        var weightControl = isLoadable
          ? '<div class="stepper"><button onclick="window.MyGymApp.stepSetWeight(' + idx + ',' + sIdx + ',-1)">−</button><span>' + dispW + uLbl + '</span><button onclick="window.MyGymApp.stepSetWeight(' + idx + ',' + sIdx + ',1)">+</button></div>'
          : '<div class="small muted" style="text-align:center;">' + (ex.loadMode === "timed" ? "Timed" : "BW") + '</div>';

        var repLbl = ex.loadMode === "timed" ? "s" : "";
        var repsControl =
          '<div class="stepper"><button onclick="window.MyGymApp.stepSetReps(' + idx + ',' + sIdx + ',-1)">−</button><span>' + s.reps + repLbl + '</span><button onclick="window.MyGymApp.stepSetReps(' + idx + ',' + sIdx + ',1)">+</button></div>';

        var feelSel =
          '<select class="feel-select" onchange="window.MyGymApp.setFeel(' + idx + ',' + sIdx + ', this.value)">' +
            '<option value="easy" ' + (s.feel === "easy" ? "selected" : "") + '>Easy</option>' +
            '<option value="good" ' + (s.feel === "good" ? "selected" : "") + '>Good</option>' +
            '<option value="hard" ' + (s.feel === "hard" ? "selected" : "") + '>Hard</option>' +
            '<option value="too_heavy" ' + (s.feel === "too_heavy" ? "selected" : "") + '>Too Heavy</option>' +
          '</select>';

        return (
          '<div class="set-row ' + (s.done ? "done" : "") + '">' +
            '<div class="set-num">S' + s.setNumber + '</div>' +
            weightControl +
            repsControl +
            feelSel +
            '<button class="check-btn ' + (s.done ? "checked" : "") + '" onclick="window.MyGymApp.toggleSetDone(' + idx + ',' + sIdx + ')">✓</button>' +
          '</div>'
        );
      }).join("");

      return (
        '<div class="ex-card ' + (allDone ? "ex-done" : "") + '">' +
          '<div class="ex-head">' +
            '<div style="flex:1;">' +
              '<div style="font-weight:800;font-size:15.5px;">' + esc(ex.name) + '</div>' +
              '<div class="dim">' + esc(ex.primaryMuscle) + ' • Target ' + ex.minReps + '–' + ex.maxReps + (ex.loadMode === "timed" ? 's' : ' reps') + ' • ' + loadLabel + '</div>' +
              warmupTxt +
            '</div>' +
            '<div class="ex-preview-pair">' +
              '<div onclick="window.MyGymApp.openExerciseGuide(\'' + ex.id + '\', \'anim\')">' + Animations.renderMiniDemo(ex.id) + '</div>' +
              (eq ? '<img class="ex-thumb" src="' + esc(eq.image) + '" alt="' + esc(eq.name) + '" onclick="window.MyGymApp.openExerciseGuide(\'' + ex.id + '\', \'photo\')"/>' : '') +
            '</div>' +
          '</div>' +
          '<div class="coach-reason">' + esc(it.coachReason) + '</div>' +
          (animInfo && animInfo.breath ? '<div class="breath-cue">🫁 <strong>Breathing:</strong> ' + esc(animInfo.breath) + '</div>' : '') +
          (it.calibrationBanner ? '<div class="calibration-note">' + esc(it.calibrationBanner) + '</div>' : '') +
          '<div class="btn-row">' +
            '<button class="btn btn-sm btn-cyan" onclick="window.MyGymApp.openExerciseGuide(\'' + ex.id + '\', \'anim\')">🎬 Form Guide</button>' +
            '<button class="btn btn-sm" onclick="window.MyGymApp.openSwapModal(' + idx + ')">🔄 Busy?</button>' +
            '<button class="btn btn-sm" onclick="window.MyGymApp.addExtraSet(' + idx + ')">+ Set</button>' +
          '</div>' +
          rowsHtml +
        '</div>'
      );
    }).join("");

    var cardioEx = exMap[sess.cardio.exerciseId];
    var cardioEq = cardioEx ? eqMap[cardioEx.equipmentId] : null;
    var cardioCard = cardioEx
      ? (
        '<div class="ex-card ' + (sess.cardio.done ? "ex-done" : "") + '">' +
          '<div class="ex-head">' +
            '<div style="flex:1;">' +
              '<div style="font-weight:800;font-size:15.5px;">Fat-Burn Finisher: ' + esc(cardioEx.name) + '</div>' +
              '<div class="dim">Target: ' + sess.cardio.targetMinutes + ' min Zone 2 fat burn</div>' +
            '</div>' +
            '<div class="ex-preview-pair">' +
              '<div onclick="window.MyGymApp.openExerciseGuide(\'' + cardioEx.id + '\', \'anim\')">' + Animations.renderMiniDemo(cardioEx.id) + '</div>' +
              (cardioEq ? '<img class="ex-thumb" src="' + esc(cardioEq.image) + '" onclick="window.MyGymApp.openExerciseGuide(\'' + cardioEx.id + '\', \'photo\')"/>' : '') +
            '</div>' +
          '</div>' +
          '<div class="coach-reason">' + esc(cardioEx.setupCues) + '</div>' +
          '<div class="btn-row" style="align-items:center;justify-content:space-between;">' +
            '<div class="stepper" style="width:136px;"><button onclick="window.MyGymApp.stepCardioMin(-2)">−</button><span>' + sess.cardio.completedMinutes + ' min</span><button onclick="window.MyGymApp.stepCardioMin(2)">+</button></div>' +
            '<button class="btn btn-sm" onclick="window.MyGymApp.openCardioSwapModal()">🔄 Swap</button>' +
            '<button class="btn btn-sm ' + (sess.cardio.done ? "btn-primary" : "btn-cyan") + '" onclick="window.MyGymApp.toggleCardioDone()">' + (sess.cardio.done ? "✓ Done" : "Complete") + '</button>' +
          '</div>' +
        '</div>'
      )
      : "";

    var finishBtn = '<button class="btn btn-primary" style="padding:14px;font-size:16px;" onclick="window.MyGymApp.finishActiveWorkout()">🏁 Finish & Save Workout</button>';

    return stickyBar + headerCard + itemCards + cardioCard + finishBtn;
  }

  // ---------------- TAB 3: FORM & GEAR GUIDE ----------------
  function renderGuideTab() {
    var q = guideQuery.trim().toLowerCase();
    var filteredEq = EQUIPMENT.filter(function (eq) {
      if (guideFilter === "exercises") return false;
      if (guideFilter !== "all" && eq.category !== guideFilter) return false;
      if (!q) return true;
      var hay = (eq.name + " " + eq.muscles.primary.join(" ") + " " + eq.locationTip).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    var filteredEx = EXERCISES.filter(function (ex) {
      if (guideFilter !== "exercises") return false;
      if (!q) return true;
      return (ex.name + " " + ex.primaryMuscle).toLowerCase().indexOf(q) !== -1;
    });

    var cats = [
      { id: "all", label: "All Gear (" + EQUIPMENT.length + ")" },
      { id: "exercises", label: "🎬 Form Guides (" + EXERCISES.length + ")" },
      { id: "machine", label: "VR1 Machines" },
      { id: "freeweight", label: "Weights & Benches" },
      { id: "cardio", label: "Cardio" },
      { id: "core", label: "Core & Mat" }
    ];

    var bodyHtml = "";
    if (guideFilter === "exercises") {
      bodyHtml = '<div class="eq-grid">' + filteredEx.map(function (ex) {
        var riskBadge = ex.safetyRisk === "high"
          ? '<span class="pill pill-coral" style="margin-top:4px;align-self:flex-start;">⚠️ High Caution</span>'
          : ex.safetyRisk === "moderate"
            ? '<span class="pill pill-amber" style="margin-top:4px;align-self:flex-start;">⚡ Form Caution</span>'
            : '';
        return (
          '<div class="eq-card" onclick="window.MyGymApp.openExerciseGuide(\'' + ex.id + '\', \'anim\')">' +
            '<div style="padding:8px 8px 0;">' + Animations.renderMiniDemo(ex.id).replace('class="anim-stage mini-stage"', 'class="anim-stage"') + '</div>' +
            '<div class="eq-card-body">' +
              '<div class="eq-name">' + esc(ex.name) + '</div>' +
              '<div class="dim">' + esc(ex.primaryMuscle) + ' • Tap for form</div>' +
              riskBadge +
            '</div>' +
          '</div>'
        );
      }).join("") + '</div>';
    } else {
      bodyHtml = '<div class="eq-grid">' + (filteredEq.map(function (eq) {
        return (
          '<div class="eq-card" onclick="window.MyGymApp.openEquipmentModal(\'' + eq.id + '\')">' +
            '<img src="' + esc(eq.image) + '" alt="' + esc(eq.name) + '" loading="lazy"/>' +
            '<div class="eq-card-body">' +
              '<div class="eq-name">' + esc(eq.name) + '</div>' +
              '<div class="dim">' + esc(eq.muscles.primary.slice(0, 2).join(", ")) + '</div>' +
            '</div>' +
          '</div>'
        );
      }).join("") || '<div class="muted small">No equipment matches your filter.</div>') + '</div>';
    }

    return (
      '<div class="card">' +
        '<div class="card-title">Visual Form Studio & Gym Gear <span class="pill pill-emerald">' + EXERCISES.length + ' Guides</span></div>' +
        '<p class="small muted" style="margin:0 0 10px;">Tap any machine photo or switch to <strong>Form Guides</strong> to see step-by-step form demos, safety notes & muscle maps.</p>' +
        '<input type="text" placeholder="Search machine, exercise, muscle..." value="' + esc(guideQuery) + '" oninput="window.MyGymApp.setGuideQuery(this.value)" style="margin-bottom:10px;"/>' +
        '<div class="chip-row">' +
          cats.map(function (c) {
            return '<button class="chip ' + (guideFilter === c.id ? "active" : "") + '" onclick="window.MyGymApp.setGuideFilter(\'' + c.id + '\')">' + c.label + '</button>';
          }).join("") +
        '</div>' +
      '</div>' +
      bodyHtml
    );
  }

  // ---------------- TAB 4: PROGRESS ----------------
  function renderProgressTab() {
    var unit = state.profile.unit;
    var uLbl = unit === "kg" ? "kg" : "lb";
    var logs = (state.bodyLogs || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });

    var weightPts = logs.map(function (l) {
      return { value: Engine.toDisplayWeight(l.weightLbs, unit), label: l.date.slice(5, 10) };
    });
    var waistPts = logs.filter(function (l) { return typeof l.waistIn === "number"; }).map(function (l) {
      return { value: l.waistIn, label: l.date.slice(5, 10) };
    });

    var wChange = Engine.toDisplayWeight(state.profile.currentWeightLbs - state.profile.startWeightLbs, unit);
    var waistChange = Math.round((state.profile.currentWaistIn - state.profile.startWaistIn) * 10) / 10;
    var streak = Engine.getWorkoutStreak(state);
    var volCounts = Engine.getWeeklyMuscleVolume(state);

    var exMap = Engine.getExerciseMap();
    var trackedOptions = EXERCISES.filter(function (e) { return e.type !== "cardio"; }).map(function (e) {
      return '<option value="' + e.id + '" ' + (selectedChartExId === e.id ? "selected" : "") + '>' + esc(e.name) + '</option>';
    }).join("");

    var exProg = state.exerciseProgress[selectedChartExId];
    var exPts = (exProg && exProg.history ? exProg.history : []).map(function (h) {
      return { value: Engine.toDisplayWeight(h.bestE1RM, unit), label: (h.date || "").slice(5, 10) };
    });

    var prRows = Object.keys(state.exerciseProgress || {}).map(function (id) {
      var pr = state.exerciseProgress[id];
      var ex = exMap[id];
      if (!ex || !pr.prWeightLbs) return "";
      return (
        '<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--border);font-size:13.5px;">' +
          '<span>' + esc(ex.name) + '</span>' +
          '<strong style="color:var(--emerald);">' + Engine.formatWeight(pr.prWeightLbs, unit, ex.loadMode, ex) + '</strong>' +
        '</div>'
      );
    }).join("");

    var histHtml = (state.workouts || []).slice().reverse().slice(0, 12).map(function (w) {
      return (
        '<div style="padding:9px 0;border-bottom:1px solid var(--border);">' +
          '<div style="display:flex;justify-content:space-between;"><strong>' + esc(w.title) + '</strong><span class="dim">' + (w.date || "").slice(0, 10) + '</span></div>' +
          '<div class="dim">' + w.setsCompleted + ' sets • ' + Engine.toDisplayWeight(w.totalVolumeLbs, unit) + ' ' + uLbl + ' lifted • Cardio ' + (w.cardioMinutes || 0) + 'm</div>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="grid-2">' +
        '<div class="stat-box"><div class="stat-val">' + (wChange > 0 ? "+" : "") + wChange + ' ' + uLbl + '</div><div class="stat-lbl">Weight Change</div></div>' +
        '<div class="stat-box"><div class="stat-val">' + (waistChange > 0 ? "+" : "") + waistChange + ' in</div><div class="stat-lbl">Waist (Belly Fat)</div></div>' +
        '<div class="stat-box"><div class="stat-val">' + state.workouts.length + '</div><div class="stat-lbl">Workouts Done</div></div>' +
        '<div class="stat-box"><div class="stat-val">' + streak + ' wk</div><div class="stat-lbl">Active Weeks</div></div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Bodyweight Trend (' + uLbl + ')</div>' +
        Charts.buildLineSvg(weightPts, "#22C55E", uLbl) +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Waistline Trend (Belly Fat Tracker)</div>' +
        Charts.buildLineSvg(waistPts, "#38BDF8", "in") +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Strength Progression (Est. 1RM)</div>' +
        '<select style="margin-bottom:10px;" onchange="window.MyGymApp.setChartExercise(this.value)">' + trackedOptions + '</select>' +
        Charts.buildLineSvg(exPts, "#F59E0B", uLbl) +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Weekly Muscle Balance (Last 7 Days)</div>' +
        Charts.renderMuscleVolumeBars(volCounts) +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Personal Records Wall</div>' +
        (prRows || '<div class="small muted">Complete your first workouts to unlock personal records!</div>') +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Recent Workout History</div>' +
        (histHtml || '<div class="small muted">No completed sessions yet.</div>') +
      '</div>'
    );
  }

  // ---------------- TAB 5: SYNC & SETTINGS ----------------
  function renderSyncTab() {
    var p = state.profile;
    var reportText = Engine.generateCoachReport(state, reportDays);

    return (
      '<div class="card card-highlight">' +
        '<div class="card-title"><span>📡 Wi-Fi AI Coach Check-In</span><span class="pill pill-cyan">Offline → AI</span></div>' +
        '<p class="small muted" style="margin:0 0 10px;">When you are back on Wi-Fi, tap Copy or Share below and paste this summary to your AI coach to review progress or get a new JSON update patch.</p>' +
        '<div class="chip-row" style="margin-bottom:8px;">' +
          '<button class="chip ' + (reportDays === 7 ? "active" : "") + '" onclick="window.MyGymApp.setReportDays(7)">Last 7 Days</button>' +
          '<button class="chip ' + (reportDays === 14 ? "active" : "") + '" onclick="window.MyGymApp.setReportDays(14)">Last 14 Days</button>' +
          '<button class="chip ' + (reportDays === 30 ? "active" : "") + '" onclick="window.MyGymApp.setReportDays(30)">Last 30 Days</button>' +
        '</div>' +
        '<textarea id="aiReportBox" readonly>' + esc(reportText) + '</textarea>' +
        '<div class="btn-row" style="margin-top:8px;">' +
          '<button class="btn btn-primary" style="flex:1;" onclick="window.MyGymApp.copyAiReport()">📋 Copy Report</button>' +
          '<button class="btn btn-cyan" style="flex:1;" onclick="window.MyGymApp.shareAiReport()">📤 Share Report</button>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Apply Coach Update (JSON Patch)</div>' +
        '<p class="dim" style="margin:0 0 8px;">Paste a JSON coach update patch from your AI session here. Your workout history stays 100% intact.</p>' +
        '<textarea id="coachPatchInput" placeholder=\'{"calorieAdjust": -100, "customBanner": "Great waist drop! Keep incline walk at 15 min."}\'></textarea>' +
        '<button class="btn btn-cyan" style="margin-top:8px;" onclick="window.MyGymApp.applyCoachPatch()">Apply Coach Update</button>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Profile & Training Settings</div>' +
        '<div class="field"><label>Training Split</label>' +
          '<select id="setSplit">' +
            Object.keys(PROGRAMS).map(function (k) {
              return '<option value="' + k + '" ' + (p.splitId === k ? "selected" : "") + '>' + esc(PROGRAMS[k].name) + '</option>';
            }).join("") +
          '</select>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="field"><label>Weight Unit</label><select id="setUnit"><option value="lbs" ' + (p.unit === "lbs" ? "selected" : "") + '>lbs (matches dumbbells)</option><option value="kg" ' + (p.unit === "kg" ? "selected" : "") + '>kg</option></select></div>' +
          '<div class="field"><label>Age</label><input type="number" id="setAge" value="' + p.age + '"/></div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="field"><label>Height (cm)</label><input type="number" id="setHeight" value="' + p.heightCm + '"/></div>' +
          '<div class="field"><label>Goal Weight (' + p.unit + ')</label><input type="number" id="setGoalW" value="' + Engine.toDisplayWeight(p.goalWeightLbs, p.unit) + '"/></div>' +
        '</div>' +
        '<div class="grid-2" style="margin-bottom:10px;">' +
          '<label class="chip" style="display:flex;justify-content:center;gap:6px;"><input type="checkbox" id="setScreenOn" ' + (p.keepScreenOn ? "checked" : "") + '/> Keep Screen On</label>' +
          '<label class="chip" style="display:flex;justify-content:center;gap:6px;"><input type="checkbox" id="setDeload" ' + (state.coach.deloadActive ? "checked" : "") + '/> Deload Week Mode</label>' +
        '</div>' +
        '<div class="grid-2" style="margin-bottom:10px;">' +
          '<label class="chip" style="display:flex;justify-content:center;gap:6px;"><input type="checkbox" id="setTimerSound" ' + (p.timerSound ? "checked" : "") + '/> Timer Beep</label>' +
          '<label class="chip" style="display:flex;justify-content:center;gap:6px;"><input type="checkbox" id="setTimerVib" ' + (p.timerVibrate ? "checked" : "") + '/> Timer Vibrate</label>' +
        '</div>' +
        '<button class="btn btn-primary" onclick="window.MyGymApp.saveSettings()">Save Settings</button>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-title">Full Data Backup</div>' +
        '<p class="dim" style="margin:0 0 8px;">Copy or share your JSON backup anytime so your workout logs and PRs are never lost across app updates.</p>' +
        '<div class="btn-row">' +
          '<button class="btn btn-sm btn-primary" onclick="window.MyGymApp.copyFullBackup()">📋 Copy Backup JSON</button>' +
          '<button class="btn btn-sm" onclick="window.MyGymApp.exportFullBackup()">📤 Share Backup</button>' +
          '<button class="btn btn-sm" onclick="window.MyGymApp.openImportBackupModal()">Restore Backup</button>' +
          '<button class="btn btn-sm btn-danger" onclick="window.MyGymApp.confirmResetAll()">Reset All Data</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderStudioModal() {
    var ex = Engine.getExerciseMap()[studioState.exId];
    var eq = ex ? Engine.getEquipmentMap()[ex.equipmentId] : null;
    if (!ex) return;

    var animCfg = (Animations.EXERCISE_ANIM_MAP && Animations.EXERCISE_ANIM_MAP[ex.id]) || {};
    var isIllustrated = Boolean(animCfg.formImage || animCfg.twoPanelSvg);

    var stageHtml = "";
    if (studioState.tab === "anim") {
      stageHtml =
        Animations.renderExerciseAnimation(ex.id, studioState) +
        (isIllustrated
          ? ""
          : '<div class="anim-controls">' +
              '<button class="btn btn-sm ' + (studioState.paused ? "btn-primary" : "") + '" onclick="window.MyGymApp.toggleAnimPause()">' + (studioState.paused ? "▶ Play" : "⏸ Pause") + '</button>' +
              '<button class="btn btn-sm ' + (studioState.slow ? "btn-cyan" : "") + '" onclick="window.MyGymApp.toggleAnimSlow()">' + (studioState.slow ? "0.5x Slow-Mo ✓" : "0.5x Slow-Mo") + '</button>' +
              '<button class="chip ' + (studioState.phase === "auto" ? "active" : "") + '" onclick="window.MyGymApp.setAnimPhase(\'auto\')">Auto</button>' +
              '<button class="chip ' + (studioState.phase === "start" ? "active" : "") + '" onclick="window.MyGymApp.setAnimPhase(\'start\')">1. Start</button>' +
              '<button class="chip ' + (studioState.phase === "peak" ? "active" : "") + '" onclick="window.MyGymApp.setAnimPhase(\'peak\')">2. Peak</button>' +
              '<button class="chip ' + (studioState.phase === "return" ? "active" : "") + '" onclick="window.MyGymApp.setAnimPhase(\'return\')">3. Return</button>' +
            '</div>');
    } else if (studioState.tab === "muscles") {
      stageHtml = Animations.renderMuscleMapSvg(ex.primaryMuscle, ex.secondaryMuscles);
    } else {
      stageHtml = eq
        ? '<img class="modal-hero-img" src="' + esc(eq.image) + '" alt="' + esc(eq.name) + '"/>' +
          '<div class="coach-reason" style="margin-bottom:8px;">📍 ' + esc(eq.locationTip) + ' • ' + esc(eq.weightRange) + '</div>'
        : '<div class="muted small">No machine photo needed.</div>';
    }

    var riskCls = ex.safetyRisk === "high" ? "cue-danger" : ex.safetyRisk === "moderate" ? "cue-warn" : "cue-feel";
    var riskTitle = ex.safetyRisk === "high"
      ? "🛡️ Health & Safety (⚠️ High Caution)"
      : ex.safetyRisk === "moderate"
        ? "🛡️ Health & Safety (⚡ Form Caution)"
        : "🛡️ Health & Safety (Low Risk)";

    openModal(
      '<div class="card-title"><span>' + esc(ex.name) + '</span><button class="btn-mini" onclick="window.MyGymApp.closeModal()">Close</button></div>' +
      '<div class="studio-tabs">' +
        '<button class="studio-tab ' + (studioState.tab === "anim" ? "active" : "") + '" onclick="window.MyGymApp.setStudioTab(\'anim\')">' + (isIllustrated ? '🖼️ Form Guide' : '🎬 Animate') + '</button>' +
        '<button class="studio-tab ' + (studioState.tab === "muscles" ? "active" : "") + '" onclick="window.MyGymApp.setStudioTab(\'muscles\')">🫀 Muscles</button>' +
        '<button class="studio-tab ' + (studioState.tab === "photo" ? "active" : "") + '" onclick="window.MyGymApp.setStudioTab(\'photo\')">📸 Your Gym</button>' +
      '</div>' +
      stageHtml +
      '<div class="cue-cards">' +
        '<div class="cue-card ' + riskCls + '"><div class="cue-head">' + riskTitle + '</div><div class="small">' + esc(ex.healthSafetyNote || "Exhale smoothly on effort — never hold your breath.") + '</div></div>' +
        '<div class="cue-card cue-setup"><div class="cue-head">1. Setup</div><div class="small">' + esc(ex.setupCues) + '</div></div>' +
        '<div class="cue-card cue-form"><div class="cue-head">2. Execution</div><div class="small">' + esc(ex.formCues) + '</div></div>' +
        '<div class="cue-card cue-feel"><div class="cue-head">3. Mind-Muscle Feel</div><div class="small">' + esc(ex.feelCue) + '</div></div>' +
        '<div class="cue-card cue-warn"><div class="cue-head">⚠️ Common Mistake to Avoid</div><div class="small">' + esc(ex.commonMistakes) + '</div></div>' +
      '</div>' +
      (eq ? '<button class="btn btn-sm" style="margin-top:12px;" onclick="window.MyGymApp.openEquipmentModal(\'' + eq.id + '\')">Open Full Machine Manual</button>' : '')
    );
  }

  function render() {
    renderHeader();
    var container = document.getElementById("mainContent");
    if (activeTab === "coach") container.innerHTML = renderCoachTab();
    else if (activeTab === "workout") container.innerHTML = renderWorkoutTab();
    else if (activeTab === "guide") container.innerHTML = renderGuideTab();
    else if (activeTab === "progress") container.innerHTML = renderProgressTab();
    else if (activeTab === "sync") container.innerHTML = renderSyncTab();
    syncSessionClockLoop();
  }

  function showOnboardingIfNeeded() {
    if (state.onboardingDone) return;
    openModal(
      '<div class="card-title"><span>Welcome to MyGym Coach! 🏋️</span><button class="btn-mini" onclick="window.MyGymApp.skipOnboarding()">Skip</button></div>' +
      '<p class="small muted">Personalized to your exact 22 gym machines & dumbbells. Quick setup for your daily calorie & protein targets:</p>' +
      '<div class="grid-2">' +
        '<div class="field"><label>Your Name</label><input type="text" id="obName" value="' + esc(state.profile.name) + '"/></div>' +
        '<div class="field"><label>Sex</label><select id="obSex"><option value="male" selected>Male</option><option value="female">Female</option></select></div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="field"><label>Age</label><input type="number" id="obAge" value="' + state.profile.age + '"/></div>' +
        '<div class="field"><label>Height (cm)</label><input type="number" id="obHeight" value="' + state.profile.heightCm + '"/></div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="field"><label>Current Weight (lbs)</label><input type="number" id="obCurW" value="' + state.profile.currentWeightLbs + '"/></div>' +
        '<div class="field"><label>Goal Weight (lbs)</label><input type="number" id="obGoalW" value="' + state.profile.goalWeightLbs + '"/></div>' +
      '</div>' +
      '<div class="field"><label>Current Belly Waist (inches)</label><input type="number" step="0.5" id="obWaist" value="' + state.profile.currentWaistIn + '"/></div>' +
      '<button class="btn btn-primary" onclick="window.MyGymApp.saveOnboarding()">Build My Personal Plan</button>'
    );
  }

  // ---------------- PUBLIC ACTIONS ----------------
  window.MyGymApp = {
    switchTab: switchTab,
    onBackdropClick: onBackdropClick,
    adjustTimer: adjustTimer,
    stopTimer: stopTimer,

    setReadiness: function (rd) {
      selectedReadiness = rd;
      render();
    },

    skipOnboarding: function () {
      state.onboardingDone = true;
      persist();
      closeModal();
      render();
    },

    saveOnboarding: function () {
      var curW = parseFloat(document.getElementById("obCurW").value) || 185;
      var goalW = parseFloat(document.getElementById("obGoalW").value) || 168;
      var waist = parseFloat(document.getElementById("obWaist").value) || 37;
      state.profile.name = document.getElementById("obName").value.trim() || "Athlete";
      state.profile.sex = document.getElementById("obSex").value;
      state.profile.age = parseInt(document.getElementById("obAge").value, 10) || 26;
      state.profile.heightCm = parseInt(document.getElementById("obHeight").value, 10) || 175;
      state.profile.startWeightLbs = curW;
      state.profile.currentWeightLbs = curW;
      state.profile.goalWeightLbs = goalW;
      state.profile.startWaistIn = waist;
      state.profile.currentWaistIn = waist;
      state.onboardingDone = true;
      state.bodyLogs.push({
        date: new Date().toISOString().slice(0, 10),
        weightLbs: curW,
        waistIn: waist,
        proteinHit: false,
        caloriesHit: false
      });
      persist();
      closeModal();
      showToast("Personal body recomp plan ready!");
      render();
    },

    selectDay: function (idx) {
      state.coach.currentDayIndex = idx;
      persist();
      render();
    },

    clearCustomBanner: function () {
      state.coach.customBanner = "";
      persist();
      render();
    },

    startSessionWithReadiness: function (dayId, readiness) {
      state.activeSession = Engine.buildWorkoutSession(dayId, state, readiness || selectedReadiness);
      persist();
      switchTab("workout");
    },

    logBodyCheckIn: function () {
      var unit = state.profile.unit;
      var rawW = parseFloat(document.getElementById("chkWeight").value);
      var waist = parseFloat(document.getElementById("chkWaist").value);
      var prot = document.getElementById("chkProtein").checked;
      var cals = document.getElementById("chkCalories").checked;
      if (isNaN(rawW) || rawW <= 0) {
        showToast("Enter a valid weight.");
        return;
      }
      var wLbs = Engine.fromDisplayWeight(rawW, unit);
      state.profile.currentWeightLbs = wLbs;
      if (!isNaN(waist) && waist > 15) state.profile.currentWaistIn = waist;
      var today = new Date().toISOString().slice(0, 10);
      var existingIdx = state.bodyLogs.findIndex(function (b) { return b.date === today; });
      var entry = {
        date: today,
        weightLbs: wLbs,
        waistIn: isNaN(waist) ? state.profile.currentWaistIn : waist,
        proteinHit: prot,
        caloriesHit: cals
      };
      if (existingIdx >= 0) state.bodyLogs[existingIdx] = entry;
      else state.bodyLogs.push(entry);
      persist();
      showToast("Check-in saved!");
      render();
    },

    toggleWarmup: function () {
      if (!state.activeSession) return;
      state.activeSession.warmupDone = !state.activeSession.warmupDone;
      persist();
      render();
    },

    stepSetWeight: function (itemIdx, setIdx, direction) {
      var item = state.activeSession.items[itemIdx];
      var s = item.sets[setIdx];
      var ex = Engine.getExerciseMap()[item.exerciseId];
      s.weightLbs = Engine.stepExerciseWeight(ex, s.weightLbs, direction);
      persist();
      render();
    },

    stepSetReps: function (itemIdx, setIdx, delta) {
      var s = state.activeSession.items[itemIdx].sets[setIdx];
      s.reps = Math.max(1, (s.reps || 1) + delta);
      persist();
      render();
    },

    setFeel: function (itemIdx, setIdx, val) {
      var item = state.activeSession.items[itemIdx];
      item.sets[setIdx].feel = val;
      if (item.sets[setIdx].done) {
        var ex = Engine.getExerciseMap()[item.exerciseId];
        Engine.calibrateRemainingSets(item, setIdx, ex, state.profile.unit);
      }
      persist();
      render();
    },

    toggleSetDone: function (itemIdx, setIdx) {
      var item = state.activeSession.items[itemIdx];
      var s = item.sets[setIdx];
      var ex = Engine.getExerciseMap()[item.exerciseId];
      s.done = !s.done;
      if (s.done) {
        Engine.calibrateRemainingSets(item, setIdx, ex, state.profile.unit);
        if (item.restSec > 0) startTimer(item.restSec, ex ? ex.name : "");
      }
      persist();
      render();
    },

    addExtraSet: function (itemIdx) {
      var item = state.activeSession.items[itemIdx];
      var last = item.sets[item.sets.length - 1] || { weightLbs: 0, reps: 10 };
      item.sets.push({
        setNumber: item.sets.length + 1,
        weightLbs: last.weightLbs,
        reps: last.reps,
        feel: "good",
        done: false
      });
      persist();
      render();
    },

    openExerciseGuide: function (exId, initialTab) {
      studioState.exId = exId;
      studioState.tab = initialTab || "anim";
      studioState.paused = false;
      studioState.phase = "auto";
      renderStudioModal();
    },

    setStudioTab: function (tab) { studioState.tab = tab; renderStudioModal(); },
    toggleAnimPause: function () { studioState.paused = !studioState.paused; studioState.phase = "auto"; renderStudioModal(); },
    toggleAnimSlow: function () { studioState.slow = !studioState.slow; renderStudioModal(); },
    setAnimPhase: function (ph) { studioState.phase = ph; studioState.paused = ph !== "auto"; renderStudioModal(); },

    openEquipmentModal: function (eqId) {
      var eq = Engine.getEquipmentMap()[eqId];
      if (!eq) return;
      var linked = EXERCISES.filter(function (ex) {
        return ex.equipmentId === eqId || ex.secondaryEquipmentId === eqId;
      });
      var pri = (eq.muscles && eq.muscles.primary && eq.muscles.primary[0]) || "Full Body";
      var sec = (eq.muscles && eq.muscles.secondary) || [];

      openModal(
        '<div class="card-title"><span>' + esc(eq.name) + '</span><button class="btn-mini" onclick="window.MyGymApp.closeModal()">Close</button></div>' +
        '<img class="modal-hero-img" src="' + esc(eq.image) + '" alt="' + esc(eq.name) + '"/>' +
        '<div class="pill pill-cyan" style="margin-bottom:8px;">' + esc(eq.weightRange) + '</div>' +
        '<p class="small muted" style="margin:0 0 10px;">📍 ' + esc(eq.locationTip) + '</p>' +
        Animations.renderMuscleMapSvg(pri, sec) +
        '<div class="cue-cards">' +
          '<div class="cue-card cue-setup"><div class="cue-head">1. Machine Setup</div><ul class="guide-list">' + eq.setupSteps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ul></div>' +
          '<div class="cue-card cue-form"><div class="cue-head">2. Proper Form</div><ul class="guide-list">' + eq.howToUse.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ul></div>' +
          '<div class="cue-card cue-feel"><div class="cue-head">3. Breathing & Safety</div><div class="small">' + esc(eq.breathingCue) + ' — ' + esc(eq.safetyTip) + '</div></div>' +
          '<div class="cue-card cue-warn"><div class="cue-head">⚠️ Common Mistakes</div><ul class="guide-list">' + eq.commonMistakes.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ul></div>' +
        '</div>' +
        (linked.length ? '<div style="margin-top:12px;"><strong>Tap Exercise to Watch Animation:</strong><div class="chip-row" style="margin-top:6px;">' + linked.map(function (e) { return '<span class="pill pill-emerald" style="cursor:pointer;" onclick="window.MyGymApp.openExerciseGuide(\'' + e.id + '\', \'anim\')">🎬 ' + esc(e.name) + '</span>'; }).join("") + '</div></div>' : '')
      );
    },

    openSwapModal: function (itemIdx) {
      var item = state.activeSession.items[itemIdx];
      var exMap = Engine.getExerciseMap();
      var curEx = exMap[item.exerciseId];
      var swapIds = (curEx && curEx.swaps) || [];

      openModal(
        '<div class="card-title"><span>Swap "' + esc(curEx.name) + '"</span><button class="btn-mini" onclick="window.MyGymApp.closeModal()">Close</button></div>' +
        '<p class="small muted">Machine occupied? Pick an alternative targeting ' + esc(curEx.primaryMuscle) + ':</p>' +
        swapIds.map(function (id) {
          var alt = exMap[id];
          if (!alt) return "";
          var badge = alt.safetyRisk === "high"
            ? '<span class="pill pill-coral">⚠️ High Caution</span>'
            : alt.safetyRisk === "moderate"
              ? '<span class="pill pill-amber">⚡ Caution</span>'
              : '<span class="pill pill-emerald">✓ Safe</span>';
          return '<button class="btn" style="margin-bottom:8px;justify-content:space-between;" onclick="window.MyGymApp.applyExerciseSwap(' + itemIdx + ',\'' + alt.id + '\')"><span>' + esc(alt.name) + '</span><span style="display:flex;gap:6px;align-items:center;">' + badge + '<span class="pill pill-cyan">Use</span></span></button>';
        }).join("")
      );
    },

    applyExerciseSwap: function (itemIdx, newExId) {
      var item = state.activeSession.items[itemIdx];
      var ex = Engine.getExerciseMap()[newExId];
      if (!ex) return;
      var rx = Engine.getTargetPrescription(newExId, state, state.activeSession.readiness);
      var newSets = [];
      for (var i = 0; i < rx.targetSets; i++) {
        newSets.push({ setNumber: i + 1, weightLbs: rx.targetWeightLbs, reps: rx.targetReps, feel: "good", done: false });
      }
      item.exerciseId = newExId;
      item.coachReason = "Swapped cleanly: " + rx.coachReason;
      item.isFirstTime = rx.isFirstTime;
      item.restSec = rx.restSec;
      item.warmups = Engine.getWarmupSets(ex, rx.targetWeightLbs);
      item.sets = newSets;
      item.calibrationBanner = "";
      persist();
      closeModal();
      showToast("Swapped to " + ex.name);
      render();
    },

    openCardioSwapModal: function () {
      var cardioOpts = EXERCISES.filter(function (e) { return e.type === "cardio"; });
      openModal(
        '<div class="card-title"><span>Swap Cardio Finisher</span><button class="btn-mini" onclick="window.MyGymApp.closeModal()">Close</button></div>' +
        cardioOpts.map(function (c) {
          return '<button class="btn" style="margin-bottom:8px;justify-content:space-between;" onclick="window.MyGymApp.applyCardioSwap(\'' + c.id + '\')"><span>' + esc(c.name) + '</span><span class="pill pill-emerald">Select</span></button>';
        }).join("")
      );
    },

    applyCardioSwap: function (cardioId) {
      state.activeSession.cardio.exerciseId = cardioId;
      persist();
      closeModal();
      render();
    },

    stepCardioMin: function (delta) {
      state.activeSession.cardio.completedMinutes = Math.max(2, (state.activeSession.cardio.completedMinutes || 10) + delta);
      persist();
      render();
    },

    toggleCardioDone: function () {
      state.activeSession.cardio.done = !state.activeSession.cardio.done;
      persist();
      render();
    },

    cancelActiveWorkout: function () {
      openModal(
        '<div class="card-title">Discard Workout?</div>' +
        '<p class="small muted">This cancels the current un-saved workout session.</p>' +
        '<div class="btn-row"><button class="btn btn-danger" onclick="window.MyGymApp.confirmDiscardWorkout()">Yes, Discard</button><button class="btn" onclick="window.MyGymApp.closeModal()">Keep Training</button></div>'
      );
    },

    confirmDiscardWorkout: function () {
      state.activeSession = null;
      stopTimer();
      persist();
      closeModal();
      render();
    },

    finishActiveWorkout: function () {
      var doneCount = 0;
      state.activeSession.items.forEach(function (it) {
        it.sets.forEach(function (s) { if (s.done) doneCount++; });
      });
      if (doneCount === 0 && !state.activeSession.cardio.done) {
        showToast("Check off at least 1 set before finishing!");
        return;
      }
      var result = Engine.completeWorkout(state, state.activeSession);
      state = result.state;
      stopTimer();
      persist();

      var sum = result.summary;
      var unit = state.profile.unit;
      var uLbl = unit === "kg" ? "kg" : "lb";
      var prHtml = sum.newPRs.length
        ? '<div class="card card-highlight" style="margin:10px 0;"><div class="card-title">🏆 New Personal Records!</div>' + sum.newPRs.map(function (pr) { return '<div class="small">• ' + esc(pr.name) + '</div>'; }).join("") + '</div>'
        : "";
      var deloadHtml = sum.deloadTriggered
        ? '<div class="calibration-note" style="margin-bottom:10px;">Next week triggers an automatic Deload Week (-15% weight) for super-recovery!</div>'
        : "";

      openModal(
        '<div class="card-title">🎉 Workout Complete!</div>' +
        '<div class="grid-3" style="margin:10px 0;">' +
          '<div class="stat-box"><div class="stat-val">' + sum.setsCompleted + '</div><div class="stat-lbl">Sets Done</div></div>' +
          '<div class="stat-box"><div class="stat-val">' + Engine.toDisplayWeight(sum.totalVolumeLbs, unit) + '</div><div class="stat-lbl">' + uLbl + ' Lifted</div></div>' +
          '<div class="stat-box"><div class="stat-val">' + sum.cardioMinutes + 'm</div><div class="stat-lbl">Cardio</div></div>' +
        '</div>' +
        prHtml +
        deloadHtml +
        '<strong>Next Time Coach Adjustments:</strong>' +
        '<ul class="guide-list">' + sum.progressionSummary.slice(0, 6).map(function (p) { return '<li><strong>' + esc(p.name) + ':</strong> ' + esc(p.nextText) + '</li>'; }).join("") + '</ul>' +
        '<button class="btn btn-primary" onclick="window.MyGymApp.closeModal(); window.MyGymApp.switchTab(\'coach\')">Back to Coach Home</button>'
      );
      render();
    },

    setGuideFilter: function (cat) { guideFilter = cat; render(); },
    setGuideQuery: function (q) { guideQuery = q; render(); },
    setChartExercise: function (id) { selectedChartExId = id; render(); },
    setReportDays: function (d) { reportDays = d; render(); },

    copyAiReport: function () {
      var txt = document.getElementById("aiReportBox").value;
      if (hasBridge() && typeof window.AndroidBridge.copyToClipboard === "function") {
        window.AndroidBridge.copyToClipboard("MyGym Report", txt);
        showToast("Copied report to clipboard!");
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(txt).then(function () { showToast("Copied report!"); });
      }
    },

    shareAiReport: function () {
      var txt = document.getElementById("aiReportBox").value;
      if (hasBridge() && typeof window.AndroidBridge.shareText === "function") {
        window.AndroidBridge.shareText("MyGym Coach Check-In", txt);
      } else if (navigator.share) {
        navigator.share({ title: "MyGym Coach Check-In", text: txt });
      } else {
        window.MyGymApp.copyAiReport();
      }
    },

    applyCoachPatch: function () {
      var raw = document.getElementById("coachPatchInput").value.trim();
      if (!raw) {
        showToast("Paste a JSON patch first.");
        return;
      }
      var res = Engine.applyCoachUpdate(state, raw);
      if (!res.ok) {
        showToast(res.error);
        return;
      }
      state = res.state;
      persist();
      showToast("Coach update applied!");
      openModal(
        '<div class="card-title">✅ Coach Update Applied</div>' +
        '<ul class="guide-list">' + res.applied.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join("") + '</ul>' +
        '<button class="btn btn-primary" onclick="window.MyGymApp.closeModal(); window.MyGymApp.switchTab(\'coach\')">Done</button>'
      );
      render();
    },

    saveSettings: function () {
      var newUnit = document.getElementById("setUnit").value;
      var goalDisp = parseFloat(document.getElementById("setGoalW").value);
      state.profile.splitId = document.getElementById("setSplit").value;
      state.profile.unit = newUnit;
      state.profile.age = parseInt(document.getElementById("setAge").value, 10) || state.profile.age;
      state.profile.heightCm = parseInt(document.getElementById("setHeight").value, 10) || state.profile.heightCm;
      if (!isNaN(goalDisp) && goalDisp > 50) {
        state.profile.goalWeightLbs = Engine.fromDisplayWeight(goalDisp, newUnit);
      }
      state.profile.keepScreenOn = document.getElementById("setScreenOn").checked;
      state.profile.timerSound = document.getElementById("setTimerSound").checked;
      state.profile.timerVibrate = document.getElementById("setTimerVib").checked;
      state.coach.deloadActive = document.getElementById("setDeload").checked;
      persist();
      showToast("Settings saved!");
      render();
    },

    copyFullBackup: function () {
      var json = JSON.stringify(state);
      if (hasBridge() && typeof window.AndroidBridge.copyToClipboard === "function") {
        window.AndroidBridge.copyToClipboard("MyGym Backup", json);
        showToast("Full backup JSON copied!");
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(json).then(function () { showToast("Full backup JSON copied!"); });
      } else {
        openModal(
          '<div class="card-title"><span>Copy Backup JSON</span><button class="btn-mini" onclick="window.MyGymApp.closeModal()">Close</button></div>' +
          '<textarea readonly>' + esc(json) + '</textarea>'
        );
      }
    },

    exportFullBackup: function () {
      var json = JSON.stringify(state);
      if (hasBridge() && typeof window.AndroidBridge.shareText === "function") {
        window.AndroidBridge.shareText("MyGym Coach Backup", json);
      } else if (navigator.share) {
        navigator.share({ title: "MyGym Coach Backup", text: json });
      } else {
        window.MyGymApp.copyFullBackup();
      }
    },

    openImportBackupModal: function () {
      openModal(
        '<div class="card-title"><span>Restore Full Backup</span><button class="btn-mini" onclick="window.MyGymApp.closeModal()">Close</button></div>' +
        '<textarea id="backupRestoreBox" placeholder="Paste full MyGym JSON backup..."></textarea>' +
        '<button class="btn btn-primary" style="margin-top:8px;" onclick="window.MyGymApp.restoreBackup()">Restore Data</button>'
      );
    },

    restoreBackup: function () {
      try {
        var parsed = JSON.parse(document.getElementById("backupRestoreBox").value);
        if (!parsed || !parsed.profile) throw new Error("Invalid");
        state = Storage.migrateState(parsed);
        persist();
        closeModal();
        showToast("Backup restored & migrated!");
        render();
      } catch (e) {
        showToast("Invalid backup JSON.");
      }
    },

    confirmResetAll: function () {
      openModal(
        '<div class="card-title">Reset All App Data?</div>' +
        '<p class="small muted">This deletes your workout logs and check-ins permanently.</p>' +
        '<div class="btn-row"><button class="btn btn-danger" onclick="window.MyGymApp.doResetAll()">Reset Everything</button><button class="btn" onclick="window.MyGymApp.closeModal()">Cancel</button></div>'
      );
    },

    doResetAll: function () {
      state = Storage.resetAllState();
      stopTimer();
      closeModal();
      render();
      showOnboardingIfNeeded();
    },

    closeModal: closeModal
  };

  window.handleAndroidBack = function () {
    var overlay = document.getElementById("modalOverlay");
    if (overlay && !overlay.classList.contains("hidden")) {
      closeModal();
      return "handled";
    }
    if (activeTab !== "coach") {
      switchTab("coach");
      return "handled";
    }
    var now = Date.now();
    if (now - lastBackTap < 2000) {
      return "exit";
    }
    lastBackTap = now;
    showToast("Press back again to exit");
    return "handled";
  };

  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) {
        syncTimerFromClock();
        updateSessionClock();
      }
    });
  }
  if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("focus", function () {
      syncTimerFromClock();
      updateSessionClock();
    });
  }

  render();
  showOnboardingIfNeeded();
})();
