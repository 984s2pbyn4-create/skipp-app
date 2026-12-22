#!/usr/bin/env bash
# GitHub-hosted runner only. The signed artifact has already been published.
set -eu
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
if ! command -v sdkmanager >/dev/null; then export PATH="$(dirname "$(find "$ANDROID_HOME" -type f -name sdkmanager | sort -V | tail -1)"):$PATH"; fi
export ANDROID_USER_HOME="$HOME/.android"
export ANDROID_AVD_HOME="$ANDROID_USER_HOME/avd"
export ANDROID_EMULATOR_HOME="$ANDROID_USER_HOME"
mkdir -p "$ANDROID_AVD_HOME"
image='system-images;android-30;google_apis;x86_64'
sdkmanager "emulator" "$image" >/dev/null
echo no | avdmanager create avd --force -n duty_test -k "$image" -p "$ANDROID_AVD_HOME/duty_test.avd"
test -f "$ANDROID_AVD_HOME/duty_test.avd/config.ini"
printf 'avd.ini.encoding=UTF-8\npath=%s/duty_test.avd\ntarget=android-30\n' "$ANDROID_AVD_HOME" > "$ANDROID_AVD_HOME/duty_test.ini"
"$ANDROID_HOME/emulator/emulator" -list-avds
if [ -e /dev/kvm ] && [ ! -w /dev/kvm ]; then sudo chgrp "$(id -gn)" /dev/kvm; sudo chmod g+rw /dev/kvm; fi
"$ANDROID_HOME/emulator/emulator" -avd duty_test -no-window -no-snapshot -no-boot-anim -no-audio -gpu swiftshader_indirect -cores 2 -memory 2048 > /tmp/avd.log 2>&1 &
emu=$!
trap 'kill "$emu" || true' EXIT
# Only debug assets contain the probe. No user data or voice pack is involved.
cd android
path=app/src/debug/assets/public
mkdir -p "$path"
# Load the actual dashboard, the normal event editor and the same native plugin.
cat > /tmp/probe512.js <<'PROBE'
window.addEventListener('load',async()=>{
  try{
    const api=window.Capacitor.Plugins.Duty;console.log('DutyProbe start');
    const pcm=new Uint8Array(44+48000),v=new DataView(pcm.buffer);
    for(const [offset,str] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])pcm.set(new TextEncoder().encode(str),offset);
    for(const [offset,n] of [[4,48036],[16,16],[24,24000],[28,48000],[40,48000]])v.setUint32(offset,n,true);
    for(const [offset,n] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(offset,n,true);
    for(let i=0;i<24000;i++)v.setInt16(44+i*2,300*Math.sin(i*Math.PI/30),true);
    const clip=btoa(String.fromCharCode.apply(null,pcm));
    await initializePrimary();load();await load500;render();
    if(!(await window.Capacitor.Plugins.Brain.status()).canRead||!(await window.Capacitor.Plugins.Brain.status()).llm)throw Error("JNI unavailable");console.log("DutyProbe neural engine loaded");
    const brain62=window.Capacitor.Plugins.Brain;
    await brain62.warmSpeech({quick:1});
    for(const mode of [1,0,0]){
      const begin=Date.now();
      const clip62=await brain62.synth({text:'В десять утра.',speed:102,quick:mode});
      if(!clip62.wav.startsWith('UklG')||clip62.wav.length<12000)throw Error('Speech failed');
      console.log('DutyProbe latency '+mode+' '+(Date.now()-begin));
    }
    const rendered=await window.Capacitor.Plugins.Brain.synth({text:'Проверка связи.',speed:102});
    if(!rendered.wav.startsWith('UklG')||rendered.wav.length<12000)throw Error('Empty synthesized WAV');
    console.log('DutyProbe neural speech '+rendered.wav.length);
    await api.voice({wav:rendered.wav,level:50});
    const keys=new Set([...report51(Date.now(),'greet'),...report51(Date.now()+30000,'wake'),'listen','scheduled']);
    for(let i=0;i<60;i++)for(const k of [...num51(i),...num51(i,true)])keys.add(k);
    for(const k of ['minute','min2','min','exact','hour','hours','hours5'])keys.add(k);
    sound500.clips=Object.fromEntries([...keys].map(k=>[k,clip]));
    const previous=sound500.epoch;
    await intro511();
    if(sound500.epoch===previous)throw Error('greeting not started');
    console.log('DutyProbe greeting finished');
    const at=Date.now()+26000;
    go('routine');event51({at,title:'Probe'},true);
    document.querySelector('[data-f="save"]').click();
    for(let i=0;i<60;i++){
      const state=await api.status();
      if(state.count===1&&state.next===at){console.log('DutyProbe editor persisted '+state.count);break;}
      await new Promise(resolve=>setTimeout(resolve,200));
    }
  }catch(e){console.error('DutyProbe error '+e);}
});
PROBE
node - "$path" <<'NODE'
const fs=require('fs');
const src=fs.readFileSync('../app.js','utf8');
const test=fs.readFileSync('/tmp/probe512.js','utf8');
const patch=src.replace(/^startApp\(\)\.catch.*$/m,()=>test)
 .replace('await native.voice({wav:clip,level:Math.round(sound500.level)});',x=>x+"console.log('DutyProbe native playback finished '+clip.length);");
