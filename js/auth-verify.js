(function () {
  var email = '';
  try { email = sessionStorage.getItem('pendingVerificationEmail') || ''; } catch (_) {}

  document.getElementById('btn-verify-submit').addEventListener('click', function () {
    var code = document.getElementById('verify-code').value.trim();
    if (!email || !code) { showToast('Введите код', 'error'); return; }
    fetch(API_BASE + '/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, code: code })
    }).then(function (res) { return res.json().then(function (data) { return { res: res, data: data }; }); }).then(function (_) {
      if (!_.res.ok) {
        document.getElementById('verify-status').textContent = _.data.detail || 'Ошибка';
        showToast('Ошибка: ' + (_.data.detail || _.res.status), 'error');
        return;
      }
      var token = _.data.access_token || _.data.token || _.data.jwt || null;
      if (token) {
        setToken(token);
        try { sessionStorage.removeItem('pendingVerificationEmail'); sessionStorage.removeItem('pendingAvatarFile'); } catch (e) {}
        showToast('Email подтверждён', 'success');
        location.replace('index.html');
      }
    }).catch(function () { showToast('Ошибка сети', 'error'); });
  });
})();
