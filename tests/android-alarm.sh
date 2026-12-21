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
cat > "$path/index.html" <<'HTML'
<!DOCTYPE html><html><head><title>Alarm test</title></head><body>
<script>
window.addEventListener('load',async()=>{
  try{
    const api=window.Capacitor.Plugins.Duty;console.log('DutyProbe start');
    const pcm=new Uint8Array(44+48000),v=new DataView(pcm.buffer);
    for(const [offset,str] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])pcm.set(new TextEncoder().encode(str),offset);
    for(const [offset,n] of [[4,48036],[16,16],[24,24000],[28,48000],[40,48000]])v.setUint32(offset,n,true);
    for(const [offset,n] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(offset,n,true);
    for(let i=0;i<24000;i++)v.setInt16(44+i*2,300*Math.sin(i*Math.PI/30),true);
    const clip=btoa(String.fromCharCode.apply(null,pcm));
    const s=await api.update({items:[{at:Date.now()+20000,wake:true,keys:['wake','_','1']}],voice:{wake:clip,1:clip}});
    console.log('DutyProbe count '+s.count);
  }catch(e){console.error('DutyProbe error '+e);}
});
</script></body></html>
HTML
./gradlew :app:assembleDebug --quiet
for x in $(seq 1 100); do
  if ! kill -0 "$emu";then tail -30 /tmp/avd.log;exit 1;fi
  if adb shell getprop sys.boot_completed 2>/dev/null |grep -q 1;then break;fi
  sleep 2
done
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell input keyevent 82 || true
adb shell am start -W -n ru.skipp.app/.MainActivity
prefs(){ adb exec-out run-as ru.skipp.app cat shared_prefs/skipp_duty51.xml 2>/dev/null; }
for i in $(seq 1 30);do if prefs|grep -q 'name="count" value="1"';then break;fi;sleep 1;done
adb logcat -d |grep -E "DutyProbe|AndroidRuntime|chromium.*CONSOLE" |tail -20 || true
prefs
prefs|grep -q 'name="count" value="1"'
adb shell input keyevent 3
sleep 2
# Kill the cached process so the JavaScript page and in-memory timer cannot deliver the test.
adb shell am kill ru.skipp.app
sleep 23
prefs
adb logcat -d |grep -E 'AndroidRuntime|DutyProbe|ru.skipp.app.DUTY'|tail -30 || true
prefs|grep -q 'Доклад запущен'
