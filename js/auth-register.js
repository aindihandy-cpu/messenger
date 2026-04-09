(function () {
  var stepEmail = document.getElementById('step-email');
  var stepProfile = document.getElementById('step-profile');
  var pendingAvatarFile = null;

  document.getElementById('btn-next').addEventListener('click', function () {
    var email = document.getElementById('reg-email').value.trim();
    if (!email) { showToast('Введите email', 'error'); return; }
    stepEmail.style.display = 'none';
    stepProfile.style.display = 'flex';
  });

  document.getElementById('back-email').addEventListener('click', function () {
    stepProfile.style.display = 'none';
    stepEmail.style.display = 'flex';
  });

  document.getElementById('reg-avatar-input').addEventListener('change', function () {
    var file = this.files && this.files[0];
    var preview = document.getElementById('reg-avatar-preview');
    if (file && file.type.indexOf('image/') === 0) {
      pendingAvatarFile = file;
      preview.innerHTML = '<img src="' + URL.createObjectURL(file) + '" alt="">';
    } else {
      pendingAvatarFile = null;
      preview.textContent = '?';
    }
  });

  document.getElementById('btn-register-submit').addEventListener('click', function () {
    var email = document.getElementById('reg-email').value.trim();
    var password = document.getElementById('reg-password').value;
    var confirm = document.getElementById('reg-password-confirm').value;
    var name = (document.getElementById('reg-name').value.trim() || email.split('@')[0] || 'User').trim() || 'User';
    var login = (document.getElementById('reg-login').value.trim() || '').replace(/^@/, '').toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (!login) login = (email.split('@')[0] || 'user').toLowerCase().replace(/[^a-z0-9_]/g, '');
    login = login.slice(0, 32);
    if (login.length < 3) login = 'user' + Math.random().toString(36).slice(2, 5);
    if (!email || !password) { showToast('Введите email и пароль', 'error'); return; }
    if (password.length < 6) { showToast('Пароль не менее 6 символов', 'error'); return; }
    if (password !== confirm) { showToast('Пароли не совпадают', 'error'); return; }
    fetch(API_BASE + '/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password, display_name: name, tag: login })
    }).then(function (res) { return res.json().then(function (data) { return { res: res, data: data }; }); }).then(function (_) {
      if (!_.res.ok) {
        showToast('Ошибка: ' + (_.data.detail || _.res.status), 'error');
        return;
      }
      try { sessionStorage.setItem('pendingVerificationEmail', email); if (pendingAvatarFile) sessionStorage.setItem('pendingAvatarFile', '1'); } catch (e) {}
      location.replace('verify.html');
    }).catch(function () { showToast('Ошибка сети', 'error'); });
  });
})();
