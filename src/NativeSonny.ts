import type { CodegenTypes, TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  configure(siteId: string, appKey: string, origin: string | null): Promise<void>;
  identifyJwt(jwt: string): Promise<void>;
  identifyLegacy(json: string): Promise<void>;
  setAttributes(json: string): Promise<void>;
  present(): Promise<void>;
  dismiss(): Promise<void>;
  reset(): Promise<void>;
  registerPushToken(token: string): Promise<void>;
  handlePush(json: string): Promise<boolean>;
  getUnreadCount(): Promise<number>;
  readonly onEvent: CodegenTypes.EventEmitter<string>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('SonnyReactNative');
