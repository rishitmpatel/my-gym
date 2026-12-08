import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WWW = os.path.join(ROOT, "android", "app", "src", "main", "assets", "www")
IMG_DIR = os.path.join(WWW, "images", "equipment")


def read_text(path):
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def main():
    errors = []

    # 1. Verify all 21 compressed equipment images exist, non-empty, and < 200 KB
    expected_images = [
        "vr1_chest_press.jpg", "vr1_pulldown.jpg", "vr1_leg_press.jpg",
        "vr1_leg_extension.jpg", "vr1_leg_curl.jpg", "dumbbells.jpg",
        "olympic_bench.jpg", "ez_barbell.jpg", "adjustable_bench.jpg",
        "flat_bench.jpg", "decline_ab_bench.jpg", "dip_knee_raise.jpg",
        "concept2_rower.jpg", "cybex_treadmill.jpg", "olympia_treadmill.jpg",
        "cybex_arc_total.jpg", "cybex_arc_lower.jpg", "cybex_upright_bike.jpg",
        "cybex_recumbent_bike.jpg", "stability_balls.jpg", "yoga_mat.jpg"
    ]
    for img in expected_images:
        p = os.path.join(IMG_DIR, img)
        if not os.path.isfile(p):
            errors.append(f"Missing equipment image: {p}")
        else:
            sz = os.path.getsize(p)
            if sz == 0:
                errors.append(f"Empty equipment image: {p}")
            elif sz > 200 * 1024:
                errors.append(f"Equipment image too large ({sz} bytes): {p}")

    # 1b. Verify all 10 generated form guide images exist, non-empty, and < 150 KB
    forms_dir = os.path.join(WWW, "images", "forms")
    expected_forms = [
        "incline_db_press.jpg", "flat_db_press.jpg", "olympic_bench_press.jpg",
        "pushup_bar_pushup.jpg", "captains_chair_dips.jpg", "one_arm_db_row.jpg",
        "chest_supported_db_row.jpg", "db_pullover.jpg", "seated_db_shoulder_press.jpg",
        "db_lateral_raise.jpg"
    ]
    for fimg in expected_forms:
        p = os.path.join(forms_dir, fimg)
        if not os.path.isfile(p):
            errors.append(f"Missing form guide image: {p}")
        else:
            sz = os.path.getsize(p)
            if sz == 0:
                errors.append(f"Empty form guide image: {p}")
            elif sz > 150 * 1024:
                errors.append(f"Form guide image too large ({sz} bytes): {p}")

    # 2. Check equipment.js image references and IDs
    eq_src = read_text(os.path.join(WWW, "js", "equipment.js"))
    eq_ids = set(re.findall(r'id:\s*"([a-z0-9_]+)"', eq_src))
    if len(eq_ids) != 22:
        errors.append(f"Expected 22 equipment items in equipment.js, found {len(eq_ids)}")
    for img_ref in re.findall(r'image:\s*"([^"]+)"', eq_src):
        full_img = os.path.join(WWW, img_ref.replace("/", os.sep))
        if not os.path.isfile(full_img):
            errors.append(f"equipment.js references missing image: {img_ref}")

    # 3. Check exercises.js equipmentId, secondaryEquipmentId, and swaps
    ex_src = read_text(os.path.join(WWW, "js", "exercises.js"))
    ex_ids = set(re.findall(r'\n\s*id:\s*"([a-z0-9_]+)"', ex_src))
    if len(ex_ids) < 45:
        errors.append(f"Expected >=45 exercises in exercises.js, found {len(ex_ids)}")

    risk_count = len(re.findall(r'safetyRisk:\s*"(low|moderate|high)"', ex_src))
    note_count = len(re.findall(r'healthSafetyNote:\s*"', ex_src))
    if risk_count != len(ex_ids):
        errors.append(f"Expected {len(ex_ids)} safetyRisk fields in exercises.js, found {risk_count}")
    if note_count != len(ex_ids):
        errors.append(f"Expected {len(ex_ids)} healthSafetyNote fields in exercises.js, found {note_count}")

    for eq_ref in re.findall(r'equipmentId:\s*"([a-z0-9_]+)"', ex_src):
        if eq_ref not in eq_ids:
            errors.append(f"exercises.js references unknown equipmentId: {eq_ref}")

    for seq_ref in re.findall(r'secondaryEquipmentId:\s*"([a-z0-9_]+)"', ex_src):
        if seq_ref not in eq_ids:
            errors.append(f"exercises.js references unknown secondaryEquipmentId: {seq_ref}")

    for swaps_block in re.findall(r'swaps:\s*\[([^\]]*)\]', ex_src):
        for swap_id in re.findall(r'"([a-z0-9_]+)"', swaps_block):
            if swap_id not in ex_ids:
                errors.append(f"exercises.js swap references unknown exercise ID: {swap_id}")

    # 4. Check programs.js exercise references
    prog_src = read_text(os.path.join(WWW, "js", "programs.js"))
    for ex_block in re.findall(r'exercises:\s*\[([^\]]*)\]', prog_src, flags=re.DOTALL):
        for ex_id in re.findall(r'"([a-z0-9_]+)"', ex_block):
            if ex_id not in ex_ids:
                errors.append(f"programs.js references unknown exercise ID: {ex_id}")
    for cf in re.findall(r'cardioFinisher:\s*"([a-z0-9_]+)"', prog_src):
        if cf not in ex_ids:
            errors.append(f"programs.js references unknown cardioFinisher ID: {cf}")

    # 5. Check animations.js covers every exercise ID in exercises.js
    anim_path = os.path.join(WWW, "js", "animations.js")
    if not os.path.isfile(anim_path):
        errors.append("Missing animations.js")
    else:
        anim_src = read_text(anim_path)
        for ex_id in sorted(ex_ids):
            if f"{ex_id}:" not in anim_src:
                errors.append(f"animations.js EXERCISE_ANIM_MAP missing exercise ID: {ex_id}")

    # 6. Check index.html script src paths exist
    html = read_text(os.path.join(WWW, "index.html"))
    for src in re.findall(r'<script\s+src="([^"]+)"', html):
        fp = os.path.join(WWW, src.replace("/", os.sep))
        if not os.path.isfile(fp):
            errors.append(f"index.html references missing script: {src}")

    # 6. Check Android files exist and contain required bindings
    kt_path = os.path.join(ROOT, "android", "app", "src", "main", "kotlin", "com", "rishit", "mygymcoach", "MainActivity.kt")
    receiver_path = os.path.join(ROOT, "android", "app", "src", "main", "kotlin", "com", "rishit", "mygymcoach", "RestTimerReceiver.kt")
    manifest_path = os.path.join(ROOT, "android", "app", "src", "main", "AndroidManifest.xml")
    gradle_path = os.path.join(ROOT, "android", "app", "build.gradle.kts")

    for p in (kt_path, receiver_path, manifest_path, gradle_path):
        if not os.path.isfile(p):
            errors.append(f"Missing Android file: {p}")

    if os.path.isfile(kt_path):
        kt = read_text(kt_path)
        for token in ("WebViewAssetLoader", "AndroidBridge", "handleAndroidBack", "appassets.androidplatform.net", "scheduleRestNotification", "cancelRestNotification"):
            if token not in kt:
                errors.append(f"MainActivity.kt missing required token: {token}")

    if os.path.isfile(manifest_path):
        mf = read_text(manifest_path)
        if "android.permission.INTERNET" in mf:
            errors.append("AndroidManifest.xml must remain 100% offline (no INTERNET permission)")
        if "POST_NOTIFICATIONS" not in mf or "RestTimerReceiver" not in mf:
            errors.append("AndroidManifest.xml missing POST_NOTIFICATIONS or RestTimerReceiver")

    if errors:
        print("VERIFICATION FAILED:")
        for e in errors:
            print(" -", e)
        sys.exit(1)

    print(f"VERIFICATION PASSED: {len(expected_images)} gear photos, {len(expected_forms)} form guides, {len(eq_ids)} equipment items, {len(ex_ids)} exercises, Android shell verified.")


if __name__ == "__main__":
    main()
