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
<queries>
<intent><action android:name="android.intent.action.TTS_SERVICE"/></intent>
<intent><action android:name="android.speech.action.RECOGNIZE_SPEECH"/></intent>
<intent><action android:name="android.intent.action.GET_CONTENT"/><data android:mimeType="*/*"/></intent>
<intent><action android:name="android.intent.action.OPEN_DOCUMENT"/><data android:mimeType="*/*"/></intent>
</queries></manifest>`));
