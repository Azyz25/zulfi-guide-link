// قراء الزلفي : صفحة القسم والقراء والتلاوات والبرامج والأخبار والتنبيهات والفريق.
(function () {
  'use strict';
  var Z = window.ZA, U = window.ZAUI, K = window.ZAKit, h = Z.h, NOW = Z.NOW;
  var ICON = '<path d="M5 5a3 3 0 0 1 3-2h11v16H8a3 3 0 0 0-3 2z"/><path d="M9 8h6M9 12h4"/>';
  function page(key, title, render) { window.ZAPanel({ key: key, title: title, group: 'قراء الزلفي', icon: ICON, render: render }); }
  window.ZAGroup('قراء الزلفي');
  function section(key, title, one, fields, extra) { page(key, title, K.section(Object.assign({ coll: key, title: title, one: one, fields: fields, cols: [['الاسم', function (r) { return r.name || r.title; }]] }, extra || {})).render); }

  page('qurra', 'صفحة القسم', function () {
    return Z.load('qurra_profile').then(function (rows) {
      var r = rows[0];
      var f = K.form([['name', 'الاسم'], ['about', 'نبذة', 'area'], ['goals', 'الأهداف', 'area'], ['logo', 'الشعار', 'img', 'official'], ['cover', 'الغلاف', 'img', 'banner'], ['phone', 'الهاتف', 'ltr'], ['whatsapp', 'واتساب', 'ltr'], ['website', 'الموقع', 'ltr'], ['social', 'حساب التواصل', 'ltr'], ['youtube', 'يوتيوب', 'ltr'], ['x', 'إكس', 'ltr'], ['snapchat', 'سناب', 'ltr']], r);
      return h('div', { class: 'card' }, f.el, h('div', { class: 'actions' }, U.act('حفظ', '', function (b) {
        var d = f.data();
        if (!Object.keys(d).length) return Z.toast('ما تغيّر شيء');
        U.run(b, function () { return Z.write('qurra_profile', r ? r.id : 'main', r ? 'update' : 'create', d); }, 'انحفظ', 'تعديل صفحة قراء الزلفي');
      })));
    });
  });
  var order = ['order', 'الترتيب', 'num'];
  section('qurra_readers', 'القراء', 'قارئ', [['name', 'الاسم'], ['bio', 'نبذة', 'area'], ['photo', 'الصورة', 'img', 'figure'], order]);
  page('qurra_recitations', 'التلاوات', function () {
    return Z.load('qurra_readers').then(function (readers) {
      var list = readers.map(function (r) { return [r.id, r.name]; });
      return K.section({ coll: 'qurra_recitations', title: 'التلاوات', one: 'تلاوة', fields: [['title', 'العنوان'], ['readerId', 'القارئ', 'sel', list.length ? list : [['', 'أضف قارئاً أولاً']]], ['surah', 'السورة'], ['url', 'رابط التلاوة', 'ltr'], ['kind', 'نوع الرابط', 'sel', [['link', 'رابط خارجي'], ['file', 'ملف مرفوع']]], ['image', 'الصورة', 'img', 'banner'], order],
        cols: [['العنوان', function (r) { return r.title; }], ['السورة', function (r) { return r.surah; }]], before: function (d, r) { if (!r) d.at = NOW; } }).render();
    });
  });
  section('qurra_programs', 'البرامج', 'برنامج', [['title', 'العنوان'], ['when', 'الموعد'], ['place', 'المكان'], ['about', 'التفاصيل', 'area'], ['contact', 'التواصل'], order]);
  section('qurra_news', 'الأخبار', 'خبر', [['title', 'العنوان'], ['text', 'النص', 'area'], ['image', 'الصورة', 'img', 'banner']], { before: function (d, r) { if (!r) d.at = NOW; } });
  section('qurra_alerts', 'تنبيهات المتابعين', 'تنبيه', [['title', 'العنوان'], ['text', 'النص', 'area']], { before: function (d, r) { if (!r) d.at = NOW; } });

  var PERMS = [['profile', 'صفحة القسم'], ['readers', 'القراء'], ['recitations', 'التلاوات'], ['programs', 'البرامج'], ['news', 'الأخبار'], ['alerts', 'التنبيهات']];
  page('qurra_team', 'فريق القسم', function () {
    return Z.call('/api/v1/qurra/mine').then(function (j) {
      var team = j.team || {};
      var rows = Object.keys(team).map(function (k) { return Object.assign({ id: k }, team[k]); });
      function send(b, body, done) { U.run(b, function () { return Z.call('/api/v1/qurra/team', body); }, done, 'فريق قراء الزلفي'); }
      var email = h('input', { type: 'email', dir: 'ltr' }), role = h('select', null, h('option', { value: 'staff' }, 'موظف'), h('option', { value: 'manager' }, 'مدير'));
      var boxes = PERMS.map(function (p) { return [p[0], h('input', { type: 'checkbox', checked: true }), p[1]]; });
      return h('div', null, U.table(rows, [['العضو', function (m) { return m.name || m.email || m.id; }], ['الدور', function (m) { return m.role === 'manager' ? 'مدير' : 'موظف'; }], ['الحالة', function (m) { return m.active === false ? 'موقوف' : 'نشط'; }]], { open: function (m) {
        U.drawer(m.name || m.email || m.id, h('div', { class: 'actions' },
          U.act(m.active === false ? 'تفعيل' : 'إيقاف', 'o', function (b) { send(b, { uid: m.id, active: m.active === false }, 'انحفظ'); }),
          U.act('إزالة', 'd', function (b) { if (confirm('تزيل العضو ؟')) send(b, { uid: m.id, remove: true }, 'انزال'); })));
      } }), h('div', { class: 'card narrow' }, h('h3', null, 'إضافة عضو'), h('label', null, 'إيميل العضو'), email, h('label', null, 'الدور'), role, boxes.map(function (x) { return h('label', { class: 'check' }, x[1], x[2]); }),
        h('div', { class: 'actions' }, U.act('إضافة', '', function (b) {
          if (email.value.indexOf('@') < 1) return Z.toast('اكتب الإيميل', true);
          send(b, { email: email.value.trim(), role: role.value, perms: boxes.filter(function (x) { return x[1].checked; }).map(function (x) { return x[0]; }) }, 'انضاف');
        }))));
    });
  });
})();
