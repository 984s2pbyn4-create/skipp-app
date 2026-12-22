package ru.skipp.app;

import android.app.*;
import android.content.*;
import android.media.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.getcapacitor.PermissionState;
import org.json.*;
import java.io.*;
import java.util.HashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;

@CapacitorPlugin(name="Duty",permissions={@Permission(alias="notifyDuty",strings={"android.permission.POST_NOTIFICATIONS"})})
public class Duty extends Plugin {
    // Use Android's media decoder independently of WebView autoplay policies.
    private MediaPlayer speech;
    private PluginCall speechCall;
    private Runnable deadline;
    private void endSpeech(boolean ok){
        if(deadline!=null){timer.removeCallbacks(deadline);deadline=null;}
        MediaPlayer player=speech;speech=null;
        if(player!=null)player.release();
        PluginCall call=speechCall;speechCall=null;
        if(call!=null){if(ok)call.resolve();else call.reject("Сбой воспроизведения");}
    }
    @PluginMethod public void silence(PluginCall call){
        timer.post(()->{endSpeech(true);call.resolve();});
    }
    @Override protected void handleOnDestroy(){timer.post(()->endSpeech(true));super.handleOnDestroy();}
    @PluginMethod public void voice(PluginCall call){
        String data=call.getString("wav","");
        if(data.length()<64||data.length()>5000000){call.reject("Неверная запись");return;}
        int volume=Math.max(0,Math.min(100,call.getInt("level",85)));
        timer.post(()->{
            endSpeech(true);speechCall=call;
            File f=null;
            try{
                f=File.createTempFile("sgt",".wav",getContext().getCacheDir());
                try(FileOutputStream file=new FileOutputStream(f)){file.write(Base64.decode(data,Base64.DEFAULT));}
                MediaPlayer mp=speech=new MediaPlayer();
                mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
                try(FileInputStream in=new FileInputStream(f)){mp.setDataSource(in.getFD());}
                mp.setVolume(volume/100f,volume/100f);
                mp.setOnCompletionListener(x->{if(speech==x)endSpeech(true);});
                mp.setOnErrorListener((x,a,b)->{if(speech==x)endSpeech(false);return true;});
                mp.setOnPreparedListener(x->{
                    if(speech!=x)return;
                    try{x.start();}catch(RuntimeException e){endSpeech(false);}
                });
                deadline=()->{if(mp==speech)endSpeech(false);};
                timer.postDelayed(deadline,Math.min(90000,6000+data.length()/60));
                mp.prepareAsync();
            }catch(Exception e){endSpeech(false);}
            finally{if(f!=null)f.delete();}
        });
    }
    static final String CHANNEL="skipp_duty_51";
    static final int FLAGS=PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT;
    static final ExecutorService queue=Executors.newSingleThreadExecutor();
    static AlarmManager manager(Context c){return (AlarmManager)c.getSystemService(Context.ALARM_SERVICE);}
    static boolean exact(Context c){return Build.VERSION.SDK_INT<31||manager(c).canScheduleExactAlarms();}
    static boolean notifications(Context c){
        NotificationManager m=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
        if(Build.VERSION.SDK_INT>=24&&!m.areNotificationsEnabled())return false;
        if(Build.VERSION.SDK_INT>=26){
            NotificationChannel ch=m.getNotificationChannel(CHANNEL);
            if(ch!=null&&ch.getImportance()==0)return false;
        }
        return true;
    }
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("skipp_duty51",0);}
    static boolean tv(Context c){
        return (c.getResources().getConfiguration().uiMode&android.content.res.Configuration.UI_MODE_TYPE_MASK)==android.content.res.Configuration.UI_MODE_TYPE_TELEVISION;
    }
    static void state(Context c,String msg){
        prefs(c).edit().putString("last",msg).putLong("lastTime",System.currentTimeMillis()).apply();
    }
    static final Handler timer=new Handler(Looper.getMainLooper());
    static final Object timerGroup=new Object();
    static final String FIRE="ru.skipp.app.DUTY";
    @PluginMethod public void status(PluginCall call){
        JSObject v=new JSObject();v.put("exact",exact(getContext()));v.put("notifications",notifications(getContext()));
        Context c=getContext();
        SharedPreferences p=prefs(c);
        long now=System.currentTimeMillis(),next=0;
        int n=0,base=p.getInt("base",0);
        for(int i=base;i<base+p.getInt("count",0);i++){
            long t=p.getLong("t"+i,0);
            if(t>now){n++;if(next==0||t<next)next=t;}
        }
        AudioManager am=(AudioManager)c.getSystemService(Context.AUDIO_SERVICE);
        int stream=tv(c)?AudioManager.STREAM_MUSIC:AudioManager.STREAM_ALARM;
        v.put("fired",p.getLong("fired",0));
        v.put("media",am.getStreamVolume(AudioManager.STREAM_MUSIC));
        v.put("volume",am.getStreamVolume(stream));v.put("max",am.getStreamMaxVolume(stream));v.put("tv",tv(c));
        v.put("count",n);v.put("next",next);v.put("last",p.getString("last",""));v.put("lastTime",p.getLong("lastTime",0));call.resolve(v);
    }
    @PluginMethod public void allow(PluginCall call){
        if(Build.VERSION.SDK_INT>=33&&getPermissionState("notifyDuty")!=PermissionState.GRANTED){
            requestPermissionForAlias("notifyDuty",call,"afterRequest");return;
        }
        settings(call);
    }
    @PermissionCallback private void afterRequest(PluginCall c){settings(c);}
    void settings(PluginCall c){
        try{
            Context ctx=getContext();
            if(!exact(ctx))getActivity().startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,Uri.parse("package:"+ctx.getPackageName())));
            else if(!notifications(ctx))getActivity().startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,Uri.parse("package:"+ctx.getPackageName())));
            status(c);
        }catch(Exception e){c.reject("Откройте настройки разрешений Android");}
    }
    static PendingIntent intent(Context c,int i,long when){
        return PendingIntent.getBroadcast(c,5100+i,new Intent(c,Receiver.class).setAction("ru.skipp.app.DUTY").putExtra("index",i).putExtra("time",when),FLAGS);
    }
    static File file(Context c,int i){return new File(c.getNoBackupFilesDir(),"duty-"+i+".wav");}
    static void arm(Context c,int i,long at){
        if(!exact(c))throw new SecurityException("exact");
        Context app=c.getApplicationContext();
        long delay=at-System.currentTimeMillis();
        if(delay < -30000)return;
        PendingIntent show=PendingIntent.getActivity(c,5100,new Intent(c,MainActivity.class),FLAGS);
        PendingIntent op=intent(c,i,at);
        try{manager(c).setAlarmClock(new AlarmManager.AlarmClockInfo(at,show),op);}
        catch(RuntimeException e){
            if(Build.VERSION.SDK_INT>=23)manager(c).setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,op);
            else manager(c).setExact(AlarmManager.RTC_WAKEUP,at,op);
        }
        // Independent in-process delivery while the app stays open on a TV.
        timer.postAtTime(()->deliver(app,i,at),timerGroup,SystemClock.uptimeMillis()+Math.max(0,delay)+1200);
    }
    static synchronized void deliver(Context c,int i,long at){
        SharedPreferences p=prefs(c);
        int base=p.getInt("base",0);
        if(i<base||i>=base+p.getInt("count",0)||at!=p.getLong("t"+i,0)||at==p.getLong("fired",-1))return;
        if(at>System.currentTimeMillis()+1000)return;
        p.edit().putLong("fired",at).apply();
        state(c,"Получен сигнал");
        Intent service=new Intent(c,Ring.class).putExtra("index",i);
        try{
            if(Build.VERSION.SDK_INT>=26)c.startForegroundService(service);else c.startService(service);
        }catch(RuntimeException e){
            state(c,"Android запретил запуск службы");
            p.edit().remove("fired").apply();
        }
    }
    // Each distinct audio fragment crosses the WebView bridge once per schedule.
    static void render(File out, String[] keys, HashMap<String,byte[]> clips) throws IOException {
        if(keys.length==0){if(out.exists()&&!out.delete())throw new IOException();return;}
        int size=0;
        for(String key:keys){
            byte[] data=clips.get(key);
            if(data==null||data.length<44||data.length>1000000)throw new IOException();
            size+=data.length-44;
            if(size>4000000)throw new IOException();
        }
        try(DataOutputStream stream=new DataOutputStream(new BufferedOutputStream(new FileOutputStream(out)))){
            byte[] header=clips.get(keys[0]);
            stream.write(header,0,4);
            stream.writeInt(Integer.reverseBytes(size+36));
            stream.write(header,8,32);
            stream.writeInt(Integer.reverseBytes(size));
            for(String key:keys){
                byte[] data=clips.get(key);
                stream.write(data,44,data.length-44);
            }
        }
    }
    @PluginMethod public void update(PluginCall call){
        Context c=getContext();
        queue.execute(()->{
            try{
                JSONArray list=call.getArray("items");
                if(list==null||list.length()>60)throw new IOException();
                SharedPreferences p=prefs(c);
                int old=p.getInt("count",0);
                JSONObject voice=call.getObject("voice");
                HashMap<String,byte[]> clips=new HashMap<>();
                clips.put("_",new byte[44+9000]);
                if(list.length()>0&&(!exact(c)||!notifications(c)))throw new IOException();
                int base=p.getInt("base",0)==0?100:0;
                SharedPreferences.Editor ed=p.edit().putInt("base",base).putInt("count",list.length());
                for(int i=0;i<list.length();i++){
                    JSONObject item=list.getJSONObject(i);
                    long at=item.getLong("at");
                    int n=base+i;
                    ed.putLong("t"+n,at).putBoolean("w"+n,item.optBoolean("wake"));
                    JSONArray words=item.getJSONArray("keys");
                    if(words.length()>96)throw new IOException();
                    String[] keys=new String[words.length()];
                    for(int j=0;j<keys.length;j++){
                        String k=keys[j]=words.getString(j);
                        if(!clips.containsKey(k))clips.put(k,Base64.decode(voice.getString(k),Base64.DEFAULT));
                    }
                    render(file(c,n),keys,clips);
                }
                int previous=p.getInt("base",0);
                if(!ed.commit())throw new IOException();
                timer.removeCallbacksAndMessages(timerGroup);
                for(int i=base;i<base+list.length();i++)arm(c,i,p.getLong("t"+i,0));
                for(int i=previous;i<previous+old;i++){
                    try{manager(c).cancel(intent(c,i,0));}catch(RuntimeException ignored){}
                    file(c,i).delete();
                }
                status(call);
            }catch(Exception e){state(c,"Ошибка постановки · "+e.getClass().getSimpleName());call.reject("Будильники не обновлены. Проверьте разрешения.");}
        });
    }
    @PluginMethod public void stop(PluginCall c){getContext().stopService(new Intent(getContext(),Ring.class));c.resolve();}
    public static class Receiver extends BroadcastReceiver {
        @Override public void onReceive(Context c,Intent in){
            SharedPreferences p=prefs(c);
            if(!"ru.skipp.app.DUTY".equals(in.getAction())){
                int b=p.getInt("base",0);
                if(!exact(c))return;
                timer.removeCallbacksAndMessages(timerGroup);
                for(int i=b;i<b+p.getInt("count",0);i++){
                    long t=p.getLong("t"+i,0);
                    if(t>System.currentTimeMillis())try{arm(c,i,t);}catch(RuntimeException e){state(c,"Сбой после перезагрузки");}
                }
                return;
            }
            deliver(c,in.getIntExtra("index",-1),in.getLongExtra("time",-1));
        }
    }
    public static class Ring extends Service {
        MediaPlayer player;
        Handler handler=new Handler(Looper.getMainLooper());
        @Override public IBinder onBind(Intent i){return null;}
        @Override public int onStartCommand(Intent intent,int flags,int startId){
            if(intent==null||"stop".equals(intent.getAction())){stopSelf();return START_NOT_STICKY;}
            int i=intent.getIntExtra("index",-1);
            boolean wake=prefs(this).getBoolean("w"+i,false);
            NotificationManager m=(NotificationManager)getSystemService(NOTIFICATION_SERVICE);
            if(Build.VERSION.SDK_INT>=26){
                NotificationChannel ch=new NotificationChannel(CHANNEL,"Сержант · будильники",NotificationManager.IMPORTANCE_HIGH);
                ch.setSound(null,null);m.createNotificationChannel(ch);
            }
            PendingIntent stop=PendingIntent.getService(this,515,new Intent(this,Ring.class).setAction("stop"),FLAGS);
            Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(this,CHANNEL):new Notification.Builder(this);
            b.setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setContentTitle(wake?"Командир, подъём!":"Сержант · напоминание")
              .setCategory(Notification.CATEGORY_ALARM).setOngoing(true).setContentText("Откройте распорядок дня в СКиПП")
              .setContentIntent(PendingIntent.getActivity(this,516,new Intent(this,MainActivity.class),FLAGS))
              .addAction(android.R.drawable.ic_media_pause,"Остановить",stop);
            startForeground(515,b.build());
            handler.removeCallbacksAndMessages(null);
            handler.postDelayed(()->stopSelf(),wake?120000:30000);
            if(player!=null)player.release();
            if(tone!=null){tone.release();tone=null;}
            play(file(this,i),wake,false);
            return START_NOT_STICKY;
        }
        ToneGenerator tone;
        void backup(){
            if(player!=null){player.release();player=null;}
            try{
                if(tone!=null)tone.release();
                tone=new ToneGenerator(tv(this)?AudioManager.STREAM_MUSIC:AudioManager.STREAM_ALARM,95);
                state(this,"Резервный звуковой сигнал");
                beep();
            }catch(Exception e){state(this,"Ошибка вывода звука");stopSelf();}
        }
        void beep(){
            if(tone!=null){tone.startTone(ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD,850);handler.postDelayed(this::beep,1400);}
        }
        void play(File f,boolean loop,boolean fallback){
            MediaPlayer mp=player=new MediaPlayer();
            try{
                mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(tv(this)?AudioAttributes.USAGE_MEDIA:AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
                mp.setWakeMode(this,PowerManager.PARTIAL_WAKE_LOCK);
                if(!f.isFile()&&!fallback){backup();return;}
                if(fallback){
                    Uri uri=RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
                    if(uri==null)uri=Settings.System.DEFAULT_NOTIFICATION_URI;
                    mp.setDataSource(this,uri);
                }else try(FileInputStream in=new FileInputStream(f)){mp.setDataSource(in.getFD());}
                mp.setLooping(loop);
                mp.setOnCompletionListener(x->{if(x==player)stopSelf();});
                mp.setOnErrorListener((x,a,z)->{if(x==player)backup();return true;});
                mp.setOnPreparedListener(x->{
                    if(x!=player)return;
                    try{x.start();state(this,f.isFile()?"Доклад запущен":"Звучит будильник");}
                    catch(RuntimeException e){backup();}
                });
                mp.prepareAsync();
                handler.postDelayed(()->{if(player==mp)try{if(!mp.isPlaying())backup();}catch(RuntimeException e){backup();}},5000);
            }catch(Exception e){backup();}
        }
        @Override public void onDestroy(){
            handler.removeCallbacksAndMessages(null);
            if(player!=null)player.release();
            if(tone!=null){tone.release();tone=null;}
            stopForeground(true);super.onDestroy();
        }
    }
}
