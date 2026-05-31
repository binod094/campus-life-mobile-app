// Hermes (React Native iOS) does not expose DOMException as a global.
// @reduxjs/toolkit v2+ and some fetch implementations reference it, so we
// shim it before any other module loads.
if (typeof global.DOMException === 'undefined') {
  global.DOMException = class DOMException extends Error {
    constructor(message = '', name = 'Error') {
      super(message);
      this.name = name;
    }
  };
}
