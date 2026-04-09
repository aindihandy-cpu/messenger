/**
 * Конфигурация API и хранилище токена
 */
(function (global) {
  const isHttps = location.protocol === 'https:';
  const API_BASE = isHttps
    ? '/api'
    : location.protocol + '//' + location.hostname + ':8000';
  const CHAT_BASE = API_BASE;
  const WS_BASE = isHttps
    ? location.protocol.replace('http', 'ws') + '//' + location.host
    : location.protocol.replace('http', 'ws') + '//' + location.hostname + ':8002';

  function getToken() {
    try {
      return localStorage.getItem('messenger_token');
    } catch (_) {
      return null;
    }
  }

  function setToken(token) {
    try {
      if (token) localStorage.setItem('messenger_token', token);
      else localStorage.removeItem('messenger_token');
    } catch (_) {}
  }

  global.API_BASE = API_BASE;
  global.CHAT_BASE = CHAT_BASE;
  global.WS_BASE = WS_BASE;
  global.getToken = getToken;
  global.setToken = setToken;
})(typeof window !== 'undefined' ? window : this);
