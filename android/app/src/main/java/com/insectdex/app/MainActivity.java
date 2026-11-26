package com.insectdex.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Draw behind the status and gesture bars. The CSS keeps clear of them with env(safe-area-inset-*).
        EdgeToEdge.enable(this);
    }
}
