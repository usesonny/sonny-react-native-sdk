import NativeSonny from './NativeSonny';

export type Attributes = Record<string, unknown>;
export interface VisitorIdentity { email: string; name?: string; attributes?: Attributes }
export interface SonnyEvent { name: string; data: Record<string, unknown> }
let configured = false;
let stopWatcher: (() => void) | undefined;
const localListeners = new Set<(event: SonnyEvent) => void>();

export function assertConfigured() {
  if (!configured) throw new Error('Await Sonny.configure before using SonnyChat');
}

export const Sonny = {
  version: '0.1.0',
  async configure(options: { siteId: string; appKey: string; origin?: string }) {
    await NativeSonny.configure(options.siteId, options.appKey, options.origin ?? null);
    configured = true;
  },
  identify(identity: string | VisitorIdentity) {
    return typeof identity === 'string'
      ? NativeSonny.identifyJwt(identity)
      : NativeSonny.identifyLegacy(JSON.stringify(identity));
  },
  setAttributes(attributes: Attributes) {
    return NativeSonny.setAttributes(JSON.stringify(attributes));
  },
  watchAttributes(getter: () => Attributes, options: { intervalMs?: number; onError?: (error: unknown) => void } = {}) {
    const interval = options.intervalMs ?? 1000;
    if (!Number.isFinite(interval) || interval < 250) throw new Error('Attribute interval must be at least 250ms');
    stopWatcher?.();
    const update = () => {
      const failed = (error: unknown) => {
        if (options.onError) options.onError(error);
        else localListeners.forEach(listener => listener({ name: 'error', data: { code: 'attributes_failed' } }));
      };
      try { void Sonny.setAttributes(getter()).catch(failed); } catch (error) { failed(error); }
    };
    const timer = setInterval(update, interval);
    const stop = () => {
      clearInterval(timer);
      if (stopWatcher === stop) stopWatcher = undefined;
    };
    stopWatcher = stop;
    update();
    return stop;
  },
  reset() {
    stopWatcher?.();
    return NativeSonny.reset();
  },
  present: () => NativeSonny.present(),
  dismiss: () => NativeSonny.dismiss(),
  registerPushToken: (token: string) => NativeSonny.registerPushToken(token),
  handlePush: (payload: Record<string, unknown>) => NativeSonny.handlePush(JSON.stringify(payload)),
  getUnreadCount: () => NativeSonny.getUnreadCount(),
  addListener(listener: (event: SonnyEvent) => void) {
    localListeners.add(listener);
    const subscription = NativeSonny.onEvent(json => listener(JSON.parse(json) as SonnyEvent));
    return () => { localListeners.delete(listener); subscription.remove(); };
  },
  onUnreadChange(listener: (count: number) => void) {
    let active = true;
    let receivedEvent = false;
    const unsubscribe = Sonny.addListener(event => {
      if (event.name === 'unread' && typeof event.data.count === 'number') {
        receivedEvent = true;
        listener(event.data.count);
      }
    });
    void NativeSonny.getUnreadCount().then(count => {
      if (active && !receivedEvent) listener(count);
    }).catch(() => {});
    return () => { active = false; unsubscribe(); };
  },
};
