// المراجعات الإضافية، الإعدادات، المتابعة، الموظفون، حملة أصحاب المحلات، ومستكشف البيانات.
(function () {
  'use strict';
  var Z = window.ZA, U = window.ZAUI, K = window.ZAKit, h = Z.h, ar = Z.ar, date = Z.date, NOW = Z.NOW;
  function page(key, title, group, icon, render) { window.ZAPanel({ key: key, title: title, group: group, icon: icon, render: render }); }
  var I = {
    stories: '<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M10 9l5 3-5 3z"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2 2M16.400 16.400l2 2M5.600 18.400l2-2M16.400 7.600l2-2"/>',
    chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8"/>',
    send: '<path d="M4 12l16-8-6 16-3-7z"/>',
    data: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/>',
  };
  function write(btn, coll, id, action, data, done, log) { U.run(btn, function () { return Z.write(coll, id, action, data); }, done, log); }

  // ───── قصص الناس وبلاغاتها ─────
  var STORY = { visible: 'ظاهر', pending: 'ينتظر', hidden: 'مخفي' };
  page('stories', 'ستوري الزلفي', 'الوارد', I.stories, function () {
    return Promise.all([Z.load('stories'), Z.load('story_reports')]).then(function (r) {
      var reports = {}; r[1].forEach(function (x) { (reports[x.storyId] = reports[x.storyId] || []).push(x); });
      var rows = r[0].slice().sort(function (a, b) { return Z.ms(b.at) - Z.ms(a.at); });
      return U.table(rows, [['الكاتب', function (x) { return x.authorName || x.author; }], ['الوصف', function (x) { return x.caption || x.text; }], ['البلاغات', function (x) { var n = (reports[x.id] || []).length || x.reports; return n ? ar(n) : ''; }], ['الحالة', function (x) { return STORY[x.status || 'visible']; }], ['التاريخ', function (x) { return date(x.at); }]],
        { search: ['authorName', 'caption', 'text'], filter: { all: 'الكل', options: [['review', 'يحتاج مراجعة'], ['hidden', 'المخفي']], match: function (x, v) { return v === 'review' ? x.status === 'pending' || !!(reports[x.id] || []).length || x.reports > 0 : x.status === 'hidden'; } }, open: function (s) {
          var video = Z.safeUrl(s.video || s.videoUrl || s.url), img = Z.safeUrl(s.image || s.thumb || s.poster);
          U.drawer(s.authorName || 'قصة', h('div', null, video ? h('video', { src: video, controls: true, class: 'clip' }) : null, img ? U.shots([img]) : null,
            video ? h('p', null, h('a', { href: video, target: '_blank', rel: 'noopener' }, 'فتح المقطع')) : null,
            U.details(s, ['authorUid', 'video', 'videoUrl', 'url', 'image', 'thumb', 'poster']),
            (reports[s.id] || []).map(function (x) { return h('p', { class: 'err' }, 'بلاغ : ' + (x.reason || x.text || '')); }),
            h('div', { class: 'actions' },
              U.act('إظهار', '', function (b) { write(b, 'stories', s.id, 'update', { status: 'visible', reports: 0 }, 'ظهر', 'إظهار قصة'); }),
              U.act('إخفاء', 'o', function (b) { write(b, 'stories', s.id, 'update', { status: 'hidden' }, 'انخفى', 'إخفاء قصة'); }),
              U.act('حذف', 'd', function (b) { if (confirm('تحذف القصة ؟')) write(b, 'stories', s.id, 'delete', null, 'انحذفت', 'حذف قصة'); }))));
        } });
    });
  });

  // ───── طلبات الشخصيات والإزالة والتعليقات ─────
  page('figreq', 'طلبات الشخصيات', 'الوارد', I.person, function () {
    return Z.load('figure_requests').then(function (rows) {
      rows = rows.slice().sort(function (a, b) { return Z.ms(b.at) - Z.ms(a.at); });
      return U.table(rows, [['الاسم', function (x) { return x.name; }], ['مقدم الطلب', function (x) { return x.authorName; }], ['صلته', function (x) { return x.relation; }], ['الحالة', function (x) { return U.st(x.status || 'pending'); }]], { search: ['name', 'authorName'], open: function (q) {
        var f = K.form([['name', 'الاسم'], ['title', 'التصنيف'], ['bio', 'السيرة', 'area'], ['born', 'سنة الميلاد', 'num'], ['died', 'سنة الوفاة', 'num']], q), reason = h('input', { placeholder: 'سبب الرفض' });
        U.drawer(q.name, h('div', null, h('p', { class: 'muted' }, 'مقدم الطلب : ' + (q.authorName || '') + ' (' + (q.relation || '') + ')'), f.el, h('label', null, 'سبب الرفض (عند الرفض فقط)'), reason, h('div', { class: 'actions' },
          q.status !== 'published' ? U.act('اعتماد ونشر', '', function (b) {
            var fig = { name: f.get('name'), title: f.get('title'), bio: f.get('bio'), summary: String(f.get('bio')).slice(0, 160), born: f.get('born') || 0, died: f.get('died') || 0, deceased: !!f.get('died'), tokens: f.get('name').split(/\s+/).filter(Boolean), removalRequests: 0, status: 'published', at: NOW };
            if (q.photo) fig.photo = q.photo;
            U.run(b, function () { return Z.write('figures', q.id, 'create', fig).then(function () { return Z.write('figure_requests', q.id, 'update', { status: 'published' }); }); }, 'انتشرت', 'اعتماد شخصية «' + fig.name + '»');
          }) : null,
          U.act('رفض', 'o', function (b) { if (!reason.value.trim()) return Z.toast('اكتب سبب الرفض', true); write(b, 'figure_requests', q.id, 'update', { status: 'rejected', rejectReason: reason.value.trim() }, 'انرفض', 'رفض طلب شخصية «' + q.name + '»'); }),
          U.act('حذف', 'd', function (b) { if (confirm('تحذف الطلب ؟')) write(b, 'figure_requests', q.id, 'delete', null, 'انحذف', 'حذف طلب شخصية'); }))));
      } });
    });
  });
  page('figdel', 'طلبات إزالة شخصية', 'الوارد', I.person, function () {
    return Z.load('figure_removals').then(function (rows) {
      return U.table(rows.slice().sort(function (a, b) { return Z.ms(b.at) - Z.ms(a.at); }), [['الشخصية', function (x) { return x.figureName; }], ['السبب', function (x) { return x.reason; }], ['التواصل', function (x) { return x.contact; }], ['الحالة', function (x) { return x.status === 'new' ? 'جديد' : 'تم'; }]], { search: ['figureName', 'reason'], open: function (q) {
        U.drawer(q.figureName, h('div', null, U.details(q, ['authorUid', 'figureId']), h('div', { class: 'actions' },
          U.act('إخفاء الشخصية', 'd', function (b) { if (confirm('تخفي «' + q.figureName + '» ؟')) U.run(b, function () { return Z.write('figures', q.figureId, 'update', { status: 'rejected' }).then(function () { return Z.write('figure_removals', q.id, 'update', { status: 'done' }); }); }, 'انخفت', 'إخفاء شخصية بطلب إزالة'); }),
          U.act('إغلاق الطلب', 'o', function (b) { write(b, 'figure_removals', q.id, 'update', { status: 'done' }, 'تم', 'إغلاق طلب إزالة'); }),
          q.contact ? U.waLink(q.contact) : null)));
      } });
    });
  });
  page('figcom', 'تعليقات الشخصيات', 'الوارد', I.person, function () {
    return Z.load('figure_comments').then(function (rows) {
      return U.table(rows.slice().sort(function (a, b) { return Z.ms(b.at) - Z.ms(a.at); }), [['الكاتب', function (x) { return x.author || x.authorName; }], ['التعليق', function (x) { return x.text; }], ['التاريخ', function (x) { return date(x.at); }]], { search: ['text', 'author'], open: function (c) {
        U.drawer('تعليق', h('div', null, U.details(c, ['uid', 'authorUid']), h('div', { class: 'actions' }, U.act('حذف', 'd', function (b) { if (confirm('تحذف التعليق ؟')) write(b, 'figure_comments', c.id, 'delete', null, 'انحذف', 'حذف تعليق'); }))));
      } });
    });
  });

  // ───── الإعدادات ─────
  function serverCard(title, path, fields, shape, unshape) {
    var box = h('div', { class: 'card narrow' }, h('h2', { class: 'sec' }, title), h('p', { class: 'muted' }, 'جاري التحميل'));
    Z.call(path).then(function (j) {
      var f = K.form(fields, shape ? shape(j || {}) : j);
      box.textContent = '';
      Z.add(box, h('h2', { class: 'sec' }, title)); Z.add(box, f.el);
      Z.add(box, h('div', { class: 'actions' }, U.act('حفظ', '', function (b) {
        var v = {}; fields.forEach(function (x) { v[x[0]] = f.get(x[0]); });
        if (!confirm('تحفظ «' + title + '» ؟ يوصل للمستخدمين مباشرة')) return;
        U.run(b, function () { return Z.put(path.split('?')[0], unshape ? unshape(v) : v); }, 'انحفظ', 'تعديل ' + title);
      })));
    }).catch(function (e) { box.textContent = title + ' : ' + Z.errText(e); });
    return box;
  }
  function configCard(title, id, fields, note) {
    var box = h('div', { class: 'card narrow' });
    K.config(id).then(function (c) {
      var f = K.form(fields, c);
      Z.add(box, [h('h2', { class: 'sec' }, title), note ? h('p', { class: 'muted' }, note) : null, f.el, h('div', { class: 'actions' }, U.act('حفظ', '', function (b) { var v = {}; fields.forEach(function (x) { v[x[0]] = f.get(x[0]); }); K.saveConfig(b, id, v, 'تعديل ' + title); }))]);
    });
    return box;
  }
  var SHOW = [['landmarks', 'المعالم'], ['figures', 'الشخصيات'], ['questions', 'الأسئلة'], ['businesses', 'المحلات'], ['ads', 'الحراج']];
  var AUTO = [['questions', 'الأسئلة'], ['ads', 'إعلانات الحراج'], ['submissions', 'المساهمات'], ['couriers', 'المناديب']];
  function listCard(title, id, key, options, note) {
    var box = h('div', { class: 'card narrow' });
    K.config(id).then(function (c) {
      var on = c[key] || [], boxes = options.map(function (o) { return [o[0], h('input', { type: 'checkbox', checked: on.indexOf(o[0]) >= 0 }), o[1]]; });
      Z.add(box, [h('h2', { class: 'sec' }, title), h('p', { class: 'muted' }, note), boxes.map(function (x) { return h('label', { class: 'check' }, x[1], x[2]); }), h('div', { class: 'actions' }, U.act('حفظ', '', function (b) { var d = {}; d[key] = boxes.filter(function (x) { return x[1].checked; }).map(function (x) { return x[0]; }); K.saveConfig(b, id, d, 'تعديل ' + title); }))]);
    });
    return box;
  }
  page('settings', 'إعدادات التطبيق', 'النظام', I.gear, function () {
    var ver = [['title', 'عنوان الرسالة'], ['message', 'نص الرسالة', 'area'], ['iosOn', 'إجبار تحديث الآيفون', 'bool'], ['iosBuild', 'أقل رقم بناء للآيفون', 'num'], ['iosUrl', 'رابط متجر أبل', 'ltr'], ['andOn', 'إجبار تحديث الأندرويد', 'bool'], ['andBuild', 'أقل رقم بناء للأندرويد', 'num'], ['andUrl', 'رابط قوقل بلاي', 'ltr']];
    return Promise.resolve(h('div', null,
      h('p', { class: 'err' }, 'التحديث الإجباري يقفل التطبيق على من بناؤه أقل من الرقم. تأكد أن النسخة الجديدة منشورة في المتجر قبل تفعيله.'),
      serverCard('التحديث الإجباري', '/app-version?full=1', ver,
        function (j) { var i = j.ios || {}, a = j.android || {}; return { title: j.title, message: j.message, iosOn: i.enabled, iosBuild: i.minBuild, iosUrl: i.url, andOn: a.enabled, andBuild: a.minBuild, andUrl: a.url }; },
        function (v) { return { title: v.title, message: v.message, ios: { enabled: v.iosOn, minBuild: v.iosBuild || 0, url: v.iosUrl }, android: { enabled: v.andOn, minBuild: v.andBuild || 0, url: v.andUrl } }; }),
      serverCard('طلب تفعيل الإشعارات', '/notif-prompt', [['enabled', 'مفعّل', 'bool'], ['title', 'العنوان'], ['message', 'النص', 'area'], ['everyDays', 'يتكرر كل (أيام)', 'num']]),
      serverCard('طلب تقييم التطبيق', '/rate-prompt', [['enabled', 'مفعّل', 'bool'], ['title', 'العنوان'], ['message', 'النص', 'area']]),
      listCard('سياسة الاعتماد', 'moderation', 'auto', AUTO, 'المعلّم ينشر مباشرة بلا مراجعة.'),
      listCard('عدادات المشاهدة', 'view_counts', 'show', SHOW, 'المعلّم يظهر عدد مشاهداته للناس.'),
      configCard('المكافآت والبطاقات', 'features', [['loyalty', 'برنامج الولاء مفعّل', 'bool']]),
      configCard('الحساب الرسمي', 'official', [['name', 'الاسم'], ['avatar', 'الصورة', 'img', 'official']])));
  });

  // ───── المتصلون ورحلة العميل ─────
  function kpi(label, v) { return h('a', { href: location.hash }, h('b', null, v == null ? '' : ar(v)), h('span', { class: 'l' }, label)); }
  page('online', 'المتصلون الآن', 'النظام', I.chart, function () {
    return Z.call('/presence').then(function (j) {
      var v = j.visitors || {};
      return h('div', null, h('div', { class: 'stats' }, kpi('متصل الآن', j.count), kpi('مسجّلين', j.users), kpi('زوار', j.guests), Object.keys(v).filter(function (k) { return typeof v[k] === 'number'; }).map(function (k) { return kpi({ today: 'زوار اليوم', week: 'زوار الأسبوع', month: 'زوار الشهر', total: 'كل الزوار' }[k] || k, v[k]); })),
        U.table((j.online || []).map(function (x) { return Object.assign({ id: x.device || x.h }, x); }), [['الحساب', function (x) { return x.name || x.email || (x.uid ? 'مسجّل' : 'زائر'); }], ['الجهاز', function (x) { return x.platform || x.p; }], ['الإصدار', function (x) { return x.version || x.v; }], ['الصفحة', function (x) { return x.page || x.path; }], ['آخر ظهور', function (x) { return date(x.lastSeen); }]], { search: ['name', 'email', 'page'], open: function (x) { U.drawer('متصل', U.details(x, ['device'])); } }));
    });
  });
  page('journey', 'رحلات العملاء', 'النظام', I.chart, function () {
    return Promise.all([Z.call('/events?summary=1&days=14'), Z.load('users').catch(function () { return []; })]).then(function (r) {
      var names = {}; r[1].forEach(function (u) { names[u.id] = u.name || u.displayName || u.email; });
      var rows = (r[0].rows || []).map(function (x) { return Object.assign({ id: x.h, who: names[x.uid] || (x.uid ? 'حساب' : 'زائر ' + String(x.h).slice(0, 4)) }, x); });
      return U.table(rows, [['من', function (x) { return x.who; }], ['الصفحات', function (x) { return ar(x.pages); }], ['الجلسات', function (x) { return ar(x.sessions); }], ['آخر نشاط', function (x) { return date(x.last); }]], { search: ['who'], open: function (x) {
        var list = h('div', { class: 'thread' }, h('p', null, 'جاري التحميل'));
        U.drawer(x.who, list);
        Z.call('/events?days=14&' + (x.uid ? 'uid=' + encodeURIComponent(x.uid) : 'device=' + encodeURIComponent(x.h))).then(function (j) {
          list.textContent = '';
          (j.events || j.rows || []).slice(-300).forEach(function (e) { list.appendChild(h('p', null, h('b', null, date(e.t)), (e.k === 'view' ? 'فتح ' : (e.k || '') + ' ') + (e.n || e.path || e.p2 || ''))); });
        }).catch(function (e) { list.textContent = Z.errText(e); });
      } });
    });
  });

  // ───── إشعار لأشخاص محددين ─────
  page('targeted', 'إشعار لأشخاص', 'التواصل', I.send, function () {
    return Promise.all([Z.load('users'), Z.load('devices')]).then(function (r) {
      var withToken = {}; r[1].forEach(function (d) { if (d.tokens && d.tokens.length) withToken[d.id] = true; });
      var people = r[0].map(function (u) { return { id: u.id, name: u.name || u.displayName || u.email || u.phone || u.id, email: u.email, phone: u.phone }; });
      var picked = {}, count = h('p', { class: 'muted' }, 'ما اخترت أحد'), title = h('input', { maxlength: '80' }), body = h('textarea', { maxlength: '400' }), urgent = h('input', { type: 'checkbox' }), search = h('input', { type: 'search', placeholder: 'بحث بالاسم أو الإيميل أو الجوال' }), list = h('div', { class: 'picks' });
      function draw() {
        var q = search.value.trim().toLowerCase();
        list.textContent = '';
        people.filter(function (p) { return !q || (p.name + ' ' + (p.email || '') + ' ' + (p.phone || '')).toLowerCase().indexOf(q) >= 0; }).slice(0, 60).forEach(function (p) {
          var box = h('input', { type: 'checkbox', checked: !!picked[p.id] });
          box.addEventListener('change', function () { if (box.checked) picked[p.id] = true; else delete picked[p.id]; count.textContent = 'المختارين : ' + ar(Object.keys(picked).length); });
          list.appendChild(h('label', { class: 'check' }, box, p.name));
        });
      }
      search.addEventListener('input', draw); draw();
      return h('div', { class: 'card' }, h('label', null, 'العنوان'), title, h('label', null, 'النص'), body, h('label', { class: 'check' }, urgent, 'عاجل'), search, count, list, h('div', { class: 'actions' }, U.act('إرسال', '', function (b) {
        var ids = Object.keys(picked);
        if (!title.value.trim() || !body.value.trim() || !ids.length) return Z.toast('اكتب العنوان والنص واختر شخص', true);
        if (ids.length > 200) return Z.toast('إلى ٢٠٠ شخص في المرة', true);
        if (!confirm('يوصل الإشعار إلى ' + ar(ids.length) + ' شخص، متأكد ؟')) return;
        write(b, 'push_targeted', Z.newId(), 'create', { title: title.value.trim(), body: body.value.trim(), targets: ids.map(function (id) { return { uid: id }; }), urgent: urgent.checked, status: 'queued', by: Z.S.uid, at: NOW }, 'انرسل', 'إشعار لأشخاص محددين');
      })));
    });
  });

  // ───── الموظفون ─────
  var PERMS = [['figures', 'إضافة الشخصيات وتعديلها'], ['submissions', 'مراجعة طلبات الشخصيات والإزالة'], ['comments', 'إدارة التعليقات'], ['businesses', 'المحلات'], ['ads', 'إعلانات الحراج'], ['questions', 'الأسئلة'], ['couriers', 'المناديب'], ['info', 'المساهمات والمعلومات'], ['stories', 'ستوري الزلفي والتعليقات']];
  function staffForm(m) {
    var name = h('input', { value: (m && m.name) || '' }), email = h('input', { type: 'email', dir: 'ltr', value: (m && m.email) || '' }), pass = h('input', { type: 'password', dir: 'ltr', autocomplete: 'new-password' });
    var boxes = PERMS.map(function (p) { return [p[0], h('input', { type: 'checkbox', checked: !!m && (m.perms || []).indexOf(p[0]) >= 0 }), p[1]]; });
    function perms() { return boxes.filter(function (x) { return x[1].checked; }).map(function (x) { return x[0]; }); }
    U.drawer(m ? m.name : 'حساب موظف جديد', h('div', null,
      m ? h('p', null, m.email) : [h('label', null, 'الاسم'), name, h('label', null, 'البريد'), email, h('label', null, 'كلمة سر مؤقتة (٨ خانات أو أكثر)'), pass],
      h('h3', null, 'الصلاحيات'), boxes.map(function (x) { return h('label', { class: 'check' }, x[1], x[2]); }),
      h('div', { class: 'actions' },
        U.act('حفظ', '', function (b) {
          if (m) return write(b, 'staff', m.id, 'update', { perms: perms() }, 'انحفظ', 'صلاحيات «' + m.name + '»');
          if (!name.value.trim() || email.value.indexOf('@') < 1 || pass.value.length < 8) return Z.toast('أكمل الاسم والبريد وكلمة السر', true);
          U.run(b, function () { return Z.createAccount(email.value.trim(), pass.value).then(function (uid) { return Z.write('staff', uid, 'upsert', { name: name.value.trim(), email: email.value.trim().toLowerCase(), perms: perms(), active: true, at: NOW }); }); }, 'انضاف', 'حساب موظف «' + name.value.trim() + '»');
        }),
        m ? U.act(m.active === false ? 'تفعيل' : 'إيقاف', 'o', function (b) { write(b, 'staff', m.id, 'update', { active: m.active === false }, 'انحفظ', (m.active === false ? 'تفعيل «' : 'إيقاف «') + m.name + '»'); }) : null)));
  }
  page('staff', 'الموظفون', 'النظام', I.person, function () {
    return Z.load('staff').then(function (rows) {
      return h('div', null, h('div', { class: 'actions' }, U.act('موظف جديد', '', function () { staffForm(null); })), U.table(rows, [['الاسم', function (x) { return x.name; }], ['البريد', function (x) { return x.email; }], ['الحالة', function (x) { return x.active === false ? 'موقوف' : 'نشط'; }]], { search: ['name', 'email'], open: staffForm }));
    });
  });

  // ───── حملة أصحاب المحلات ─────
  var OUT = { pending: 'ما انرسل', sent: 'انرسل', failed: 'فشل', no_whatsapp: 'ما عنده واتساب' };
  function open(path) { return 'https://zulfi.azyz.site/open/?to=' + encodeURIComponent(path); }
  function message(shops) {
    var many = shops.length > 1, link = function (s) { return open((s.claimed ? '/business/' : '/claim/') + s.id); };
    return 'السلام عليكم ورحمة الله وبركاته 🌹\n\nحيّاكم الله ' + (many ? 'يا أصحاب ' : 'يا صاحب ') + shops.map(function (s) { return '«' + s.name + '»'; }).join('، ') + ' 👋\n\n' + (many ? 'محلاتكم صارت' : 'محلكم صار') + ' في «دليل الزلفي»، تطبيق أهل الزلفي للمحلات والخدمات.\n\n📌 ' + (many ? 'استلموا محلاتكم من هنا' : 'استلموا محلكم من هنا') + ':\n' + shops.map(link).join('\n') + '\n\nبعد الاستلام تشوفون إحصاءات الزيارات، وتنشرون عروضكم، وتردون على التقييمات.\n\n📥 حمّلوا التطبيق:\nhttps://zulfi.azyz.site/download/\n\n💬 للدعم:\nhttps://wa.me/966571561361';
  }
  page('outreach', 'حملة المحلات', 'التواصل', I.send, function () {
    return Z.load('wa_outreach').then(function (rows) {
      rows = rows.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
      function names(x) { return (x.shops || []).map(function (s) { return s.name; }).join('، '); }
      return h('div', null, h('p', { class: 'muted' }, 'انرسل ' + ar(rows.filter(function (x) { return x.status === 'sent'; }).length) + ' من ' + ar(rows.length)),
        U.table(rows, [['المحل', names], ['الرقم', function (x) { return x.phone || x.id; }], ['الحالة', function (x) { return OUT[x.status || 'pending']; }]], { search: ['phone', 'id'], filter: { all: 'الكل', options: Object.keys(OUT).map(function (k) { return [k, OUT[k]]; }), match: function (x, v) { return (x.status || 'pending') === v; } }, open: function (x) {
          var text = h('textarea', { rows: 12, value: message(x.shops || []) });
          function mark(st) { return function (b) { write(b, 'wa_outreach', x.id, 'update', { status: st, sentAt: st === 'sent' ? NOW : { $del: true } }, 'انحفظ', 'حملة المحلات ' + x.id + ': ' + st); }; }
          U.drawer(names(x), h('div', null, text, h('div', { class: 'actions' },
            U.act('افتح واتساب بالرسالة', '', function () { window.open('https://wa.me/' + String(x.phone || x.id).replace(/\D/g, '').replace(/^05/, '9665') + '?text=' + encodeURIComponent(text.value), '_blank', 'noopener'); }),
            U.act('علّمها مرسلة', 'o', mark('sent')), U.act('ما عنده واتساب', 'o', mark('no_whatsapp')), U.act('رجّعها', 'o', mark('pending')))));
        } }));
    });
  });

  // ───── مستكشف البيانات ─────
  var COLLS = ['businesses', 'landmarks', 'figures', 'events', 'matches', 'associations', 'sections', 'banners', 'popups', 'memories', 'story_groups', 'announcements', 'app_config', 'questions', 'ads', 'couriers', 'figure_comments', 'contributors', 'users', 'devices', 'claims', 'submissions', 'business_edits', 'support_requests', 'review_reports', 'error_logs', 'audit_log', 'staff', 'banned_users', 'stories', 'quick_replies', 'qurra_profile', 'qurra_readers', 'qurra_recitations', 'qurra_programs', 'qurra_news', 'qurra_alerts'];
  page('data', 'مستكشف البيانات', 'النظام', I.data, function () {
    var out = h('div'), pick = h('select', null, h('option', { value: '' }, 'اختر مجموعة'), COLLS.map(function (c) { return h('option', { value: c }, c); }));
    function edit(coll, r) {
      var copy = Object.assign({}, r || {}); delete copy.id;
      var id = h('input', { dir: 'ltr', value: r ? r.id : Z.newId() }), json = h('textarea', { dir: 'ltr', rows: 18, value: JSON.stringify(copy, null, 2) });
      if (r) id.readOnly = true;
      U.drawer(coll, h('div', null, h('label', null, 'المعرّف'), id, h('label', null, 'المستند'), json, h('div', { class: 'actions' },
        U.act('حفظ', '', function (b) {
          var d; try { d = JSON.parse(json.value); } catch (_) { return Z.toast('صيغة JSON غير صحيحة', true); }
          if (r) Object.keys(copy).forEach(function (k) { if (!(k in d)) d[k] = { $del: true }; });
          if (!confirm('تحفظ المستند مباشرة على قاعدة البيانات ؟')) return;
          write(b, coll, id.value.trim(), r ? 'update' : 'create', d, 'انحفظ', 'مستكشف البيانات : ' + coll + '/' + id.value.trim());
        }),
        r ? U.act('حذف', 'd', function (b) { if (confirm('تحذف المستند ' + r.id + ' ؟')) write(b, coll, r.id, 'delete', null, 'انحذف', 'حذف ' + coll + '/' + r.id); }) : null)));
    }
    pick.addEventListener('change', function () {
      var coll = pick.value; out.textContent = '';
      if (!coll) return;
      Z.load(coll, true).then(function (rows) {
        var list = rows.map(function (r) { return Object.assign({}, r, { q: JSON.stringify(r).slice(0, 2000) }); });
        out.appendChild(h('div', { class: 'actions' }, U.act('مستند جديد', 'o', function () { edit(coll, null); })));
        out.appendChild(U.table(list, [['المعرّف', function (r) { return r.id; }], ['المحتوى', function (r) { return String(r.name || r.title || r.text || r.q).slice(0, 90); }]], { search: ['q', 'id'], open: function (r) { var c = Object.assign({}, r); delete c.q; edit(coll, c); } }));
      }).catch(function (e) { out.textContent = Z.errText(e); });
    });
    return Promise.resolve(h('div', null, h('div', { class: 'tools' }, pick), out));
  });
})();
