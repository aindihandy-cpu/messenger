/**
 * Утилиты: тосты
 */
(function (global) {
  const TOAST_ICONS = { success: '✓', error: '✕', info: 'ℹ' };

  function showToast(message, type, timeout) {
    type = type || 'info';
    timeout = timeout || 4000;
    const container = document.getElementById('toast-container');
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'toast toast-' + type;
    const icon = document.createElement('div');
    icon.className = 'toast-icon';
    icon.textContent = TOAST_ICONS[type] || TOAST_ICONS.info;
    const body = document.createElement('div');
    body.className = 'toast-body';
    body.textContent = message;
    div.appendChild(icon);
    div.appendChild(body);
    container.appendChild(div);
    setTimeout(function () {
      div.classList.add('toast-hide');
      setTimeout(function () { div.remove(); }, 280);
    }, timeout);
  }

  global.showToast = showToast;
})(typeof window !== 'undefined' ? window : this);
