const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Inject the DOMException polyfill at the Metro level so it runs before
// React Native's environment setup (setUpDefaultReactNativeEnvironment),
// which is earlier than any user module including App.js.
const existingGetPolyfills = config.serializer.getPolyfills;
config.serializer.getPolyfills = (ctx) => {
  const existing = typeof existingGetPolyfills === 'function'
    ? existingGetPolyfills(ctx)
    : [];
  return [path.join(__dirname, 'polyfills.js'), ...existing];
};

module.exports = config;