if(patch===src)throw Error('Missing startApp');
fs.writeFileSync(process.argv[2]+'/app.js',patch);
NODE
./gradlew :app:assembleDebug --quiet
for x in $(seq 1 100); do
  if ! kill -0 "$emu";then tail -30 /tmp/avd.log;exit 1;fi
  if adb shell getprop sys.boot_completed 2>/dev/null |grep -q 1;then break;fi
  sleep 2
done
adb install -r app/build/outputs/apk/debug/app-debug.apk
# Test the production JNI pipeline with public models and two all-zero embeddings.
# Only the disposable debug installation receives these files, never the release APK.
mkdir -p /tmp/synth61
curl -fsSL --retry 3 https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-ru_RU-ruslan-medium.tar.bz2 -o /tmp/piper.tbz
echo "0690b1cad01f86e8db9ba988af24898bdc1af774e23cb2e46b9c730269b6fd83  /tmp/piper.tbz" | sha256sum -c -
tar xjf /tmp/piper.tbz --strip-components=1 -C /tmp/synth61
curl -fsSL --retry 3 https://huggingface.co/Hinotsuba/OpenVoice-ONNX-v2/resolve/74104c72661cc678d7ef1b743f05321d1756a5b4/tone_color.onnx -o /tmp/synth61/tone_color.onnx
echo "896195b84b0cb87a828bb8cab06577e9c024356bc9727b1a8f4174154bc0affa  /tmp/synth61/tone_color.onnx" | sha256sum -c -
truncate -s 2048 /tmp/synth61/profile.bin
adb shell run-as ru.skipp.app mkdir -p no_backup/assistant60/reader
tar -C /tmp/synth61 -cf - . | adb shell -T run-as ru.skipp.app tar -xf - -C no_backup/assistant60/reader
adb shell run-as ru.skipp.app ls -l no_backup/assistant60/reader
adb shell input keyevent 82 || true
adb shell am start -W -n ru.skipp.app/.MainActivity
prefs(){ adb exec-out run-as ru.skipp.app cat shared_prefs/skipp_duty51.xml 2>/dev/null; }
for i in $(seq 1 125);do if prefs|grep -q 'name="count" value="1"';then break;fi;sleep 1;done
adb logcat -d |grep -E "DutyProbe|AndroidRuntime|chromium.*CONSOLE" |tail -20 || true
prefs
prefs|grep -q 'name="count" value="1"'
adb shell input keyevent 3
sleep 2
# Kill the cached process so the JavaScript page and in-memory timer cannot deliver the test.
adb shell am kill ru.skipp.app
sleep 29
prefs
adb logcat -d |grep -E 'AndroidRuntime|DutyProbe|ru.skipp.app.DUTY'|tail -30 || true
prefs|grep -q 'Доклад запущен'
adb logcat -d |grep -q 'DutyProbe native playback finished'
