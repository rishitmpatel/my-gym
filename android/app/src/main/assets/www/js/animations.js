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
      tempo: "1s Press • 2.5s Lower",
      breath: "Exhale pressing up • Inhale lowering",
      angleTip: "30° bench angle • Elbows tucked 45° from ribs"
    },
    flat_db_press: {
      scene: "flat_bench_press",
      tempo: "1s Press • 2.5s Lower",
      breath: "Exhale pressing up • Inhale lowering",
      angleTip: "Feet flat on floor • Elbows angled 45°"
    },
    olympic_bench_press: {
      scene: "barbell_bench_press",
      tempo: "1s Press • 2.5s Control Down",
      breath: "Brace & inhale down • Exhale pressing up",
      angleTip: "Touch mid-lower chest • Keep wrists stacked over elbows"
    },
    pushup_bar_pushup: {
      scene: "pushup_bars",
      tempo: "1s Push • 2s Lower",
      breath: "Inhale lowering chest • Exhale pushing up",
      angleTip: "Rigid plank spine • Elbows 45° back"
    },
    captains_chair_dips: {
      scene: "dip_station",
      tempo: "1s Press • 2s Lower",
      breath: "Inhale down • Exhale pressing straight",
      angleTip: "Keep shoulders pressed down away from ears"
    },
    vr1_pulldown: {
      scene: "lat_pulldown",
      tempo: "1s Pull • 1s Hold • 2.5s Stretch",
      breath: "Exhale pulling elbows down • Inhale extending up",
      angleTip: "Drive elbows toward pockets • Thighs locked under pad"
    },
    one_arm_db_row: {
      scene: "one_arm_row",
      tempo: "1s Pull • 1s Squeeze • 2s Lower",
      breath: "Exhale pulling to hip • Inhale reaching down",
      angleTip: "Flat tabletop spine • Pull dumbbell toward hip pocket"
    },
    chest_supported_db_row: {
      scene: "incline_chest_row",
      tempo: "1s Row • 1s Squeeze • 2s Lower",
      breath: "Exhale pulling elbows back • Inhale lowering",
      angleTip: "Keep chest pressed against 35° pad • Squeeze shoulder blades"
    },
    db_pullover: {
      scene: "db_pullover",
      tempo: "2.5s Reach Back • 1.5s Pull Over",
      breath: "Inhale stretching back • Exhale pulling over chest",
      angleTip: "Soft fixed elbow bend • Feel stretch under armpits"
    },
    seated_db_shoulder_press: {
      scene: "seated_shoulder_press",
      tempo: "1s Press • 2s Control Down",
      breath: "Exhale pressing overhead • Inhale to ear level",
      angleTip: "Elbows 30° forward • Keep lower back against upright pad"
    },
    db_lateral_raise: {
      scene: "lateral_raise",
      tempo: "1s Lift • 1s Pause • 2s Lower",
      breath: "Exhale raising arms • Inhale lowering slowly",
      angleTip: "Lead with elbows to shoulder height • Slight 20° forward sweep"
    },
    incline_rear_delt_fly: {
      scene: "rear_delt_fly",
      tempo: "1s Sweep Wide • 2s Lower",
      breath: "Exhale opening into T • Inhale returning",
      angleTip: "Soft elbows • Squeeze backs of shoulders without shrugging"
    },
    ez_upright_row: {
      scene: "upright_row",
      tempo: "1s Pull • 2s Lower",
      breath: "Exhale lifting elbows • Inhale lowering",
      angleTip: "Wide outer grip • Stop at lower-chest height"
    },
    vr1_leg_press: {
      scene: "leg_press",
      tempo: "1s Press • 2.5s Control Back",
      breath: "Inhale bending knees • Exhale pressing through heels",
      angleTip: "Stop just before knee lock • Tailbone glued to seat pad"
    },
    vr1_leg_press_high: {
      scene: "leg_press_high",
      tempo: "1s Press • 2.5s Deep Return",
      breath: "Inhale lowering • Exhale driving heels",
      angleTip: "Feet high on plate • Extra glute & hamstring focus"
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
      tempo: "2.5s Sit Down • 1s Drive Up",
      breath: "Inhale descending • Exhale standing strong",
      angleTip: "Knees track over toes • Chest upright holding dumbbell"
    },
    db_rdl: {
      scene: "rdl_hinge",
      tempo: "2.5s Hip Hinge • 1s Stand Tall",
      breath: "Inhale pushing hips back • Exhale driving hips forward",
      angleTip: "Flat spine • Slide dumbbells right down thighs to mid-shin"
    },
    db_reverse_lunge: {
      scene: "reverse_lunge",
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
      tempo: "1s Roll In • 2s Roll Out",
      breath: "Exhale curling heels • Inhale extending",
      angleTip: "Keep hips bridged high throughout the curl"
    },
    ez_bar_curl: {
      scene: "bar_curl",
      tempo: "1s Curl • 1s Squeeze • 2.5s Lower",
      breath: "Exhale curling up • Inhale lowering slowly",
      angleTip: "Pin elbows beside ribs • Zero lower-back swing"
    },
    db_hammer_curl: {
      scene: "db_curl",
      tempo: "1s Curl • 2s Control Down",
      breath: "Exhale curling up • Inhale lowering",
      angleTip: "Palms face inward (neutral grip) • Elbows stay tucked"
    },
    db_bicep_curl: {
      scene: "db_curl",
      tempo: "1s Curl • 1s Squeeze • 2.5s Lower",
      breath: "Exhale curling up • Inhale full stretch at bottom",
      angleTip: "Keep upper arms still • Full range from straight to squeezed"
    },
    db_oh_tricep_ext: {
      scene: "oh_tricep_ext",
      tempo: "2s Lower Behind Head • 1s Extend",
      breath: "Inhale lowering • Exhale locking overhead",
      angleTip: "Point elbows toward ceiling • Move only at the elbow joint"
    },
    ez_skull_crusher: {
      scene: "skull_crusher",
      tempo: "2s Lower to Forehead • 1s Extend",
      breath: "Inhale lowering • Exhale extending arms",
      angleTip: "Upper arms angled ~15° back • Keep elbows tucked"
    },
    vertical_knee_raise: {
      scene: "knee_raise",
      tempo: "1s Lift & Curl Pelvis • 2s Lower",
      breath: "Exhale lifting knees • Inhale lowering without swing",
      angleTip: "Curl tailbone up at top to engage lower abs"
    },
    decline_bench_crunch: {
      scene: "decline_crunch",
      tempo: "1s Curl Up • 2.5s Lower Halfway",
      breath: "Exhale crunching ribs to pelvis • Inhale back",
      angleTip: "Do not pull neck • Keep tension on abs at bottom"
    },
    stability_ball_crunch: {
      scene: "ball_crunch",
      tempo: "1s Crunch • 2s Stretch Over Ball",
      breath: "Exhale curling up • Inhale stretching back",
      angleTip: "Ball supports mid-lower back • Chin off chest"
    },
    front_plank: {
      scene: "front_plank",
      tempo: "Steady Core-Brace Hold",
      breath: "Calm rhythmic breaths while squeezing abs & glutes",
      angleTip: "Straight line head to heels • Elbows directly under shoulders"
    },
    dead_bug: {
      scene: "dead_bug",
      tempo: "2s Extend • 1s Return Alternate",
      breath: "Exhale extending arm/leg • Inhale returning",
      angleTip: "Press lower back 100% flat into mat — zero arch!"
    },
    db_farmer_carry: {
      scene: "farmer_carry",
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
          // Person seated
          '<circle cx="122" cy="70" r="11" fill="#E2E8F0"/>' +
          '<line x1="122" y1="82" x2="122" y2="132" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
          '<ellipse cx="130" cy="96" rx="9" ry="7" fill="#22C55E" opacity="0.9"/>' +
          '<polyline points="124,132 154,132 156,172" fill="none" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
          // Moving press arm + handle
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
          // Person seated
          '<circle cx="176" cy="76" r="10" fill="#E2E8F0"/>' +
          '<line x1="176" y1="87" x2="176" y2="130" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
          '<ellipse cx="170" cy="100" rx="8" ry="12" fill="#22C55E" opacity="0.9"/>' +
          '<polyline points="174,130 150,130 148,172" fill="none" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
          // Overhead moving bar & arms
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
          // Seated body
          '<circle cx="102" cy="94" r="10" fill="#E2E8F0"/>' +
          '<line x1="104" y1="105" x2="112" y2="140" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
          '<ellipse cx="136" cy="134" rx="14" ry="7" fill="#22C55E" opacity="0.9"/>' +
          // Moving sled + legs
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

      case "incline_bench_press":
      case "flat_bench_press":
      case "barbell_bench_press":
        var isInc = scene === "incline_bench_press";
        var isBar = scene === "barbell_bench_press";
        return (
          (isInc
            ? '<line x1="94" y1="138" x2="150" y2="96" stroke="#334155" stroke-width="10" stroke-linecap="round"/>' +
              '<line x1="148" y1="138" x2="184" y2="138" stroke="#334155" stroke-width="10" stroke-linecap="round"/>'
            : '<rect x="94" y="130" width="110" height="10" rx="4" fill="#334155" stroke="#475569"/>') +
          '<line x1="112" y1="140" x2="112" y2="176" stroke="#475569" stroke-width="5"/>' +
          '<line x1="184" y1="140" x2="184" y2="176" stroke="#475569" stroke-width="5"/>' +
          (isInc
            ? '<circle cx="102" cy="96" r="10" fill="#E2E8F0"/><line x1="108" y1="104" x2="152" y2="128" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>'
            : '<circle cx="102" cy="118" r="10" fill="#E2E8F0"/><line x1="112" y1="122" x2="162" y2="122" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>') +
          '<ellipse cx="128" cy="' + (isInc ? "106" : "116") + '" rx="9" ry="6" fill="#22C55E" opacity="0.95"/>' +
          '<polyline points="162,124 196,128 202,172" fill="none" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<g class="anim-press-y">' +
            '<polyline points="128,' + (isInc ? "108" : "118") + ' 132,96 132,74" fill="none" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
            (isBar
              ? '<line x1="112" y1="74" x2="152" y2="74" stroke="#94A3B8" stroke-width="4"/><circle cx="132" cy="74" r="10" fill="#38BDF8" opacity="0.85"/>'
              : '<rect x="122" y="68" width="20" height="10" rx="3" fill="#38BDF8"/>') +
          '</g>' +
          '<path d="M174 96 L174 64 M167 72 L174 64 L181 72" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "seated_shoulder_press":
        return (
          '<rect x="128" y="80" width="10" height="60" rx="4" fill="#334155" stroke="#475569"/>' +
          '<rect x="128" y="132" width="38" height="10" rx="4" fill="#334155" stroke="#475569"/>' +
          '<line x1="148" y1="142" x2="148" y2="176" stroke="#475569" stroke-width="5"/>' +
          '<circle cx="148" cy="74" r="10" fill="#E2E8F0"/>' +
          '<line x1="146" y1="86" x2="146" y2="130" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
          '<circle cx="146" cy="90" r="8" fill="#22C55E" opacity="0.95"/>' +
          '<polyline points="148,130 176,132 178,172" fill="none" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<g class="anim-press-y">' +
            '<polyline points="146,90 164,82 164,54" fill="none" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<rect x="155" y="48" width="18" height="9" rx="3" fill="#38BDF8"/>' +
          '</g>' +
          '<path d="M198 84 L198 48 M191 56 L198 48 L205 56" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "pushup_bars":
        return (
          '<rect x="184" y="164" width="22" height="10" rx="3" fill="#475569" stroke="#FACC15"/>' +
          '<g class="anim-pushup-body">' +
            '<circle cx="216" cy="116" r="9" fill="#E2E8F0"/>' +
            '<line x1="100" y1="166" x2="206" y2="122" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
            '<ellipse cx="182" cy="132" rx="10" ry="6" fill="#22C55E" opacity="0.95"/>' +
            '<polyline points="196,126 196,148 195,166" fill="none" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</g>' +
          '<path d="M240 120 L240 150" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "dip_station":
        return (
          '<line x1="126" y1="74" x2="126" y2="176" stroke="#475569" stroke-width="5"/>' +
          '<line x1="186" y1="74" x2="186" y2="176" stroke="#475569" stroke-width="5"/>' +
          '<line x1="126" y1="90" x2="186" y2="90" stroke="#64748B" stroke-width="5"/>' +
          '<g class="anim-dip-y">' +
            '<circle cx="156" cy="54" r="10" fill="#E2E8F0"/>' +
            '<line x1="156" y1="65" x2="156" y2="112" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
            '<ellipse cx="156" cy="78" rx="9" ry="7" fill="#22C55E" opacity="0.9"/>' +
            '<line x1="156" y1="112" x2="156" y2="148" stroke="#94A3B8" stroke-width="9" stroke-linecap="round"/>' +
            '<polyline points="146,72 132,90" fill="none" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>' +
            '<polyline points="166,72 180,90" fill="none" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>' +
          '</g>' +
          '<path d="M214 68 L214 102" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "one_arm_row":
      case "incline_chest_row":
      case "rear_delt_fly":
        var isRow = scene === "one_arm_row";
        return (
          (isRow
            ? '<rect x="108" y="130" width="90" height="10" rx="4" fill="#334155"/><line x1="120" y1="140" x2="120" y2="176" stroke="#475569" stroke-width="5"/>'
            : '<line x1="108" y1="138" x2="176" y2="92" stroke="#334155" stroke-width="10" stroke-linecap="round"/><line x1="164" y1="102" x2="164" y2="176" stroke="#475569" stroke-width="5"/>') +
          '<circle cx="192" cy="86" r="10" fill="#E2E8F0"/>' +
          '<line x1="184" y1="94" x2="132" y2="120" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
          '<ellipse cx="164" cy="100" rx="12" ry="7" fill="#22C55E" opacity="0.95"/>' +
          '<polyline points="132,120 120,148 116,172" fill="none" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<g class="anim-row-pull">' +
            '<polyline points="172,96 172,126 172,152" fill="none" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>' +
            '<rect x="163" y="148" width="18" height="9" rx="3" fill="#38BDF8"/>' +
          '</g>' +
          '<path d="M212 138 L212 106 M205 114 L212 106 L219 114" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "db_pullover":
      case "skull_crusher":
        var isPullover = scene === "db_pullover";
        return (
          '<rect x="102" y="130" width="110" height="10" rx="4" fill="#334155" stroke="#475569"/>' +
          '<line x1="118" y1="140" x2="118" y2="176" stroke="#475569" stroke-width="5"/>' +
          '<line x1="196" y1="140" x2="196" y2="176" stroke="#475569" stroke-width="5"/>' +
          '<circle cx="114" cy="118" r="10" fill="#E2E8F0"/>' +
          '<line x1="124" y1="122" x2="174" y2="122" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
          '<ellipse cx="136" cy="116" rx="9" ry="6" fill="#22C55E" opacity="0.9"/>' +
          '<polyline points="174,122 204,126 210,172" fill="none" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<g class="anim-arc-back">' +
            '<line x1="132" y1="120" x2="132" y2="74" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>' +
            '<rect x="122" y="66" width="20" height="9" rx="3" fill="' + (isPullover ? "#38BDF8" : "#FACC15") + '"/>' +
          '</g>' +
          '<path d="M126 60 Q98 62 90 88" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "lateral_raise":
      case "upright_row":
        var isLat = scene === "lateral_raise";
        return (
          '<circle cx="160" cy="48" r="11" fill="#E2E8F0"/>' +
          '<line x1="160" y1="60" x2="160" y2="116" stroke="#CBD5E1" stroke-width="12" stroke-linecap="round"/>' +
          '<circle cx="144" cy="68" r="7" fill="#22C55E"/><circle cx="176" cy="68" r="7" fill="#22C55E"/>' +
          '<line x1="152" y1="116" x2="146" y2="172" stroke="#94A3B8" stroke-width="9" stroke-linecap="round"/>' +
          '<line x1="168" y1="116" x2="174" y2="172" stroke="#94A3B8" stroke-width="9" stroke-linecap="round"/>' +
          (isLat
            ? '<g class="anim-lat-left"><line x1="146" y1="68" x2="136" y2="114" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/><rect x="128" y="112" width="14" height="8" rx="3" fill="#38BDF8"/></g>' +
              '<g class="anim-lat-right"><line x1="174" y1="68" x2="184" y2="114" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/><rect x="178" y="112" width="14" height="8" rx="3" fill="#38BDF8"/></g>'
            : '<g class="anim-pull-y"><polyline points="146,68 134,88 148,104" fill="none" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/><polyline points="174,68 186,88 172,104" fill="none" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/><line x1="142" y1="104" x2="178" y2="104" stroke="#38BDF8" stroke-width="5" stroke-linecap="round"/></g>') +
          '<path d="M110 92 Q104 72 118 62" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "goblet_squat":
        return (
          '<g class="anim-squat-body">' +
            '<circle cx="152" cy="52" r="10" fill="#E2E8F0"/>' +
            '<line x1="152" y1="63" x2="146" y2="112" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
            '<ellipse cx="158" cy="130" rx="8" ry="12" fill="#22C55E" opacity="0.9"/>' +
            '<polyline points="152,70 172,82 168,72" fill="none" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>' +
            '<rect x="163" y="64" width="10" height="18" rx="3" fill="#38BDF8"/>' +
          '</g>' +
          '<polyline points="146,112 170,136 154,172" fill="none" stroke="#94A3B8" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" class="anim-squat-legs"/>' +
          '<path d="M210 68 L210 108 M203 100 L210 108 L217 100" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "rdl_hinge":
        return (
          '<line x1="148" y1="114" x2="152" y2="172" stroke="#94A3B8" stroke-width="10" stroke-linecap="round"/>' +
          '<ellipse cx="144" cy="138" rx="6" ry="15" fill="#22C55E" opacity="0.9"/>' +
          '<g class="anim-hinge-torso">' +
            '<circle cx="150" cy="52" r="10" fill="#E2E8F0"/>' +
            '<line x1="150" y1="63" x2="148" y2="114" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
            '<line x1="152" y1="70" x2="160" y2="122" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>' +
            '<rect x="152" y="120" width="18" height="9" rx="3" fill="#38BDF8"/>' +
          '</g>' +
          '<path d="M182 64 Q202 82 198 108" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "reverse_lunge":
        return (
          '<g class="anim-lunge-body">' +
            '<circle cx="156" cy="52" r="10" fill="#E2E8F0"/>' +
            '<line x1="156" y1="63" x2="156" y2="112" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
            '<line x1="156" y1="72" x2="156" y2="114" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>' +
            '<rect x="148" y="112" width="16" height="8" rx="3" fill="#38BDF8"/>' +
          '</g>' +
          '<polyline points="156,112 184,132 184,172" fill="none" stroke="#CBD5E1" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<polyline points="156,112 126,144 108,168" fill="none" stroke="#64748B" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" class="anim-lunge-step"/>' +
          '<ellipse cx="170" cy="124" rx="10" ry="6" fill="#22C55E" opacity="0.9"/>'
        );

      case "bar_curl":
      case "db_curl":
      case "oh_tricep_ext":
        var isTri = scene === "oh_tricep_ext";
        return (
          '<circle cx="156" cy="52" r="10" fill="#E2E8F0"/>' +
          '<line x1="156" y1="63" x2="156" y2="118" stroke="#CBD5E1" stroke-width="12" stroke-linecap="round"/>' +
          '<line x1="156" y1="118" x2="156" y2="172" stroke="#94A3B8" stroke-width="10" stroke-linecap="round"/>' +
          '<ellipse cx="' + (isTri ? "150" : "162") + '" cy="' + (isTri ? "64" : "86") + '" rx="6" ry="10" fill="#22C55E" opacity="0.95"/>' +
          (isTri
            ? '<line x1="156" y1="68" x2="156" y2="40" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>' +
              '<g class="anim-tricep-ext"><line x1="156" y1="40" x2="132" y2="56" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/><rect x="122" y="52" width="16" height="8" rx="3" fill="#38BDF8"/></g>'
            : '<line x1="156" y1="68" x2="156" y2="96" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>' +
              '<g class="anim-bicep-curl"><line x1="156" y1="96" x2="188" y2="96" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/><rect x="182" y="88" width="16" height="9" rx="3" fill="#38BDF8"/></g>') +
          '<path d="M196 106 Q208 86 190 70" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "knee_raise":
        return (
          '<line x1="126" y1="54" x2="126" y2="176" stroke="#475569" stroke-width="5"/>' +
          '<rect x="120" y="64" width="10" height="36" rx="4" fill="#1E293B" stroke="#64748B"/>' +
          '<rect x="128" y="90" width="28" height="8" rx="3" fill="#1E293B" stroke="#64748B"/>' +
          '<circle cx="138" cy="56" r="10" fill="#E2E8F0"/>' +
          '<line x1="138" y1="67" x2="138" y2="112" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
          '<ellipse cx="143" cy="102" rx="7" ry="10" fill="#22C55E" opacity="0.95"/>' +
          '<polyline points="138,76 154,90" fill="none" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>' +
          '<g class="anim-knee-lift">' +
            '<polyline points="138,112 146,144 146,166" fill="none" stroke="#E2E8F0" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</g>' +
          '<path d="M174 146 Q188 122 174 102" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "decline_crunch":
      case "ball_crunch":
      case "ball_leg_curl":
      case "dead_bug":
        var isBall = scene === "ball_crunch" || scene === "ball_leg_curl";
        var isDeadBug = scene === "dead_bug";
        return (
          (isBall
            ? '<circle cx="152" cy="144" r="30" fill="#1E3A5F" stroke="#38BDF8" stroke-width="2"/>'
            : '<line x1="90" y1="158" x2="210" y2="128" stroke="#334155" stroke-width="10" stroke-linecap="round"/>') +
          (isDeadBug
            ? '<circle cx="104" cy="156" r="9" fill="#E2E8F0"/><line x1="114" y1="162" x2="178" y2="162" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
              '<ellipse cx="146" cy="156" rx="14" ry="6" fill="#22C55E" opacity="0.95"/>' +
              '<g class="anim-deadbug-arm"><line x1="126" y1="158" x2="126" y2="112" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/></g>' +
              '<g class="anim-deadbug-leg"><polyline points="178,162 178,128 210,128" fill="none" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>'
            : '<g class="anim-crunch-torso"><circle cx="116" cy="116" r="10" fill="#E2E8F0"/><line x1="126" y1="122" x2="166" y2="126" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/></g>' +
              '<ellipse cx="152" cy="122" rx="11" ry="6" fill="#22C55E" opacity="0.95"/>' +
              '<polyline points="166,126 198,116 214,154" fill="none" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>') +
          '<path d="M120 96 Q142 84 156 98" stroke="#38BDF8" stroke-width="2.5" fill="none" stroke-linecap="round" class="anim-pulse-arrow"/>'
        );

      case "front_plank":
        return (
          '<rect x="64" y="166" width="192" height="6" rx="3" fill="#166534"/>' +
          '<g class="anim-plank-breath">' +
            '<circle cx="212" cy="126" r="9" fill="#E2E8F0"/>' +
            '<line x1="92" y1="154" x2="202" y2="132" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>' +
            '<ellipse cx="152" cy="146" rx="22" ry="7" fill="#22C55E" opacity="0.95"/>' +
            '<polyline points="196,136 196,162 214,162" fill="none" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</g>' +
          '<text x="160" y="96" text-anchor="middle" fill="#38BDF8" font-size="11" font-weight="700">BRACE ABS &amp; GLUTES</text>'
        );

      case "farmer_carry":
        return (
          '<g class="anim-walk-bob">' +
            '<circle cx="160" cy="48" r="10" fill="#E2E8F0"/>' +
            '<line x1="160" y1="59" x2="160" y2="114" stroke="#CBD5E1" stroke-width="12" stroke-linecap="round"/>' +
            '<ellipse cx="160" cy="88" rx="9" ry="14" fill="#22C55E" opacity="0.85"/>' +
            '<line x1="146" y1="68" x2="138" y2="116" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>' +
            '<rect x="128" y="114" width="18" height="9" rx="3" fill="#38BDF8"/>' +
            '<line x1="174" y1="68" x2="182" y2="116" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>' +
            '<rect x="174" y="114" width="18" height="9" rx="3" fill="#38BDF8"/>' +
          '</g>' +
          '<line x1="152" y1="114" x2="140" y2="170" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" class="anim-stride-a"/>' +
          '<line x1="168" y1="114" x2="180" y2="170" stroke="#94A3B8" stroke-width="9" stroke-linecap="round" class="anim-stride-b"/>'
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
    if (opts.paused) classes.push("is-paused");
    if (opts.slow) classes.push("speed-slow");
    if (opts.phase && opts.phase !== "auto") classes.push("phase-" + opts.phase);

    return (
      '<div id="animStageBox" class="' + classes.join(" ") + '">' +
        svgFrame(buildSceneMarkup(cfg.scene), false) +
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
          // FRONT FIGURE (x center 84)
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
          // BACK FIGURE (x center 236)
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
