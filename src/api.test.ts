import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const native = vi.hoisted(() => ({
  configure: vi.fn().mockResolvedValue(undefined),
  identifyJwt: vi.fn().mockResolvedValue(undefined),
  identifyLegacy: vi.fn().mockResolvedValue(undefined),
  setAttributes: vi.fn().mockResolvedValue(undefined),
  reset: vi.fn().mockResolvedValue(undefined),
  getUnreadCount: vi.fn(),
  onEvent: vi.fn(),
  registerPushToken: vi.fn().mockResolvedValue(undefined),
  handlePush: vi.fn().mockResolvedValue(false),
}));
vi.mock('./NativeSonny', () => ({ default: native }));
import { Sonny } from './api';

describe('Sonny React Native API', () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.useRealTimers());
  it('configures the native SDK and lets it own the default origin', async () => {
    await Sonny.configure({ siteId: 'site-a', appKey: 'app-a' });
    expect(native.configure).toHaveBeenCalledWith('site-a', 'app-a', null);
  });
  it('passes verified and legacy identity to their respective native APIs', async () => {
    await Sonny.identify('signed-jwt');
    await Sonny.identify({ email: 'visitor@example.com', name: 'Alex', attributes: { plan: 'pro' } });
    expect(native.identifyJwt).toHaveBeenCalledWith('signed-jwt');
    expect(JSON.parse(native.identifyLegacy.mock.calls[0]![0])).toEqual({
      email: 'visitor@example.com', name: 'Alex', attributes: { plan: 'pro' },
    });
  });
  it('replaces an attribute watcher safely and stops it on logout', async () => {
    vi.useFakeTimers();
    const old = Sonny.watchAttributes(() => ({ screen: 'old' }), { intervalMs: 250 });
    Sonny.watchAttributes(() => ({ screen: 'current' }), { intervalMs: 250 });
    old();
    native.setAttributes.mockClear();
    await vi.advanceTimersByTimeAsync(250);
    expect(native.setAttributes).toHaveBeenCalledWith('{"screen":"current"}');
    await Sonny.reset();
    native.setAttributes.mockClear();
    await vi.advanceTimersByTimeAsync(500);
    expect(native.setAttributes).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
  it('does not overwrite a new unread event with a late initial count', async () => {
    let initial!: (count: number) => void;
    native.getUnreadCount.mockReturnValue(new Promise<number>(resolve => { initial = resolve; }));
    const remove = vi.fn();
    native.onEvent.mockReturnValue({ remove });
    const listener = vi.fn();
    const unsubscribe = Sonny.onUnreadChange(listener);
    native.onEvent.mock.calls[0]![0]('{"name":"unread","data":{"count":3}}');
    initial(0);
    await Promise.resolve();
    expect(listener.mock.calls).toEqual([[3]]);
    unsubscribe();
    expect(remove).toHaveBeenCalledOnce();
  });
  it('preserves the native push decision and reports registration failures', async () => {
    expect(await Sonny.handlePush({ sonny: 'visitor', conversationId: 'old-session' })).toBe(false);
    expect(native.handlePush).toHaveBeenCalledWith('{"sonny":"visitor","conversationId":"old-session"}');
    native.registerPushToken.mockRejectedValueOnce(new Error('sonny_failed'));
    await expect(Sonny.registerPushToken('device-token')).rejects.toThrow('sonny_failed');
  });
});
