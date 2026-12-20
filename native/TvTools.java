package ru.skipp.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.speech.RecognizerIntent;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.*;
import java.util.ArrayList;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;

@CapacitorPlugin(name="TvTools")
public class TvTools extends Plugin {
    @PluginMethod public void keyboard(PluginCall call){
        ((MainActivity)getActivity()).keyboardState(call.getBoolean("edit",false),call.getBoolean("hardware",false));
        call.resolve();
    }
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private void launch(PluginCall call, Intent intent, String callback) {
        getActivity().runOnUiThread(() -> {
            try { startActivityForResult(call, intent, callback); }
            catch(Exception e) { call.reject("Системное окно недоступно", "UNAVAILABLE", e); }
        });
    }
    private Intent document(String action, String mime) {
        return new Intent(action).addCategory(Intent.CATEGORY_OPENABLE).setType(mime);
    }
    @PluginMethod public void save(PluginCall call) {
        String name=call.getString("name","SKiPP.json");
        String mime=name.endsWith(".xlsx") ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : "application/json";
        launch(call,document(Intent.ACTION_CREATE_DOCUMENT,mime).putExtra(Intent.EXTRA_TITLE,name),"written");
    }
    @PluginMethod public void read(PluginCall call) {
        Intent picker=document(Intent.ACTION_OPEN_DOCUMENT,"*/*");
        if(picker.resolveActivity(getContext().getPackageManager())==null){
            Intent fallback=document(Intent.ACTION_GET_CONTENT,"*/*");
            if(fallback.resolveActivity(getContext().getPackageManager())!=null)picker=fallback;
        }
        launch(call,picker,"opened");
    }
    private Uri selected(PluginCall call, ActivityResult result) {
        Intent data=result.getData();
        Uri uri=data==null?null:data.getData();
        if(result.getResultCode()!=Activity.RESULT_OK || uri==null) {call.reject("Отменено","CANCEL"); return null;}
        if(!"content".equals(uri.getScheme())) {call.reject("Недоступный документ"); return null;}
        return uri;
    }
    @ActivityCallback private void written(PluginCall call,ActivityResult result) {
        if(call==null)return;
        Uri uri=selected(call,result);
        if(uri==null)return;
        io.execute(()->{
            try {
                byte[] data=Base64.decode(call.getString("data"),Base64.DEFAULT);
                try(OutputStream out=getContext().getContentResolver().openOutputStream(uri,"wt")) {
                    if(out==null)throw new IOException();
                    out.write(data);
                }
                try(InputStream in=getContext().getContentResolver().openInputStream(uri)) {
                    byte[] buf=new byte[16384];int offset=0,n;
                    while((n=in.read(buf))!=-1) {
                        if(n>data.length-offset)throw new IOException();
                        for(int i=0;i<n;i++)if(data[offset++]!=buf[i])throw new IOException();
                    }
                    if(offset!=data.length)throw new IOException();
                }
                call.resolve(new JSObject().put("verified",true));
            } catch(Exception e) {call.reject("Запись или проверка файла не удалась","VERIFY",e);}
        });
    }
    @ActivityCallback private void opened(PluginCall call, ActivityResult result) {
        if(call==null)return;
        Uri uri=selected(call,result);
        if(uri==null)return;
        io.execute(()->{
            try(InputStream in=getContext().getContentResolver().openInputStream(uri)) {
                ByteArrayOutputStream out=new ByteArrayOutputStream();
                byte[] buf=new byte[16384];int n;
                while((n=in.read(buf))!=-1){
                    if(out.size()+n>16*1024*1024){call.reject("Файл больше 16 МБ","SIZE");return;}
                    out.write(buf,0,n);
                }
                call.resolve(new JSObject().put("text",out.toString("UTF-8")));
            } catch(Exception e){call.reject("Ошибка чтения","READ",e);}
        });
    }
    @PluginMethod public void dictate(PluginCall call) {
        Intent intent=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
          .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
          .putExtra(RecognizerIntent.EXTRA_LANGUAGE,"ru-RU")
          .putExtra(RecognizerIntent.EXTRA_PROMPT,"Продиктуйте задачу");
        launch(call,intent,"spoken");
    }
    @ActivityCallback private void spoken(PluginCall call,ActivityResult result){
        if(call==null)return;
        Intent data=result.getData();
        ArrayList<String> words=data==null?null:data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if(result.getResultCode()!=Activity.RESULT_OK || words==null || words.isEmpty()){call.reject("Нет текста","CANCEL");return;}
        call.resolve(new JSObject().put("text",words.get(0)));
    }
    @Override protected void handleOnDestroy(){io.shutdown();super.handleOnDestroy();}
}
