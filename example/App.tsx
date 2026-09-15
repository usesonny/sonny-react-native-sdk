import { useEffect, useState } from 'react';
import { Alert, Button, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Sonny, SonnyChat } from '@usesonny/react-native-sdk';

export default function App() {
  const [siteId, setSiteId] = useState('');
  const [appKey, setAppKey] = useState('');
  const [origin, setOrigin] = useState('');
  const [ready, setReady] = useState(false);
  const [embedded, setEmbedded] = useState(false);
  const [unread, setUnread] = useState(0);
  const [jwt, setJwt] = useState('');
  useEffect(() => ready ? Sonny.onUnreadChange(setUnread) : undefined, [ready]);
  const run = (action: () => Promise<unknown>) => void action().catch(error => Alert.alert('Sonny', String(error)));
  if (embedded) return <View style={styles.screen}>
    <Button title="Back" testID="sonny-back" onPress={() => setEmbedded(false)} />
    <SonnyChat style={styles.chat} testID="sonny-chat" />
  </View>;
  return <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
    <Text style={styles.heading}>Sonny visitor chat</Text>
    <Text>Preview · {Platform.OS} · SDK {Sonny.version}</Text>
    <Text>Use the app key registered for this platform and bundle ID.</Text>
    <TextInput accessibilityLabel="Site ID" testID="sonny-site-id" style={styles.input} placeholder="Site ID" value={siteId} onChangeText={setSiteId} editable={!ready} autoCapitalize="none" />
    <TextInput accessibilityLabel="App key" testID="sonny-app-key" style={styles.input} placeholder="Public app key" value={appKey} onChangeText={setAppKey} editable={!ready} autoCapitalize="none" />
    <TextInput accessibilityLabel="Origin" testID="sonny-origin" style={styles.input} placeholder="Origin (optional)" value={origin} onChangeText={setOrigin} editable={!ready} autoCapitalize="none" />
    <Button title="Configure" testID="sonny-configure" disabled={ready || !siteId || !appKey} onPress={() => run(async () => { await Sonny.configure({ siteId, appKey, origin: origin || undefined }); setReady(true); })} />
    <Text>Unread: {unread}</Text>
    <Button title="Open chat" testID="sonny-open" disabled={!ready} onPress={() => run(Sonny.present)} />
    <Button title="Embed chat" testID="sonny-embed" disabled={!ready} onPress={() => setEmbedded(true)} />
    <TextInput accessibilityLabel="Identity JWT" testID="sonny-jwt" style={styles.input} placeholder="Server-signed identity JWT" value={jwt} onChangeText={setJwt} autoCapitalize="none" secureTextEntry />
    <Button title="Identify visitor" testID="sonny-identify" disabled={!ready || !jwt} onPress={() => run(async () => { await Sonny.identify(jwt); setJwt(''); })} />
    <Button title="Reset visitor" testID="sonny-reset" disabled={!ready} onPress={() => run(Sonny.reset)} />
  </ScrollView>;
}
const styles = StyleSheet.create({
  screen: { flexGrow: 1, padding: 20, paddingTop: 60, gap: 16, backgroundColor: '#fff' },
  heading: { fontSize: 26, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#777', borderRadius: 8, padding: 12, color: '#111' },
  chat: { flex: 1, minHeight: 400 },
});
