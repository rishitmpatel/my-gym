(function () {
  window.MyGym = window.MyGym || {};

  var CYBEX_VR1_STACK_LBS = [10, 25, 40, 55, 70, 85, 100, 115, 130, 145, 160, 175, 190, 205, 220];
  var CYBEX_VR1_STACK_KG = [4.5, 11.5, 18.0, 25.0, 31.5, 38.5, 45.0, 52.0, 58.5, 65.5, 72.5, 79.0, 85.5, 93.0, 100.0];
  window.MyGym.CYBEX_VR1_STACK_LBS = CYBEX_VR1_STACK_LBS;
  window.MyGym.CYBEX_VR1_STACK_KG = CYBEX_VR1_STACK_KG;

  window.MyGym.EQUIPMENT = [
    {
      id: "vr1_chest_press",
      name: "Cybex VR1 Chest Press",
      category: "machine",
      image: "images/equipment/vr1_chest_press.jpg",
      locationTip: "Selectorized stack machine next to the dumbbells & yoga mat.",
      weightRange: "10 – 220 lb / 4.5 – 100 kg (15 lb pin jumps)",
      stepLbs: 15,
      weightStackLbs: CYBEX_VR1_STACK_LBS,
      weightStackKg: CYBEX_VR1_STACK_KG,
      muscles: { primary: ["Chest"], secondary: ["Front Shoulders", "Triceps"] },
      setupSteps: [
        "Pull the yellow pin under the seat to adjust seat height so the handles align with your mid-chest (nipple line), NOT your neck.",
        "If your machine has a range-of-motion pin on the upper cam, set it so your hands start just in front of your chest without over-stretching your shoulders.",
        "Insert the yellow weight pin into a light calibration weight (25–40 lb / 11.5–18.0 kg for your first session)."
      ],
      howToUse: [
        "Sit with your head, upper back, and glutes pressed firmly against the pad. Plant both feet flat on the floor.",
        "Pull your shoulder blades slightly back and down into the pad ('proud chest').",
        "Grip the handles lightly — push forward smoothly until arms are almost straight (do not slam or lock elbows).",
        "Pause for 1 second at peak squeeze, then lower the weight slowly over 2–3 seconds without letting the stack clank."
      ],
      breathingCue: "Exhale as you push the handles forward; inhale smoothly as you return.",
      commonMistakes: [
        "Seat too low — causes handles to press near the collarbones and strains shoulders.",
        "Shrugging shoulders up toward ears during the press.",
        "Bouncing the weight stack between reps instead of controlling the negative."
      ],
      safetyTip: "Keep wrists straight and stacked over forearms; never arch your lower back off the pad."
    },
    {
      id: "vr1_pulldown",
      name: "Cybex VR1 Lat Pulldown",
      category: "machine",
      image: "images/equipment/vr1_pulldown.jpg",
      locationTip: "Tall overhead dual-arm machine beside the wooden pillar.",
      weightRange: "10 – 220 lb / 4.5 – 100 kg (15 lb pin jumps)",
      stepLbs: 15,
      weightStackLbs: CYBEX_VR1_STACK_LBS,
      weightStackKg: CYBEX_VR1_STACK_KG,
      muscles: { primary: ["Lats (Back Width)"], secondary: ["Upper Back", "Biceps", "Rear Shoulders"] },
      setupSteps: [
        "Adjust the yellow pin on the thigh hold-down pad so it rests snugly over your upper thighs once seated (keeps you anchored).",
        "Select a starter weight (25–40 lb / 11.5–18.0 kg) using the yellow weight stack pin.",
        "Stand up slightly to grip both diverging overhead handles comfortably, then sit down under the thigh pads."
      ],
      howToUse: [
        "Sit tall with chest lifted slightly (~10–15° lean back max). Do not swing your torso backward.",
        "Start each rep by pulling your shoulder blades down away from your ears.",
        "Drive your elbows down toward your hips until your hands reach upper-chest/collarbone level.",
        "Control the arms all the way back up for a gentle stretch in your lats without shrugging."
      ],
      breathingCue: "Exhale as you pull down; inhale as you extend arms overhead.",
      commonMistakes: [
        "Leaning way back and using body momentum to yank the weight.",
        "Pulling mostly with hands/biceps instead of imagining your hands are hooks and pulling with elbows.",
        "Cutting the top stretch short or letting the weight stack slam."
      ],
      safetyTip: "Never pull behind your neck — always pull in front toward your upper chest."
    },
    {
      id: "vr1_leg_press",
      name: "Cybex VR1 Seated Leg Press",
      category: "machine",
      image: "images/equipment/vr1_leg_press.jpg",
      locationTip: "Seated machine with dual black footplates facing the weight stack.",
      weightRange: "10 – 220 lb / 4.5 – 100 kg (15 lb pin jumps)",
      stepLbs: 15,
      weightStackLbs: CYBEX_VR1_STACK_LBS,
      weightStackKg: CYBEX_VR1_STACK_KG,
      muscles: { primary: ["Quads", "Glutes"], secondary: ["Hamstrings", "Calves"] },
      setupSteps: [
        "Use the yellow lever/pin behind the backrest to slide the seat forward/backward so your knees sit at ~90° at the start.",
        "Sit with your lower back and tailbone pressed firmly into the seat pad.",
        "Place feet shoulder-width apart in the middle of the footplate (or slightly higher for extra glute focus)."
      ],
      howToUse: [
        "Grip the side handles beside the seat to anchor your hips down.",
        "Push evenly through your mid-foot and heels to extend your legs — stop just short of locking your knees straight.",
        "Lower back under control over 2–3 seconds until knees reach ~90° without your lower back peeling off the pad."
      ],
      breathingCue: "Inhale as you bend knees toward you; exhale strongly as you press away.",
      commonMistakes: [
        "Locking/snapping knees straight at the top.",
        "Letting knees cave inward toward each other — push knees slightly outward in line with your toes.",
        "Heels lifting off the plate (means feet are too low or seat is too close)."
      ],
      safetyTip: "Keep your lower back glued to the pad at all times. If your butt curls off the seat, move the seat back one notch."
    },
    {
      id: "vr1_leg_extension",
      name: "Cybex VR1 Leg Extension",
      category: "machine",
      image: "images/equipment/vr1_leg_extension.jpg",
      locationTip: "Seated leg machine with shin roller near the blue/grey Swiss balls.",
      weightRange: "10 – 220 lb / 4.5 – 100 kg (15 lb pin jumps)",
      stepLbs: 15,
      weightStackLbs: CYBEX_VR1_STACK_LBS,
      weightStackKg: CYBEX_VR1_STACK_KG,
      muscles: { primary: ["Quads (Front Thighs)"], secondary: [] },
      setupSteps: [
        "Adjust the back pad so the crease behind your knees lines up directly with the edge of the seat and the machine's pivot dot.",
        "Adjust the ankle roller pad so it rests on your lower shins just above your shoes (not on top of your feet).",
        "Set the start-angle cam if needed so your shins start at ~90°."
      ],
      howToUse: [
        "Hold the side handles firmly to keep your hips stationary.",
        "Smoothly straighten both legs by squeezing the front of your thighs, pausing 1 full second at the top.",
        "Lower slowly over 2–3 seconds without letting the stack drop."
      ],
      breathingCue: "Exhale as you kick up; inhale on the slow return.",
      commonMistakes: [
        "Swinging the torso back or kicking fast with momentum.",
        "Knee pivot misaligned with the machine's circular axis.",
        "Setting the weight too heavy and doing half-reps."
      ],
      safetyTip: "Use smooth, controlled motion. If you feel sharp kneecap pain, lighten the weight and check that the seat is aligned with the pivot."
    },
    {
      id: "vr1_leg_curl",
      name: "Cybex VR1 Seated Leg Curl",
      category: "machine",
      image: "images/equipment/vr1_leg_curl.jpg",
      locationTip: "Next to Leg Extension in the corner by the Muscle Pump mural.",
      weightRange: "10 – 220 lb / 4.5 – 100 kg (15 lb pin jumps)",
      stepLbs: 15,
      weightStackLbs: CYBEX_VR1_STACK_LBS,
      weightStackKg: CYBEX_VR1_STACK_KG,
      muscles: { primary: ["Hamstrings (Back of Thighs)"], secondary: ["Calves"] },
      setupSteps: [
        "Adjust the backrest so your knee joints align with the yellow pivot axis on the side.",
        "Set the lower roller pad behind your ankles (just above the heels).",
        "Pull the thigh lap pad down snugly over your lower thighs so your legs cannot lift during the curl."
      ],
      howToUse: [
        "Start with legs extended slightly downward/forward in a comfortable hamstring stretch.",
        "Curl both heels smoothly down and back underneath the seat as far as comfortable.",
        "Pause for 1 second squeezing the back of your thighs, then return slowly over 2–3 seconds."
      ],
      breathingCue: "Exhale as you curl heels down; inhale as legs return straight.",
      commonMistakes: [
        "Lifting hips off the seat because the thigh pad isn't snug.",
        "Pointing toes hard and cramping calves — keep ankles neutral or slightly pulled toward shins.",
        "Dropping the weight quickly after peak contraction."
      ],
      safetyTip: "Start light to learn the hamstring squeeze without cramping."
    },
    {
      id: "dumbbells",
      name: "Cybex Rubber Dumbbell Rack (5–50 lb)",
      category: "freeweight",
      image: "images/equipment/dumbbells.jpg",
      locationTip: "Two-tier silver rack along the mirror wall; 10 pairs from 5 lb to 50 lb in 5 lb jumps.",
      weightRange: "5 – 50 lb per dumbbell (5 lb increments)",
      stepLbs: 5,
      muscles: { primary: ["Full Body", "Chest", "Back", "Shoulders", "Arms", "Legs"], secondary: ["Core Stabilizers"] },
      setupSteps: [
        "Pick the exact pair programmed for today (bottom row = 5–25 lb, top row = 30–50 lb).",
        "Always lift dumbbells off the rack using your legs and a flat back — never twist your lower spine.",
        "Always re-rack your dumbbells in their numbered cradles after your set."
      ],
      howToUse: [
        "Keep wrists neutral (knuckles pointing toward the ceiling on presses/curls) and brace your abs before starting.",
        "Because dumbbells jump by 5 lb each (10 lb total for two hands), build your reps up toward the top of the rep range before moving up 5 lb."
      ],
      breathingCue: "Brace your core before each rep; exhale on exertion.",
      commonMistakes: [
        "Jumping weight too fast before hitting clean reps with control.",
        "Swinging the torso during curls, lateral raises, or rows.",
        "Dropping dumbbells onto the rubber floor or leaving them in walkways."
      ],
      safetyTip: "When finishing seated presses, bring dumbbells down to your thighs first before standing up."
    },
    {
      id: "olympic_bench",
      name: "Cybex Olympic Flat Bench Press & Barbell",
      category: "freeweight",
      image: "images/equipment/olympic_bench.jpg",
      locationTip: "Main flat barbell bench station in the center of the free-weight floor.",
      weightRange: "45 lb Olympic bar + plates",
      stepLbs: 5,
      muscles: { primary: ["Chest"], secondary: ["Front Shoulders", "Triceps"] },
      setupSteps: [
        "Verify the empty 7 ft Olympic barbell weighs 45 lb (20 kg) before adding plates.",
        "Slide equal plates onto both sleeves and secure with spring collars.",
        "Lie so your eyes look directly under the bar when racked."
      ],
      howToUse: [
        "Grip slightly wider than shoulder width, plant feet firmly on the floor, and pull shoulder blades together into the bench.",
        "Unrack with straight arms over your upper chest, then lower the bar under control to your mid/lower chest (elbows ~45° from torso, NOT flared to 90°).",
        "Press back up smoothly over your shoulders."
      ],
      breathingCue: "Take a breath at the top, lower smoothly, exhale as you press through the sticking point.",
      commonMistakes: [
        "Flaring elbows straight out at 90°, which irritates shoulders.",
        "Bouncing the bar off the sternum or lifting hips off the bench.",
        "Training heavy without safety spotters — as a beginner, master VR1 Chest Press & Dumbbell Presses first!"
      ],
      safetyTip: "As a beginner training alone, keep 2–3 reps in reserve on barbell bench press and never put collars on if you ever lift near failure without a spotter."
    },
    {
      id: "ez_barbell",
      name: "EZ Curl Barbell & Plates",
      category: "freeweight",
      image: "images/equipment/ez_barbell.jpg",
      locationTip: "Wavy chrome bar on the floor near the mirror outlets with rubber plates & spring collars.",
      weightRange: "~15–20 lb bar + plates",
      stepLbs: 5,
      muscles: { primary: ["Biceps", "Triceps", "Forearms"], secondary: ["Shoulders"] },
      setupSteps: [
        "Load equal small plates on each side and clip the spring collars tightly.",
        "Select the angled inner or outer grip bends that keep your wrists comfortable and neutral."
      ],
      howToUse: [
        "For curls: pin elbows lightly to your sides and curl without swinging your lower back.",
        "For skull crushers: lie on a flat bench, press bar over chest, bend only at the elbows to lower toward your forehead/crown, then extend back up."
      ],
      breathingCue: "Exhale on the lift/extension; inhale during the slow lowering phase.",
      commonMistakes: [
        "Using hip swing to heave the bar up on curls.",
        "Flaring elbows wide apart during skull crushers.",
        "Forgetting to lock the spring collars evenly."
      ],
      safetyTip: "Start light (~20–30 lb total) and focus on smooth 2-second lowering."
    },
    {
      id: "adjustable_bench",
      name: "Cybex Adjustable Multi-Angle Bench",
      category: "freeweight",
      image: "images/equipment/adjustable_bench.jpg",
      locationTip: "Silver-framed adjustable bench near the dumbbell rack.",
      weightRange: "Bodyweight + Dumbbells",
      stepLbs: 5,
      muscles: { primary: ["Upper Chest", "Shoulders", "Upper Back"], secondary: ["Arms"] },
      setupSteps: [
        "Pull the adjustment pin under the backrest to choose Flat (0°), Low Incline (30° for upper chest), or High Upright (75–85° for shoulder press).",
        "Tilt the small front seat pad slightly upward when pressing upright or incline so you don't slide forward.",
        "Double-check the pin is locked into its slot before sitting down with weights!"
      ],
      howToUse: [
        "Use the 30° incline setting for Incline Dumbbell Press and Chest-Supported Dumbbell Rows (lie chest-down on the pad).",
        "Use the 80° upright setting for Seated Dumbbell Shoulder Press."
      ],
      breathingCue: "Keep your back flat against the backrest and breathe steadily.",
      commonMistakes: [
        "Setting the incline too steep (45–60°) during incline chest press — 30° hits upper chest best with less shoulder strain.",
        "Forgetting to verify the back ladder/pin clicked fully into place."
      ],
      safetyTip: "Always press down on the backrest with one hand after adjusting to make sure the latch is locked."
    },
    {
      id: "flat_bench",
      name: "Flat Utility Weight Bench",
      category: "freeweight",
      image: "images/equipment/flat_bench.jpg",
      locationTip: "Black padded flat benches near the Arc Trainer and free-weight area (2 available).",
      weightRange: "Bodyweight + Dumbbells / EZ Bar",
      stepLbs: 5,
      muscles: { primary: ["Chest", "Back", "Triceps", "Core"], secondary: ["Legs"] },
      setupSteps: [
        "Check that the bench sits squarely on flat rubber flooring with room on all sides.",
        "Grab your dumbbells or pre-loaded EZ bar before sitting."
      ],
      howToUse: [
        "Ideal for Flat Dumbbell Chest Press, One-Arm Dumbbell Rows (one knee & hand braced on bench), Dumbbell Pullovers, and EZ Bar Skull Crushers."
      ],
      breathingCue: "Keep feet planted on the floor when lying down for stability.",
      commonMistakes: [
        "Rolling ankles or lifting feet onto the bench during heavy presses (reduces stability).",
        "Letting the lower back round during one-arm dumbbell rows."
      ],
      safetyTip: "During one-arm rows, keep your spine flat like a tabletop."
    },
    {
      id: "decline_ab_bench",
      name: "Cybex Decline Ab Crunch Bench",
      category: "core",
      image: "images/equipment/decline_ab_bench.jpg",
      locationTip: "Angled bench with 4 black foam leg/ankle rollers against the wall.",
      weightRange: "Bodyweight (or holding a small plate)",
      stepLbs: 5,
      muscles: { primary: ["Abs (Rectus Abdominis)"], secondary: ["Obliques", "Hip Flexors"] },
      setupSteps: [
        "Step over the bench and hook your shins/ankles securely under the top foam rollers while knees drape over the upper pads.",
        "Sit down smoothly before leaning back."
      ],
      howToUse: [
        "Cross arms lightly over your chest or hold fingertips gently behind your ears (do NOT yank your neck).",
        "Curl your ribcage toward your pelvis — focus on rounding the mid-back and squeezing your abs rather than pulling up with your hips.",
        "Lower halfway or two-thirds down while keeping tension on your abs, then repeat."
      ],
      breathingCue: "Exhale sharply as you crunch up; inhale as you lower under control.",
      commonMistakes: [
        "Pulling your neck forward with clasped hands.",
        "Going all the way flat and using hip flexors to sit straight up like a hinge.",
        "Using fast jerky momentum."
      ],
      safetyTip: "If your lower back feels strained, perform crunches through a shorter top-half range or switch to Stability Ball Crunches."
    },
    {
      id: "dip_knee_raise",
      name: "Cybex Vertical Knee Raise / Dip Station",
      category: "core",
      image: "images/equipment/dip_knee_raise.jpg",
      locationTip: "Tall upright silver tower next to the dumbbell rack and upright bike.",
      weightRange: "Bodyweight",
      stepLbs: 0,
      muscles: { primary: ["Lower Abs", "Core", "Chest", "Triceps"], secondary: ["Shoulders", "Hip Flexors"] },
      setupSteps: [
        "Step onto the lower grey footplates to get into position safely.",
        "For Knee Raises: rest forearms flat on the arm pads, grip the vertical handles, and press your lower back firmly against the back pad.",
        "For Dips: face away from or into the lower dip handles, press shoulders down, and lift off the footrests."
      ],
      howToUse: [
        "Knee Raises: keep shoulders pressed down (don't sink into the pads) and curl knees upward toward your chest, tilting your pelvis up slightly at the top for real ab work.",
        "Lower legs slowly without swinging forward and backward."
      ],
      breathingCue: "Exhale fully as you lift knees up; inhale slowly as legs lower.",
      commonMistakes: [
        "Swinging legs like a pendulum instead of pausing at the bottom.",
        "Letting shoulders shrug up to ears while resting on the elbow pads.",
        "Trying full bodyweight dips before building chest/tricep strength (start with Push-Up Bars first!)."
      ],
      safetyTip: "Always step back onto the side footpads before stepping down to the floor."
    },
    {
      id: "pushup_bars",
      name: "Push-Up Bars / Handles",
      category: "core",
      image: "images/equipment/dumbbells.jpg",
      locationTip: "Stored tucked underneath the Cybex dumbbell rack on the rubber mat.",
      weightRange: "Bodyweight",
      stepLbs: 0,
      muscles: { primary: ["Chest", "Triceps", "Core"], secondary: ["Front Shoulders"] },
      setupSteps: [
        "Pull the pair of push-up handles out from under the dumbbell rack.",
        "Place them shoulder-width apart on the rubber floor or yoga mat, angled slightly inward (~15–20°) for comfortable wrists."
      ],
      howToUse: [
        "Keep your body in a straight rigid plank from head to heels (or from head to knees if doing Knee Push-Ups as a beginner).",
        "Lower your chest smoothly between the handles with elbows tucked ~45° back, then press up strong."
      ],
      breathingCue: "Inhale on the way down; exhale as you push away from the floor.",
      commonMistakes: [
        "Letting hips sag toward the floor or piking hips high into the air.",
        "Flaring elbows straight out to the sides."
      ],
      safetyTip: "If full push-ups are too tough right now, drop to your knees or place hands on a flat bench — both build real strength cleanly!"
    },
    {
      id: "concept2_rower",
      name: "Concept2 Model D Rowing Machine",
      category: "cardio",
      image: "images/equipment/concept2_rower.jpg",
      locationTip: "Rowing machine along the grey carpet wall next to the Cybex treadmill.",
      weightRange: "Damper 1 – 10 (Recommended: 4–5)",
      stepLbs: 0,
      muscles: { primary: ["Full Body Conditioning", "Legs", "Upper Back"], secondary: ["Core", "Arms", "Heart/Lungs"] },
      setupSteps: [
        "Set the side flywheel damper lever to 4 or 5 (NOT 10 — damper 4–5 mimics water feel and protects your lower back).",
        "Adjust the foot stretchers so the strap sits across the ball of your foot (near your shoelace knot) and tighten snugly.",
        "Press 'Just Row' or 'Select Workout' on the PM monitor."
      ],
      howToUse: [
        "Order of the stroke: 1) Push hard with your LEGS first while arms stay straight, 2) Lean torso slightly back to 11 o'clock, 3) Pull handle smoothly to lower ribs.",
        "Return in exact reverse order: 1) Arms straight forward, 2) Hinge torso forward from hips, 3) Bend knees to slide forward slowly (1 count drive, 2 count recovery)."
      ],
      breathingCue: "Exhale on the strong leg drive/pull; inhale steadily on the slow slide forward.",
      commonMistakes: [
        "Pulling with your arms and rounding your back before your legs finish pushing.",
        "Setting the damper to 10 (causes rapid fatigue and lower-back strain without burning more fat).",
        "Lifting knees early on the return so you have to hop the handle over them."
      ],
      safetyTip: "Keep your back flat and proud at the catch; stop if you feel lower-back rounding."
    },
    {
      id: "cybex_treadmill",
      name: "Cybex Commercial Treadmill",
      category: "cardio",
      image: "images/equipment/cybex_treadmill.jpg",
      locationTip: "Left treadmill facing the mirrors next to the Concept2 rower.",
      weightRange: "Speed + Incline 0–15%",
      stepLbs: 0,
      muscles: { primary: ["Fat Burn Cardio", "Calves", "Glutes", "Hamstrings"], secondary: ["Core"] },
      setupSteps: [
        "Stand on the side rails before pressing Quick Start.",
        "Clip the red safety stop key to your shirt.",
        "Begin at 2.0–2.5 mph to warm up, then raise incline to 6–10% and speed to 2.8–3.5 mph for high-efficiency belly-fat-burning Zone 2 incline walking."
      ],
      howToUse: [
        "Walk upright without holding onto the front console! Holding on cuts calorie burn by ~25–35% and ruins posture.",
        "If it feels too steep to let go, lower incline by 2% or speed by 0.3 mph until you can walk hands-free."
      ],
      breathingCue: "Steady nasal/mouth breathing where you can speak short sentences (~Zone 2 fat-burn pace).",
      commonMistakes: [
        "Leaning back and hanging onto the front rail at high incline.",
        "Sprinting too hard on day 1 instead of consistent brisk incline walking."
      ],
      safetyTip: "Incline walking burns huge calories while staying gentle on your joints and preserving muscle recovery."
    },
    {
      id: "olympia_treadmill",
      name: "Olympia Commercial Treadmill",
      category: "cardio",
      image: "images/equipment/olympia_treadmill.jpg",
      locationTip: "Second treadmill facing the mirror wall beside the Arc Trainers.",
      weightRange: "Speed + Incline",
      stepLbs: 0,
      muscles: { primary: ["Fat Burn Cardio", "Lower Body Endurance"], secondary: ["Core"] },
      setupSteps: [
        "Step onto the side strips, clip the red safety lanyard, and press Quick Start.",
        "Use as a direct swap anytime the Cybex treadmill is occupied."
      ],
      howToUse: [
        "Follow the exact same brisk incline walking protocol: 6–10% incline at 2.8–3.4 mph hands-free for 12–20 minutes post-lifting."
      ],
      breathingCue: "Rhythmic, controlled breathing at a brisk conversational pace.",
      commonMistakes: [
        "Slumping forward over the screen or gripping the side rails tightly."
      ],
      safetyTip: "Let the belt stop completely before stepping off."
    },
    {
      id: "cybex_arc_total",
      name: "Cybex Total Body Arc Trainer",
      category: "cardio",
      image: "images/equipment/cybex_arc_total.jpg",
      locationTip: "Arc Trainer with moving upper-body arms in the middle of the cardio row.",
      weightRange: "Incline 0–20 + Resistance 1–100",
      stepLbs: 0,
      muscles: { primary: ["Full Body Cardio", "Glutes", "Quads"], secondary: ["Upper Back", "Chest", "Arms"] },
      setupSteps: [
        "Hold the stationary center handle to step carefully onto the lower footpedal first, then the second pedal.",
        "Press Quick Start and set Resistance (~15–30 to start) and Incline (level 5–10 for balanced fat burn, 12+ for climbing glute work)."
      ],
      howToUse: [
        "Push and pull evenly with the moving arm handles while driving legs in a smooth arc motion.",
        "Keep chest tall and heels flat on the foot pedals."
      ],
      breathingCue: "Deep, steady breaths matching your stride cadence.",
      commonMistakes: [
        "Standing up on tiptoes instead of keeping heels down.",
        "Cranking resistance so high that stride speed drops below 90 RPM/SPM."
      ],
      safetyTip: "The Cybex Arc Trainer burns up to ~16% more calories than standard ellipticals with near-zero knee impact!"
    },
    {
      id: "cybex_arc_lower",
      name: "Cybex Lower-Body Arc Trainer",
      category: "cardio",
      image: "images/equipment/cybex_arc_lower.jpg",
      locationTip: "Second Arc Trainer with fixed grip bars next to the Olympia treadmill.",
      weightRange: "Incline 0–20 + Resistance 1–100",
      stepLbs: 0,
      muscles: { primary: ["Glutes", "Quads", "Hamstrings", "Cardio"], secondary: ["Calves"] },
      setupSteps: [
        "Step onto the lowest pedal first while holding the front bullhorn handles.",
        "Press Quick Start and choose Incline 6–12 and moderate Resistance (20–35)."
      ],
      howToUse: [
        "Keep a light grip on the stationary handles, stay tall, and drive evenly through both heels.",
        "Great finisher on Leg Day or anytime the Total Body Arc is taken."
      ],
      breathingCue: "Steady breathing in a sustainable fat-burning rhythm.",
      commonMistakes: [
        "Leaning all your body weight onto your hands.",
        "Bouncing up and down excessively."
      ],
      safetyTip: "Wait until pedals stop moving before stepping off."
    },
    {
      id: "cybex_upright_bike",
      name: "Cybex Upright Exercise Bike",
      category: "cardio",
      image: "images/equipment/cybex_upright_bike.jpg",
      locationTip: "Upright stationary bike next to the Dip/Knee Raise tower.",
      weightRange: "Resistance Level 1–25",
      stepLbs: 0,
      muscles: { primary: ["Quads", "Cardio Conditioning"], secondary: ["Calves", "Hamstrings"] },
      setupSteps: [
        "Stand beside the seat and adjust seat height so the saddle sits level with your hip bone.",
        "When seated with one pedal at the very bottom, your knee should have a slight ~15–20° bend (never locked straight, never crunched up).",
        "Strap feet snugly into the pedal straps."
      ],
      howToUse: [
        "Maintain a cadence around 70–85 RPM with moderate resistance so your legs feel pleasantly challenged without grinding.",
        "Great for a 5-minute warm-up before leg day or low-impact cardio."
      ],
      breathingCue: "Smooth, steady breathing.",
      commonMistakes: [
        "Seat set far too low, causing anterior knee strain.",
        "Pedaling in huge gears too slowly (<50 RPM)."
      ],
      safetyTip: "Keep shoulders relaxed away from your ears."
    },
    {
      id: "cybex_recumbent_bike",
      name: "Cybex Recumbent Exercise Bike",
      category: "cardio",
      image: "images/equipment/cybex_recumbent_bike.jpg",
      locationTip: "Reclined step-through bike with backrest facing the wood-paneled wall.",
      weightRange: "Resistance Level 1–25",
      stepLbs: 0,
      muscles: { primary: ["Quads", "Glutes", "Low-Impact Cardio"], secondary: ["Calves"] },
      setupSteps: [
        "Sit in the seat first, then lift the seat-slide lever to adjust distance until your extended leg still has a slight ~15° bend at the knee.",
        "Rest your lower back comfortably against the mesh/padded backrest."
      ],
      howToUse: [
        "Pedal smoothly at 70–85 RPM. Ideal for warm-ups, tired recovery days, or protecting your lower back while burning calories."
      ],
      breathingCue: "Relaxed steady breathing.",
      commonMistakes: [
        "Sitting too far back so you reach with your toes on each pedal stroke."
      ],
      safetyTip: "Easiest cardio option when legs are sore or lower back is tired."
    },
    {
      id: "stability_balls",
      name: "Stability / Swiss Balls (Blue & Grey)",
      category: "core",
      image: "images/equipment/stability_balls.jpg",
      locationTip: "Two large exercise balls tucked near the Leg Extension & Leg Curl machines.",
      weightRange: "Bodyweight",
      stepLbs: 0,
      muscles: { primary: ["Deep Core", "Abs", "Hamstrings"], secondary: ["Lower Back Stabilizers"] },
      setupSteps: [
        "Pick the ball size where your knees sit at ~90° when seated on top.",
        "Ensure clear floor space around you before lying back."
      ],
      howToUse: [
        "Stability Ball Crunches: roll forward so the ball supports your mid/lower back, curl ribs toward hips for a huge ab stretch + contraction.",
        "Stability Ball Hamstring Curls: lie on a mat with heels on the ball, bridge hips up, and roll the ball in with your heels."
      ],
      breathingCue: "Exhale as you crunch or curl the ball inward; inhale on the return.",
      commonMistakes: [
        "Rolling onto slick surfaces instead of the rubber floor/yoga mat.",
        "Pulling on your neck during ball crunches."
      ],
      safetyTip: "Move slowly — unstable surfaces reward control, not speed."
    },
    {
      id: "yoga_mat",
      name: "Green Exercise / Yoga Mat",
      category: "core",
      image: "images/equipment/yoga_mat.jpg",
      locationTip: "Rolled green mat standing in the corner beside the Cybex VR1 Chest Press.",
      weightRange: "Bodyweight",
      stepLbs: 0,
      muscles: { primary: ["Core", "Mobility", "Abs"], secondary: ["Posture"] },
      setupSteps: [
        "Unroll the green mat in an open spot on the rubber floor away from machine swing arms.",
        "Wipe down and roll it back up neatly into the corner when finished."
      ],
      howToUse: [
        "Use for Front Planks, Dead Bugs, Glute Bridges, Push-Up Bar Knee Push-Ups, and post-workout stretching."
      ],
      breathingCue: "Never hold your breath during planks — take slow tight breaths through braced abs.",
      commonMistakes: [
        "Setting up right behind someone using a bench or machine."
      ],
      safetyTip: "Protect your elbows and knees by folding the mat double if needed during planks or knee push-ups."
    }
  ];
})();
