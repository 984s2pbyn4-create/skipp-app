const fs=require('node:fs');
const js=require('esbuild').buildSync({entryPoints:['native/phone.js'],bundle:true,minify:true,write:false,platform:'browser',target:'es2020'}).outputFiles[0].text;
const html=fs.readFileSync('native/phone.html','utf8').replace('/*BUNDLE*/',()=>js.replace(/<\/script/gi,'<\\/script'));
fs.writeFileSync('android/app/src/main/assets/phone.html',html);
fs.appendFileSync('android/app/build.gradle',"\ndependencies {\n implementation 'org.nanohttpd:nanohttpd:2.3.1'\n implementation 'com.google.zxing:core:3.5.3'\n}\n");
