#import "SonnyChatComponentView.h"
#import "SonnyReactNative-Swift.h"
#import <react/renderer/components/SonnyReactNativeSpec/ComponentDescriptors.h>
#import <react/renderer/components/SonnyReactNativeSpec/Props.h>
using namespace facebook::react;

@implementation SonnyChatComponentView
+ (ComponentDescriptorProvider)componentDescriptorProvider {
  return concreteComponentDescriptorProvider<SonnyChatComponentDescriptor>();
}
- (instancetype)initWithFrame:(CGRect)frame {
  if (self = [super initWithFrame:frame]) {
    _props = std::make_shared<const SonnyChatProps>();
    self.contentView = [[SonnyEmbeddedView alloc] initWithFrame:frame];
  }
  return self;
}
@end
