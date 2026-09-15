require 'json'
package = JSON.parse(File.read(File.join(__dir__, 'package.json')))
Pod::Spec.new do |s|
  s.name = 'SonnyReactNative'
  s.version = package['version']
  s.summary = package['description']
  s.homepage = package['homepage']
  s.license = { :type => 'MIT', :file => 'LICENSE' }
  s.author = package['author']
  s.source = { :git => 'https://github.com/usesonny/sonny-react-native-sdk.git', :tag => s.version.to_s }
  s.platforms = { :ios => min_ios_version_supported }
  s.swift_version = '5.9'
  s.source_files = 'ios/**/*.{h,m,mm,swift}'
  s.private_header_files = 'ios/**/*.h'
  s.dependency 'Sonny', '1.0.0'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  install_modules_dependencies(s)
end
