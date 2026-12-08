(function () {
  window.MyGym = window.MyGym || {};

  var EXERCISE_ANIM_MAP = {
    vr1_chest_press: {
      scene: "seated_chest_press",
      tempo: "1s Push • 1s Squeeze • 2.5s Lower",
      breath: "Exhale pushing forward • Inhale returning",
      angleTip: "Handles aligned with mid-chest, shoulders back into pad"
    },
    incline_db_press: {
      scene: "incline_bench_press",
      formImage: "images/forms/incline_db_press.jpg",
      tempo: "1s Press • 2.5s Lower",
      breath: "Exhale pressing up • Inhale lowering",
      angleTip: "30° bench angle • Elbows tucked 45° from ribs"
    },
    flat_db_press: {
      scene: "flat_bench_press",
      formImage: "images/forms/flat_db_press.jpg",
      tempo: "1s Press • 2.5s Lower",
      breath: "Exhale pressing up • Inhale lowering",
      angleTip: "Feet flat on floor • Elbows angled 45°"
    },
    olympic_bench_press: {
      scene: "barbell_bench_press",
      formImage: "images/forms/olympic_bench_press.jpg",
      tempo: "1s Press • 2.5s Control Down",
      breath: "Brace & inhale down • Exhale pressing up",
      angleTip: "Touch mid-lower chest • Keep wrists stacked over elbows"
    },
    pushup_bar_pushup: {
      scene: "pushup_bars",
      formImage: "images/forms/pushup_bar_pushup.jpg",
      tempo: "1s Push • 2s Lower",
      breath: "Inhale lowering chest • Exhale pushing up",
      angleTip: "Rigid plank spine • Elbows 45° back"
    },
    flat_db_fly: {
      scene: "db_chest_fly",
      twoPanelSvg: true,
      tempo: "2.5s Wide Lower • 1s Squeeze Together",
      breath: "Inhale opening arms wide • Exhale squeezing chest",
      angleTip: "Soft 15° elbow bend • Stop upper arms level with bench"
    },
    bench_incline_pushup: {
      scene: "bench_incline_pushup",
      twoPanelSvg: true,
      tempo: "2s Lower to Bench • 1s Press Up",
      breath: "Inhale lowering chest • Exhale pressing strong",
      angleTip: "Hands on bench edge (~40–50% lighter load) • Straight plank spine"
    },
    captains_chair_dips: {
      scene: "dip_station",
      formImage: "images/forms/captains_chair_dips.jpg",
      tempo: "1s Press • 2s Lower",
      breath: "Inhale down • Exhale pressing straight",
      angleTip: "Keep shoulders pressed down away from ears • Stop at 90° bend"
    },
    vr1_pulldown: {
      scene: "lat_pulldown",
      tempo: "1s Pull • 1s Hold • 2.5s Stretch",
      breath: "Exhale pulling elbows down • Inhale extending up",
      angleTip: "Drive elbows toward pockets • Thighs locked under pad"
    },
    one_arm_db_row: {
      scene: "one_arm_row",
      formImage: "images/forms/one_arm_db_row.jpg",
      tempo: "1s Pull • 1s Squeeze • 2s Lower",
      breath: "Exhale pulling to hip • Inhale reaching down",
      angleTip: "Flat tabletop spine • Pull dumbbell toward hip pocket"
    },
    chest_supported_db_row: {
      scene: "incline_chest_row",
      formImage: "images/forms/chest_supported_db_row.jpg",
      tempo: "1s Row • 1s Squeeze • 2s Lower",
      breath: "Exhale pulling elbows back • Inhale lowering",
      angleTip: "Keep chest pressed against 35° pad • Squeeze shoulder blades"
    },
    db_pullover: {
      scene: "db_pullover",
      formImage: "images/forms/db_pullover.jpg",
      tempo: "2.5s Reach Back • 1.5s Pull Over",
      breath: "Inhale stretching back • Exhale pulling over chest",
      angleTip: "Soft fixed elbow bend • Feel stretch under armpits"
    },
    seated_db_shoulder_press: {
      scene: "seated_shoulder_press",
      formImage: "images/forms/seated_db_shoulder_press.jpg",
      tempo: "1s Press • 2s Control Down",
      breath: "Exhale pressing overhead • Inhale to ear level",
      angleTip: "Elbows 30° forward • Keep lower back against upright pad"
    },
    db_lateral_raise: {
      scene: "lateral_raise",
      formImage: "images/forms/db_lateral_raise.jpg",
      tempo: "1s Lift • 1s Pause • 2s Lower",
      breath: "Exhale raising arms • Inhale lowering slowly",
      angleTip: "Lead with elbows to shoulder height • Slight 20° forward sweep"
    },
    incline_rear_delt_fly: {
      scene: "rear_delt_fly",
      twoPanelSvg: true,
      tempo: "1s Sweep Wide • 2s Lower",
      breath: "Exhale opening into T • Inhale returning",
      angleTip: "Soft elbows • Squeeze backs of shoulders without shrugging"
    },
    ez_upright_row: {
      scene: "upright_row",
      twoPanelSvg: true,
      tempo: "1s Pull • 2s Lower",
      breath: "Exhale lifting elbows • Inhale lowering",
      angleTip: "Wide outer grip • Stop at lower-chest height (or swap to Lateral Raise)"
    },
    vr1_leg_press: {
      scene: "leg_press",
      tempo: "1s Press • 2.5s Control Back",
      breath: "Inhale bending knees • Exhale pressing through heels (no breath-hold!)",
      angleTip: "Stop at 90° knee bend • Keep tailbone glued to pad"
    },
    vr1_leg_press_high: {
      scene: "leg_press_high",
      tempo: "1s Press • 2.5s Deep Return",
      breath: "Inhale lowering • Exhale driving heels (never hold breath!)",
      angleTip: "Feet high on plate • Stop before tailbone curls off pad"
    },
    vr1_leg_extension: {
      scene: "leg_extension",
      tempo: "1s Kick • 1s Top Squeeze • 2s Lower",
      breath: "Exhale kicking up • Inhale lowering smoothly",
      angleTip: "Knee crease aligned with yellow pivot dot"
    },
    vr1_leg_curl: {
      scene: "leg_curl",
      tempo: "1s Curl Down • 1s Squeeze • 2.5s Return",
      breath: "Exhale curling heels back • Inhale extending",
      angleTip: "Thigh lap pad snug • Hips stay flat on seat"
    },
    db_goblet_squat: {
      scene: "goblet_squat",
      twoPanelSvg: true,
      tempo: "2.5s Sit Down • 1s Drive Up",
      breath: "Inhale descending • Exhale standing strong",
      angleTip: "Knees track over toes • Chest upright holding dumbbell"
    },
    db_rdl: {
      scene: "rdl_hinge",
      twoPanelSvg: true,
      tempo: "2.5s Hip Hinge • 1s Stand Tall",
      breath: "Inhale pushing hips back • Exhale driving hips forward",
      angleTip: "Flat spine • Slide dumbbells right down thighs to mid-shin"
    },
    db_reverse_lunge: {
      scene: "reverse_lunge",
      twoPanelSvg: true,
      tempo: "2s Step & Lower • 1s Drive Up",
      breath: "Inhale stepping back • Exhale pushing through front heel",
      angleTip: "Keep feet hip-width apart • Front shin stays vertical"
    },
    leg_press_calf_press: {
      scene: "calf_press",
      tempo: "1s Stretch • 1s Push • 1s Hold",
      breath: "Inhale on stretch • Exhale pressing through toes",
      angleTip: "Balls of feet on bottom edge • Pause 1s at both ends"
    },
    stability_ball_leg_curl: {
      scene: "ball_leg_curl",
      twoPanelSvg: true,
      tempo: "1s Roll In • 2s Roll Out",
      breath: "Exhale curling heels • Inhale extending",
      angleTip: "Keep hips bridged high throughout the curl"
    },
    ez_bar_curl: {
      scene: "bar_curl",
      twoPanelSvg: true,
      tempo: "1s Curl • 1s Squeeze • 2.5s Lower",
      breath: "Exhale curling up • Inhale lowering slowly",
      angleTip: "Pin elbows beside ribs • Zero lower-back swing"
    },
    db_hammer_curl: {
      scene: "hammer_curl",
      twoPanelSvg: true,
      tempo: "1s Curl • 2s Control Down",
      breath: "Exhale curling up • Inhale lowering",
      angleTip: "Palms face inward (neutral grip) • Elbows stay tucked"
    },
    db_bicep_curl: {
      scene: "db_curl",
      twoPanelSvg: true,
      tempo: "1s Curl • 1s Squeeze • 2.5s Lower",
      breath: "Exhale curling up • Inhale full stretch at bottom",
      angleTip: "Keep upper arms still • Full range from straight to squeezed"
    },
    db_oh_tricep_ext: {
      scene: "oh_tricep_ext",
      twoPanelSvg: true,
      tempo: "2s Lower Behind Head • 1s Extend",
      breath: "Inhale lowering • Exhale locking overhead",
      angleTip: "Point elbows toward ceiling • Keep ribs tucked down"
    },
    ez_skull_crusher: {
      scene: "skull_crusher",
      twoPanelSvg: true,
      tempo: "2s Lower to Forehead • 1s Extend",
      breath: "Inhale lowering • Exhale extending arms",
      angleTip: "Upper arms angled ~15° back • Keep elbows tucked"
    },
    flat_db_tricep_ext: {
      scene: "flat_db_tricep_ext",
      twoPanelSvg: true,
      tempo: "2s Lower Beside Ears • 1s Extend",
      breath: "Inhale lowering • Exhale extending arms smoothly",
      angleTip: "Palms face each other (neutral grip) • Elbow-friendly joint path"
    },
    vertical_knee_raise: {
      scene: "knee_raise",
      twoPanelSvg: true,
      tempo: "1s Lift & Curl Pelvis • 2s Lower",
      breath: "Exhale lifting knees • Inhale lowering without swing",
      angleTip: "Curl tailbone up at top • Never hold breath"
    },
    decline_bench_crunch: {
      scene: "decline_crunch",
      twoPanelSvg: true,
      tempo: "1s Curl Up • 2.5s Lower Halfway",
      breath: "Exhale crunching ribs to pelvis • Inhale back",
      angleTip: "Do not pull neck • Prefer Bird Dog or Dead Bug for hernia safety"
    },
    stability_ball_crunch: {
      scene: "ball_crunch",
      twoPanelSvg: true,
      tempo: "1s Crunch • 2s Stretch Over Ball",
      breath: "Exhale curling up • Inhale stretching back",
      angleTip: "Ball supports mid-lower back • Chin off chest"
    },
    front_plank: {
      scene: "front_plank",
      twoPanelSvg: true,
      tempo: "Steady Core-Brace Hold",
      breath: "Calm rhythmic breaths while squeezing abs & glutes",
      angleTip: "Straight line head to heels • Elbows directly under shoulders"
    },
    dead_bug: {
      scene: "dead_bug",
      twoPanelSvg: true,
      tempo: "2s Extend • 1s Return Alternate",
      breath: "Exhale extending arm/leg • Inhale returning",
      angleTip: "Press lower back 100% flat into mat — zero arch!"
    },
    side_plank: {
      scene: "side_plank",
      twoPanelSvg: true,
      tempo: "25–45s Steady Hold Each Side",
      breath: "Calm even breaths • Never hold breath",
      angleTip: "Elbow under shoulder • Hips lifted in a straight diagonal line"
    },
    bird_dog: {
      scene: "bird_dog",
      twoPanelSvg: true,
      tempo: "2s Reach & Hold • 1.5s Return",
      breath: "Exhale reaching opposite arm/leg • Inhale returning",
      angleTip: "Flat tabletop back • Reach heel straight back (don't arch spine)"
    },
    db_farmer_carry: {
      scene: "farmer_carry",
      twoPanelSvg: true,
      tempo: "Brisk Controlled Steps",
      breath: "Short braced breaths • Tall posture",
      angleTip: "Pack shoulders down & back • Don't let weights swing"
    },
    cardio_treadmill_incline: {
      scene: "treadmill_incline",
      tempo: "6–9% Incline • 2.8–3.3 mph",
      breath: "Zone 2 conversational pace",
      angleTip: "Walk tall HANDS-FREE — holding rails cuts calorie burn ~30%"
    },
    cardio_arc_total: {
      scene: "arc_total",
      tempo: "100+ SPM • Smooth Push/Pull",
      breath: "Deep rhythmic breathing",
      angleTip: "Heels flat on pedals • Push & pull evenly with arms"
    },
    cardio_arc_lower: {
      scene: "arc_lower",
      tempo: "100+ SPM • Glute & Leg Drive",
      breath: "Steady fat-burn rhythm",
      angleTip: "Light grip on front bars • Drive through heels"
    },
    cardio_rower_intervals: {
      scene: "rower_stroke",
      tempo: "1s Leg Drive • 2s Smooth Return",
      breath: "Exhale on leg drive/pull • Inhale recovering",
      angleTip: "Damper 4–5 • Sequence: Legs -> Lean -> Arms, then Arms -> Lean -> Legs"
    },
    cardio_upright_bike: {
      scene: "upright_bike",
      tempo: "75–85 RPM • Moderate Resistance",
      breath: "Steady relaxed breathing",
      angleTip: "Saddle at hip-bone height (~15° knee bend at bottom)"
    },
    cardio_recumbent_bike: {
      scene: "recumbent_bike",
      tempo: "75–85 RPM • Back-Supported Ride",
      breath: "Smooth conversational breathing",
      angleTip: "Low-impact calorie burn • Keep slight bend at full extension"
    }
  };

  // ---------------- CONNECTED 2-PANEL ANATOMICAL VECTOR HELPERS ----------------
  function seg(x1, y1, x2, y2, w, color) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }

  function polyLimb(pts, w, color) {
    return '<polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  function joint(x, y, r, color) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>';
  }

  function athHead(cx, cy, r) {
    var rad = r || 15;
    return (
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.5"/>' +
      '<path d="M' + (cx - rad + 2) + ' ' + (cy - 3) + ' Q' + cx + ' ' + (cy - rad - 5) + ' ' + (cx + rad - 2) + ' ' + (cy - 2) + '" fill="#334155"/>'
    );
  }

  function dbBell(cx, cy, angleDeg, len) {
    var l = len || 14;
    return (
      '<g transform="translate(' + cx + ',' + cy + ') rotate(' + (angleDeg || 0) + ')">' +
        '<line x1="' + (-l) + '" y1="0" x2="' + l + '" y2="0" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/>' +
        '<rect x="' + (-l - 4) + '" y="-8" width="7" height="16" rx="2" fill="#334155" stroke="#CBD5E1" stroke-width="1.2"/>' +
        '<rect x="' + (l - 3) + '" y="-8" width="7" height="16" rx="2" fill="#334155" stroke="#CBD5E1" stroke-width="1.2"/>' +
      '</g>'
    );
  }

  function ezBar(x1, y1, x2, y2) {
    var mx = (x1 + x2) / 2;
    var my = (y1 + y2) / 2;
    return (
      '<path d="M' + x1 + ' ' + y1 + ' L' + (mx - 12) + ' ' + (my - 3) + ' L' + mx + ' ' + (my + 2) + ' L' + (mx + 12) + ' ' + (my - 3) + ' L' + x2 + ' ' + y2 + '" fill="none" stroke="#CBD5E1" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="' + (x1 - 5) + '" y="' + (y1 - 11) + '" width="7" height="22" rx="2" fill="#334155" stroke="#94A3B8" stroke-width="1.3"/>' +
      '<rect x="' + (x2 - 2) + '" y="' + (y2 - 11) + '" width="7" height="22" rx="2" fill="#334155" stroke="#94A3B8" stroke-width="1.3"/>'
    );
  }

  function glowMuscle(type, x, y, rx, ry, rot) {
    var tf = rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '';
    if (type === "ellipse") {
      return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#22C55E" opacity="0.88" filter="url(#emGlow)"' + tf + '/>';
    }
    return '<circle cx="' + x + '" cy="' + y + '" r="' + rx + '" fill="#22C55E" opacity="0.88" filter="url(#emGlow)"/>';
  }

  function arrow(d) {
    return '<path d="' + d + '" stroke="#38BDF8" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#skyArrow)"/>';
  }

  function flatBenchProp(x, y, w) {
    return (
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="12" rx="4" fill="#1E293B" stroke="#475569" stroke-width="1.5"/>' +
      '<line x1="' + (x + 22) + '" y1="' + (y + 12) + '" x2="' + (x + 22) + '" y2="316" stroke="#475569" stroke-width="7" stroke-linecap="round"/>' +
      '<line x1="' + (x + w - 22) + '" y1="' + (y + 12) + '" x2="' + (x + w - 22) + '" y2="316" stroke="#475569" stroke-width="7" stroke-linecap="round"/>'
    );
  }

  function inclineBenchProp() {
    return (
      '<line x1="88" y1="254" x2="178" y2="192" stroke="#1E293B" stroke-width="14" stroke-linecap="round"/>' +
      '<line x1="88" y1="254" x2="178" y2="192" stroke="#475569" stroke-width="2" stroke-linecap="round"/>' +
      '<line x1="164" y1="205" x2="164" y2="316" stroke="#475569" stroke-width="7" stroke-linecap="round"/>' +
      '<line x1="98" y1="254" x2="98" y2="316" stroke="#475569" stroke-width="7" stroke-linecap="round"/>'
    );
  }

  function matProp() {
    return '<rect x="38" y="304" width="244" height="10" rx="5" fill="#14532D" stroke="#22C55E" stroke-width="1.2"/>';
  }

  function drawTwoPanelScenes(scene) {
    var left = "";
    var right = "";

    switch (scene) {
      case "rear_delt_fly":
        // Chest-supported 30° bench fly
        left =
          inclineBenchProp() +
          polyLimb("106,246 86,282 78,314", 14, "#475569") +
          seg(106, 246, 174, 188, 22, "#64748B") +
          athHead(186, 170, 14) +
          glowMuscle("ellipse", 162, 194, 10, 8, -25) +
          polyLimb("166,196 166,238 166,274", 12, "#CBD5E1") +
          dbBell(166, 278, 0, 12);
        right =
          inclineBenchProp() +
          polyLimb("106,246 86,282 78,314", 14, "#475569") +
          seg(106, 246, 174, 188, 22, "#64748B") +
          athHead(186, 170, 14) +
          glowMuscle("ellipse", 162, 192, 12, 9, -25) +
          polyLimb("166,196 196,174 226,162", 12, "#E2E8F0") +
          dbBell(230, 160, 75, 12) +
          arrow("M188 242 Q220 220 226 184");
        break;

      case "db_chest_fly":
        // Flat Dumbbell Chest Fly (START: wide open hug level with bench; PEAK: squeezed together above chest)
        left =
          flatBenchProp(78, 240, 164) +
          polyLimb("196,232 238,242 242,314", 15, "#475569") +
          seg(118, 228, 196, 230, 26, "#64748B") +
          athHead(96, 222, 14) +
          glowMuscle("ellipse", 136, 222, 14, 7, 0) +
          polyLimb("136,226 124,250 112,262", 12, "#E2E8F0") +
          dbBell(108, 264, 45, 12);
        right =
          flatBenchProp(78, 240, 164) +
          polyLimb("196,232 238,242 242,314", 15, "#475569") +
          seg(118, 228, 196, 230, 26, "#64748B") +
          athHead(96, 222, 14) +
          glowMuscle("ellipse", 136, 220, 16, 8, 0) +
          polyLimb("136,226 140,180 136,140", 12, "#E2E8F0") +
          dbBell(136, 136, 0, 12) +
          arrow("M96 244 Q98 186 126 146");
        break;

      case "bench_incline_pushup":
        // Elevated Push-Up on Flat Bench (START: plank hands on bench arms straight; PEAK: chest lowered toward bench edge)
        left =
          flatBenchProp(176, 240, 86) +
          seg(68, 308, 192, 194, 24, "#64748B") +
          athHead(206, 178, 14) +
          glowMuscle("ellipse", 178, 204, 12, 8, -42) +
          polyLimb("188,200 198,220 202,240", 11, "#E2E8F0") +
          seg(68, 308, 56, 312, 10, "#94A3B8");
        right =
          flatBenchProp(176, 240, 86) +
          seg(68, 308, 192, 220, 24, "#64748B") +
          athHead(206, 206, 14) +
          glowMuscle("ellipse", 180, 226, 14, 9, -35) +
          polyLimb("188,224 176,236 202,240", 11, "#E2E8F0") +
          seg(68, 308, 56, 312, 10, "#94A3B8") +
          arrow("M232 184 L232 222");
        break;

      case "upright_row":
        // Wide-grip EZ upright row (front/3q)
        left =
          polyLimb("146,214 140,264 138,314", 15, "#475569") +
          polyLimb("174,214 180,264 182,314", 15, "#475569") +
          seg(160, 134, 160, 214, 34, "#64748B") +
          athHead(160, 104, 15) +
          glowMuscle("ellipse", 136, 140, 10, 8, 0) + glowMuscle("ellipse", 184, 140, 10, 8, 0) +
          polyLimb("136,142 128,182 124,224", 12, "#CBD5E1") +
          polyLimb("184,142 192,182 196,224", 12, "#CBD5E1") +
          ezBar(116, 226, 204, 226);
        right =
          polyLimb("146,214 140,264 138,314", 15, "#475569") +
          polyLimb("174,214 180,264 182,314", 15, "#475569") +
          seg(160, 134, 160, 214, 34, "#64748B") +
          athHead(160, 104, 15) +
          glowMuscle("ellipse", 136, 140, 12, 9, 0) + glowMuscle("ellipse", 184, 140, 12, 9, 0) +
          polyLimb("136,142 104,132 126,164", 12, "#E2E8F0") +
          polyLimb("184,142 216,132 194,164", 12, "#E2E8F0") +
          ezBar(118, 166, 202, 166) +
          arrow("M96 206 L96 154");
        break;

      case "goblet_squat":
        left =
          polyLimb("148,208 144,260 142,314", 16, "#475569") +
          polyLimb("168,208 176,260 180,314", 16, "#64748B") +
          seg(156, 130, 156, 208, 30, "#64748B") +
          athHead(158, 100, 15) +
          glowMuscle("ellipse", 148, 240, 11, 20, 0) +
          polyLimb("152,138 176,164 184,146", 12, "#E2E8F0") +
          dbBell(186, 144, 90, 13);
        right =
          polyLimb("134,242 184,248 174,314", 16, "#64748B") +
          polyLimb("142,242 194,252 190,314", 15, "#475569") +
          seg(138, 242, 156, 166, 30, "#64748B") +
          athHead(162, 138, 15) +
          glowMuscle("ellipse", 164, 246, 22, 11, 8) + glowMuscle("ellipse", 136, 244, 12, 12, 0) +
          polyLimb("154,174 178,198 184,180", 12, "#E2E8F0") +
          dbBell(186, 178, 90, 13) +
          arrow("M220 154 L220 222");
        break;

      case "rdl_hinge":
        left =
          polyLimb("152,208 152,262 154,314", 16, "#475569") +
          seg(152, 128, 152, 208, 28, "#64748B") +
          athHead(154, 100, 15) +
          glowMuscle("ellipse", 146, 242, 9, 20, 0) +
          polyLimb("154,136 160,176 164,214", 12, "#E2E8F0") +
          dbBell(164, 218, 0, 13);
        right =
          polyLimb("126,216 144,264 146,314", 16, "#64748B") +
          seg(126, 214, 198, 166, 28, "#64748B") +
          athHead(216, 152, 14) +
          glowMuscle("ellipse", 130, 248, 9, 22, -16) + glowMuscle("ellipse", 126, 214, 13, 10, 0) +
          polyLimb("188,172 178,220 174,264", 12, "#E2E8F0") +
          dbBell(174, 268, 0, 13) +
          arrow("M126 162 L92 194");
        break;

      case "reverse_lunge":
        left =
          polyLimb("156,208 156,262 158,314", 16, "#475569") +
          seg(156, 128, 156, 208, 28, "#64748B") +
          athHead(156, 100, 15) +
          glowMuscle("ellipse", 156, 236, 10, 18, 0) +
          polyLimb("156,136 156,178 156,216", 12, "#E2E8F0") +
          dbBell(156, 220, 0, 12);
        right =
          polyLimb("150,238 96,262 82,312", 15, "#475569") +
          polyLimb("154,238 206,246 208,314", 16, "#64748B") +
          seg(152, 238, 156, 162, 28, "#64748B") +
          athHead(158, 134, 15) +
          glowMuscle("ellipse", 180, 242, 18, 10, 6) + glowMuscle("ellipse", 152, 238, 12, 10, 0) +
          polyLimb("156,170 156,210 156,246", 12, "#E2E8F0") +
          dbBell(156, 250, 0, 12) +
          arrow("M122 254 L88 280");
        break;

      case "ball_leg_curl":
        left =
          matProp() +
          '<circle cx="222" cy="274" r="38" fill="#1E3A5F" stroke="#38BDF8" stroke-width="2.5"/>' +
          athHead(74, 286, 13) +
          seg(88, 294, 148, 266, 22, "#64748B") +
          seg(148, 266, 224, 236, 14, "#E2E8F0") +
          glowMuscle("ellipse", 184, 256, 18, 7, -20) +
          seg(104, 292, 136, 304, 10, "#94A3B8");
        right =
          matProp() +
          '<circle cx="192" cy="274" r="38" fill="#1E3A5F" stroke="#38BDF8" stroke-width="2.5"/>' +
          athHead(74, 286, 13) +
          seg(88, 294, 148, 256, 22, "#64748B") +
          polyLimb("148,256 184,218 196,238", 14, "#E2E8F0") +
          glowMuscle("ellipse", 166, 240, 16, 8, -42) +
          seg(104, 292, 136, 304, 10, "#94A3B8") +
          arrow("M244 218 L206 218");
        break;

      case "bar_curl":
        left =
          polyLimb("146,212 142,262 140,314", 15, "#475569") +
          polyLimb("174,212 178,262 180,314", 15, "#475569") +
          seg(160, 132, 160, 212, 32, "#64748B") +
          athHead(160, 104, 15) +
          glowMuscle("ellipse", 136, 162, 7, 13, 0) + glowMuscle("ellipse", 184, 162, 7, 13, 0) +
          polyLimb("138,140 134,178 134,218", 12, "#CBD5E1") +
          polyLimb("182,140 186,178 186,218", 12, "#CBD5E1") +
          ezBar(124, 220, 196, 220);
        right =
          polyLimb("146,212 142,262 140,314", 15, "#475569") +
          polyLimb("174,212 178,262 180,314", 15, "#475569") +
          seg(160, 132, 160, 212, 32, "#64748B") +
          athHead(160, 104, 15) +
          glowMuscle("ellipse", 134, 162, 9, 15, 0) + glowMuscle("ellipse", 186, 162, 9, 15, 0) +
          polyLimb("138,140 134,178 138,142", 12, "#E2E8F0") +
          polyLimb("182,140 186,178 182,142", 12, "#E2E8F0") +
          ezBar(126, 142, 194, 142) +
          arrow("M222 204 Q236 172 216 144");
        break;

      case "hammer_curl":
      case "db_curl":
        var isHam = scene === "hammer_curl";
        left =
          polyLimb("154,210 152,262 152,314", 16, "#475569") +
          seg(156, 130, 156, 210, 28, "#64748B") +
          athHead(156, 100, 15) +
          glowMuscle("ellipse", 158, 162, 8, 14, 0) +
          polyLimb("156,138 156,178 158,218", 12, "#CBD5E1") +
          dbBell(158, 222, isHam ? 90 : 0, 12);
        right =
          polyLimb("154,210 152,262 152,314", 16, "#475569") +
          seg(156, 130, 156, 210, 28, "#64748B") +
          athHead(156, 100, 15) +
          glowMuscle("ellipse", 160, 162, 10, 16, 0) +
          polyLimb("156,138 156,178 184,142", 12, "#E2E8F0") +
          dbBell(186, 140, isHam ? 45 : 0, 12) +
          arrow("M212 206 Q230 174 206 144");
        break;

      case "oh_tricep_ext":
        left =
          flatBenchProp(104, 240, 112) +
          polyLimb("158,234 198,242 202,314", 15, "#475569") +
          seg(156, 160, 156, 234, 28, "#64748B") +
          athHead(160, 132, 15) +
          glowMuscle("ellipse", 148, 134, 7, 13, 0) +
          polyLimb("152,164 152,116 124,142", 12, "#E2E8F0") +
          dbBell(120, 146, 45, 12);
        right =
          flatBenchProp(104, 240, 112) +
          polyLimb("158,234 198,242 202,314", 15, "#475569") +
          seg(156, 160, 156, 234, 28, "#64748B") +
          athHead(160, 132, 15) +
          glowMuscle("ellipse", 146, 134, 9, 15, 0) +
          polyLimb("152,164 152,116 152,78", 12, "#E2E8F0") +
          dbBell(152, 74, 0, 13) +
          arrow("M188 134 L188 80");
        break;

      case "skull_crusher":
      case "flat_db_tricep_ext":
        var isEzSkull = scene === "skull_crusher";
        left =
          flatBenchProp(78, 240, 164) +
          polyLimb("196,232 240,242 244,314", 15, "#475569") +
          seg(118, 228, 196, 230, 26, "#64748B") +
          athHead(96, 222, 14) +
          glowMuscle("ellipse", 118, 198, 7, 14, -18) +
          polyLimb("126,222 114,174 86,196", 12, "#E2E8F0") +
          (isEzSkull ? ezBar(74, 196, 98, 196) : dbBell(84, 196, 90, 12));
        right =
          flatBenchProp(78, 240, 164) +
          polyLimb("196,232 240,242 244,314", 15, "#475569") +
          seg(118, 228, 196, 230, 26, "#64748B") +
          athHead(96, 222, 14) +
          glowMuscle("ellipse", 122, 198, 9, 16, -15) +
          polyLimb("126,222 114,174 106,136", 12, "#E2E8F0") +
          (isEzSkull ? ezBar(94, 134, 118, 134) : dbBell(106, 134, 90, 12)) +
          arrow("M64 186 Q70 150 96 138");
        break;

      case "knee_raise":
        left =
          '<line x1="112" y1="88" x2="112" y2="316" stroke="#475569" stroke-width="8" stroke-linecap="round"/>' +
          '<rect x="106" y="114" width="16" height="58" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          '<rect x="120" y="156" width="44" height="12" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          athHead(136, 102, 14) +
          seg(136, 118, 136, 196, 26, "#64748B") +
          glowMuscle("ellipse", 142, 182, 9, 14, 0) +
          polyLimb("136,130 136,154 160,154", 11, "#CBD5E1") +
          polyLimb("136,196 140,246 140,296", 15, "#E2E8F0");
        right =
          '<line x1="112" y1="88" x2="112" y2="316" stroke="#475569" stroke-width="8" stroke-linecap="round"/>' +
          '<rect x="106" y="114" width="16" height="58" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          '<rect x="120" y="156" width="44" height="12" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          athHead(136, 102, 14) +
          seg(136, 118, 140, 194, 26, "#64748B") +
          glowMuscle("ellipse", 146, 180, 11, 16, 0) +
          polyLimb("136,130 136,154 160,154", 11, "#CBD5E1") +
          polyLimb("140,194 196,176 196,226", 15, "#E2E8F0") +
          arrow("M188 264 Q224 232 212 192");
        break;

      case "decline_crunch":
        left =
          '<line x1="74" y1="278" x2="236" y2="216" stroke="#1E293B" stroke-width="14" stroke-linecap="round"/>' +
          '<circle cx="236" cy="212" r="8" fill="#475569"/>' +
          '<line x1="226" y1="220" x2="226" y2="316" stroke="#475569" stroke-width="7" stroke-linecap="round"/>' +
          athHead(84, 240, 14) +
          seg(98, 248, 168, 224, 24, "#64748B") +
          glowMuscle("ellipse", 136, 232, 16, 8, -18) +
          polyLimb("168,224 216,200 234,234", 14, "#94A3B8") +
          polyLimb("116,242 138,228", 11, "#E2E8F0");
        right =
          '<line x1="74" y1="278" x2="236" y2="216" stroke="#1E293B" stroke-width="14" stroke-linecap="round"/>' +
          '<circle cx="236" cy="212" r="8" fill="#475569"/>' +
          '<line x1="226" y1="220" x2="226" y2="316" stroke="#475569" stroke-width="7" stroke-linecap="round"/>' +
          athHead(132, 160, 14) +
          seg(138, 174, 168, 224, 24, "#64748B") +
          glowMuscle("ellipse", 150, 200, 14, 10, 42) +
          polyLimb("168,224 216,200 234,234", 14, "#94A3B8") +
          polyLimb("146,184 168,188", 11, "#E2E8F0") +
          arrow("M98 206 Q114 166 146 154");
        break;

      case "ball_crunch":
        left =
          '<circle cx="152" cy="264" r="50" fill="#1E3A5F" stroke="#38BDF8" stroke-width="2.5"/>' +
          athHead(84, 214, 14) +
          seg(98, 220, 174, 216, 24, "#64748B") +
          glowMuscle("ellipse", 142, 212, 18, 8, 0) +
          polyLimb("174,216 220,236 226,314", 15, "#94A3B8") +
          polyLimb("114,218 102,202", 11, "#E2E8F0");
        right =
          '<circle cx="152" cy="264" r="50" fill="#1E3A5F" stroke="#38BDF8" stroke-width="2.5"/>' +
          athHead(128, 160, 14) +
          seg(136, 174, 174, 216, 24, "#64748B") +
          glowMuscle("ellipse", 154, 198, 15, 10, 42) +
          polyLimb("174,216 220,236 226,314", 15, "#94A3B8") +
          polyLimb("142,182 154,170", 11, "#E2E8F0") +
          arrow("M96 184 Q112 152 142 146");
        break;

      case "front_plank":
        left =
          matProp() +
          athHead(226, 250, 13) +
          seg(78, 294, 212, 258, 22, "#64748B") +
          glowMuscle("ellipse", 156, 274, 22, 8, -15) +
          polyLimb("204,262 204,296 232,296", 11, "#E2E8F0") +
          seg(78, 294, 62, 298, 10, "#94A3B8");
        right =
          matProp() +
          athHead(226, 246, 13) +
          seg(78, 294, 212, 254, 22, "#64748B") +
          glowMuscle("ellipse", 156, 270, 26, 10, -15) +
          polyLimb("204,258 204,296 232,296", 11, "#E2E8F0") +
          seg(78, 294, 62, 298, 10, "#94A3B8") +
          arrow("M148 232 L176 232");
        break;

      case "dead_bug":
        left =
          matProp() +
          athHead(82, 286, 13) +
          seg(96, 294, 186, 294, 22, "#64748B") +
          glowMuscle("ellipse", 142, 286, 20, 9, 0) +
          polyLimb("114,290 114,228", 11, "#E2E8F0") +
          polyLimb("186,294 186,242 232,242", 14, "#94A3B8");
        right =
          matProp() +
          athHead(82, 286, 13) +
          seg(96, 294, 186, 294, 22, "#64748B") +
          glowMuscle("ellipse", 142, 286, 22, 10, 0) +
          polyLimb("114,290 64,256", 11, "#E2E8F0") +
          polyLimb("186,294 256,282", 14, "#E2E8F0") +
          arrow("M196 230 L248 258") +
          arrow("M106 230 L66 244");
        break;

      case "side_plank":
        left =
          matProp() +
          athHead(216, 246, 13) +
          seg(84, 294, 204, 262, 22, "#64748B") +
          glowMuscle("ellipse", 152, 278, 20, 8, -14) +
          polyLimb("198,266 202,298 228,298", 11, "#E2E8F0");
        right =
          matProp() +
          athHead(220, 212, 13) +
          seg(76, 294, 208, 224, 24, "#64748B") +
          glowMuscle("ellipse", 150, 258, 24, 10, -24) +
          polyLimb("200,232 200,298 228,298", 11, "#E2E8F0") +
          polyLimb("198,226 198,176", 10, "#CBD5E1") +
          arrow("M144 294 L144 268");
        break;

      case "bird_dog":
        left =
          matProp() +
          athHead(212, 216, 13) +
          seg(118, 232, 198, 228, 22, "#64748B") +
          glowMuscle("ellipse", 156, 230, 18, 9, 0) +
          polyLimb("194,234 196,298", 11, "#E2E8F0") +
          polyLimb("120,238 118,274 96,298", 14, "#94A3B8");
        right =
          matProp() +
          athHead(212, 216, 13) +
          seg(118, 232, 198, 228, 22, "#64748B") +
          glowMuscle("ellipse", 154, 230, 20, 10, 0) +
          polyLimb("194,234 264,226", 11, "#E2E8F0") +
          polyLimb("120,234 54,232", 14, "#E2E8F0") +
          polyLimb("194,236 196,298", 10, "#94A3B8") +
          polyLimb("122,238 122,276 102,298", 12, "#64748B") +
          arrow("M224 206 L266 206") +
          arrow("M94 210 L56 210");
        break;

      case "farmer_carry":
      default:
        left =
          polyLimb("148,210 146,262 146,314", 15, "#475569") +
          polyLimb("172,210 174,262 174,314", 15, "#475569") +
          seg(160, 130, 160, 210, 32, "#64748B") +
          athHead(160, 100, 15) +
          glowMuscle("ellipse", 160, 174, 13, 18, 0) +
          polyLimb("138,138 134,182 132,222", 12, "#E2E8F0") +
          polyLimb("182,138 186,182 188,222", 12, "#E2E8F0") +
          dbBell(132, 226, 0, 13) + dbBell(188, 226, 0, 13);
        right =
          polyLimb("152,210 124,264 114,314", 15, "#475569") +
          polyLimb("168,210 194,262 204,314", 15, "#64748B") +
          seg(160, 130, 160, 210, 32, "#64748B") +
          athHead(160, 100, 15) +
          glowMuscle("ellipse", 160, 174, 15, 20, 0) +
          polyLimb("138,138 134,182 132,222", 12, "#E2E8F0") +
          polyLimb("182,138 186,182 188,222", 12, "#E2E8F0") +
          dbBell(132, 226, 0, 13) + dbBell(188, 226, 0, 13) +
          arrow("M210 162 L246 162");
        break;
    }

    return { left: left, right: right };
  }

  function renderTwoPanelFormSvg(scene, compact) {
    var cls = compact ? "anim-svg form-guide-svg anim-mini" : "anim-svg form-guide-svg";
    var panels = drawTwoPanelScenes(scene);
    return (
      '<svg viewBox="0 0 640 360" class="' + cls + '" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<filter id="emGlow" x="-40%" y="-40%" width="180%" height="180%">' +
            '<feGaussianBlur stdDeviation="4" result="blur"/>' +
            '<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>' +
          '</filter>' +
          '<marker id="skyArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">' +
            '<path d="M0,1 L7,4 L0,7 Z" fill="#38BDF8"/>' +
          '</marker>' +
        '</defs>' +
        '<rect width="640" height="360" rx="14" fill="#090E18"/>' +
        '<line x1="320" y1="18" x2="320" y2="342" stroke="#26354E" stroke-width="1.5"/>' +
        '<line x1="20" y1="316" x2="300" y2="316" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>' +
        '<line x1="340" y1="316" x2="620" y2="316" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>' +
        '<text x="26" y="38" fill="#F8FAFC" font-size="18" font-weight="800" font-family="sans-serif">1. START</text>' +
        '<text x="346" y="38" fill="#F8FAFC" font-size="18" font-weight="800" font-family="sans-serif">2. PEAK</text>' +
        '<g>' + panels.left + '</g>' +
        '<g transform="translate(320,0)">' + panels.right + '</g>' +
      '</svg>'
    );
  }

  // ---------------- EXISTING ANIMATED SVGs (MACHINES & CARDIO) ----------------
  function svgFrame(inner, compact) {
    var cls = compact ? "anim-svg anim-mini" : "anim-svg";
    return (
      '<svg viewBox="0 0 320 200" class="' + cls + '" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<pattern id="gymGrid" width="20" height="20" patternUnits="userSpaceOnUse">' +
            '<path d="M 20 0 L 0 0 0 20" fill="none" stroke="#162238" stroke-width="0.8"/>' +
          '</pattern>' +
          '<radialGradient id="studioGlow" cx="50%" cy="45%" r="55%">' +
            '<stop offset="0%" stop-color="#14322B" stop-opacity="0.45"/>' +
            '<stop offset="100%" stop-color="#090E18" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<rect width="320" height="200" rx="12" fill="#090E18"/>' +
        '<rect width="320" height="200" rx="12" fill="url(#gymGrid)"/>' +
        '<rect width="320" height="200" rx="12" fill="url(#studioGlow)"/>' +
        '<line x1="20" y1="176" x2="300" y2="176" stroke="#2B3B59" stroke-width="2" stroke-linecap="round"/>' +
        inner +
      '</svg>'
    );
  }

  function buildSceneMarkup(scene) {
    switch (scene) {
      case "seated_chest_press":
        return (
          '<rect x="64" y="42" width="32" height="134" rx="4" fill="#334155" stroke="#475569"/>' +
          '<rect x="70" y="54" width="20" height="8" rx="2" fill="#FACC15"/>' +
          '<rect x="108" y="88" width="12" height="58" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          '<rect x="108" y="134" width="38" height="10" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          '<line x1="126" y1="144" x2="126" y2="176" stroke="#475569" stroke-width="5"/>' +
          '<circle cx="122" cy="70" r="11" fill="#E2E8F0"/>' +
          '<line x1="122" y1="82" x2="122" y2="132" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
          '<ellipse cx="130" cy="96" rx="9" ry="7" fill="#22C55E" opacity="0.9"/>' +
          '<polyline points="124,132 154,132 156,172" fill="none" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<g class="anim-push-x">' +
            '<line x1="100" y1="62" x2="160" y2="96" stroke="#64748B" stroke-width="5" stroke-linecap="round"/>' +
            '<line x1="160" y1="86" x2="160" y2="108" stroke="#FACC15" stroke-width="4" stroke-linecap="round"/>' +
            '<polyline points="124,94 144,102 160,96" fill="none" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</g>' +
          '<path d="M188 96 L216 96 M208 89 L216 96 L208 103" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "lat_pulldown":
        return (
          '<rect x="92" y="28" width="26" height="148" rx="4" fill="#334155" stroke="#475569"/>' +
          '<rect x="97" y="42" width="16" height="8" rx="2" fill="#FACC15"/>' +
          '<rect x="160" y="132" width="38" height="10" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          '<rect x="150" y="114" width="16" height="7" rx="3" fill="#475569"/>' +
          '<line x1="178" y1="142" x2="178" y2="176" stroke="#475569" stroke-width="5"/>' +
          '<circle cx="176" cy="76" r="10" fill="#E2E8F0"/>' +
          '<line x1="176" y1="87" x2="176" y2="130" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
          '<ellipse cx="170" cy="100" rx="8" ry="12" fill="#22C55E" opacity="0.9"/>' +
          '<polyline points="174,130 150,130 148,172" fill="none" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<g class="anim-pull-y">' +
            '<line x1="118" y1="32" x2="178" y2="42" stroke="#64748B" stroke-width="4" stroke-linecap="round"/>' +
            '<line x1="158" y1="42" x2="196" y2="42" stroke="#FACC15" stroke-width="4" stroke-linecap="round"/>' +
            '<polyline points="174,88 158,64 166,42" fill="none" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</g>' +
          '<path d="M220 52 L220 84 M213 76 L220 84 L227 76" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "leg_press":
      case "leg_press_high":
        var footY = scene === "leg_press_high" ? 96 : 112;
        return (
          '<rect x="52" y="48" width="28" height="128" rx="4" fill="#334155" stroke="#475569"/>' +
          '<rect x="86" y="106" width="12" height="44" rx="4" fill="#1E293B" stroke="#64748B" transform="rotate(-12 92 128)"/>' +
          '<rect x="92" y="142" width="38" height="10" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          '<circle cx="102" cy="94" r="10" fill="#E2E8F0"/>' +
          '<line x1="104" y1="105" x2="112" y2="140" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
          '<ellipse cx="136" cy="134" rx="14" ry="7" fill="#22C55E" opacity="0.9"/>' +
          '<g class="anim-legpress-x">' +
            '<rect x="206" y="88" width="10" height="48" rx="3" fill="#64748B" stroke="#94A3B8"/>' +
            '<polyline points="114,138 158,124 206,' + footY + '" fill="none" stroke="#E2E8F0" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</g>' +
          '<path d="M230 112 L258 112 M250 105 L258 112 L250 119" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "calf_press":
        return (
          '<rect x="64" y="128" width="52" height="12" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          '<circle cx="88" cy="86" r="10" fill="#E2E8F0"/>' +
          '<line x1="90" y1="97" x2="96" y2="130" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
          '<line x1="96" y1="128" x2="196" y2="124" stroke="#E2E8F0" stroke-width="10" stroke-linecap="round"/>' +
          '<ellipse cx="170" cy="126" rx="12" ry="5" fill="#22C55E" opacity="0.95"/>' +
          '<g class="anim-calf-flex">' +
            '<rect x="208" y="88" width="10" height="48" rx="3" fill="#64748B"/>' +
            '<line x1="196" y1="124" x2="208" y2="112" stroke="#FACC15" stroke-width="7" stroke-linecap="round"/>' +
          '</g>' +
          '<path d="M234 106 L256 100" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "leg_extension":
        return (
          '<rect x="74" y="48" width="28" height="128" rx="4" fill="#334155" stroke="#475569"/>' +
          '<rect x="112" y="90" width="12" height="50" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          '<rect x="116" y="130" width="44" height="10" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          '<line x1="138" y1="140" x2="138" y2="176" stroke="#475569" stroke-width="5"/>' +
          '<circle cx="124" cy="72" r="10" fill="#E2E8F0"/>' +
          '<line x1="126" y1="83" x2="128" y2="128" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
          '<line x1="128" y1="128" x2="162" y2="128" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/>' +
          '<ellipse cx="146" cy="126" rx="12" ry="6" fill="#22C55E" opacity="0.95"/>' +
          '<circle cx="162" cy="128" r="5" fill="#FACC15"/>' +
          '<g class="anim-leg-kick">' +
            '<line x1="162" y1="128" x2="166" y2="168" stroke="#E2E8F0" stroke-width="9" stroke-linecap="round"/>' +
            '<circle cx="166" cy="162" r="6" fill="#475569" stroke="#94A3B8"/>' +
          '</g>' +
          '<path d="M180 156 Q206 150 212 124" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "leg_curl":
        return (
          '<rect x="74" y="48" width="28" height="128" rx="4" fill="#334155" stroke="#475569"/>' +
          '<rect x="112" y="90" width="12" height="50" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          '<rect x="116" y="130" width="44" height="10" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          '<rect x="142" y="114" width="16" height="7" rx="3" fill="#475569"/>' +
          '<circle cx="124" cy="72" r="10" fill="#E2E8F0"/>' +
          '<line x1="126" y1="83" x2="128" y2="128" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
          '<line x1="128" y1="128" x2="162" y2="128" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/>' +
          '<ellipse cx="146" cy="133" rx="12" ry="5" fill="#22C55E" opacity="0.95"/>' +
          '<circle cx="162" cy="128" r="5" fill="#FACC15"/>' +
          '<g class="anim-leg-curl">' +
            '<line x1="162" y1="128" x2="200" y2="140" stroke="#E2E8F0" stroke-width="9" stroke-linecap="round"/>' +
            '<circle cx="196" cy="140" r="6" fill="#475569" stroke="#94A3B8"/>' +
          '</g>' +
          '<path d="M206 146 Q190 168 164 168" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "treadmill_incline":
        return (
          '<line x1="90" y1="166" x2="224" y2="134" stroke="#334155" stroke-width="12" stroke-linecap="round"/>' +
          '<line x1="210" y1="138" x2="210" y2="76" stroke="#475569" stroke-width="6" stroke-linecap="round"/>' +
          '<rect x="196" y="68" width="28" height="12" rx="3" fill="#1E293B" stroke="#38BDF8"/>' +
          '<g class="anim-walk-bob">' +
            '<circle cx="152" cy="54" r="10" fill="#E2E8F0"/>' +
            '<line x1="152" y1="65" x2="148" y2="112" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
            '<line x1="152" y1="74" x2="166" y2="96" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>' +
          '</g>' +
          '<line x1="148" y1="112" x2="130" y2="152" stroke="#22C55E" stroke-width="9" stroke-linecap="round" class="anim-stride-a"/>' +
          '<line x1="148" y1="112" x2="168" y2="144" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" class="anim-stride-b"/>' +
          '<text x="236" y="106" fill="#38BDF8" font-size="11" font-weight="700">6–9% UP</text>'
        );

      case "rower_stroke":
        return (
          '<line x1="68" y1="156" x2="244" y2="156" stroke="#475569" stroke-width="7" stroke-linecap="round"/>' +
          '<circle cx="234" cy="136" r="18" fill="#334155" stroke="#64748B" stroke-width="3"/>' +
          '<g class="anim-row-slide">' +
            '<rect x="116" y="144" width="24" height="8" rx="3" fill="#1E293B" stroke="#FACC15"/>' +
            '<circle cx="128" cy="78" r="10" fill="#E2E8F0"/>' +
            '<line x1="128" y1="89" x2="128" y2="142" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
            '<ellipse cx="124" cy="108" rx="8" ry="12" fill="#22C55E" opacity="0.9"/>' +
            '<polyline points="128,142 162,126 196,148" fill="none" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<line x1="128" y1="96" x2="188" y2="108" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>' +
            '<line x1="188" y1="108" x2="226" y2="128" stroke="#38BDF8" stroke-width="2.5" stroke-dasharray="4 3"/>' +
          '</g>' +
          '<path d="M168 68 L128 68 M136 61 L128 68 L136 75" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "arc_total":
      case "arc_lower":
        var hasMovingArms = scene === "arc_total";
        return (
          '<path d="M90 172 Q156 122 224 148" stroke="#475569" stroke-width="6" fill="none" stroke-linecap="round"/>' +
          '<line x1="204" y1="150" x2="204" y2="70" stroke="#64748B" stroke-width="6" stroke-linecap="round"/>' +
          '<g class="anim-walk-bob">' +
            '<circle cx="152" cy="52" r="10" fill="#E2E8F0"/>' +
            '<line x1="152" y1="63" x2="150" y2="112" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
            '<line x1="152" y1="74" x2="196" y2="86" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round" class="' + (hasMovingArms ? "anim-stride-a" : "") + '"/>' +
          '</g>' +
          '<line x1="150" y1="112" x2="126" y2="156" stroke="#22C55E" stroke-width="9" stroke-linecap="round" class="anim-stride-a"/>' +
          '<line x1="150" y1="112" x2="178" y2="148" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" class="anim-stride-b"/>'
        );

      case "upright_bike":
      case "recumbent_bike":
      default:
        var isRec = scene === "recumbent_bike";
        return (
          '<line x1="94" y1="168" x2="222" y2="168" stroke="#475569" stroke-width="7" stroke-linecap="round"/>' +
          '<line x1="200" y1="168" x2="192" y2="86" stroke="#64748B" stroke-width="6" stroke-linecap="round"/>' +
          '<circle cx="164" cy="144" r="16" fill="#1E293B" stroke="#38BDF8" stroke-width="3"/>' +
          (isRec
            ? '<rect x="86" y="102" width="12" height="44" rx="4" fill="#334155"/><circle cx="104" cy="96" r="10" fill="#E2E8F0"/><line x1="106" y1="107" x2="116" y2="142" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>'
            : '<rect x="108" y="114" width="22" height="8" rx="3" fill="#334155"/><circle cx="126" cy="64" r="10" fill="#E2E8F0"/><line x1="126" y1="75" x2="120" y2="114" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>') +
          '<g class="anim-pedal-spin">' +
            '<line x1="164" y1="144" x2="178" y2="144" stroke="#FACC15" stroke-width="4" stroke-linecap="round"/>' +
            '<circle cx="178" cy="144" r="4" fill="#22C55E"/>' +
          '</g>' +
          '<polyline points="' + (isRec ? "116,142 146,126 168,144" : "120,114 152,126 168,144") + '" fill="none" stroke="#22C55E" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'
        );
    }
  }

  function renderExerciseAnimation(exerciseId, options) {
    var cfg = EXERCISE_ANIM_MAP[exerciseId] || {
      scene: "seated_chest_press",
      tempo: "1s Effort • 2s Control",
      breath: "Exhale on effort • Inhale on return",
      angleTip: "Control every rep with full posture"
    };
    var opts = options || {};
    var classes = ["anim-stage"];
    if (opts.paused && !cfg.formImage && !cfg.twoPanelSvg) classes.push("is-paused");
    if (opts.slow && !cfg.formImage && !cfg.twoPanelSvg) classes.push("speed-slow");
    if (opts.phase && opts.phase !== "auto" && !cfg.formImage && !cfg.twoPanelSvg) classes.push("phase-" + opts.phase);

    var mediaHtml = cfg.formImage
      ? '<img class="form-guide-img" src="' + cfg.formImage + '" alt="' + exerciseId + ' form guide"/>'
      : cfg.twoPanelSvg
        ? renderTwoPanelFormSvg(cfg.scene, false)
        : svgFrame(buildSceneMarkup(cfg.scene), false);

    return (
      '<div id="animStageBox" class="' + classes.join(" ") + '">' +
        mediaHtml +
        '<div class="anim-hud">' +
          '<span class="pill pill-emerald">⏱ ' + cfg.tempo + '</span>' +
          '<span class="pill pill-cyan">🫁 ' + cfg.breath + '</span>' +
        '</div>' +
        '<div class="anim-angle-tip">🎯 ' + cfg.angleTip + '</div>' +
      '</div>'
    );
  }

  function renderMiniDemo(exerciseId) {
    var cfg = EXERCISE_ANIM_MAP[exerciseId] || { scene: "seated_chest_press" };
    if (cfg.formImage) {
      return '<div class="anim-stage mini-stage"><img class="form-mini-img" src="' + cfg.formImage + '" alt="' + exerciseId + '" loading="lazy"/></div>';
    }
    if (cfg.twoPanelSvg) {
      return '<div class="anim-stage mini-stage">' + renderTwoPanelFormSvg(cfg.scene, true) + '</div>';
    }
    return '<div class="anim-stage mini-stage">' + svgFrame(buildSceneMarkup(cfg.scene), true) + '</div>';
  }

  function renderMuscleMapSvg(primaryMuscle, secondaryMuscles) {
    var secSet = {};
    (secondaryMuscles || []).forEach(function (m) {
      secSet[String(m).toLowerCase()] = true;
    });
    var pri = String(primaryMuscle || "").toLowerCase();

    function colorFor(names) {
      for (var i = 0; i < names.length; i++) {
        if (pri.indexOf(names[i]) !== -1) return "#22C55E";
      }
      for (var j = 0; j < names.length; j++) {
        var keys = Object.keys(secSet);
        for (var k = 0; k < keys.length; k++) {
          if (keys[k].indexOf(names[j]) !== -1) return "#38BDF8";
        }
      }
      return "#24324B";
    }

    var chestC = colorFor(["chest"]);
    var shoulderC = colorFor(["shoulder", "delt"]);
    var backC = colorFor(["back", "lat"]);
    var bicepC = colorFor(["bicep", "arm"]);
    var tricepC = colorFor(["tricep", "arm"]);
    var forearmC = colorFor(["forearm"]);
    var coreC = colorFor(["core", "ab"]);
    var quadC = colorFor(["quad", "thigh", "full body"]);
    var hamC = colorFor(["hamstring"]);
    var gluteC = colorFor(["glute"]);
    var calfC = colorFor(["calf", "calves"]);
    var cardioC = colorFor(["cardio", "fat burn", "conditioning"]);

    return (
      '<div class="muscle-map-wrap">' +
        '<svg viewBox="0 0 320 200" class="anim-svg" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="320" height="200" rx="12" fill="#090E18"/>' +
          '<text x="84" y="18" text-anchor="middle" fill="#94A3B8" font-size="10" font-weight="700">FRONT</text>' +
          '<text x="236" y="18" text-anchor="middle" fill="#94A3B8" font-size="10" font-weight="700">BACK</text>' +
          '<circle cx="84" cy="36" r="10" fill="#334155"/>' +
          '<ellipse cx="64" cy="56" rx="7" ry="8" fill="' + shoulderC + '"/>' +
          '<ellipse cx="104" cy="56" rx="7" ry="8" fill="' + shoulderC + '"/>' +
          '<rect x="69" y="50" width="14" height="18" rx="4" fill="' + chestC + '"/>' +
          '<rect x="85" y="50" width="14" height="18" rx="4" fill="' + chestC + '"/>' +
          (cardioC !== "#24324B" ? '<circle cx="88" cy="59" r="5" fill="' + cardioC + '"/>' : '') +
          '<rect x="74" y="70" width="20" height="28" rx="4" fill="' + coreC + '"/>' +
          '<rect x="57" y="64" width="8" height="22" rx="4" fill="' + bicepC + '"/>' +
          '<rect x="103" y="64" width="8" height="22" rx="4" fill="' + bicepC + '"/>' +
          '<rect x="56" y="88" width="7" height="20" rx="3" fill="' + forearmC + '"/>' +
          '<rect x="105" y="88" width="7" height="20" rx="3" fill="' + forearmC + '"/>' +
          '<rect x="71" y="102" width="11" height="38" rx="5" fill="' + quadC + '"/>' +
          '<rect x="86" y="102" width="11" height="38" rx="5" fill="' + quadC + '"/>' +
          '<rect x="72" y="144" width="9" height="32" rx="4" fill="' + calfC + '"/>' +
          '<rect x="87" y="144" width="9" height="32" rx="4" fill="' + calfC + '"/>' +
          '<circle cx="236" cy="36" r="10" fill="#334155"/>' +
          '<ellipse cx="216" cy="56" rx="7" ry="8" fill="' + shoulderC + '"/>' +
          '<ellipse cx="256" cy="56" rx="7" ry="8" fill="' + shoulderC + '"/>' +
          '<polygon points="220,50 252,50 246,88 226,88" fill="' + backC + '"/>' +
          '<rect x="209" y="64" width="8" height="22" rx="4" fill="' + tricepC + '"/>' +
          '<rect x="255" y="64" width="8" height="22" rx="4" fill="' + tricepC + '"/>' +
          '<rect x="208" y="88" width="7" height="20" rx="3" fill="' + forearmC + '"/>' +
          '<rect x="257" y="88" width="7" height="20" rx="3" fill="' + forearmC + '"/>' +
          '<ellipse cx="229" cy="100" rx="9" ry="10" fill="' + gluteC + '"/>' +
          '<ellipse cx="243" cy="100" rx="9" ry="10" fill="' + gluteC + '"/>' +
          '<rect x="223" y="112" width="11" height="30" rx="5" fill="' + hamC + '"/>' +
          '<rect x="238" y="112" width="11" height="30" rx="5" fill="' + hamC + '"/>' +
          '<rect x="224" y="146" width="9" height="30" rx="4" fill="' + calfC + '"/>' +
          '<rect x="239" y="146" width="9" height="30" rx="4" fill="' + calfC + '"/>' +
        '</svg>' +
        '<div class="muscle-legend">' +
          '<span><i class="dot-pri"></i> Primary: ' + (primaryMuscle || "Target") + '</span>' +
          '<span><i class="dot-sec"></i> Secondary: ' + ((secondaryMuscles && secondaryMuscles.length) ? secondaryMuscles.join(", ") : "Stabilizers") + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  window.MyGym.Animations = {
    EXERCISE_ANIM_MAP: EXERCISE_ANIM_MAP,
    renderExerciseAnimation: renderExerciseAnimation,
    renderMiniDemo: renderMiniDemo,
    renderMuscleMapSvg: renderMuscleMapSvg
  };
})();
