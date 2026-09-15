package com.usesonny.reactnative

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.usesonny.sdk.Sonny
import org.json.JSONArray
import org.json.JSONObject
import java.io.Closeable

class SonnyModule(context: ReactApplicationContext) : NativeSonnySpec(context) {
    private var listener: Closeable? = null

    private fun perform(promise: Promise, action: () -> Any?) {
        reactApplicationContext.runOnUiQueueThread {
            try { promise.resolve(action()) }
            catch (_: Exception) { promise.reject("sonny_failed", "Sonny could not complete the request. Check configuration and arguments.") }
        }
    }

    override fun configure(siteId: String, appKey: String, origin: String?, promise: Promise) = perform(promise) {
        if (origin == null) Sonny.configure(reactApplicationContext, siteId, appKey)
        else Sonny.configure(reactApplicationContext, siteId, appKey, origin)
        if (listener == null) listener = Sonny.addListener { event ->
            emitOnEvent(JSONObject().put("name", event.name).put("data", event.data).toString())
        }
        null
    }
    override fun identifyJwt(jwt: String, promise: Promise) = perform(promise) { Sonny.identify(jwt); null }
    override fun identifyLegacy(json: String, promise: Promise) = perform(promise) {
        val identity = JSONObject(json)
        Sonny.identify(identity.getString("email"), identity.optString("name").takeIf { it.isNotEmpty() },
            identity.optJSONObject("attributes")?.toMap() ?: emptyMap())
        null
    }
    override fun setAttributes(json: String, promise: Promise) = perform(promise) { Sonny.setAttributes(JSONObject(json).toMap()); null }
    override fun present(promise: Promise) = perform(promise) {
        Sonny.present(checkNotNull(reactApplicationContext.currentActivity) { "No active activity" }); null
    }
    override fun dismiss(promise: Promise) = perform(promise) { Sonny.dismiss(); null }
    override fun reset(promise: Promise) = perform(promise) { Sonny.reset(); null }
    override fun registerPushToken(token: String, promise: Promise) = perform(promise) { Sonny.registerPushToken(token); null }
    override fun handlePush(json: String, promise: Promise) = perform(promise) {
        val payload = JSONObject(json).toMap().mapNotNull { (key, value) -> (value as? String)?.let { key to it } }.toMap()
        Sonny.handlePush(checkNotNull(reactApplicationContext.currentActivity) { "No active activity" }, payload)
    }
    override fun getUnreadCount(promise: Promise) = perform(promise) { Sonny.unreadCount }
    override fun invalidate() {
        reactApplicationContext.runOnUiQueueThread { listener?.close(); listener = null }
        super.invalidate()
    }
}

private fun JSONObject.toMap(): Map<String, Any?> = keys().asSequence().associateWith { get(it).toValue() }
private fun Any?.toValue(): Any? = when (this) {
    JSONObject.NULL -> null
    is JSONObject -> toMap()
    is JSONArray -> (0 until length()).map { get(it).toValue() }
    else -> this
}
