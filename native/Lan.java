package ru.skipp.app;
import fi.iki.elonen.NanoHTTPD;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.*;
import java.util.*;
import java.net.*;
import java.util.concurrent.*;
import android.graphics.Bitmap;
import android.util.Base64;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.common.BitMatrix;

@CapacitorPlugin(name="Lan")
public class Lan extends Plugin {
    private volatile Host host;
    private static class Request {
        final String id=UUID.randomUUID().toString();
        final String payload;
        final ArrayBlockingQueue<String> answer=new ArrayBlockingQueue<>(1);
        Request(String payload){this.payload=payload;}
    }
    private static class Host extends NanoHTTPD {
        final String page;
        final BlockingQueue<Request> inbox=new ArrayBlockingQueue<>(6);
        final Map<String,Request> pending=new ConcurrentHashMap<>();
        final Semaphore slots=new Semaphore(6);
        Host(String ip,String page){super(ip,0);this.page=page;}
        Response send(Response.Status status,String type,String value){
            Response r=newFixedLengthResponse(status,type,value);
            r.addHeader("Cache-Control","no-store");
            r.addHeader("X-Frame-Options","DENY");
            r.addHeader("Referrer-Policy","no-referrer");
            r.addHeader("Content-Security-Policy","default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'");
            return r;
        }
        @Override public Response serve(IHTTPSession session){
            if("/".equals(session.getUri()) && session.getMethod()==Method.GET)
                return send(Response.Status.OK,"text/html; charset=utf-8",page);
            if(!"/exchange".equals(session.getUri())||session.getMethod()!=Method.POST||!"1".equals(session.getHeaders().get("x-skipp"))||!slots.tryAcquire())
                return send(Response.Status.FORBIDDEN,"text/plain","");
            Request req=null;
            try {
                int n=Integer.parseInt(session.getHeaders().get("content-length"));
                if(n<40||n>262144)throw new IOException();
                byte[] raw=new byte[n];
                new DataInputStream(session.getInputStream()).readFully(raw);
                req=new Request(new String(raw,"US-ASCII"));
                pending.put(req.id,req);inbox.add(req);
                String s=req.answer.poll(12,TimeUnit.SECONDS);
                if(s!=null&&!s.isEmpty())return send(Response.Status.OK,"text/plain",s);
            }catch(Exception ignored){}
            finally{if(req!=null){pending.remove(req.id);inbox.remove(req);}slots.release();}
            return send(Response.Status.BAD_REQUEST,"text/plain","");
        }
    }
    private static String ip()throws Exception{
        String other=null;
        for(NetworkInterface nic:Collections.list(NetworkInterface.getNetworkInterfaces())){
            if(!nic.isUp()||nic.isLoopback())continue;
            for(InetAddress addr:Collections.list(nic.getInetAddresses())){
                if(addr instanceof Inet4Address && addr.isSiteLocalAddress()){
                    if(nic.getName().startsWith("wlan")||nic.getName().startsWith("eth"))return addr.getHostAddress();
                    other=addr.getHostAddress();
                }
            }
        }
        if(other==null)throw new IOException();
        return other;
    }
    @PluginMethod public synchronized void begin(PluginCall c){
        shutdownHost();
        try {
            String address=ip();
            ByteArrayOutputStream data=new ByteArrayOutputStream();
            try(InputStream in=getContext().getAssets().open("phone.html")){
                byte[] buf=new byte[8192];int n;
                while((n=in.read(buf))!=-1)data.write(buf,0,n);
            }
            host=new Host(address,data.toString("UTF-8"));host.start(7000,true);
            String link="http://"+address+":"+host.getListeningPort()+"/#"+c.getString("secret");
            BitMatrix bits=new QRCodeWriter().encode(link,BarcodeFormat.QR_CODE,480,480);
            Bitmap code=Bitmap.createBitmap(480,480,Bitmap.Config.ARGB_8888);
            for(int y=0;y<480;y++)for(int x=0;x<480;x++)code.setPixel(x,y,bits.get(x,y)?0xff000000:0xffffffff);
            data.reset();code.compress(Bitmap.CompressFormat.PNG,100,data);code.recycle();
            JSObject result=new JSObject();result.put("qr",Base64.encodeToString(data.toByteArray(),Base64.NO_WRAP));result.put("address",address);
            c.resolve(result);
        }catch(Exception e){shutdownHost();c.reject("Нет локальной сети или не удалось запустить обмен");}
    }
    @PluginMethod public void next(PluginCall c){
        Host h=host;
        if(h==null){c.reject("Сеанс завершён");return;}
        Request r=h.inbox.poll();JSObject obj=new JSObject();
        if(r!=null){obj.put("id",r.id);obj.put("payload",r.payload);}
        c.resolve(obj);
    }
    @PluginMethod public void answer(PluginCall c){
        Host h=host;
        if(h!=null){Request r=h.pending.get(c.getString("id"));if(r!=null)r.answer.offer(c.getString("payload",""));}
        c.resolve();
    }
    private synchronized void shutdownHost(){
        if(host!=null){Host old=host;host=null;for(Request r:old.pending.values())r.answer.offer("");old.stop();}
    }
    @PluginMethod public void end(PluginCall c){shutdownHost();c.resolve();}
    @Override protected void handleOnDestroy(){shutdownHost();super.handleOnDestroy();}
}
