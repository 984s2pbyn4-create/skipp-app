package ru.skipp.app;

import android.app.Activity;
import android.app.ActivityManager;
import android.content.Context;
import android.content.Intent;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.net.Uri;
import android.os.Process;
import android.os.SystemClock;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.zip.*;
import org.json.JSONObject;

@CapacitorPlugin(name="Brain",permissions={@Permission(alias="mic",strings={"android.permission.RECORD_AUDIO"})})
public class Brain extends Plugin {
    // All inference, file replacement and microphone decoding are serialized.
    static final ScheduledExecutorService work=Executors.newSingleThreadScheduledExecutor();
    static final AtomicBoolean busy=new AtomicBoolean();
    static final AtomicLong epoch=new AtomicLong();
    static final boolean loaded;
    static {boolean ok=false;try{System.loadLibrary("sergeant");ok=true;}catch(LinkageError ignored){}loaded=ok;}
    private native void reset();
    private native void halt();
    private native void freeModel();
    private native byte[] generate(String path,byte[] prompt,int threads,int limit);
    private native boolean startMic(String path);
    private native String audio(short[] data,int len);
    private native void endMic();
    private volatile String request="";
    private volatile boolean listening,thinking,aborted;
    private volatile HttpURLConnection connection;
    private volatile String stage="";
    private volatile int percent;
    static final String[] names={"small","medium","ru","reader"};
    static final String[] urls={
        "https://huggingface.co/unsloth/Qwen3-0.6B-GGUF/resolve/50968a4468ef4233ed78cd7c3de230dd1d61a56b/Qwen3-0.6B-Q4_K_M.gguf",
        "https://huggingface.co/unsloth/Qwen3-1.7B-GGUF/resolve/d7f544eead698dbd1f15126ef60b45a1e1933222/Qwen3-1.7B-Q4_K_M.gguf",
        "https://alphacephei.com/vosk/models/vosk-model-small-ru-0.22.zip"};
    static final String[] hashes={
        "ac2d97712095a558e31573f62f466a3f9d93990898b0ec79d7c974c1780d524a",
        "b139949c5bd74937ad8ed8c8cf3d9ffb1e99c866c823204dc42c0d91fa181897",
        "961d5ff98a17f4aa6de69864d0aa71fa5bac682301d2b5d17a3f24c5c99a46d4","a28279613f3f291f8e2ad874de44c9860f30bb1d20edcd043b6388994566785c"};
    static final long[] bytes={396705472L,1107409472L,46236750L,211429529L};
    // Alternative profiles are accepted only from the signed app package.
    private static final long SMALL_COMPACT=323075776,VOICE_COMPACT=124733187,VOICE_621=124733191;
    private static final String DIGEST_621="aa841bd17e370b02d7526b8b41834dffb5abef52089d916172eb34bf39729327";
    private static final String SMALL_DIGEST="1d61e10a443e3e335a979eecde30bab6c2489a1e876632e22e0695178d368b67",VOICE_DIGEST="9d38a367366ba3f3922403b7c93db4098f5c23e812e7ce8f0c8eb04c62d3e300";
    private File dir(){return new File(getContext().getNoBackupFilesDir(),"assistant60");}
    private File file(int k){return new File(dir(),names[k]);}
    private boolean ready(int k){return k==3?new File(file(k),"profile.bin").length()==2048:k==2?new File(file(k),"am/final.mdl").isFile():file(k).length()==bytes[k] || k==0&&file(k).length()==SMALL_COMPACT;}
    private int index(PluginCall c){
        for(int i=0;i<names.length;i++)if(names[i].equals(c.getString("kind","")))return i;
        throw new IllegalArgumentException("Выберите пакет");
    }
    private ActivityManager.MemoryInfo memory(){
        ActivityManager.MemoryInfo m=new ActivityManager.MemoryInfo();
        ((ActivityManager)getContext().getSystemService(Context.ACTIVITY_SERVICE)).getMemoryInfo(m);return m;
    }
    @PluginMethod public void status(PluginCall c){
        JSObject v=new JSObject();for(int i=0;i<names.length;i++)v.put(names[i],ready(i));
        v.put("canRead",!Duty.tv(getContext())&&Reader.available);v.put("ram",memory().totalMem/1048576);v.put("free",getContext().getNoBackupFilesDir().getUsableSpace()/1048576);
        v.put("nativeOk",loaded);v.put("llm",loaded&&Process.is64Bit());v.put("busy",busy.get());
        v.put("stage",stage);v.put("percent",percent);v.put("mic",getPermissionState("mic")==PermissionState.GRANTED);
        c.resolve(v);
    }
    private interface Job{JSObject run()throws Exception;}
    private void start(PluginCall call,String label,Job task){
        if(!busy.compareAndSet(false,true)){call.reject("Сержант уже занят");return;}
        stage=label;aborted=false;percent=0;
        work.execute(()->{
            JSObject value=null;String error=null;
            try{if(aborted)throw new IOException();value=task.run();}
            catch(Exception|LinkageError|OutOfMemoryError ex){
                String msg=ex.getMessage();
                error=ex instanceof OutOfMemoryError?"Недостаточно памяти. Выберите лёгкую модель":
                    "length".equals(msg)?"Сократите запрос или очистите диалог":
                    ex instanceof IllegalArgumentException&&msg!=null?msg:"Ошибка модуля · "+ex.getClass().getSimpleName();
            }finally{
                if(aborted)error="Остановлено";
                thinking=listening=false;stage="";request="";connection=null;busy.set(false);
            }
            if(error==null)call.resolve(value);else call.reject(error);
        });
    }
    private static void remove(File f){
        File[] list=f.listFiles();if(list!=null)for(File x:list)remove(x);f.delete();
    }
    private InputStream remote(int k)throws Exception{
        URL url=new URL(urls[k]);
        for(int i=0;i<7&&!aborted;i++){
            if(!url.getProtocol().equals("https"))throw new IOException();
            HttpURLConnection h=(HttpURLConnection)url.openConnection();connection=h;
            h.setInstanceFollowRedirects(false);h.setConnectTimeout(20000);h.setReadTimeout(45000);
            h.setRequestProperty("Accept-Encoding","identity");
            int code=h.getResponseCode();
            if(code==200)return h.getInputStream();
            if(code<300||code>=400||h.getHeaderField("Location")==null)throw new IllegalArgumentException("Сервер недоступен. Используйте установку из файла");
            url=new URL(url,h.getHeaderField("Location"));h.disconnect();
        }
        throw new IOException();
    }
    private static void check(boolean ok,String message){if(!ok)throw new IllegalArgumentException(message);}
    @PluginMethod public void unpack(PluginCall c){install(c,null,true);}
    private void install(PluginCall c,Uri uri){install(c,uri,false);}
    private void install(PluginCall c,Uri uri,boolean bundled){
        start(c,"Загрузка",()->{
            int k=index(c);check(loaded&&(k==2||Process.is64Bit()),"Для диалога нужна 64-битная версия Android");
            check(!bundled||k!=1,"Этот пакет не встроен");check(k!=3||(bundled||uri!=null)&&Reader.available,"Выберите Sergeant_61.zip на 64-битном телефоне");check(!ready(k),"Пакет уже установлен");
            File d=dir();d.mkdirs();File tmp=new File(d,"download.part"),folder=new File(d,"ru.tmp");
            remove(tmp);remove(folder);
            check(d.getUsableSpace()>bytes[k]+(k==3?300000000L:150000000L),"Недостаточно места");
            try{
                byte[] buf=new byte[131072];long total=0;
                MessageDigest hash=MessageDigest.getInstance("SHA-256");
                try(InputStream in=bundled?getContext().getAssets().open("offline/"+names[k]):uri==null?remote(k):getContext().getContentResolver().openInputStream(uri);
                    OutputStream out=new BufferedOutputStream(new FileOutputStream(tmp))){
                    if(in==null)throw new IOException();
                    int n;while((n=in.read(buf))!=-1){
                        if(aborted)throw new IOException();
                        total+=n;check(total<=bytes[k],"Выбран другой файл");
                        hash.update(buf,0,n);out.write(buf,0,n);percent=(int)(total*99/bytes[k]);
                    }
                }
                StringBuilder hex=new StringBuilder();for(byte b:hash.digest())hex.append(String.format(java.util.Locale.US,"%02x",b&255));
                boolean alternative=bundled&&((k==0&&total==SMALL_COMPACT&&SMALL_DIGEST.equals(hex.toString()))||
                        (k==3&&total==VOICE_COMPACT&&VOICE_DIGEST.equals(hex.toString()))||
                        (k==3&&total==VOICE_621&&DIGEST_621.equals(hex.toString())));
                check(alternative||(total==bytes[k]&&hashes[k].equals(hex.toString())),"Размер или контрольная сумма не совпадают");
                if(k>=2){
                    stage="Распаковка";
                    try(ZipInputStream zip=new ZipInputStream(new BufferedInputStream(new FileInputStream(tmp)))){
                        ZipEntry e;String prefix=k==3?"reader/":"vosk-model-small-ru-0.22/";
                        while((e=zip.getNextEntry())!=null){
                            if(e.isDirectory())continue;
                            check(e.getName().startsWith(prefix),"Неверный архив");
                            File f=new File(folder,e.getName().substring(prefix.length()));
                            check(f.getCanonicalPath().startsWith(folder.getCanonicalPath()+"/"),"Неверный путь");
                            f.getParentFile().mkdirs();
                            try(FileOutputStream out=new FileOutputStream(f)){
                                int n;while((n=zip.read(buf))!=-1){if(aborted)throw new IOException();out.write(buf,0,n);}
                            }
                        }
                    }
                }
                if(aborted)throw new IOException();
                remove(file(k));
                check((k>=2?folder:tmp).renameTo(file(k))&&ready(k),"Не удалось сохранить модель");
                percent=100;return new JSObject();
            }finally{
                if(connection!=null)connection.disconnect();
                remove(tmp);remove(folder);
            }
        });
    }
    @PluginMethod public void download(PluginCall c){install(c,null);}
    @PluginMethod public void pick(PluginCall c){
        Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        getActivity().runOnUiThread(()->{
            try{startActivityForResult(c,i,"selected");}catch(Exception e){c.reject("Файловый менеджер недоступен");}
        });
    }
    @ActivityCallback private void selected(PluginCall c,ActivityResult result){
        if(c==null)return;
        Uri uri=result.getData()==null?null:result.getData().getData();
        if(result.getResultCode()!=Activity.RESULT_OK||uri==null||!"content".equals(uri.getScheme())){c.reject("Отменено");return;}
        install(c,uri);
    }
    @PluginMethod public void erase(PluginCall c){
        start(c,"Удаление",()->{int k=index(c);if(loaded)freeModel();if(k==3&&Reader.available)Reader.release();remove(file(k));check(!ready(k),"Не удалось удалить пакет");return new JSObject();});
    }
    private void partial(byte[] bytes){
        if(aborted||request.isEmpty())return;
        JSObject v=new JSObject();v.put("id",request);v.put("text",new String(bytes,StandardCharsets.UTF_8));notifyListeners("answer",v);
    }
    private static final ScheduledExecutorService speech=Executors.newSingleThreadScheduledExecutor();
    private static final AtomicLong speechTurn=new AtomicLong(),voiceEpoch=new AtomicLong();
    private static final AtomicBoolean warming=new AtomicBoolean();
    private boolean parallel(){
        ActivityManager.MemoryInfo m=memory();
        return !m.lowMemory && m.totalMem>=3700L*1048576 && m.availMem>1300L*1048576;
    }
    private void expireReader(){
        long turn=speechTurn.incrementAndGet();
        speech.schedule(()->{if(speechTurn.get()==turn)Reader.release();},90,TimeUnit.SECONDS);
    }
    @PluginMethod public void warmSpeech(PluginCall c){
        boolean quick=c.getInt("quick",0)==1;
        if(ready(3)&&Reader.available&&parallel()&&warming.compareAndSet(false,true)){
            speech.execute(()->{
                try{if(ready(3))Reader.warm(file(3).getAbsolutePath(),quick);}
                catch(LinkageError|RuntimeException|OutOfMemoryError ignored){}
                finally{warming.set(false);expireReader();}
            });
        }
        c.resolve();
    }
    @PluginMethod public void stopSpeech(PluginCall c){voiceEpoch.incrementAndGet();c.resolve();}
    @PluginMethod public void synth(PluginCall c){
        final long ticket=voiceEpoch.get();
        boolean concurrent=parallel();
        (concurrent?speech:work).execute(()->{
            try{
                check(ticket==voiceEpoch.get(),"Остановлено");
                check(ready(3)&&Reader.available,"Установите Sergeant_61.zip");
                String text=c.getString("text","").trim();
                check(!text.isEmpty()&&text.length()<=160,"Нужна короткая фраза");
                if(!concurrent&&loaded)freeModel();
                check(!memory().lowMemory,"Android сообщает о нехватке памяти");
                JSObject v=new JSObject();
                v.put("wav",Reader.wav(file(3).getAbsolutePath(),text,Math.max(85,Math.min(125,c.getInt("speed",102)))/100f,c.getInt("quick",0)==1));
                check(ticket==voiceEpoch.get(),"Остановлено");
                c.resolve(v);
            }catch(IllegalArgumentException ex){c.reject(ex.getMessage());}
            catch(LinkageError|RuntimeException|OutOfMemoryError ex){c.reject("Ошибка озвучки. Выберите быстрый голос");}
            finally{if(Reader.available)expireReader();}
        });
    }
    @PluginMethod public void ask(PluginCall c){
        start(c,"Ответ",()->{
            int k=index(c);check(k<2&&loaded&&Process.is64Bit()&&ready(k),"Установите модель в настройках Сержанта");
            check(!memory().lowMemory,"Android сообщает о нехватке памяти");
            String prompt=c.getString("prompt","");check(prompt.length()>0&&prompt.length()<9000,"Сократите запрос");
            request=c.getString("id","");
            long current=epoch.incrementAndGet();
            if(!parallel()&&Reader.available)Reader.release();reset();thinking=true;
            try{
                if(aborted)throw new IOException();
                byte[] text=generate(file(k).getAbsolutePath(),prompt.getBytes(StandardCharsets.UTF_8),
                    Math.max(1,Math.min(4,Runtime.getRuntime().availableProcessors()-1)),c.getInt("detail",0)==1?448:128);
                check(text!=null&&text.length>0,"Нет ответа. Попробуйте переформулировать");
                JSObject result=new JSObject();result.put("text",new String(text,StandardCharsets.UTF_8));return result;
            }finally{work.schedule(()->{if(epoch.get()==current)freeModel();},90,TimeUnit.SECONDS);}
        });
    }
    @PluginMethod public void listen(PluginCall c){
        if(getPermissionState("mic")!=PermissionState.GRANTED){requestPermissionForAlias("mic",c,"micAllowed");return;}
        micAllowed(c);
    }
    @PermissionCallback private void micAllowed(PluginCall c){
        if(getPermissionState("mic")!=PermissionState.GRANTED){c.reject("Разрешите микрофон в настройках Android");return;}
        start(c,"Микрофон",()->{
            check(loaded&&ready(2),"Установите русскую речь Vosk");
            listening=true;AudioRecord rec=null;
            try{
                check(startMic(file(2).getAbsolutePath()),"Не удалось открыть Vosk");
                if(aborted)throw new IOException();
                int rate=16000,ch=AudioFormat.CHANNEL_IN_MONO,fmt=AudioFormat.ENCODING_PCM_16BIT;
                rec=new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION,rate,ch,fmt,Math.max(16384,AudioRecord.getMinBufferSize(rate,ch,fmt)*2));
                rec.startRecording();check(rec.getRecordingState()==AudioRecord.RECORDSTATE_RECORDING,"Микрофон занят");
                notifyListeners("ready",new JSObject());
                long end=SystemClock.elapsedRealtime()+16000;
                String text="";short[] buf=new short[1600];
                while(!aborted&&SystemClock.elapsedRealtime()<end){
                    int n=rec.read(buf,0,buf.length);if(n<0)throw new IOException();
                    if(n==0)continue;
                    String s=audio(buf,n);
                    if(s!=null){text=new JSONObject(s).optString("text","").trim();if(!text.isEmpty())break;}
                }
                if(!aborted&&text.isEmpty()){String s=audio(buf,0);if(s!=null)text=new JSONObject(s).optString("text","").trim();}
                check(!text.isEmpty(),"Речь не распознана");
                JSObject v=new JSObject();v.put("text",text);return v;
            }finally{if(rec!=null){try{rec.stop();}catch(Exception ignored){}rec.release();}endMic();}
        });
    }
    private void cancelJob(){
        aborted=true;if(thinking&&loaded)halt();
        HttpURLConnection h=connection;if(h!=null)new Thread(h::disconnect).start();
    }
    @PluginMethod public void cancel(PluginCall c){cancelJob();c.resolve();}
    @Override protected void handleOnPause(){voiceEpoch.incrementAndGet();if(listening||thinking)cancelJob();}
    @Override protected void handleOnDestroy(){voiceEpoch.incrementAndGet();cancelJob();if(loaded)work.execute(()->{freeModel();if(Reader.available)Reader.release();});super.handleOnDestroy();}
}

