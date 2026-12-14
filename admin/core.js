// لوحة الإدارة على الويب : الأساس (الدخول، واجهة السيرفر، أدوات العرض). بلا مكتبات.
// الصلاحيات كلها يفرضها السيرفر بتوكن الحساب؛ هذه الصفحة واجهة فقط. كل نص من البيانات يُعرض كنص لا كـHTML.
(function (root) {
  'use strict';
  var API = 'https://up.azyz.site';
  var KEY = 'AIzaSyD6avj7ImirsX7xdT54WjSX5Wxcp2s2LvQ'; // مفتاح مشروع Firebase العام (نفسه في لوحة التاجر)
  var LS = 'zl_admin_rt';
  var IDLE = 30 * 60000; // خمول نصف ساعة ينهي الجلسة
  var S = { tok: '', exp: 0, rt: '', uid: '', email: '' };
  // الجلسة في هذا التبويب فقط وتنتهي بإغلاقه. لا حفظ دائم: صفحات الموقع العام تشارك هذا النطاق.
  try { S.rt = sessionStorage.getItem(LS) || ''; localStorage.removeItem(LS); } catch (_) {}

  var ERR = {
    unauthorized: 'انتهت الجلسة، سجّل الدخول من جديد', forbidden: 'ليست لديك صلاحية', not_found: 'غير موجود', rate_limited: 'طلبات كثيرة، انتظر قليلاً',
    too_large: 'الحجم كبير', exists: 'موجود من قبل', EMAIL_NOT_FOUND: 'البريد أو كلمة السر غير صحيحة', INVALID_PASSWORD: 'البريد أو كلمة السر غير صحيحة',
    INVALID_LOGIN_CREDENTIALS: 'البريد أو كلمة السر غير صحيحة', USER_DISABLED: 'الحساب موقوف', TOO_MANY_ATTEMPTS_TRY_LATER: 'محاولات كثيرة، انتظر قليلاً',
    not_admin: 'هذا الحساب ليس من الإدارة',
    bad_request: 'الطلب غير مقبول', EMAIL_EXISTS: 'البريد مسجّل من قبل', WEAK_PASSWORD: 'كلمة السر ضعيفة',
  };
  function errText(e) { var c = String((e && e.message) || e || ''); return ERR[c.split(' ')[0]] || 'تعذّر تنفيذ الطلب (' + c.slice(0, 60) + ')'; }

  // ───── أدوات DOM ─────
  function h(tag, attrs) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') e.className = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else if (k === 'value') e.value = v;
      else if (k === 'checked') e.checked = !!v;
      else e.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) return c.forEach(function (x) { add(e, x); });
    e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  function safeUrl(u) { return typeof u === 'string' && /^https:\/\//.test(u) ? u : ''; }
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function ms(v) { return v && typeof v === 'object' && typeof v._t === 'number' ? v._t : (typeof v === 'number' ? v : 0); }
  function date(v) {
    var t = ms(v);
    if (!t) return '';
    return new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Riyadh' }).format(new Date(t));
  }

  // ───── المصادقة ─────
  function claimsOf(t) {
    try { return JSON.parse(decodeURIComponent(escape(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))))); } catch (_) { return {}; }
  }
  function setSession(idToken, refresh, expiresIn) {
    var c = claimsOf(idToken);
    if (c.role !== 'admin') { signOut(); throw new Error('not_admin'); }
    S.tok = idToken; S.exp = Date.now() + Number(expiresIn || 3600) * 1000; S.rt = refresh || S.rt;
    S.uid = c.user_id || c.sub || ''; S.email = c.email || '';
    try { sessionStorage.setItem(LS, S.rt); } catch (_) {}
  }
  function signIn(email, pw) {
    return fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim(), password: pw, returnSecureToken: true }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j.error) throw new Error(j.error.message); setSession(j.idToken, j.refreshToken, j.expiresIn); });
  }
  function token() {
    if (S.tok && Date.now() < S.exp - 60000) return Promise.resolve(S.tok);
    if (!S.rt) return Promise.reject(new Error('unauthorized'));
    return fetch('https://securetoken.googleapis.com/v1/token?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(S.rt) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j.error) { signOut(); throw new Error('unauthorized'); } setSession(j.id_token, j.refresh_token, j.expires_in); return S.tok; });
  }
  function signOut() {
    S.tok = ''; S.rt = ''; S.uid = '';
    try { sessionStorage.removeItem(LS); } catch (_) {}
    cache = {};
  }

  // ───── واجهة السيرفر ─────
  function call(path, body) {
    if (root.ADMIN_DEMO) return root.ADMIN_DEMO(path, body);
    return token().then(function (t) {
      var init = { headers: { Authorization: 'Bearer ' + t } };
      if (body !== undefined) { init.method = 'POST'; init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(body); }
      return fetch(API + path, init);
    }).then(function (r) {
      return r.text().then(function (txt) {
        var j = null; try { j = JSON.parse(txt); } catch (_) {}
        if (!r.ok) throw new Error((j && j.error) || 'http_' + r.status);
        return j;
      });
    });
  }

  function put(path, body) {
    if (root.ADMIN_DEMO) return root.ADMIN_DEMO(path, body);
    return token().then(function (t) { return fetch(API + path, { method: 'PUT', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'http_' + r.status); return j; }); });
  }
  // حساب موظف جديد : تسجيل منفصل لا يمس جلسة المشرف
  function createAccount(email, pw) {
    return fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, password: pw, returnSecureToken: false }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (j.error) throw new Error(j.error.message); return j.localId; });
  }

  var PRIVATE = /^https:\/\/up\.azyz\.site\/p\/[a-f0-9]{32}$/;
  function privateImage(url) {
    return token().then(function (t) { return fetch(url, { headers: { Authorization: 'Bearer ' + t } }); })
      .then(function (r) { if (!r.ok) throw new Error('not_found'); return r.blob(); })
      .then(function (b) { return URL.createObjectURL(b); });
  }

  // المجموعات المحمّلة تبقى في الذاكرة حتى التحديث أو الكتابة
  var cache = {};
  var ADMIN_FEED = ['users', 'devices', 'claims', 'submissions', 'business_edits', 'support_requests', 'review_reports', 'error_logs', 'audit_log', 'trash', 'banned_users', 'figure_requests', 'figure_removals', 'quick_replies', 'stories', 'story_reports', 'staff', 'wa_outreach', 'popup_responses'];
  function load(coll, fresh) {
    if (!fresh && cache[coll]) return cache[coll];
    var path = ADMIN_FEED.indexOf(coll) >= 0 ? '/api/v1/admin/' + coll : '/data-admin/' + coll;
    cache[coll] = call(path).then(function (j) {
      var docs = (j && j.docs) || {};
      return Object.keys(docs).map(function (id) { return Object.assign({}, docs[id], { id: id }); });
    });
    cache[coll].catch(function () { delete cache[coll]; });
    return cache[coll];
  }
  function write(coll, id, action, data) {
    var body = { coll: coll, id: id, action: action };
    if (data) body.data = data;
    return call('/api/v1/content', body).then(function () { delete cache[coll.split('__')[0]]; delete cache.trash; });
  }
  function newId() {
    var a = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    var b = new Uint8Array(20); (root.crypto || {}).getRandomValues(b);
    return Array.prototype.map.call(b, function (x) { return a[x % a.length]; }).join('');
  }
  var NOW = { $now: true };
  function audit(action) { write('audit_log', newId(), 'create', { at: NOW, actor: 'المشرف', action: action + ' (من الموقع)', uid: S.uid }).catch(function () {}); }

  var toastTimer;
  function toast(text, bad) {
    var old = document.querySelector('.toast'); if (old) old.remove();
    var t = h('div', { class: 'toast' + (bad ? ' bad' : ''), role: 'status' }, text);
    document.body.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.remove(); }, bad ? 5000 : 2600);
  }

  var last = Date.now();
  if (root.document) {
    ['click', 'keydown', 'input', 'scroll'].forEach(function (e) { document.addEventListener(e, function () { last = Date.now(); }, true); });
    setInterval(function () { if (S.rt && Date.now() - last > IDLE) { signOut(); location.reload(); } }, 60000);
  }

  var api = { put: put, createAccount: createAccount, ERR: ERR, PRIVATE: PRIVATE, privateImage: privateImage, reset: function () { cache = {}; }, h: h, add: add, ar: ar, ms: ms, date: date, safeUrl: safeUrl, errText: errText, S: S, signIn: signIn, signOut: signOut, token: token, call: call, load: load, write: write, newId: newId, NOW: NOW, audit: audit, toast: toast };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ZA = api;
})(typeof window !== 'undefined' ? window : this);
