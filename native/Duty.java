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
    @PluginMethod public void status(PluginCall call){
        JSObject v=new JSObject();v.put("exact",exact(getContext()));v.put("notifications",notifications(getContext()));
        v.put("count",prefs(getContext()).getInt("count",0));call.resolve(v);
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
        if(at<=System.currentTimeMillis()||!exact(c))return;
        PendingIntent show=PendingIntent.getActivity(c,5100,new Intent(c,MainActivity.class),FLAGS);
        manager(c).setAlarmClock(new AlarmManager.AlarmClockInfo(at,show),intent(c,i,at));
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
                SharedPreferences.Editor ed=p.edit().clear().putInt("base",base).putInt("count",list.length());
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
                for(int i=previous;i<previous+old;i++){manager(c).cancel(intent(c,i,0));file(c,i).delete();}
                for(int i=base;i<base+list.length();i++)arm(c,i,p.getLong("t"+i,0));
                call.resolve();
            }catch(Exception e){call.reject("Будильники не обновлены. Проверьте разрешения.");}
        });
    }
    @PluginMethod public void stop(PluginCall c){getContext().stopService(new Intent(getContext(),Ring.class));c.resolve();}
    public static class Receiver extends BroadcastReceiver {
        @Override public void onReceive(Context c,Intent in){
            SharedPreferences p=prefs(c);
            if(!"ru.skipp.app.DUTY".equals(in.getAction())){
                int b=p.getInt("base",0);
                for(int i=b;i<b+p.getInt("count",0);i++)arm(c,i,p.getLong("t"+i,0));
                return;
            }
            int i=in.getIntExtra("index",-1);
            if(i<0||in.getLongExtra("time",-1)!=p.getLong("t"+i,0))return;
            Intent service=new Intent(c,Ring.class).putExtra("index",i);
            try{if(Build.VERSION.SDK_INT>=26)c.startForegroundService(service);else c.startService(service);}
            catch(IllegalStateException|SecurityException e){android.util.Log.w("Duty","Alarm service unavailable",e);}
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
            player=new MediaPlayer();
            try{
                player.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
                player.setWakeMode(this,PowerManager.PARTIAL_WAKE_LOCK);
                File f=file(this,i);
                if(f.exists())player.setDataSource(f.getAbsolutePath());else player.setDataSource(this,Settings.System.DEFAULT_ALARM_ALERT_URI);
                player.setLooping(wake);player.setOnCompletionListener(mp->stopSelf());
                player.setOnErrorListener((mp,a,z)->{stopSelf();return true;});
                player.setOnPreparedListener(MediaPlayer::start);player.prepareAsync();
            }catch(Exception e){stopSelf();}
            return START_NOT_STICKY;
        }
        @Override public void onDestroy(){
            handler.removeCallbacksAndMessages(null);
            if(player!=null)player.release();
            stopForeground(true);super.onDestroy();
        }
    }
}
