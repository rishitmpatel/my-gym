(function () {
  var Storage = window.MyGym.Storage;
  var Engine = window.MyGym.Engine;
  var Charts = window.MyGym.Charts;
  var PROGRAMS = window.MyGym.PROGRAMS;
  var EQUIPMENT = window.MyGym.EQUIPMENT;
  var EXERCISES = window.MyGym.EXERCISES;

  var state = Storage.loadState();
  var activeTab = "coach";
  var guideFilter = "all";
  var guideQuery = "";
  var selectedChartExId = "vr1_chest_press";
  var reportDays = 14;
  var timerRemaining = 0;
  var timerInterval = null;
  var lastBackTap = 0;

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

  function startTimer(sec) {
    if (!sec || sec <= 0) return;
    timerRemaining = sec;
    renderTimerBar();
    clearInterval(timerInterval);
    timerInterval = setInterval(function () {
      timerRemaining--;
      if (timerRemaining <= 0) {
        stopTimer();
        triggerAlert();
        showToast("Rest complete — start your next set!");
      } else {
        renderTimerBar();
      }
    }, 1000);
  }

  function adjustTimer(delta) {
    timerRemaining = Math.max(0, timerRemaining + delta);
    if (timerRemaining === 0) stopTimer();
    else renderTimerBar();
  }

  function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerRemaining = 0;
    renderTimerBar();
  }

  function renderTimerBar() {
    var bar = document.getElementById("restTimerBar");
    var cd = document.getElementById("restCountdown");
    if (!bar || !cd) return;
    if (timerRemaining <= 0) {
      bar.classList.add("hidden");
      return;
    }
    var m = Math.floor(timerRemaining / 60);
    var s = timerRemaining % 60;
    cd.textContent = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    bar.classList.remove("hidden");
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
    sub.textContent = getActiveSplit().shortName + " • 100% Offline";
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

    var dayStrip = split.days.map(function (d, idx) {
      var active = idx === dayIdx ? "active" : "";
      return (
        '<div class="day-pill ' + active + '" onclick="window.MyGymApp.selectDay(' + idx + ')">' +
          '<div class="d-num">DAY ' + d.dayNumber + '</div>' +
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

    var todayPreviewHtml = !state.activeSession
      ? (
        '<div class="card card-highlight">' +
          '<div class="card-title"><span>Next Up: Day ' + today.dayNumber + ' — ' + esc(today.title) + '</span><span class="pill pill-cyan">~' + today.estMinutes + ' min</span></div>' +
          '<p class="small muted" style="margin:0 0 10px;">' + esc(today.subtitle) + ' + ' + today.cardioMinutes + 'm fat-burn cardio finisher</p>' +
          '<div class="day-strip" style="margin-bottom:12px;">' + dayStrip + '</div>' +
          '<div class="field"><label>How are you feeling today?</label>' +
            '<div class="chip-row">' +
              '<button class="chip active" id="rd_normal" onclick="window.MyGymApp.startSessionWithReadiness(\'' + today.id + '\', \'normal\')">⚡ Normal</button>' +
              '<button class="chip" id="rd_great" onclick="window.MyGymApp.startSessionWithReadiness(\'' + today.id + '\', \'great\')">🔥 Great (+Energy)</button>' +
              '<button class="chip" id="rd_tired" onclick="window.MyGymApp.startSessionWithReadiness(\'' + today.id + '\', \'tired\')">😴 Tired (-1 Set)</button>' +
              '<button class="chip" id="rd_express" onclick="window.MyGymApp.startSessionWithReadiness(\'' + today.id + '\', \'express_30\')">⏱️ 30m Express</button>' +
            '</div>' +
          '</div>' +
          '<button class="btn btn-primary" onclick="window.MyGymApp.startSessionWithReadiness(\'' + today.id + '\', \'normal\')">Start Day ' + today.dayNumber + ' Workout</button>' +
        '</div>'
      )
      : "";

    var lastLog = (state.bodyLogs || []).slice(-1)[0];
    var waistDisplay = state.profile.currentWaistIn + " in";

    return (
      customBannerHtml +
      activeAlert +
      '<div class="card">' +
        '<div class="card-title"><span>' + esc(phase.phase) + '</span><span class="pill pill-cyan">' + state.workouts.length + ' Sessions</span></div>' +
        '<p class="small muted" style="margin:0 0 8px;">' + esc(phase.summary) + '</p>' +
        '<div class="coach-reason">' + esc(trend.headline) + ' — ' + esc(trend.advice) + '</div>' +
      '</div>' +
      todayPreviewHtml +
      '<div class="card">' +
        '<div class="card-title"><span>Daily Recomp Nutrition Targets</span><span class="pill pill-emerald">' + targets.calories + ' kcal</span></div>' +
        '<div class="grid-3" style="margin-top:8px;">' +
          '<div class="stat-box"><div class="stat-val">' + targets.proteinG + 'g</div><div class="stat-lbl">Protein Goal</div></div>' +
          '<div class="stat-box"><div class="stat-val">' + targets.carbsG + 'g</div><div class="stat-lbl">Carbs</div></div>' +
          '<div class="stat-box"><div class="stat-val">' + targets.fatG + 'g</div><div class="stat-lbl">Fats</div></div>' +
        '</div>' +
        '<p class="dim" style="margin:8px 0 0;">Hit protein first every day to build muscle while losing belly fat • ' + targets.waterLiters + 'L water • ' + targets.stepsTarget.toLocaleString() + '+ steps</p>' +
      '</div>' +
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
        '<button class="btn btn-cyan" onclick="window.MyGymApp.logBodyCheckIn()">Save Today\'s Check-In (' + waistDisplay + ')</button>' +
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

    var headerCard =
      '<div class="card card-highlight">' +
        '<div class="card-title"><span>Day ' + sess.dayNumber + ': ' + esc(sess.title) + '</span><span class="pill pill-emerald">' + doneSets + ' / ' + totalSets + ' sets</span></div>' +
        '<div class="small muted" style="margin-bottom:10px;">Warm-up: ' + esc(sess.warmupText) + '</div>' +
        '<div class="btn-row">' +
          '<button class="btn btn-sm ' + (sess.warmupDone ? "btn-primary" : "") + '" onclick="window.MyGymApp.toggleWarmup()">' + (sess.warmupDone ? "✓ Warm-Up Done" : "Mark Warm-Up Done") + '</button>' +
          '<button class="btn btn-sm btn-danger" onclick="window.MyGymApp.cancelActiveWorkout()">Discard</button>' +
        '</div>' +
      '</div>';

    var itemCards = sess.items.map(function (it, idx) {
      var ex = exMap[it.exerciseId];
      if (!ex) return "";
      var eq = eqMap[ex.equipmentId];
      var allDone = it.sets.every(function (s) { return s.done; });
      var stepDisplay = unit === "kg" ? (ex.stepLbs >= 10 ? 5 : 2.5) : (ex.stepLbs || 5);
      var warmupTxt = (it.warmups && it.warmups.length)
        ? '<div class="dim">Warm-up: ' + it.warmups.map(function (w) { return Engine.formatWeight(w.weightLbs, unit, ex.loadMode) + ' × ' + w.reps; }).join(", ") + '</div>'
        : "";

      var rowsHtml = it.sets.map(function (s, sIdx) {
        var dispW = Engine.toDisplayWeight(s.weightLbs, unit);
        var isLoadable = ex.loadMode !== "bodyweight" && ex.loadMode !== "timed";
        var weightControl = isLoadable
          ? '<div class="stepper"><button onclick="window.MyGymApp.stepSetWeight(' + idx + ',' + sIdx + ',-' + stepDisplay + ')">−</button><span>' + dispW + uLbl + '</span><button onclick="window.MyGymApp.stepSetWeight(' + idx + ',' + sIdx + ',' + stepDisplay + ')">+</button></div>'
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
            '<div style="display:flex;gap:10px;align-items:center;">' +
              (eq ? '<img class="ex-thumb" src="' + esc(eq.image) + '" alt="' + esc(eq.name) + '" onclick="window.MyGymApp.openExerciseGuide(\'' + ex.id + '\')"/>' : '') +
              '<div>' +
                '<div style="font-weight:800;font-size:15px;">' + esc(ex.name) + '</div>' +
                '<div class="dim">' + esc(ex.primaryMuscle) + ' • Target ' + ex.minReps + '–' + ex.maxReps + (ex.loadMode === "timed" ? 's' : ' reps') + ' • ' + (ex.loadMode === "dumbbell_each" ? "Weight = EACH hand" : ex.loadMode === "barbell_total" ? "Bar + plates total" : esc(eq ? eq.name : "")) + '</div>' +
                warmupTxt +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="coach-reason">' + esc(it.coachReason) + '</div>' +
          (it.calibrationBanner ? '<div class="calibration-note">' + esc(it.calibrationBanner) + '</div>' : '') +
          '<div class="btn-row">' +
            '<button class="btn btn-sm" onclick="window.MyGymApp.openExerciseGuide(\'' + ex.id + '\')">📸 Guide & Form</button>' +
            '<button class="btn btn-sm" onclick="window.MyGymApp.openSwapModal(' + idx + ')">🔄 Machine Busy?</button>' +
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
            '<div style="display:flex;gap:10px;align-items:center;">' +
              (cardioEq ? '<img class="ex-thumb" src="' + esc(cardioEq.image) + '" onclick="window.MyGymApp.openExerciseGuide(\'' + cardioEx.id + '\')"/>' : '') +
              '<div>' +
                '<div style="font-weight:800;font-size:15px;">Fat-Burn Finisher: ' + esc(cardioEx.name) + '</div>' +
                '<div class="dim">Target: ' + sess.cardio.targetMinutes + ' min Zone 2 fat burn</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="coach-reason">' + esc(cardioEx.setupCues) + '</div>' +
          '<div class="btn-row" style="align-items:center;justify-content:space-between;">' +
            '<div class="stepper" style="width:140px;"><button onclick="window.MyGymApp.stepCardioMin(-2)">−</button><span>' + sess.cardio.completedMinutes + ' min</span><button onclick="window.MyGymApp.stepCardioMin(2)">+</button></div>' +
            '<button class="btn btn-sm" onclick="window.MyGymApp.openCardioSwapModal()">🔄 Swap Cardio</button>' +
            '<button class="btn btn-sm ' + (sess.cardio.done ? "btn-primary" : "btn-cyan") + '" onclick="window.MyGymApp.toggleCardioDone()">' + (sess.cardio.done ? "✓ Cardio Done" : "Complete Cardio") + '</button>' +
          '</div>' +
        '</div>'
      )
      : "";

    var finishBtn = '<button class="btn btn-primary" style="padding:14px;font-size:16px;" onclick="window.MyGymApp.finishActiveWorkout()">🏁 Finish & Save Workout</button>';

    return headerCard + itemCards + cardioCard + finishBtn;
  }

  // ---------------- TAB 3: GYM GUIDE ----------------
  function renderGuideTab() {
    var q = guideQuery.trim().toLowerCase();
    var filtered = EQUIPMENT.filter(function (eq) {
      if (guideFilter !== "all" && eq.category !== guideFilter) return false;
      if (!q) return true;
      var hay = (eq.name + " " + eq.muscles.primary.join(" ") + " " + eq.locationTip).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    var cats = [
      { id: "all", label: "All (" + EQUIPMENT.length + ")" },
      { id: "machine", label: "VR1 Machines" },
      { id: "freeweight", label: "Weights & Benches" },
      { id: "cardio", label: "Cardio" },
      { id: "core", label: "Core & Mat" }
    ];

    var cards = filtered.map(function (eq) {
      return (
        '<div class="eq-card" onclick="window.MyGymApp.openEquipmentModal(\'' + eq.id + '\')">' +
          '<img src="' + esc(eq.image) + '" alt="' + esc(eq.name) + '" loading="lazy"/>' +
          '<div class="eq-card-body">' +
            '<div class="eq-name">' + esc(eq.name) + '</div>' +
            '<div class="dim">' + esc(eq.muscles.primary.slice(0, 2).join(", ")) + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="card">' +
        '<div class="card-title">Your Gym Equipment Guide <span class="pill pill-emerald">22 Items</span></div>' +
        '<p class="small muted" style="margin:0 0 10px;">Tap any machine from your gym photos to view seat setup, form steps & mistakes to avoid.</p>' +
        '<input type="text" placeholder="Search machine, muscle, dumbbell..." value="' + esc(guideQuery) + '" oninput="window.MyGymApp.setGuideQuery(this.value)" style="margin-bottom:10px;"/>' +
        '<div class="chip-row">' +
          cats.map(function (c) {
            return '<button class="chip ' + (guideFilter === c.id ? "active" : "") + '" onclick="window.MyGymApp.setGuideFilter(\'' + c.id + '\')">' + c.label + '</button>';
          }).join("") +
        '</div>' +
      '</div>' +
      '<div class="eq-grid">' + (cards || '<div class="muted small">No equipment matches your filter.</div>') + '</div>'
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
          '<strong style="color:var(--emerald);">' + Engine.formatWeight(pr.prWeightLbs, unit, ex.loadMode) + '</strong>' +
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
        '<div class="btn-row">' +
          '<button class="btn btn-sm" onclick="window.MyGymApp.exportFullBackup()">Export JSON Backup</button>' +
          '<button class="btn btn-sm" onclick="window.MyGymApp.openImportBackupModal()">Restore Backup</button>' +
          '<button class="btn btn-sm btn-danger" onclick="window.MyGymApp.confirmResetAll()">Reset All Data</button>' +
        '</div>' +
      '</div>'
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
      state.activeSession = Engine.buildWorkoutSession(dayId, state, readiness);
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
      if (!isNaN(waist) && waist > 15) {
        state.profile.currentWaistIn = waist;
      }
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

    stepSetWeight: function (itemIdx, setIdx, deltaDisplay) {
      var item = state.activeSession.items[itemIdx];
      var s = item.sets[setIdx];
      var unit = state.profile.unit;
      var curDisp = Engine.toDisplayWeight(s.weightLbs, unit);
      var nextDisp = Math.max(0, curDisp + deltaDisplay);
      s.weightLbs = Engine.fromDisplayWeight(nextDisp, unit);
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
        if (item.restSec > 0) startTimer(item.restSec);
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

    openExerciseGuide: function (exId) {
      var ex = Engine.getExerciseMap()[exId];
      var eq = ex ? Engine.getEquipmentMap()[ex.equipmentId] : null;
      if (!ex) return;
      openModal(
        '<div class="card-title"><span>' + esc(ex.name) + '</span><button class="btn-mini" onclick="window.MyGymApp.closeModal()">Close</button></div>' +
        (eq ? '<img class="modal-hero-img" src="' + esc(eq.image) + '" alt="' + esc(eq.name) + '"/>' : '') +
        (eq ? '<div class="dim" style="margin-bottom:8px;">📍 ' + esc(eq.locationTip) + '</div>' : '') +
        '<div><strong>Setup:</strong><p class="small muted">' + esc(ex.setupCues) + '</p></div>' +
        '<div><strong>How to Perform:</strong><p class="small muted">' + esc(ex.formCues) + '</p></div>' +
        '<div><strong>Target Feel:</strong><p class="small" style="color:var(--emerald);">' + esc(ex.feelCue) + '</p></div>' +
        '<div><strong>Common Mistakes:</strong><p class="small" style="color:var(--amber);">' + esc(ex.commonMistakes) + '</p></div>' +
        '<div><strong>How You Progress:</strong><p class="small muted">' + esc(ex.progressionNote) + '</p></div>' +
        (eq ? '<button class="btn btn-sm" onclick="window.MyGymApp.openEquipmentModal(\'' + eq.id + '\')">Full Machine Manual</button>' : '')
      );
    },

    openEquipmentModal: function (eqId) {
      var eq = Engine.getEquipmentMap()[eqId];
      if (!eq) return;
      var linked = EXERCISES.filter(function (ex) {
        return ex.equipmentId === eqId || ex.secondaryEquipmentId === eqId;
      });

      openModal(
        '<div class="card-title"><span>' + esc(eq.name) + '</span><button class="btn-mini" onclick="window.MyGymApp.closeModal()">Close</button></div>' +
        '<img class="modal-hero-img" src="' + esc(eq.image) + '" alt="' + esc(eq.name) + '"/>' +
        '<div class="pill pill-cyan" style="margin-bottom:8px;">' + esc(eq.weightRange) + '</div>' +
        '<p class="small muted" style="margin:0 0 10px;">📍 ' + esc(eq.locationTip) + '</p>' +
        '<strong>1. Machine Setup</strong><ul class="guide-list">' + eq.setupSteps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ul>' +
        '<strong>2. Proper Form</strong><ul class="guide-list">' + eq.howToUse.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ul>' +
        '<div class="coach-reason" style="margin-bottom:10px;"><strong>Breathing:</strong> ' + esc(eq.breathingCue) + '</div>' +
        '<strong>3. Avoid These Mistakes</strong><ul class="guide-list" style="color:#FDE68A;">' + eq.commonMistakes.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ul>' +
        '<div class="calibration-note"><strong>Safety:</strong> ' + esc(eq.safetyTip) + '</div>' +
        (linked.length ? '<div style="margin-top:12px;"><strong>Exercises Using This:</strong><div class="chip-row" style="margin-top:6px;">' + linked.map(function (e) { return '<span class="pill pill-emerald" onclick="window.MyGymApp.openExerciseGuide(\'' + e.id + '\')">' + esc(e.name) + '</span>'; }).join("") + '</div></div>' : '')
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
          return '<button class="btn" style="margin-bottom:8px;justify-content:space-between;" onclick="window.MyGymApp.applyExerciseSwap(' + itemIdx + ',\'' + alt.id + '\')"><span>' + esc(alt.name) + '</span><span class="pill pill-cyan">Use</span></button>';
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

    exportFullBackup: function () {
      var json = JSON.stringify(state);
      if (hasBridge() && typeof window.AndroidBridge.shareText === "function") {
        window.AndroidBridge.shareText("MyGym Coach Backup", json);
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(json).then(function () { showToast("Full backup JSON copied!"); });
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
        state = parsed;
        persist();
        closeModal();
        showToast("Backup restored!");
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

  render();
  showOnboardingIfNeeded();
})();
