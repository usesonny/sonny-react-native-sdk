# Sonny React Native SDK

Visitor support chat for your React Native app, using the [Sonny iOS](https://github.com/usesonny/sonny-ios-sdk) and [Android](https://github.com/usesonny/sonny-android-sdk) SDKs. Includes a TurboModule API, an embedded Fabric view, and a runnable example.

**Developer preview.** Stable package releases, hosted mobile rollout and end-to-end push delivery validation are still in progress. A Sonny environment with mobile app keys enabled is required. This package is available from GitHub; it has not been published to npm. Use a reviewed commit when pinning an integration.

## Requirements

- React Native **0.86.x**, New Architecture, React 19.2.3. The example pins 0.86.3. Other React Native versions have not been validated.
- iOS minimum version required by your React Native release; Android API 24+.
- Node 26.15.1 (`.node-version`), Xcode, CocoaPods 1.16.2+, JDK 21 and Android SDK 36 for the example.
- A public Sonny app key for **each platform**, registered against your app's bundle/application ID.

## Install in your app

```sh
npm install git+https://github.com/usesonny/sonny-react-native-sdk.git#main
```

Replace `main` with a reviewed commit to pin your dependency. Native modules autolink; this SDK requires a native rebuild and cannot run in Expo Go.

### iOS native dependency

The native SDK is not yet in CocoaPods trunk. Add this inside your app's Podfile target, then run `pod install`:

```ruby
pod 'Sonny', :git => 'https://github.com/usesonny/sonny-ios-sdk.git',
  :commit => '55f3ab9ada364424880290518913f1ac6fb7559a'
```

### Android native dependency

The native SDK is not yet on Maven Central. Clone [sonny-android-sdk](https://github.com/usesonny/sonny-android-sdk), check out `7ebb16d35666d4402fcf1505d10b1c16df6dee14`, and add a composite build to your app's `android/settings.gradle`:

```groovy
includeBuild('../../sonny-android-sdk') {
    dependencySubstitution {
        substitute(module('com.usesonny:sonny-sdk')).using(project(':sdk'))
    }
}
```

Adjust the path for your checkout. The React Native module declares the native dependency; the composite build resolves it from source.

The source build uses Android Gradle Plugin 8.13.0. Set `classpath("com.android.tools.build:gradle:8.13.0")` in your app's root Android build file, as the example does, so both builds use the same plugin version.

## Configure and show chat

Create app keys in **Channels → Live Chat → Mobile apps**. Configure once during app startup and await completion before calling the SDK or mounting `SonnyChat`.

```tsx
import { Platform } from 'react-native';
import { Sonny, SonnyChat } from '@usesonny/react-native-sdk';

await Sonny.configure({
  siteId: 'YOUR_SITE_ID',
  appKey: Platform.OS === 'ios' ? 'YOUR_IOS_APP_KEY' : 'YOUR_ANDROID_APP_KEY',
});

await Sonny.present(); // Full-screen chat
await Sonny.dismiss();

// Or render inside your configured app; give the view a height.
function SupportScreen() {
  return <SonnyChat style={{ flex: 1 }} />;
}
```

Keep one active chat view at a time. `origin` is optional and defaults to the native SDK's Sonny origin. Use an HTTPS origin for a mobile-enabled test environment.

## Identity, attributes and unread counts

```ts
await Sonny.identify(jwtFromYourServer);
await Sonny.setAttributes({ plan: 'pro', screen: 'orders' });

const stopWatching = Sonny.watchAttributes(
  () => ({ screen: currentScreen }),
  { intervalMs: 1000, onError: reportError },
);
const stopUnread = Sonny.onUnreadChange(count => updateBadge(count));
const stopEvents = Sonny.addListener(event => handleSonnyEvent(event));
const count = await Sonny.getUnreadCount();

stopWatching();
stopUnread();
stopEvents();
await Sonny.reset(); // Call on logout; also stops the attribute watcher.
```

Sign visitor identity JWTs **on your server**, following [visitor identification](https://www.usesonny.com/docs/widget-identify). Never bundle the signing secret in an app. Legacy identity is available as `Sonny.identify({ email, name, attributes })` only when the website's identity policy permits it.

Commands return promises. Native errors reject with `sonny_failed`; runtime bridge errors arrive through `addListener`. Attribute watcher failures call `onError` or emit an `error` event. The interval must be at least 250ms. SDK version: `Sonny.version`.

## Push notifications

Your app owns notification permission, token acquisition and its notification library:

```ts
await Sonny.registerPushToken(deviceToken);
// Call when the user taps a notification. Returns false for unrelated or stale visitor pushes.
const handled = await Sonny.handlePush(notificationData);
```

Pass the **APNs token as hex on iOS**, or the **FCM registration token on Android**. An iOS FCM token is not an APNs token. Pass the Sonny data fields from the notification payload, not your notification library's outer response object. Forward refreshed tokens too.

Delivery requires APNs/FCM credentials for your own app, configured in Sonny. Chat does not require those credentials. Real push delivery remains under validation during the preview.

## Run the example

Clone the three canonical repositories as siblings with these directory names:

```sh
mkdir sonny-mobile
cd sonny-mobile
git clone https://github.com/usesonny/sonny-ios-sdk.git ios
git -C ios checkout 55f3ab9ada364424880290518913f1ac6fb7559a
git clone https://github.com/usesonny/sonny-android-sdk.git android
git -C android checkout 7ebb16d35666d4402fcf1505d10b1c16df6dee14
git clone https://github.com/usesonny/sonny-react-native-sdk.git react-native
cd react-native
npm ci
cd example
npm ci
cd ios
pod install
cd ..
npm start
```

In another terminal, run `npm run ios` or `npm run android` from `react-native/example`. Both sample targets use `com.usesonny.sample.reactnative`; create separate iOS and Android Sonny app keys. Enter the site ID, matching public app key and optional test origin in the sample. It demonstrates modal/embedded chat, JWT identity, unread counts and logout. It does not include provider credentials or a notification library.

## Checks and contributions

From the repository root:

```sh
npm ci
npm test
npm run typecheck
npm run build
npm run codegen
```

CI also builds the example on iOS and Android with the pinned native SDK sources. Use [issues](https://github.com/usesonny/sonny-react-native-sdk/issues) for bugs and feature requests. Include SDK commit/version, React Native and OS versions, and reproduction steps. See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md); keep credentials and customer data out of public reports.

[Mobile SDK documentation](https://www.usesonny.com/docs/widget-mobile) · [iOS SDK](https://github.com/usesonny/sonny-ios-sdk) · [Android SDK](https://github.com/usesonny/sonny-android-sdk)
