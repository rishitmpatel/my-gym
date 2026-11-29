(function () {
  window.MyGym = window.MyGym || {};

  window.MyGym.PROGRAMS = {
    ul_ppl_5: {
      id: "ul_ppl_5",
      name: "5-Day Body Recomp (UL-PPL)",
      shortName: "5-Day UL-PPL",
      daysPerWeek: 5,
      description: "Upper / Lower / Push / Pull / Legs + Core & Fat-Burn Cardio. Hits every muscle 2x/week with beginner-friendly Cybex VR1 machines & dumbbells.",
      days: [
        {
          id: "ulppl_d1",
          dayNumber: 1,
          title: "Upper Body Foundation",
          subtitle: "Chest, Back, Shoulders & Arms",
          estMinutes: 55,
          warmup: "3 min Cybex Upright Bike or Treadmill walk + 10 arm circles each way",
          exercises: [
            "vr1_chest_press",
            "vr1_pulldown",
            "seated_db_shoulder_press",
            "one_arm_db_row",
            "ez_bar_curl",
            "db_oh_tricep_ext"
          ],
          cardioFinisher: "cardio_treadmill_incline",
          cardioMinutes: 12
        },
        {
          id: "ulppl_d2",
          dayNumber: 2,
          title: "Lower Body & Core Power",
          subtitle: "Quads, Hamstrings, Calves & Lower Abs",
          estMinutes: 55,
          warmup: "4 min Cybex Recumbent/Upright Bike + 10 bodyweight squats",
          exercises: [
            "vr1_leg_press",
            "vr1_leg_curl",
            "db_goblet_squat",
            "vr1_leg_extension",
            "leg_press_calf_press",
            "vertical_knee_raise"
          ],
          cardioFinisher: "cardio_arc_total",
          cardioMinutes: 12
        },
        {
          id: "ulppl_d3",
          dayNumber: 3,
          title: "Push Sculpt",
          subtitle: "Upper Chest, Side Delts, Triceps & Plank",
          estMinutes: 50,
          warmup: "3 min Treadmill walk + light shoulder rotations",
          exercises: [
            "incline_db_press",
            "vr1_chest_press",
            "db_lateral_raise",
            "pushup_bar_pushup",
            "ez_skull_crusher",
            "front_plank"
          ],
          cardioFinisher: "cardio_treadmill_incline",
          cardioMinutes: 15
        },
        {
          id: "ulppl_d4",
          dayNumber: 4,
          title: "Pull & V-Taper",
          subtitle: "Back Width/Thickness, Rear Delts & Biceps",
          estMinutes: 50,
          warmup: "3 min Concept2 RowErg easy pace + shoulder blade squeezes",
          exercises: [
            "vr1_pulldown",
            "chest_supported_db_row",
            "db_pullover",
            "incline_rear_delt_fly",
            "db_hammer_curl",
            "ez_bar_curl"
          ],
          cardioFinisher: "cardio_rower_intervals",
          cardioMinutes: 10
        },
        {
          id: "ulppl_d5",
          dayNumber: 5,
          title: "Legs, Glutes & Waistline",
          subtitle: "Posterior Chain, Glutes, Quads & Abs",
          estMinutes: 55,
          warmup: "4 min Lower-Body Arc Trainer or Bike + hip hinges",
          exercises: [
            "vr1_leg_press_high",
            "db_rdl",
            "db_reverse_lunge",
            "vr1_leg_curl",
            "vr1_leg_extension",
            "decline_bench_crunch",
            "dead_bug"
          ],
          cardioFinisher: "cardio_arc_lower",
          cardioMinutes: 15
        }
      ]
    },

    ul_4: {
      id: "ul_4",
      name: "4-Day Upper / Lower Recomp",
      shortName: "4-Day Upper/Lower",
      daysPerWeek: 4,
      description: "Balanced 4-day Upper/Lower split for busy weeks — every muscle trained twice weekly plus fat-burn cardio.",
      days: [
        {
          id: "ul4_d1",
          dayNumber: 1,
          title: "Upper A (Machines + DB)",
          subtitle: "Chest Press, Pulldown, Shoulders & Arms",
          estMinutes: 55,
          warmup: "3 min Treadmill walk + arm swings",
          exercises: [
            "vr1_chest_press",
            "vr1_pulldown",
            "seated_db_shoulder_press",
            "one_arm_db_row",
            "ez_bar_curl",
            "db_oh_tricep_ext"
          ],
          cardioFinisher: "cardio_treadmill_incline",
          cardioMinutes: 15
        },
        {
          id: "ul4_d2",
          dayNumber: 2,
          title: "Lower A & Core",
          subtitle: "Leg Press, Leg Curl, Goblet Squat & Knee Raises",
          estMinutes: 55,
          warmup: "4 min Upright Bike + bodyweight squats",
          exercises: [
            "vr1_leg_press",
            "vr1_leg_curl",
            "db_goblet_squat",
            "vr1_leg_extension",
            "leg_press_calf_press",
            "vertical_knee_raise"
          ],
          cardioFinisher: "cardio_arc_total",
          cardioMinutes: 12
        },
        {
          id: "ul4_d3",
          dayNumber: 3,
          title: "Upper B (Free Weights Focus)",
          subtitle: "Incline Press, Supported Row, Lateral Raise & Arms",
          estMinutes: 55,
          warmup: "3 min Concept2 RowErg easy pace",
          exercises: [
            "incline_db_press",
            "chest_supported_db_row",
            "pushup_bar_pushup",
            "db_lateral_raise",
            "db_hammer_curl",
            "ez_skull_crusher"
          ],
          cardioFinisher: "cardio_rower_intervals",
          cardioMinutes: 12
        },
        {
          id: "ul4_d4",
          dayNumber: 4,
          title: "Lower B & Waist Sculpt",
          subtitle: "Glute Press, RDL, Lunges & Ab Finishers",
          estMinutes: 55,
          warmup: "4 min Arc Trainer + hip openers",
          exercises: [
            "vr1_leg_press_high",
            "db_rdl",
            "db_reverse_lunge",
            "vr1_leg_extension",
            "decline_bench_crunch",
            "front_plank"
          ],
          cardioFinisher: "cardio_treadmill_incline",
          cardioMinutes: 15
        }
      ]
    },

    fb_3: {
      id: "fb_3",
      name: "3-Day Full Body Fat-Loss & Muscle",
      shortName: "3-Day Full Body",
      daysPerWeek: 3,
      description: "Hit your whole body every gym visit — ideal if you train Mon/Wed/Fri or 3 days/week.",
      days: [
        {
          id: "fb3_d1",
          dayNumber: 1,
          title: "Full Body A (Machine Base)",
          subtitle: "Chest, Back, Quads, Hamstrings & Core",
          estMinutes: 60,
          warmup: "4 min Treadmill brisk walk",
          exercises: [
            "vr1_leg_press",
            "vr1_chest_press",
            "vr1_pulldown",
            "vr1_leg_curl",
            "db_lateral_raise",
            "vertical_knee_raise"
          ],
          cardioFinisher: "cardio_treadmill_incline",
          cardioMinutes: 15
        },
        {
          id: "fb3_d2",
          dayNumber: 2,
          title: "Full Body B (Dumbbell Athletic)",
          subtitle: "Goblet Squat, Incline Press, Rows & Arms",
          estMinutes: 60,
          warmup: "4 min Total Body Arc Trainer",
          exercises: [
            "db_goblet_squat",
            "incline_db_press",
            "one_arm_db_row",
            "seated_db_shoulder_press",
            "ez_bar_curl",
            "front_plank"
          ],
          cardioFinisher: "cardio_arc_total",
          cardioMinutes: 15
        },
        {
          id: "fb3_d3",
          dayNumber: 3,
          title: "Full Body C (Posterior & Sculpt)",
          subtitle: "RDL, Push-Ups, Supported Row, Quads & Abs",
          estMinutes: 60,
          warmup: "4 min Concept2 RowErg",
          exercises: [
            "db_rdl",
            "vr1_leg_extension",
            "pushup_bar_pushup",
            "chest_supported_db_row",
            "db_oh_tricep_ext",
            "decline_bench_crunch"
          ],
          cardioFinisher: "cardio_rower_intervals",
          cardioMinutes: 12
        }
      ]
    }
  };
})();
