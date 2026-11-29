# Keep JS interface methods
-keepclassmembers class com.rishit.mygymcoach.MainActivity$AndroidBridge {
    @android.webkit.JavascriptInterface <methods>;
}
