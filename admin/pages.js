// لوحة الإدارة على الويب : الصفحات.
(function () {
  'use strict';
  var Z = window.ZA, h = Z.h, ar = Z.ar, date = Z.date, NOW = Z.NOW;
  var $app = document.getElementById('app');
  var PAGE = 50;

  // أيقونات خطية ثابتة (لا تدخلها أي بيانات)
  var ICONS = {
    home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
    claims: '<path d="M4 10v10h16V10"/><path d="M3 9l2-5h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/>',
    edits: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
    submissions: '<path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="9"/>',
    support: '<path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z"/>',
    reports: '<path d="M6 21V4M6 5h11l-2.5 4L17 13H6"/>',
    businesses: '<path d="M4 10v10h16V10"/><path d="M3 9l2-5h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M9.500 20v-5h5v5"/>',
    landmarks: '<path d="M12 21c0-5 .5-8 0-11M12 10C10 7 6.5 7 4 9M12 10c2-3 5.5-3 8-1M12 10C11 6.5 8.5 4.5 6 4.5M12 10c1-3.5 3.5-5.5 6-5.5M7 21h10"/>',
    figures: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    events: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    matches: '<circle cx="12" cy="12" r="9"/><path d="M12 8l4 3-1.5 4.500h-5L8 11z"/>',
    questions: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M10 9.500a2 2 0 1 1 2.800 1.800c-.6.3-.8.7-.8 1.200M12 14.500v.1"/>',
    ads: '<path d="M3.5 12.5v-8h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.3"/>',
    couriers: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
    associations: '<circle cx="9" cy="9" r="3"/><circle cx="17" cy="10" r="2.5"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M15 15a5 5 0 0 1 6 4"/>',
    memories: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    banners: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M5 17l5-5 4 4 2-2 3 3"/>',
    notify: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/>',
    users: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    errors: '<path d="M12 4l9 16H3zM12 10v4M12 17v.1"/>',
    audit: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    devices: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    out: '<path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9"/>',
  };
  function icon(name) {
    var t = document.createElement('span');
    t.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || ICONS.home) + '</svg>';
    return t.firstChild;
  }

  var CATS = { food: 'مطاعم', cafe: 'مقاهي وحلويات', grocery: 'بقالات وأسواق', pharmacy: 'صيدليات', health: 'عيادات ومستوصفات', auto: 'خدمات سيارات', beauty: 'صحة وجمال', finance: 'بنوك وخدمات مالية', shopping: 'ملابس وتسوق', stay: 'إقامة وفنادق', services: 'خدمات عامة', family: 'أسر منتجة', camps: 'مخيمات' };
  var STATUS = { published: ['منشور', 'ok'], approved: ['معتمد', 'ok'], pending: ['ينتظر', 'warn'], codeSent: ['أُرسل الرمز', 'warn'], verified: ['أدخل الرمز', 'warn'], rejected: ['مرفوض', 'bad'], hidden: ['مخفي', 'bad'], visible: ['ظاهر', 'ok'] };
  var TOPIC = { verify: 'توثيق محل', report: 'بلاغ', question: 'استفسار', suggestion: 'اقتراح', note: 'ملاحظة', contribution: 'مساهمة', contact: 'تواصل من الإدارة' };
  var SUBTYPE = { info: 'معلومة عامة', memory: 'صورة أو ذكرى', figure: 'اقتراح شخصية', suggestion: 'اقتراح' };
  var FIELD = { name: 'الاسم', title: 'العنوان', body: 'النص', text: 'النص', description: 'الوصف', category: 'التصنيف', phone: 'الجوال', whatsapp: 'واتساب', website: 'الموقع الإلكتروني', address: 'العنوان', lat: 'خط العرض', lng: 'خط الطول', logo: 'الشعار', photos: 'الصور', hours: 'أوقات الدوام', hoursKnown: 'الأوقات معروفة', mobile: 'متنقل', coverage: 'نطاق الخدمة', status: 'الحالة', author: 'الكاتب', authorName: 'الكاتب', summary: 'نبذة', bio: 'السيرة', price: 'السعر', image: 'الصورة', imageUrl: 'الصورة', order: 'الترتيب', verified: 'موثّق', businessName: 'المحل', requesterName: 'صاحب الطلب', ownerName: 'المالك', crNumber: 'السجل التجاري', noCr: 'بلا سجل تجاري', note: 'ملاحظة', codeRequests: 'مرات طلب الرمز', lastCodeRequestAt: 'آخر طلب للرمز', codeExpiresAt: 'ينتهي الرمز', rejectReason: 'سبب الرفض', createdAt: 'التاريخ', updatedAt: 'آخر تحديث', at: 'التاريخ', type: 'النوع', topic: 'الموضوع', email: 'البريد', displayName: 'الاسم', platform: 'الجهاز', version: 'الإصدار', message: 'الرسالة', error: 'الخطأ', where: 'المكان', count: 'المرات', lastSeen: 'آخر ظهور', severity: 'الشدة', actor: 'من', action: 'العملية', uid: 'معرّف الحساب', authorUid: 'معرّف الكاتب', ownerUid: 'معرّف المالك', push: 'إشعار على الجوال', role: 'الصلاحية', reason: 'السبب' };

  function st(v) { var s = STATUS[v]; return h('span', { class: 'st ' + (s ? s[1] : '') }, s ? s[0] : (v || '')); }
  function cat(v) { return CATS[v] || v || ''; }
  function plain(v) {
    if (v == null || v === '') return '';
    if (typeof v === 'boolean') return v ? 'نعم' : 'لا';
    if (typeof v === 'object') return Z.ms(v) ? date(v) : JSON.stringify(v, null, 1);
    return String(v);
  }
  function wa(phone) {
    var d = String(phone || '').replace(/\D/g, '');
    if (d.indexOf('05') === 0) d = '966' + d.slice(1);
    else if (d.length === 9 && d[0] === '5') d = '966' + d;
    return d;
  }
  function waLink(phone, text, label) {
    return h('a', { class: 'btn o', target: '_blank', rel: 'noopener noreferrer', href: 'https://wa.me/' + wa(phone) + (text ? '?text=' + encodeURIComponent(text) : '') }, label || 'واتساب');
  }
  function newest(field) { return function (a, b) { return Z.ms(b[field]) - Z.ms(a[field]); }; }

  // ───── اللوحة الجانبية ─────
  var drawerEls = null;
  function closeDrawer() { if (drawerEls) { drawerEls.forEach(function (e) { e.remove(); }); drawerEls = null; } }
  function drawer(title, content) {
    closeDrawer();
    var veil = h('div', { class: 'veil', onclick: closeDrawer });
    var d = h('aside', { class: 'drawer' }, h('div', { class: 'dh' }, h('h2', null, title), h('button', { class: 'btn o', onclick: closeDrawer }, 'إغلاق')), content);
    document.body.appendChild(veil); document.body.appendChild(d);
    drawerEls = [veil, d];
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

  // تنفيذ إجراء : يعطّل الزر، ينفّذ، يسجّل في سجل العمليات، ثم يعيد رسم الصفحة
  function run(btn, work, done, log) {
    btn.disabled = true;
    return work().then(function () {
      if (log) Z.audit(log);
      closeDrawer(); Z.toast(done); render();
    }).catch(function (e) { btn.disabled = false; Z.toast(Z.errText(e), true); });
  }
  function act(label, cls, fn) { var b = h('button', { class: 'btn ' + (cls || '') }, label); b.addEventListener('click', function () { fn(b); }); return b; }

  // ───── جدول ببحث وفلترة وصفحات ─────
  function table(rows, cols, opt) {
    var q = '', pick = opt.initial || '', page = 0;
    var body = h('div');
    function draw() {
      var shown = rows.filter(function (r) {
        if (pick && opt.filter && !opt.filter.match(r, pick)) return false;
        if (!q) return true;
        return (opt.search || []).some(function (k) { return String(r[k] || '').toLowerCase().indexOf(q) >= 0; });
      });
      var pages = Math.max(1, Math.ceil(shown.length / PAGE));
      page = Math.min(page, pages - 1);
      body.textContent = '';
      if (!shown.length) return body.appendChild(h('p', { class: 'empty' }, 'لا يوجد شيء هنا'));
      body.appendChild(h('div', null, h('table', null,
        h('thead', null, h('tr', null, cols.map(function (c) { return h('th', null, c[0]); }))),
        h('tbody', null, shown.slice(page * PAGE, (page + 1) * PAGE).map(function (r) {
          return h('tr', { tabindex: '0', onclick: function () { opt.open(r); }, onkeydown: function (e) { if (e.key === 'Enter') opt.open(r); } },
            cols.map(function (c, i) { return h('td', { class: i === 0 ? 'strong' : null, 'data-l': c[0] }, c[1](r)); }));
        })))));
      body.appendChild(h('div', { class: 'pager' },
        h('button', { class: 'btn o', disabled: page === 0, onclick: function () { page--; draw(); } }, 'السابق'),
        h('span', null, 'صفحة ' + ar(page + 1) + ' من ' + ar(pages) + ' : ' + ar(shown.length) + ' سجل'),
        h('button', { class: 'btn o', disabled: page >= pages - 1, onclick: function () { page++; draw(); } }, 'التالي')));
    }
    var tools = h('div', { class: 'tools' },
      opt.search ? h('div', { class: 'search' }, icon('search'), h('input', { type: 'search', placeholder: 'بحث', 'aria-label': 'بحث', oninput: function (e) { q = e.target.value.trim().toLowerCase(); page = 0; draw(); } })) : null,
      opt.filter ? h('select', { 'aria-label': 'تصفية', onchange: function (e) { pick = e.target.value; page = 0; draw(); } },
        h('option', { value: '' }, opt.filter.all),
        opt.filter.options.map(function (o) { return h('option', { value: o[0], selected: o[0] === pick }, o[1]); })) : null);
    draw();
    return h('div', null, tools, body);
  }
  var statusFilter = function (list) { return { all: 'كل الحالات', options: list.map(function (s) { return [s, STATUS[s][0]]; }), match: function (r, v) { return (r.status || 'pending') === v; } }; };

  function details(r, skip) {
    var keys = Object.keys(r).filter(function (k) { return k !== 'id' && (skip || []).indexOf(k) < 0 && plain(r[k]) !== ''; });
    function value(k) {
      if (k === 'status') return st(r[k]);
      if (k === 'topic') return TOPIC[r[k]] || r[k];
      if (k === 'type') return SUBTYPE[r[k]] || plain(r[k]);
      return plain(r[k]);
    }
    return h('dl', null, keys.map(function (k) { return [h('dt', null, FIELD[k] || k), h('dd', null, value(k))]; }));
  }
  function shots(urls) {
    var list = (urls || []).filter(Z.safeUrl);
    return list.length ? h('div', { class: 'shots' }, list.map(function (u) {
      var img = h('img', { alt: '', loading: 'lazy' }), a = h('a', { target: '_blank', rel: 'noopener noreferrer' }, img);
      function show(src) { img.src = src; a.href = src; }
      if (Z.PRIVATE.test(u)) Z.privateImage(u).then(show).catch(function () { a.textContent = 'تعذّر فتح الصورة'; });
      else show(u);
      return a;
    })) : null;
  }

  // ───── محرر عام لمستند ─────
  function editor(coll, doc, opt) {
    opt = opt || {};
    var inputs = {};
    var keys = opt.fields || Object.keys(doc).filter(function (k) { return k !== 'id' && !Z.ms(doc[k]); });
    var form = h('div', null, keys.map(function (k) {
      var v = doc[k], el, type = typeof v;
      if (opt.options && opt.options[k]) el = h('select', null, opt.options[k].map(function (o) { return h('option', { value: o[0], selected: o[0] === v }, o[1]); }));
      else if (type === 'boolean') { el = h('input', { type: 'checkbox', checked: v }); inputs[k] = [el, 'boolean']; return h('label', { class: 'check' }, el, FIELD[k] || k); }
      else if (type === 'number') el = h('input', { type: 'number', step: 'any', value: v });
      else if (v && type === 'object') { el = h('textarea', { dir: 'ltr', value: JSON.stringify(v, null, 1) }); inputs[k] = [el, 'json']; return [h('label', null, FIELD[k] || k), el]; }
      else if (String(v || '').length > 60 || /description|body|text|bio|summary/.test(k)) el = h('textarea', { value: v || '' });
      else el = h('input', { value: v == null ? '' : v });
      inputs[k] = [el, type === 'number' ? 'number' : 'string'];
      return [h('label', null, FIELD[k] || k), el];
    }));
    function changes() {
      var out = {};
      Object.keys(inputs).forEach(function (k) {
        var el = inputs[k][0], t = inputs[k][1], v;
        if (t === 'boolean') v = el.checked;
        else if (t === 'number') { if (el.value === '') return; v = Number(el.value); }
        else if (t === 'json') v = JSON.parse(el.value);
        else v = el.value;
        var before = doc[k] == null ? (t === 'boolean' ? false : '') : doc[k];
        if (JSON.stringify(v) !== JSON.stringify(before)) out[k] = v;
      });
      return out;
    }
    var name = String(doc.name || doc.title || doc.id).slice(0, 80);
    var actions = h('div', { class: 'actions' },
      act('حفظ التعديلات', '', function (b) {
        var c;
        try { c = changes(); } catch (_) { return Z.toast('أحد الحقول المتقدمة صيغته غير صحيحة', true); }
        if (!Object.keys(c).length) return Z.toast('ما تغيّر شيء');
        run(b, function () { return Z.write(coll, doc.id, 'update', c); }, 'انحفظ', 'تعديل «' + name + '»');
      }),
      doc.status !== undefined && doc.status !== 'published' ? act('اعتماد ونشر', 'o', function (b) { run(b, function () { return Z.write(coll, doc.id, 'update', { status: 'published' }); }, 'انتشر', 'نشر «' + name + '»'); }) : null,
      doc.status === 'published' ? act('إخفاء', 'o', function (b) { run(b, function () { return Z.write(coll, doc.id, 'update', { status: 'pending' }); }, 'انخفى', 'إخفاء «' + name + '»'); }) : null,
      act('حذف', 'd', function (b) {
        if (!confirm('تحذف «' + name + '» ؟')) return;
        run(b, function () { return Z.write(coll, doc.id, 'delete'); }, 'انحذف', 'حذف «' + name + '»');
      }));
    return h('div', null, opt.top || null, form, actions);
  }

  // ───── الصفحات ─────
  var PAGES = {};

  PAGES.home = { title: 'الرئيسية', render: function () {
    var want = ['claims', 'business_edits', 'submissions', 'support_requests', 'review_reports', 'error_logs', 'users', 'devices', 'businesses'];
    return Promise.all(want.map(function (c) { return Z.load(c).catch(function () { return null; }); })).then(function (r) {
      var d = {}; want.forEach(function (c, i) { d[c] = r[i]; });
      function n(c, f) { return d[c] === null ? null : d[c].filter(f || function () { return true; }).length; }
      function stat(href, label, value, hot, ic) { return h('a', { href: '#' + href, class: hot && value ? 'hot' : '' }, h('span', { class: 'ico' }, icon(ic || href)), h('b', null, value === null ? 'تعذّر' : ar(value)), h('span', { class: 'l' }, label)); }
      return h('div', null,
        h('h2', { class: 'sec' }, 'ينتظرك'),
        h('div', { class: 'stats' },
          stat('claims', 'طلبات استلام محلات', n('claims', function (x) { return ['pending', 'codeSent', 'verified'].indexOf(x.status || 'pending') >= 0; }), true),
          stat('edits', 'تعديلات محلات', n('business_edits', function (x) { return x.status === 'pending'; }), true),
          stat('submissions', 'مساهمات', n('submissions', function (x) { return (x.status || 'pending') === 'pending'; }), true),
          stat('support', 'رسائل دعم', n('support_requests', function (x) { return !x.done; }), true),
          stat('reports', 'بلاغات على الآراء', n('review_reports'), true),
          stat('errors', 'أخطاء مسجّلة', n('error_logs'), false)),
        h('h2', { class: 'sec' }, 'الدليل'),
        h('div', { class: 'stats' },
          stat('businesses', 'محل منشور', n('businesses', function (x) { return x.status === 'published'; })),
          stat('businesses', 'محل ينتظر', n('businesses', function (x) { return x.status === 'pending'; })),
          stat('users', 'حساب مسجّل', n('users')),
          stat('users', 'جهاز', n('devices'), false, 'devices')));
    });
  } };

  PAGES.claims = { title: 'طلبات استلام المحلات', render: function () {
    return Z.load('claims').then(function (rows) {
      rows.sort(newest('createdAt'));
      return table(rows, [
        ['المحل', function (r) { return r.businessName; }], ['صاحب الطلب', function (r) { return r.requesterName; }],
        ['الجوال', function (r) { return r.phone; }], ['السجل', function (r) { return r.noCr ? 'بلا سجل' : r.crNumber; }],
        ['الحالة', function (r) { return st(r.status || 'pending'); }], ['التاريخ', function (r) { return date(r.createdAt); }],
      ], { search: ['businessName', 'requesterName', 'phone', 'crNumber'], filter: statusFilter(['pending', 'codeSent', 'verified', 'approved', 'rejected']), open: function (c) {
        var reason = h('input', { placeholder: 'سبب الرفض' });
        var name = c.businessName;
        drawer(name, h('div', null,
          details(c, ['businessId', 'requesterUid', 'crImage', 'codeAttempt']),
          shots([c.crImage]),
          h('label', null, 'سبب الرفض (عند الرفض فقط)'), reason,
          h('div', { class: 'actions' },
            c.status !== 'approved' ? act('تجهيز رمز التحقق', 'o', function (b) {
              b.disabled = true;
              var buf = new Uint8Array(8); crypto.getRandomValues(buf);
              var code = Array.prototype.map.call(buf, function (x) { return x % 10; }).join('');
              var exp = { _t: Date.now() + 30 * 60000 };
              Z.write('claims__secret', c.id + '/secret/code', 'upsert', { code: code, expiresAt: exp })
                .then(function () { return Z.write('claims', c.id, 'update', { status: 'codeSent', codeExpiresAt: exp, codeAttempt: { $del: true } }); })
                .then(function () {
                  Z.audit('إرسال رمز تحقق لطلب استلام «' + name + '»');
                  b.replaceWith(waLink(c.phone, 'رمز التحقق من دليل الزلفي لاستلام «' + name + '»: ' + code + '\nصالح 30 دقيقة. لا تشاركه مع أحد.', 'أرسل الرمز بواتساب'));
                }).catch(function (e) { b.disabled = false; Z.toast(Z.errText(e), true); });
            }) : null,
            c.status !== 'approved' ? act('اعتماد الملكية', '', function (b) {
              if (!confirm('تعتمد «' + c.requesterName + '» مالكاً لمحل «' + name + '» ؟')) return;
              run(b, function () {
                return Z.write('businesses', c.businessId, 'update', { ownerUid: c.requesterUid })
                  .then(function () { return Z.write('claims', c.id, 'update', { status: 'approved', approvedManually: c.status !== 'verified' }); });
              }, 'انعتمدت الملكية', 'اعتماد ملكية «' + name + '» لـ ' + c.requesterName);
            }) : null,
            c.status !== 'rejected' && c.status !== 'approved' ? act('رفض', 'd', function (b) {
              if (!reason.value.trim()) return Z.toast('اكتب سبب الرفض', true);
              run(b, function () { return Z.write('claims', c.id, 'update', { status: 'rejected', rejectReason: reason.value.trim() }); }, 'انرفض', 'رفض طلب استلام «' + name + '»');
            }) : null,
            waLink(c.phone))));
      } });
    });
  } };

  PAGES.edits = { title: 'تعديلات المحلات', render: function () {
    return Z.load('business_edits').then(function (rows) {
      rows.sort(newest('createdAt'));
      return table(rows, [
        ['المحل', function (r) { return r.businessName; }], ['المالك', function (r) { return r.ownerName; }],
        ['الحقول', function (r) { return Object.keys(r.changes || {}).map(function (k) { return FIELD[k] || k; }).join('، '); }],
        ['الحالة', function (r) { return st(r.status); }], ['التاريخ', function (r) { return date(r.createdAt); }],
      ], { search: ['businessName', 'ownerName'], initial: 'pending', filter: statusFilter(['pending', 'approved', 'rejected']), open: function (e) {
        var reason = h('input', { placeholder: 'سبب الرفض' });
        var changes = e.changes || {};
        drawer(e.businessName, h('div', null,
          Object.keys(changes).map(function (k) {
            var imgs = k === 'logo' ? [changes[k]] : (k === 'photos' ? changes[k] : null);
            return h('div', { class: 'diff' }, h('b', null, FIELD[k] || k),
              h('div', { class: 'was' }, plain((e.before || {})[k]) || 'فارغ'), imgs ? shots(imgs) : h('div', { class: 'now' }, plain(changes[k]) || 'فارغ'));
          }),
          e.status === 'pending' ? h('div', null, h('label', null, 'سبب الرفض (عند الرفض فقط)'), reason,
            h('div', { class: 'actions' },
              act('اعتماد التعديل', '', function (b) {
                run(b, function () {
                  return Z.write('businesses', e.businessId, 'update', changes)
                    .then(function () { return Z.write('business_edits', e.id, 'update', { status: 'approved', reviewedAt: NOW }); });
                }, 'انعتمد', 'اعتماد تعديل بيانات «' + e.businessName + '»');
              }),
              act('رفض', 'd', function (b) {
                if (!reason.value.trim()) return Z.toast('اكتب سبب الرفض', true);
                run(b, function () { return Z.write('business_edits', e.id, 'update', { status: 'rejected', rejectReason: reason.value.trim(), reviewedAt: NOW }); }, 'انرفض', 'رفض تعديل بيانات «' + e.businessName + '»');
              }))) : h('p', { class: 'muted' }, 'تمت مراجعته')));
      } });
    });
  } };

  PAGES.submissions = { title: 'المساهمات', render: function () {
    return Z.load('submissions').then(function (rows) {
      rows.sort(newest('at'));
      return table(rows, [
        ['العنوان', function (r) { return r.title; }], ['النوع', function (r) { return SUBTYPE[r.type] || r.type; }], ['الكاتب', function (r) { return r.author; }],
        ['الحالة', function (r) { return st(r.status || 'pending'); }], ['التاريخ', function (r) { return date(r.at); }],
      ], { search: ['title', 'text', 'author'], filter: statusFilter(['pending', 'published', 'rejected']), open: function (s) {
        drawer(s.title || 'مساهمة', editor('submissions', s, { fields: ['title', 'text'], top: details(s, ['title', 'text', 'authorUid']) }));
      } });
    });
  } };

  PAGES.support = { title: 'رسائل الدعم', render: function () {
    return Z.load('support_requests').then(function (rows) {
      rows.sort(function (a, b) { return Z.ms(b.lastAt || b.at) - Z.ms(a.lastAt || a.at); });
      return table(rows, [
        ['المرسل', function (r) { return r.author; }], ['الموضوع', function (r) { return TOPIC[r.topic] || r.topic; }], ['الرسالة', function (r) { return r.message; }],
        ['الحالة', function (r) { return h('span', { class: 'st ' + (r.done ? 'ok' : 'warn') }, r.done ? 'انتهت' : (r.lastFrom === 'admin' ? 'رددنا' : 'تنتظر')); }],
        ['آخر نشاط', function (r) { return date(r.lastAt || r.at); }],
      ], { search: ['author', 'message', 'phone'], initial: 'open', filter: { all: 'الكل', options: [['open', 'المفتوحة'], ['done', 'المنتهية']], match: function (r, v) { return v === 'done' ? !!r.done : !r.done; } }, open: openThread });
    });
  } };

  function openThread(s) {
    var list = h('div', { class: 'thread' }, h('p', null, h('b', null, s.author + ' : ' + date(s.at)), s.message));
    var box = h('textarea', { placeholder: 'اكتب الرد' });
    drawer(TOPIC[s.topic] || 'رسالة', h('div', null,
      list, h('label', null, 'الرد'), box,
      h('div', { class: 'actions' },
        act('إرسال الرد', '', function (b) {
          var text = box.value.trim();
          if (!text) return Z.toast('اكتب الرد أولاً', true);
          run(b, function () {
            return Z.write('support_requests__thread', s.id + '/thread/' + Z.newId(), 'create', { from: 'admin', text: text, at: NOW })
              .then(function () { return Z.write('support_requests', s.id, 'update', { lastAt: NOW, lastFrom: 'admin', adminSeenAt: NOW }); });
          }, 'انرسل الرد');
        }),
        act(s.done ? 'إعادة فتح' : 'إنهاء', 'o', function (b) { run(b, function () { return Z.write('support_requests', s.id, 'update', { done: !s.done }); }, 'تم'); }),
        s.phone ? waLink(s.phone) : null)));
    Z.call('/api/v1/support/' + s.id + '/thread').then(function (j) {
      var docs = (j && j.docs) || {};
      Object.keys(docs).map(function (k) { return docs[k]; }).sort(function (a, b) { return Z.ms(a.at) - Z.ms(b.at); }).forEach(function (m) {
        list.appendChild(h('p', { class: m.from === 'admin' ? 'me' : '' }, h('b', null, (m.from === 'admin' ? 'الإدارة' : s.author) + ' : ' + date(m.at)), m.text));
      });
    }).catch(function (e) { Z.toast(Z.errText(e), true); });
  }

  PAGES.reports = { title: 'البلاغات على الآراء', render: function () {
    return Promise.all([Z.load('review_reports'), Z.load('businesses')]).then(function (r) {
      var names = {}; r[1].forEach(function (b) { names[b.id] = b.name; });
      var rows = r[0].sort(newest('at'));
      return table(rows, [
        ['المحل', function (x) { return names[x.businessId] || x.businessId; }], ['كاتب الرأي', function (x) { return x.author; }], ['الرأي', function (x) { return x.text; }], ['التاريخ', function (x) { return date(x.at); }],
      ], { search: ['author', 'text'], open: function (x) {
        drawer(names[x.businessId] || 'بلاغ', h('div', null, h('dl', null, h('dt', null, 'كاتب الرأي'), h('dd', null, x.author), h('dt', null, 'الرأي'), h('dd', null, x.text)),
          h('div', { class: 'actions' },
            x.uid ? act('حذف الرأي', 'd', function (b) {
              if (!confirm('تحذف هذا الرأي من المحل ؟')) return;
              run(b, function () { return Z.write('businesses', x.businessId, 'update', { reviews: { $pull: { uid: x.uid } } }).then(function () { return Z.write('review_reports', x.id, 'delete'); }); }, 'انحذف الرأي', 'حذف رأي مبلَّغ عنه');
            }) : null,
            act('تجاهل البلاغ', 'o', function (b) { run(b, function () { return Z.write('review_reports', x.id, 'delete'); }, 'انشال البلاغ'); }))));
      } });
    });
  } };

  PAGES.businesses = { title: 'المحلات', render: function () {
    return Z.load('businesses').then(function (rows) {
      rows.sort(function (a, b) { return String(a.name || '').localeCompare(String(b.name || ''), 'ar'); });
      var fields = ['name', 'category', 'description', 'phone', 'whatsapp', 'website', 'address', 'lat', 'lng', 'status', 'verified'];
      var opts = { category: Object.keys(CATS).map(function (k) { return [k, CATS[k]]; }), status: [['published', 'منشور'], ['pending', 'ينتظر'], ['rejected', 'مرفوض']] };
      return table(rows, [
        ['الاسم', function (r) { return r.name; }], ['التصنيف', function (r) { return cat(r.category); }], ['الجوال', function (r) { return r.phone; }],
        ['موثّق', function (r) { return r.verified ? 'نعم' : ''; }], ['الحالة', function (r) { return st(r.status || 'pending'); }],
      ], { search: ['name', 'phone', 'whatsapp', 'address'], filter: { all: 'كل التصنيفات والحالات', options: [['status:pending', 'ينتظر النشر'], ['status:published', 'المنشور']].concat(Object.keys(CATS).map(function (k) { return ['category:' + k, CATS[k]]; })), match: function (r, v) { var p = v.split(':'); return (r[p[0]] || 'pending') === p[1]; } }, open: function (b) {
        var doc = Object.assign({}, b);
        fields.forEach(function (k) { if (doc[k] == null) doc[k] = k === 'verified' ? false : (k === 'lat' || k === 'lng' ? 0 : ''); });
        drawer(b.name || 'محل', editor('businesses', doc, { fields: fields, options: opts, top: shots([b.logo].concat(b.photos || [])) }));
      } });
    });
  } };

  // أقسام المحتوى الأخرى : جدول ومحرر عام
  function generic(coll, title) {
    return { title: title, render: function () {
      return Z.load(coll).then(function (rows) {
        var when = function (r) { return r.at || r.createdAt || r.date; };
        rows.sort(function (a, b) { return Z.ms(when(b)) - Z.ms(when(a)); });
        var label = function (r) { return r.name || r.title || r.text || r.body || r.id; };
        var hasStatus = rows.some(function (r) { return r.status !== undefined; });
        var cols = [['العنوان', function (r) { return String(label(r)).slice(0, 90); }]];
        if (hasStatus) cols.push(['الحالة', function (r) { return st(r.status); }]);
        cols.push(['التاريخ', function (r) { return date(when(r)); }]);
        return table(rows, cols, { search: ['name', 'title', 'text', 'body', 'author'], filter: hasStatus ? statusFilter(['pending', 'published', 'rejected']) : null, open: function (r) {
          drawer(String(label(r)).slice(0, 60), editor(coll, r, { top: shots([r.image, r.imageUrl, r.logo].concat(r.photos || r.images || [])) }));
        } });
      });
    } };
  }
  PAGES.landmarks = generic('landmarks', 'المعالم');
  PAGES.figures = generic('figures', 'الشخصيات');
  PAGES.events = generic('events', 'الفعاليات');
  PAGES.matches = generic('matches', 'المباريات');
  PAGES.questions = generic('questions', 'أسئلة الزلفي');
  PAGES.ads = generic('ads', 'إعلانات الحراج');
  PAGES.couriers = generic('couriers', 'المناديب');
  PAGES.associations = generic('associations', 'الجمعيات');
  PAGES.memories = generic('memories', 'ذاكرة الزلفي');
  PAGES.banners = generic('banners', 'البنرات');

  PAGES.notify = { title: 'إشعارات المستخدمين', render: function () {
    return Z.load('announcements').then(function (rows) {
      rows.sort(newest('at'));
      var title = h('input', { maxlength: '80' }), body = h('textarea', { maxlength: '400' }), push = h('input', { type: 'checkbox', checked: true });
      var send = act('إرسال للمستخدمين', '', function (b) {
        if (!title.value.trim() || !body.value.trim()) return Z.toast('اكتب العنوان والنص', true);
        if (!confirm((push.checked ? 'يوصل الإشعار لكل المستخدمين الآن' : 'يظهر داخل التطبيق لكل المستخدمين') + '\n\n' + title.value.trim() + '\n' + body.value.trim())) return;
        run(b, function () { return Z.write('announcements', Z.newId(), 'create', { title: title.value.trim(), body: body.value.trim(), imageUrl: '', push: push.checked, at: NOW }); }, 'انرسل', 'إشعار «' + title.value.trim() + '»');
      });
      return h('div', null,
        h('div', { class: 'card narrow' }, h('label', null, 'العنوان'), title, h('label', null, 'النص'), body,
          h('label', { class: 'check' }, push, 'إشعار على الجوال'), h('div', { class: 'actions' }, send)),
        h('h2', { class: 'sec' }, 'المرسلة سابقاً'),
        table(rows, [['العنوان', function (r) { return r.title; }], ['النص', function (r) { return r.body; }], ['التاريخ', function (r) { return date(r.at); }]], { search: ['title', 'body'], open: function (a) {
          drawer(a.title, h('div', null, details(a), h('div', { class: 'actions' }, act('حذف', 'd', function (b) {
            if (!confirm('تحذف الإشعار من التطبيق ؟')) return;
            run(b, function () { return Z.write('announcements', a.id, 'delete'); }, 'انحذف', 'حذف إشعار «' + a.title + '»');
          }))));
        } }));
    });
  } };

  PAGES.users = { title: 'الحسابات', render: function () {
    return Promise.all([Z.load('users'), Z.load('banned_users')]).then(function (r) {
      var banned = {}; r[1].forEach(function (x) { banned[x.id] = true; });
      var rows = r[0].sort(newest('createdAt'));
      return table(rows, [
        ['الاسم', function (u) { return u.name || u.displayName || 'بلا اسم'; }], ['البريد', function (u) { return u.email; }], ['الجوال', function (u) { return u.phone; }],
        ['الحالة', function (u) { return banned[u.id] ? h('span', { class: 'st bad' }, 'محظور') : ''; }],
      ], { search: ['name', 'displayName', 'email', 'phone'], open: function (u) {
        var name = u.name || u.displayName || u.email || u.id;
        drawer(name, h('div', null, details(u), h('div', { class: 'actions' },
          banned[u.id]
            ? act('رفع الحظر', 'o', function (b) { run(b, function () { return Z.write('banned_users', u.id, 'delete'); }, 'انرفع الحظر', 'رفع الحظر عن ' + name); })
            : act('حظر الحساب', 'd', function (b) {
              if (!confirm('تحظر «' + name + '» ؟')) return;
              run(b, function () { return Z.write('banned_users', u.id, 'upsert', { at: NOW, by: Z.S.uid, name: name }); }, 'انحظر', 'حظر ' + name);
            }),
          u.phone ? waLink(u.phone) : null)));
      } });
    });
  } };

  function readonly(coll, title, cols, search, sortBy) {
    return { title: title, render: function () {
      return Z.load(coll).then(function (rows) {
        rows.sort(newest(sortBy));
        return table(rows, cols, { search: search, open: function (r) { drawer(title, details(r)); } });
      });
    } };
  }
  PAGES.errors = readonly('error_logs', 'الأخطاء', [
    ['الخطأ', function (r) { return r.message || r.error || r.id; }], ['المكان', function (r) { return r.where; }],
    ['المرات', function (r) { return r.count ? ar(r.count) : ''; }], ['آخر ظهور', function (r) { return date(r.lastSeen || r.at); }],
  ], ['message', 'error', 'where'], 'lastSeen');
  PAGES.audit = readonly('audit_log', 'سجل العمليات', [
    ['العملية', function (r) { return r.action; }], ['من', function (r) { return r.actor; }], ['متى', function (r) { return date(r.at); }],
  ], ['action', 'actor'], 'at');

  PAGES.trash = { title: 'سلة المحذوفات', render: function () {
    return Z.load('trash').then(function (rows) {
      rows.sort(newest('deletedAt'));
      var origId = function (t) { return t.id.slice(String(t.col).length + 2); };
      var KIND = { businesses: 'محل', ads: 'إعلان', questions: 'سؤال', couriers: 'مندوب' };
      return table(rows, [['العنوان', function (r) { return r.title; }], ['النوع', function (r) { return KIND[r.col] || r.col; }], ['حُذف', function (r) { return date(r.deletedAt); }]], { search: ['title'], open: function (t) {
        drawer(t.title || 'محذوف', h('div', null, details(t.data || {}), h('div', { class: 'actions' },
          act('استرجاع', '', function (b) { run(b, function () { return Z.write(t.col, origId(t), 'restore'); }, 'رجع', 'استرجاع «' + t.title + '»'); }),
          act('حذف نهائي', 'd', function (b) {
            if (!confirm('حذف نهائي لا يمكن التراجع عنه. متأكد ؟')) return;
            run(b, function () { return Z.write(t.col, origId(t), 'purge'); }, 'انحذف نهائياً', 'حذف نهائي «' + t.title + '»');
          }))));
      } });
    });
  } };

  var NAV = [
    ['', [['home', 'الرئيسية']]],
    ['الوارد', [['claims', 'استلام المحلات'], ['edits', 'تعديلات المحلات'], ['submissions', 'المساهمات'], ['support', 'رسائل الدعم'], ['reports', 'البلاغات']]],
    ['المحتوى', [['businesses', 'المحلات'], ['landmarks', 'المعالم'], ['figures', 'الشخصيات'], ['events', 'الفعاليات'], ['matches', 'المباريات'], ['questions', 'الأسئلة'], ['ads', 'الحراج'], ['couriers', 'المناديب'], ['associations', 'الجمعيات'], ['memories', 'الذاكرة'], ['banners', 'البنرات']]],
    ['التواصل', [['notify', 'الإشعارات']]],
    ['النظام', [['users', 'الحسابات'], ['errors', 'الأخطاء'], ['audit', 'سجل العمليات'], ['trash', 'المحذوفات']]],
  ];

  var mainEl, side, seq = 0;

  // أقسام لا تُنشر مع الموقع : يعطيها السيرفر لحساب الإدارة بعد الدخول، فلا يقرؤها الزائر
  var asked = false;
  window.ZAPanel = function (p) {
    if (PAGES[p.key]) return;
    PAGES[p.key] = { title: p.title, render: p.render };
    ICONS[p.key] = p.icon;
    NAV.forEach(function (g) { if (g[0] === p.group) g[1].push([p.key, p.title]); });
    if (!mainEl) return;
    shell(); render();
  };
  function extras() {
    if (asked) return;
    asked = true;
    Z.call('/api/v1/admin/panels').then(function (j) {
      (j.panels || []).forEach(function (code) {
        var url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
        document.body.appendChild(h('script', { src: url }));
      });
    }).catch(function () { asked = false; });
  }
  function current() { var k = location.hash.slice(1); return PAGES[k] ? k : 'home'; }
  function shell() {
    side = h('nav', { class: 'side' },
      h('div', { class: 'brand' }, h('img', { src: '/icon.png', alt: '' }), h('b', null, 'دليل الزلفي')),
      NAV.map(function (g) {
        return [g[0] ? h('h4', null, g[0]) : null, g[1].map(function (p) { return h('a', { href: '#' + p[0], 'data-k': p[0] }, icon(p[0]), p[1]); })];
      }),
      h('a', { href: '#', class: 'out', onclick: function (e) { e.preventDefault(); Z.signOut(); mainEl = null; login(); } }, icon('out'), 'تسجيل الخروج'));
    mainEl = h('main');
    $app.textContent = '';
    $app.appendChild(h('button', { class: 'btn o menu', onclick: function () { side.classList.toggle('open'); } }, 'القائمة'));
    $app.appendChild(h('div', { class: 'shell' }, side, mainEl));
  }
  function render() {
    if (!mainEl) return;
    var k = current(), page = PAGES[k], mine = ++seq;
    side.classList.remove('open');
    Array.prototype.forEach.call(side.querySelectorAll('a[data-k]'), function (a) { a.classList.toggle('on', a.getAttribute('data-k') === k); });
    var body = h('div', null, h('p', { class: 'empty' }, 'جاري التحميل'));
    mainEl.textContent = '';
    var hour = Number(new Intl.DateTimeFormat('en', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Riyadh' }).format(new Date()));
    var hello = k === 'home' ? (hour < 12 ? 'صباح الخير' : 'مساء الخير') : '';
    mainEl.appendChild(h('div', { class: 'head' }, h('span', { class: 'avatar' }, icon(k === 'home' ? 'users' : k)),
      h('div', { class: 't' }, hello ? h('span', null, hello) : null, h('h1', null, k === 'home' ? 'الإدارة' : page.title)), h('button', { class: 'btn o', onclick: function () { Z.reset(); render(); } }, 'تحديث')));
    mainEl.appendChild(body);
    page.render().then(function (node) {
      if (mine !== seq) return;
      body.textContent = ''; body.appendChild(node);
    }).catch(function (e) {
      if (mine !== seq) return;
      if (String(e.message) === 'unauthorized') { mainEl = null; return login(); }
      body.textContent = ''; body.appendChild(h('p', { class: 'empty' }, Z.errText(e)));
    });
  }

  function login() {
    closeDrawer();
    var email = h('input', { type: 'email', dir: 'ltr', autocomplete: 'username', required: true });
    var pw = h('input', { type: 'password', dir: 'ltr', autocomplete: 'current-password', required: true });
    var err = h('p', { class: 'err', role: 'alert' });
    var btn = h('button', { class: 'btn', type: 'submit' }, 'دخول');
    $app.textContent = '';
    $app.appendChild(h('form', { class: 'login', onsubmit: function (e) {
      e.preventDefault(); btn.disabled = true; err.textContent = '';
      Z.signIn(email.value, pw.value).then(function () { shell(); render(); extras(); })
        .catch(function (x) { btn.disabled = false; err.textContent = Z.errText(x); });
    } },
      h('img', { src: '/icon.png', alt: '' }), h('h1', null, 'إدارة دليل الزلفي'),
      h('label', null, 'البريد الإلكتروني'), email, h('label', null, 'كلمة السر'), pw,
      btn, err));
  }

  // لا تُعرض اللوحة داخل إطار موقع آخر
  if (window.top !== window.self) { $app.textContent = ''; return; }
  window.addEventListener('hashchange', function () { closeDrawer(); render(); });
  if (window.ADMIN_DEMO) { shell(); render(); extras(); }
  else if (Z.S.rt) Z.token().then(function () { shell(); render(); extras(); }).catch(login);
  else login();
})();
