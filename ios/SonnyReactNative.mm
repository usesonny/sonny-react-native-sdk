#import "SonnyReactNative.h"
#import "SonnyReactNative-Swift.h"
#import <React/RCTUtils.h>

@implementation SonnyReactNative {
  SonnyNativeAdapter *_adapter;
}
RCT_EXPORT_MODULE(SonnyReactNative)
+ (BOOL)requiresMainQueueSetup { return YES; }

- (void)perform:(NSString *)command argument:(NSString *)argument resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  dispatch_async(dispatch_get_main_queue(), ^{
    if (!self->_adapter) {
      self->_adapter = [SonnyNativeAdapter new];
      __weak SonnyReactNative *weakSelf = self;
      self->_adapter.onEvent = ^(NSString *event) { [weakSelf emitOnEvent:event]; };
    }
    [self->_adapter perform:command argument:argument controller:RCTPresentedViewController() resolve:resolve reject:reject];
  });
}
- (void)configure:(NSString *)siteId appKey:(NSString *)appKey origin:(NSString *)origin resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  NSData *json = [NSJSONSerialization dataWithJSONObject:@{@"siteId":siteId, @"appKey":appKey, @"origin":origin ?: [NSNull null]} options:0 error:nil];
  [self perform:@"configure" argument:[[NSString alloc] initWithData:json encoding:NSUTF8StringEncoding] resolve:resolve reject:reject];
}
- (void)identifyJwt:(NSString *)jwt resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  [self perform:@"identifyJwt" argument:jwt resolve:resolve reject:reject];
}
- (void)identifyLegacy:(NSString *)json resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  [self perform:@"identifyLegacy" argument:json resolve:resolve reject:reject];
}
- (void)setAttributes:(NSString *)json resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  [self perform:@"setAttributes" argument:json resolve:resolve reject:reject];
}
- (void)present:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  [self perform:@"present" argument:nil resolve:resolve reject:reject];
}
- (void)dismiss:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  [self perform:@"dismiss" argument:nil resolve:resolve reject:reject];
}
- (void)reset:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  [self perform:@"reset" argument:nil resolve:resolve reject:reject];
}
- (void)registerPushToken:(NSString *)token resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  [self perform:@"registerPushToken" argument:token resolve:resolve reject:reject];
}
- (void)handlePush:(NSString *)json resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  [self perform:@"handlePush" argument:json resolve:resolve reject:reject];
}
- (void)getUnreadCount:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  [self perform:@"getUnreadCount" argument:nil resolve:resolve reject:reject];
}
- (void)invalidate { dispatch_async(dispatch_get_main_queue(), ^{ [self->_adapter invalidate]; self->_adapter = nil; }); }
- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:(const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeSonnySpecJSI>(params);
}
@end
