# Capacitor supplies consumer rules for plugin classes and annotated callbacks.
# Keep annotations used by its bridge, and WebView JavaScript entry points.
# AdMob and Google Play Billing supply their own consumer rules; do not keep
# their entire packages, which would unnecessarily prevent optimization.
-keepattributes RuntimeVisibleAnnotations,RuntimeInvisibleAnnotations,AnnotationDefault
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Preserve useful crash locations; R8's mapping.txt restores obfuscated names.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
