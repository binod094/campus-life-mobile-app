let _handler = null;

export function registerToastHandler(fn) {
  _handler = fn;
}

export function showToast(message, type = 'error') {
  if (_handler) _handler(message, type);
}
