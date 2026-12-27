PEDAL RUSH - ANDROID APK BUILD (sirf Android phone se)

Is ZIP mein aapki original Pedal Rush HTML game ko Capacitor Android app ke andar pack karne ka setup hai.

ZAROORI BAAT:
Aapki abhi wali HTML file Canvas-based pseudo-3D racing game hai. APK banane se woh apne-aap real 3D nahi banegi. Yeh project pehle current game ka installable Android APK banata hai. Real 3D upgrade alag development step hai.

PHONE SE APK BANANE KE STEPS:
1. ZIP extract karein.
2. GitHub par sign in karein aur New repository banayein (example: pedal-rush-android).
3. Is folder ke andar ki saari files/folders repository ke root mein upload karein. Sirf ZIP ko upload na karein; extract karke files upload karein.
4. GitHub repository mein Actions tab kholein. Agar prompt aaye to Actions enable karein.
5. Workflow 'Build Pedal Rush APK' select karein. Run workflow dabayein.
6. Build complete hone par us run ke Artifacts section se 'pedal-rush-debug-apk' download karein.
7. ZIP artifact ko phone mein extract karein. app-debug.apk par tap karke install karein. Android agar pooche to browser/files app ke liye 'Install unknown apps' permission allow karein.

NOTE:
- Yeh debug APK testing ke liye hai, Play Store release ke liye signed release build alag banana hoga.
- Internet sirf GitHub build ke dauran dependencies download karne ke liye chahiye.
- Original game file www/index.html mein hai. Game edit karni ho to isi file ko replace karein.
