package ru.skipp.app;

import android.app.Activity;
import android.app.UiModeManager;
import android.content.Intent;
import android.content.res.Configuration;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.os.Handler;
import android.os.Looper;
import com.getcapacitor.*;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.journeyapps.barcodescanner.ScanOptions;
import androidx.activity.result.ActivityResult;
import java.util.*;
import java.util.concurrent.*;
import java.io.*;
import java.net.*;

@CapacitorPlugin(name="Sergeant")
public class Sergeant extends Plugin {
    private final ExecutorService io=Executors.newFixedThreadPool(2);
    private final Handler ui=new Handler(Looper.getMainLooper());
    private volatile String endpoint;
    private TextToSpeech tts;
    private PluginCall speaking;
    private boolean ready;
    private String utterance;
    @PluginMethod public void device(PluginCall c){
        UiModeManager m=(UiModeManager)getContext().getSystemService("uimode");
        boolean tv=!getContext().getPackageManager().hasSystemFeature("android.hardware.camera.any")||
          (m!=null&&m.getCurrentModeType()==Configuration.UI_MODE_TYPE_TELEVISION)||
          getContext().getPackageManager().hasSystemFeature("android.software.leanback");
        JSObject v=new JSObject();v.put("tv",tv);c.resolve(v);
    }
    @PluginMethod public void scan(PluginCall c){
        getActivity().runOnUiThread(()->{
            try{
                ScanOptions opts=new ScanOptions().setDesiredBarcodeFormats(ScanOptions.QR_CODE)
                   .setPrompt("СКиПП · Наведите камеру на QR-код телевизора")
                   .setBeepEnabled(false).setOrientationLocked(false);
                startActivityForResult(c,opts.createScanIntent(getActivity()),"scanned");
            }catch(Exception e){c.reject("Камера недоступна");}
        });
    }
    @ActivityCallback private void scanned(PluginCall c,ActivityResult result){
        if(c==null)return;
        Intent data=result.getData();
        if(result.getResultCode()!=Activity.RESULT_OK||data==null){c.reject("Сканирование отменено","CANCEL");return;}
        try{
            String text=data.getStringExtra("SCAN_RESULT");
            if(text==null||!text.matches("http://[0-9]{1,3}(\\.[0-9]{1,3}){3}:[0-9]{1,5}/#[0-9a-f]{64}"))throw new IOException();
            URI uri=new URI(text);
            if(uri.getHost()==null||uri.getPort()<1024||uri.getPort()>65535||!InetAddress.getByName(uri.getHost()).isSiteLocalAddress())throw new IOException();
            endpoint="http://"+uri.getHost()+":"+uri.getPort()+"/exchange";
            JSObject v=new JSObject();v.put("secret",uri.getFragment());c.resolve(v);
        }catch(Exception e){c.reject("Нужен QR-код из раздела Wi-Fi телевизора");}
    }
    @PluginMethod public void disconnect(PluginCall c){endpoint=null;c.resolve();}
    // Only the encrypted application envelope travels over this local connection.
    private String transfer(String address, String payload)throws IOException {
        URI uri=URI.create(address);
        try(Socket socket=new Socket()){
            socket.connect(new InetSocketAddress(uri.getHost(),uri.getPort()),4000);
            socket.setSoTimeout(15000);
            byte[] data=payload.getBytes("US-ASCII");
            String head="POST /exchange HTTP/1.1\r\nHost: "+uri.getAuthority()+"\r\nConnection: close\r\nX-Skipp: 1\r\nContent-Type: text/plain\r\nContent-Length: "+data.length+"\r\n\r\n";
            OutputStream out=socket.getOutputStream();
            out.write(head.getBytes("US-ASCII"));out.write(data);out.flush();
            InputStream in=new BufferedInputStream(socket.getInputStream());
            StringBuilder headers=new StringBuilder();int last=0;
            while(last!=0x0d0a0d0a){
                int ch=in.read();if(ch<0||headers.length()>16384)throw new IOException();
                last=(last<<8)|ch;headers.append((char)ch);
            }
            String[] lines=headers.toString().split("\r\n");
            if(!lines[0].startsWith("HTTP/1.1 200 "))throw new IOException();
            int len=-1;
            for(String line:lines)if(line.toLowerCase(Locale.ROOT).startsWith("content-length:"))
                len=Integer.parseInt(line.substring(15).trim());
            if(len<=0||len>16777216)throw new IOException();
            byte[] reply=new byte[len];new DataInputStream(in).readFully(reply);
            return new String(reply,"UTF-8");
        }
    }
    @PluginMethod public void exchange(PluginCall c){
        String address=endpoint, body=c.getString("payload","");
        if(address==null||body.length()>262144){c.reject("Нет сеанса");return;}
        io.execute(()->{
            try{
                JSObject v=new JSObject();v.put("payload",transfer(address,body));c.resolve(v);
            }catch(Exception e){c.reject("Телевизор не отвечает");}
        });
    }
    private void finish(String id,boolean ok){
        if(speaking==null||!Objects.equals(id,utterance))return;
        PluginCall old=speaking;speaking=null;
        if(ok)old.resolve();else old.reject("Русский голос недоступен");
    }
    private void say(){
        if(speaking==null||!ready)return;
        String id=utterance;
        android.os.Bundle opts=new android.os.Bundle();
        opts.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME,Math.max(0,Math.min(100,speaking.getInt("level",85)))/100f);
        if(tts.speak(speaking.getString("text",""),TextToSpeech.QUEUE_FLUSH,opts,id)==TextToSpeech.ERROR)finish(id,false);
    }
    @PluginMethod public void speak(PluginCall c){
        ui.post(()->{
            if(speaking!=null){finish(utterance,false);if(tts!=null)tts.stop();}
            speaking=c;String id=utterance=UUID.randomUUID().toString();
            ui.postDelayed(()->{if(speaking==c){if(tts!=null)tts.stop();finish(id,false);}},20000);
            if(ready){say();return;}
            if(tts!=null)return;
            tts=new TextToSpeech(getContext(),status->ui.post(()->{
                if(tts==null)return;
                if(status!=TextToSpeech.SUCCESS||tts.setLanguage(new Locale("ru","RU"))<0){
                    finish(utterance,false);tts.shutdown();tts=null;return;
                }
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener(){
                    public void onStart(String s){}
                    public void onDone(String s){ui.post(()->finish(s,true));}
                    public void onError(String s){ui.post(()->finish(s,false));}
                });
                ready=true;say();
            }));
        });
    }
    @PluginMethod public void quiet(PluginCall c){ui.post(()->{finish(utterance,false);if(tts!=null)tts.stop();c.resolve();});}
    @Override protected void handleOnDestroy(){io.shutdownNow();if(tts!=null)tts.shutdown();tts=null;super.handleOnDestroy();}
}
