(function () {
  var flow = document.querySelector('.wt-flow');
  var optionsScreen = flow.querySelector('.wt-screen.active');
  var passwordScreen = document.getElementById('screen-password');
  var loginEmail = document.getElementById('login-email');
  var loginPassword = document.getElementById('login-password');
  var authStatus = document.getElementById('auth-status');

  document.getElementById('btn-signin-password').addEventListener('click', function () {
    var email = prompt('Введите email');
    if (!email || !email.trim()) return;
    loginEmail.value = email.trim();
    optionsScreen.style.display = 'none';
    optionsScreen.classList.remove('active');
    passwordScreen.style.display = 'flex';
    passwordScreen.classList.add('active');
  });

  document.getElementById('back-to-options').addEventListener('click', function () {
    passwordScreen.style.display = 'none';
    passwordScreen.classList.remove('active');
    optionsScreen.style.display = 'flex';
    optionsScreen.classList.add('active');
  });

  document.getElementById('btn-login-submit').addEventListener('click', function () {
    var email = loginEmail.value.trim();
    var password = loginPassword.value;
    if (!email || !password) {
      showToast('Введите email и пароль', 'error');
      return;
    }
    fetch(API_BASE + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password })
    }).then(function (res) { return res.json().then(function (data) { return { res: res, data: data }; }); }).then(function (_) {
      var res = _.res;
      var data = _.data;
      if (!res.ok) {
        if (authStatus) authStatus.textContent = data.detail || 'Ошибка входа';
        showToast('Ошибка входа: ' + (data.detail || res.status), 'error');
        return;
      }
      var token = data.access_token || data.token || data.jwt || null;
      if (token) {
        setToken(token);
        showToast('Вход выполнен', 'success');
        location.replace('index.html');
      }
    }).catch(function () { showToast('Ошибка сети', 'error'); });
  });
})();
