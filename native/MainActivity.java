package ru.skipp.app;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        registerPlugin(TvTools.class);
        registerPlugin(Lan.class);
        super.onCreate(state);
    }
}
