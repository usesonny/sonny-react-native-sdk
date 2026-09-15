package com.usesonny.reactnative

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

class SonnyPackage : BaseReactPackage() {
    override fun getModule(name: String, reactContext: ReactApplicationContext) =
        if (name == NativeSonnySpec.NAME) SonnyModule(reactContext) else null
    override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
        mapOf(NativeSonnySpec.NAME to ReactModuleInfo(NativeSonnySpec.NAME, SonnyModule::class.java.name, false, false, false, true))
    }
    override fun createViewManagers(reactContext: ReactApplicationContext) = listOf(SonnyChatManager())
}
