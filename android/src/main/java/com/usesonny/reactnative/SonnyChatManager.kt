package com.usesonny.reactnative

import androidx.activity.ComponentActivity
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.viewmanagers.SonnyChatManagerDelegate
import com.facebook.react.viewmanagers.SonnyChatManagerInterface
import com.usesonny.sdk.SonnyChatView

class SonnyChatManager : SimpleViewManager<SonnyChatView>(), SonnyChatManagerInterface<SonnyChatView> {
    private val delegate = SonnyChatManagerDelegate(this)
    override fun getDelegate() = delegate
    override fun getName() = "SonnyChat"
    override fun createViewInstance(context: ThemedReactContext): SonnyChatView =
        SonnyChatView(checkNotNull(context.currentActivity as? ComponentActivity) { "SonnyChat requires a ReactActivity" })
}
