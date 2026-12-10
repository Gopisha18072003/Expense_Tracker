package com.personal.expensetracker;

import android.Manifest;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.provider.Telephony;
import android.telephony.SmsMessage;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final int SMS_PERMISSION_REQUEST_CODE = 101;
    private BroadcastReceiver smsBroadcastReceiver;
    private boolean isReceiverRegistered = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // 1. Request SMS Permissions if not already granted
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECEIVE_SMS) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(
                    this,
                    new String[]{Manifest.permission.RECEIVE_SMS, Manifest.permission.READ_SMS},
                    SMS_PERMISSION_REQUEST_CODE
            );
        }

        // 2. Initialize and Register the Receiver
        initAndRegisterSmsReceiver();
    }

    private void initAndRegisterSmsReceiver() {
        if (isReceiverRegistered) return;

        smsBroadcastReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                if (Telephony.Sms.Intents.SMS_RECEIVED_ACTION.equals(intent.getAction())) {
                    SmsMessage[] messages = Telephony.Sms.Intents.getMessagesFromIntent(intent);
                    if (messages != null) {
                        for (SmsMessage sms : messages) {
                            String messageBody = sms.getMessageBody();
                            String sender = sms.getOriginatingAddress();

                            if (messageBody != null && bridge != null && bridge.getWebView() != null) {
                                runOnUiThread(() -> {
                                    String cleanBody = messageBody.replace("\\", "\\\\")
                                            .replace("'", "\\'")
                                            .replace("\n", " ")
                                            .replace("\r", " ");
                                    String js = "window.dispatchEvent(new CustomEvent('nativeBankSms', { detail: { body: '" + cleanBody + "', sender: '" + sender + "' } }));";
                                    bridge.getWebView().evaluateJavascript(js, null);
                                });
                            }
                        }
                    }
                }
            }
        };

        IntentFilter filter = new IntentFilter(Telephony.Sms.Intents.SMS_RECEIVED_ACTION);
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) { // Android 13+ (API 33+)
                registerReceiver(smsBroadcastReceiver, filter, Context.RECEIVER_EXPORTED);
            } else {
                registerReceiver(smsBroadcastReceiver, filter);
            }
            isReceiverRegistered = true;
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public void onDestroy() {
        if (isReceiverRegistered && smsBroadcastReceiver != null) {
            try {
                unregisterReceiver(smsBroadcastReceiver);
            } catch (Exception ignored) {
            } finally {
                isReceiverRegistered = false;
                smsBroadcastReceiver = null;
            }
        }
        super.onDestroy();
    }
}