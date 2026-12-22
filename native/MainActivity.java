package ru.skipp.app;

import android.os.Bundle;
import android.view.KeyEvent;
import android.view.InputDevice;
import android.view.WindowManager;
import android.view.inputmethod.InputMethodManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private volatile boolean editing, physical;
    private static final String[] KEYS = {
        "Backquote","BracketLeft","BracketRight","Semicolon","Quote","Comma","Period","Slash","Backslash"
    };
    private static final int[] CODES = {
        KeyEvent.KEYCODE_GRAVE,KeyEvent.KEYCODE_LEFT_BRACKET,KeyEvent.KEYCODE_RIGHT_BRACKET,
        KeyEvent.KEYCODE_SEMICOLON,KeyEvent.KEYCODE_APOSTROPHE,KeyEvent.KEYCODE_COMMA,
        KeyEvent.KEYCODE_PERIOD,KeyEvent.KEYCODE_SLASH,KeyEvent.KEYCODE_BACKSLASH
    };
    @Override public void onCreate(Bundle state) {
        registerPlugin(TvTools.class);
        registerPlugin(Lan.class);
        registerPlugin(Duty.class);
        registerPlugin(Brain.class);
        registerPlugin(Sergeant.class);
        super.onCreate(state);
        getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
    }
    void keyboardState(boolean edit,boolean hardware) {
        editing=edit;physical=hardware;
        runOnUiThread(()->{
            getWindow().setSoftInputMode(hardware?WindowManager.LayoutParams.SOFT_INPUT_STATE_ALWAYS_HIDDEN:
                WindowManager.LayoutParams.SOFT_INPUT_STATE_UNSPECIFIED);
            if(hardware){
                InputMethodManager imm=(InputMethodManager)getSystemService(INPUT_METHOD_SERVICE);
                if(imm!=null)imm.hideSoftInputFromWindow(getWindow().getDecorView().getWindowToken(),0);
            }
        });
    }
    private String code(int key){
        if(key>=KeyEvent.KEYCODE_A&&key<=KeyEvent.KEYCODE_Z)return "Key"+(char)('A'+key-KeyEvent.KEYCODE_A);
        if(key>=KeyEvent.KEYCODE_0&&key<=KeyEvent.KEYCODE_9)return "Digit"+(key-KeyEvent.KEYCODE_0);
        for(int i=0;i<CODES.length;i++)if(CODES[i]==key)return KEYS[i];
        return null;
    }
    @Override public boolean dispatchKeyEvent(KeyEvent e){
        int k=e.getKeyCode();
        if(bridge!=null && e.isFromSource(InputDevice.SOURCE_KEYBOARD) && !e.isMetaPressed()){
            boolean lang=k==KeyEvent.KEYCODE_F2||k==KeyEvent.KEYCODE_LANGUAGE_SWITCH||
              (k==KeyEvent.KEYCODE_SPACE&&(e.isAltPressed()||e.isCtrlPressed()));
            String key=lang?"Switch":(physical&&editing&&!e.isAltPressed()&&!e.isCtrlPressed()?code(k):null);
            if(key!=null){
                if(e.getAction()==KeyEvent.ACTION_DOWN && (!lang||e.getRepeatCount()==0)){
                    bridge.getWebView().evaluateJavascript("window.skippHardware?.('"+key+"',"+e.isShiftPressed()+","+e.isCapsLockOn()+")",null);
                }
                return true;
            }
        }
        return super.dispatchKeyEvent(e);
    }
}
