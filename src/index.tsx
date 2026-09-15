import type { ViewProps } from 'react-native';
import { assertConfigured } from './api';
import NativeChat from './SonnyChatNativeComponent';
export { Sonny } from './api';
export type { Attributes, VisitorIdentity, SonnyEvent } from './api';

/** Mount after awaiting configure. Keep one active chat view per app. */
export function SonnyChat(props: ViewProps) {
  assertConfigured();
  return <NativeChat {...props} />;
}
