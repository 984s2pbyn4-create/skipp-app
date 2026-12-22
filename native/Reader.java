package ru.skipp.app;
import java.nio.*;
import java.nio.charset.StandardCharsets;
import android.util.Base64;

// All native access is serialized on the Reader class. A separate library keeps commands available on 32-bit TVs.
final class Reader {
    static final boolean available;
    static {boolean ok=false;try{
        if(android.os.Process.is64Bit()){
            System.loadLibrary("onnxruntime");
            System.loadLibrary("sherpa-onnx-c-api");
            System.loadLibrary("reader");ok=true;
        }
    }catch(LinkageError ignored){}available=ok;}
    private static native byte[] render(String dir,byte[] text,float speed,boolean quick);
    static synchronized native void release();
    static synchronized void warm(String dir,boolean quick){render(dir+"/",null,1f,quick);}
    static synchronized String wav(String dir,String text,float speed,boolean quick){
        byte[] pcm=render(dir+"/",text.getBytes(StandardCharsets.UTF_8),speed,quick);
        if(pcm==null||pcm.length<2)throw new IllegalArgumentException("Синтез не удался. Попробуйте короткую фразу");
        ByteBuffer b=ByteBuffer.allocate(44+pcm.length).order(ByteOrder.LITTLE_ENDIAN);
        b.putInt(0x46464952).putInt(36+pcm.length).putInt(0x45564157).putInt(0x20746d66);
        b.putInt(16).putShort((short)1).putShort((short)1).putInt(22050).putInt(44100);
        b.putShort((short)2).putShort((short)16).putInt(0x61746164).putInt(pcm.length).put(pcm);
        return Base64.encodeToString(b.array(),Base64.NO_WRAP);
    }
}
