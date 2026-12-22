const fs=require('node:fs');
const js=require('esbuild').buildSync({entryPoints:['native/phone.js'],bundle:true,minify:true,write:false,platform:'browser',target:'es2020'}).outputFiles[0].text;
const html=fs.readFileSync('native/phone.html','utf8').replace('/*BUNDLE*/',()=>js.replace(/<\/script/gi,'<\\/script'));
fs.writeFileSync('android/app/src/main/assets/phone.html',html);
fs.writeFileSync('android/app/src/main/assets/public/remote495.html',html.replace('Оставьте вкладку открытой.','Оставьте окно открытым.').replace('только в ней','только в этом окне'));
fs.appendFileSync('android/app/build.gradle',"\ndependencies {\n implementation 'org.nanohttpd:nanohttpd:2.3.1'\n implementation 'com.journeyapps:zxing-android-embedded:4.3.0'\n implementation 'com.google.zxing:core:3.5.3'\n}\n");

const manifest='android/app/src/main/AndroidManifest.xml';
fs.writeFileSync(manifest,fs.readFileSync(manifest,'utf8').replace('</manifest>',`<uses-feature android:name="android.hardware.camera" android:required="false"/>
<uses-feature android:name="android.hardware.camera.autofocus" android:required="false"/>
<uses-permission android:name="android.permission.CAMERA"/>
<uses-permission android:name="android.permission.RECORD_AUDIO"/>
<uses-feature android:name="android.hardware.microphone" android:required="false"/>
<queries>
<intent><action android:name="android.speech.action.RECOGNIZE_SPEECH"/></intent>
<intent><action android:name="android.intent.action.GET_CONTENT"/><data android:mimeType="*/*"/></intent>
<intent><action android:name="android.intent.action.OPEN_DOCUMENT"/><data android:mimeType="*/*"/></intent>
</queries></manifest>`));
fs.writeFileSync(manifest,fs.readFileSync(manifest,'utf8').replace('</application>',`
<receiver android:name=".Duty$Receiver" android:exported="false">
<intent-filter><action android:name="android.intent.action.BOOT_COMPLETED"/><action android:name="android.intent.action.MY_PACKAGE_REPLACED"/><action android:name="android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED"/></intent-filter>
</receiver>
<service android:name=".Duty$Ring" android:exported="false" android:foregroundServiceType="mediaPlayback"/>
</application>`).replace('</manifest>',`
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>
<uses-permission android:name="android.permission.WAKE_LOCK"/>
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM"/>
<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>
<uses-permission android:name="android.permission.FOREGROUND_SERVICE"/>
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK"/>
</manifest>`));
