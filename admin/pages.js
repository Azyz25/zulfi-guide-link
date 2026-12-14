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
    orgreq: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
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
    sections: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M16.5 13.5v6M13.5 16.5h6"/>',
    services: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    rashed: '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-4 3v-3a2 2 0 0 1-2-2z"/><path d="M9 10h.01M15 10h.01"/>',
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
  function closeDrawer() {
    if (!drawerEls) return;
    drawerEls.forEach(function (e) { e.classList.add('leaving'); setTimeout(function () { e.remove(); }, 230); });
    drawerEls = null;
  }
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
  PAGES.memories = generic('memories', 'ذاكرة الزلفي');
  PAGES.banners = generic('banners', 'البنرات');

  // ───── أقسام تضيفها الإدارة في «الخدمات» بلا تحديث للتطبيق ─────
  var SEC_GROUPS = [['g_people', 'الناس والمجتمع'], ['g_today', 'اليوم في الزلفي'], ['g_trade', 'خدمات وتجارة'], ['g_me', 'حسابي']];
  var SEC_COLORS = [['', 'لون المجموعة'], ['4288232477', 'طوبي'], ['4279787429', 'أزرق'], ['4279201366', 'أخضر'], ['4286926603', 'عسلي'], ['4283648695', 'بنفسجي'], ['4288230742', 'توتي'], ['4282664001', 'رمادي']];
  function sectionForm(r) {
    var d = r || {};
    var select = function (list, v) { return h('select', null, list.map(function (o) { return h('option', { value: o[0], selected: o[0] === v }, o[1]); })); };
    var title = h('input', { maxlength: '40', value: d.title || '' });
    var group = select(SEC_GROUPS, d.group || 'g_people');
    var order = h('input', { type: 'number', min: '1', value: d.order > 0 ? d.order : '' });
    var color = select(SEC_COLORS, d.color ? String(d.color) : '');
    var image = h('input', { dir: 'ltr', value: d.image || '' });
    var kind = select([['page', 'صفحة بالكود'], ['link', 'رابط']], d.url ? 'link' : 'page');
    var url = h('input', { dir: 'ltr', value: d.url || '' });
    var code = h('textarea', { dir: 'ltr', maxlength: '100000', value: d.html || '' });
    var shown = h('input', { type: 'checkbox', checked: d.status === 'published' });
    var save = act('حفظ', '', function (b) {
      var name = title.value.trim(), link = kind.value === 'link', u = url.value.trim(), c = code.value.trim();
      if (name.length < 2) return Z.toast('اكتب اسم القسم', true);
      if (link && !/^https:\/\/[^\s\/]+\.[^\s]+$/.test(u)) return Z.toast('اكتب رابطاً يبدأ بـ https', true);
      if (!link && !c) return Z.toast('الصق كود الصفحة', true);
      var data = { title: name, group: group.value, order: Number(order.value) || 0, color: color.value ? Number(color.value) : null, image: image.value.trim(), url: link ? u : '', html: link ? '' : c, status: shown.checked ? 'published' : 'rejected', updatedAt: Z.NOW };
      run(b, function () { return Z.write('sections', r ? r.id : Z.newId(), r ? 'update' : 'create', data); }, 'انحفظ', (r ? 'تعديل' : 'إضافة') + ' قسم «' + name + '»');
    });
    var remove = r ? act('حذف', 'd', function (b) {
      if (!confirm('تحذف «' + (d.title || d.id) + '» ؟')) return;
      run(b, function () { return Z.write('sections', r.id, 'delete'); }, 'انحذف', 'حذف قسم «' + (d.title || '') + '»');
    }) : null;
    var field = function (label, el) { return [h('label', null, label), el]; };
    return h('div', null,
      field('اسم القسم', title), field('المجموعة', group), field('موضعه داخل المجموعة (فاضي = الأخير)', order), field('اللون', color), field('رابط الصورة (اختياري)', image),
      field('وش يفتح', kind), field('الرابط (لو اخترت رابط)', url), field('كود الصفحة (لو اخترت صفحة)', code),
      h('label', { class: 'check' }, shown, 'ظاهر للناس'),
      h('div', { class: 'actions' }, save, remove));
  }
  PAGES.sections = { title: 'أقسام الخدمات', render: function () {
    return Z.load('sections').then(function (rows) {
      var add = act('قسم جديد', '', function () { drawer('قسم جديد', sectionForm(null)); });
      return h('div', null, h('div', { class: 'actions' }, add), table(rows, [
        ['القسم', function (r) { return r.title || r.id; }],
        ['المجموعة', function (r) { return (SEC_GROUPS.filter(function (g) { return g[0] === r.group; })[0] || ['', ''])[1]; }],
        ['يفتح', function (r) { return r.url ? 'رابط' : 'صفحة'; }],
        ['الحالة', function (r) { return r.status === 'published' ? 'ظاهر' : 'مخفي'; }],
      ], { search: ['title'], open: function (r) { drawer(r.title || r.id, sectionForm(r)); } }));
    });
  } };

  // ───── مساعدات نماذج الإدارة ─────
  function fieldOf(label, el) { return [h('label', null, label), el]; }
  function textIn(v, max, ltr) { return h('input', { value: v || '', maxlength: String(max), dir: ltr ? 'ltr' : null }); }
  function areaIn(v, max, ltr) { return h('textarea', { value: v || '', maxlength: String(max), dir: ltr ? 'ltr' : null }); }
  function checkIn(on) { return h('input', { type: 'checkbox', checked: !!on }); }
  function checkRow(el, label) { return h('label', { class: 'check' }, el, label); }
  function lines(v) { return String(v || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  // كل سطر عنصر وحقوله مفصولة بالعلامة |
  function toRows(list, keys) { return (list || []).map(function (x) { return keys.map(function (k) { return String(x[k] || '').replace(/[|\n]/g, ' '); }).join(' | '); }).join('\n'); }
  function fromRows(text, keys, prefix) {
    return lines(text).map(function (line, i) {
      var p = line.split('|'), o = {};
      keys.forEach(function (k, j) { o[k] = (j === keys.length - 1 ? p.slice(j).join('|') : p[j] || '').trim(); });
      if (prefix) o.id = prefix + i;
      return o;
    });
  }

  // ───── الجمعيات : تحكم كامل ─────
  function assocForm(r) {
    var d = r || {};
    var t = {
      name: textIn(d.name, 80), about: areaIn(d.about, 3000), logo: textIn(d.logo, 600, true), cover: textIn(d.cover, 600, true),
      phone: textIn(d.phone, 20, true), whatsapp: textIn(d.whatsapp, 20, true), website: textIn(d.website, 600, true), social: textIn(d.social, 600, true),
      mapUrl: textIn(d.mapUrl, 600, true), hours: textIn(d.hours, 200), donateUrl: textIn(d.donateUrl, 600, true),
    };
    var names = { name: 'اسم الجمعية', about: 'نبذة', logo: 'رابط الشعار', cover: 'رابط صورة الغلاف', phone: 'الهاتف', whatsapp: 'واتساب', website: 'الموقع', social: 'حساب التواصل', mapUrl: 'رابط الخريطة', hours: 'الدوام', donateUrl: 'قناة التبرع الرسمية' };
    var programs = areaIn((d.programs || []).join('\n'), 8000);
    var news = areaIn(toRows(d.news, ['title', 'text']), 20000);
    var branches = areaIn(toRows(d.branches, ['name', 'address', 'phone', 'hours', 'mapUrl']), 8000);
    var subpages = areaIn(toRows(d.pages, ['title', 'image', 'text']), 20000);
    var html = areaIn(d.html, 100000, true);
    var order = h('input', { type: 'number', value: d.order == null ? 100 : d.order });
    var live = checkIn(d.status === 'published'), verified = checkIn(d.verified), blocked = checkIn(d.blocked);
    var save = act('حفظ', '', function (b) {
      var data = {};
      Object.keys(t).forEach(function (k) { data[k] = t[k].value.trim(); });
      if (data.name.length < 3) return Z.toast('اكتب اسم الجمعية', true);
      var old = d.news || [];
      data.programs = lines(programs.value);
      data.news = fromRows(news.value, ['title', 'text']).map(function (n) {
        var same = old.filter(function (o) { return o.title === n.title; })[0];
        var item = { title: n.title, text: n.text, at: same ? same.at : Date.now() };
        if (same && same.from) item.from = same.from;
        if (same && same.to) item.to = same.to;
        return item;
      });
      data.branches = fromRows(branches.value, ['name', 'address', 'phone', 'hours', 'mapUrl'], 'b');
      data.pages = fromRows(subpages.value, ['title', 'image', 'text'], 'p');
      data.html = html.value.trim();
      data.order = Number(order.value) || 100;
      data.status = live.checked ? 'published' : 'rejected';
      data.verified = verified.checked;
      data.blocked = blocked.checked;
      data.updatedAt = Z.NOW;
      run(b, function () { return Z.write('associations', r ? r.id : Z.newId(), r ? 'update' : 'create', data); }, 'انحفظت', (r ? 'تعديل' : 'إضافة') + ' جمعية «' + data.name + '»');
    });
    var remove = r ? act('حذف', 'd', function (b) {
      if (!confirm('تحذف «' + d.name + '» ؟')) return;
      run(b, function () { return Z.write('associations', r.id, 'delete'); }, 'انحذفت', 'حذف جمعية «' + d.name + '»');
    }) : null;
    return h('div', null,
      Object.keys(t).map(function (k) { return fieldOf(names[k], t[k]); }),
      fieldOf('البرامج (كل برنامج في سطر)', programs),
      fieldOf('الأخبار (سطر لكل خبر : العنوان | النص)', news),
      fieldOf('الفروع (الاسم | العنوان | الهاتف | الدوام | رابط الخريطة)', branches),
      fieldOf('صفحات البرامج (العنوان | رابط الصورة | النص)', subpages),
      fieldOf('صفحة كاملة بالكود (إن كتبتها حلت محل التصميم العادي)', html),
      fieldOf('الترتيب', order),
      checkRow(live, 'ظاهرة للناس'), checkRow(verified, 'موثقة'), checkRow(blocked, 'محجوب تعديلها عن فريقها'),
      h('div', { class: 'actions' }, save, remove),
      r ? assocTeam(r.id) : h('p', { class: 'muted' }, 'فريق الجمعية يضاف بعد حفظها.'));
  }
  function assocTeam(assoc) {
    var box = h('div', null, h('h3', null, 'فريق الجمعية'), h('p', { class: 'muted' }, 'جاري التحميل'));
    function send(b, body, done) {
      b.disabled = true;
      Z.call('/api/v1/assoc/team', Object.assign({ assoc: assoc }, body)).then(function () { Z.toast(done); draw(); }).catch(function (e) { b.disabled = false; Z.toast(Z.errText(e), true); });
    }
    function draw() {
      Z.call('/api/v1/assoc/mine').then(function (j) {
        var item = ((j && j.items) || []).filter(function (x) { return x.id === assoc; })[0];
        var team = (item && item.team) || {};
        var email = textIn('', 120, true);
        var role = h('select', null, h('option', { value: 'manager' }, 'مدير'), h('option', { value: 'staff' }, 'موظف'));
        var perms = [['info', 'البيانات'], ['programs', 'البرامج'], ['news', 'الأخبار']].map(function (p) { return [p[0], checkIn(true), p[1]]; });
        box.textContent = '';
        box.appendChild(h('h3', null, 'فريق الجمعية'));
        Object.keys(team).forEach(function (uid) {
          var m = team[uid];
          box.appendChild(h('div', { class: 'actions' },
            h('span', null, (m.name || m.email || uid) + ' : ' + (m.role === 'manager' ? 'مدير' : 'موظف') + (m.active === false ? ' (موقوف)' : '')),
            act(m.active === false ? 'تفعيل' : 'إيقاف', 'o', function (b) { send(b, { uid: uid, active: m.active === false }, 'انحفظ'); }),
            act('إزالة', 'd', function (b) { if (confirm('تزيل العضو ؟')) send(b, { uid: uid, remove: true }, 'انزال'); })));
        });
        [fieldOf('إيميل العضو الجديد', email), fieldOf('الدور', role), perms.map(function (p) { return checkRow(p[1], p[2]); }),
          act('إضافة للفريق', 'o', function (b) {
            if (email.value.indexOf('@') < 1) return Z.toast('اكتب الإيميل', true);
            send(b, { email: email.value.trim(), role: role.value, perms: perms.filter(function (p) { return p[1].checked; }).map(function (p) { return p[0]; }) }, 'انضاف');
          })].forEach(function (n) { Z.add(box, n); });
      }).catch(function (e) { box.textContent = Z.errText(e); });
    }
    draw();
    return box;
  }
  PAGES.associations = { title: 'الجمعيات', render: function () {
    return Z.load('associations').then(function (rows) {
      rows.sort(function (a, b) { return (a.order || 100) - (b.order || 100); });
      return h('div', null, h('div', { class: 'actions' }, act('جمعية جديدة', '', function () { drawer('جمعية جديدة', assocForm(null)); })),
        table(rows, [['الجمعية', function (r) { return r.name || r.id; }], ['الحالة', function (r) { return r.status === 'published' ? 'ظاهرة' : 'مخفية'; }], ['التوثيق', function (r) { return r.verified ? 'موثقة' : ''; }]],
          { search: ['name'], open: function (r) { drawer(r.name || r.id, assocForm(r)); } }));
    });
  } };

  // ───── إظهار خدمات التطبيق وإخفاؤها ─────
  var SERVICES = [['figures', 'الشخصيات'], ['landmarks', 'المعالم'], ['qa', 'اسأل الزلفي'], ['associations', 'الجمعيات'], ['qurra', 'قراء الزلفي'], ['matches', 'المباريات'], ['events', 'التقويم'], ['couriers', 'المناديب'], ['offers', 'العروض'], ['account', 'حسابي'], ['favorites', 'المفضلة'], ['claim', 'استلام محل'], ['leaderboard', 'أعلى المساهمين'], ['support', 'الدعم']];
  function configRows() {
    return Z.load('app_config').then(function (rows) { var o = {}; rows.forEach(function (r) { o[r.id] = r; }); return o; });
  }
  PAGES.services = { title: 'خدمات التطبيق', render: function () {
    return configRows().then(function (cfg) {
      var hidden = (cfg.features && cfg.features.svc_hidden) || [];
      var all = SERVICES.concat(SEC_GROUPS.map(function (g) { return [g[0], 'مجموعة «' + g[1] + '» كاملة']; }));
      var boxes = all.map(function (x) { return [x[0], checkIn(hidden.indexOf(x[0]) < 0), x[1]]; });
      var save = act('حفظ', '', function (b) {
        var known = boxes.map(function (x) { return x[0]; });
        var next = hidden.filter(function (id) { return known.indexOf(id) < 0; }).concat(boxes.filter(function (x) { return !x[1].checked; }).map(function (x) { return x[0]; }));
        run(b, function () { return Z.write('app_config', 'features', 'upsert', { svc_hidden: next }); }, 'انحفظ', 'تعديل ظهور الخدمات');
      });
      return h('div', null, h('p', { class: 'muted' }, 'المعلّم ظاهر للناس، ويوصلهم خلال دقيقة بلا تحديث.'), boxes.map(function (x) { return checkRow(x[1], x[2]); }), h('div', { class: 'actions' }, save));
    });
  } };

  // ───── راشد : التحكم عن بعد ─────
  var RASHED_OFF = [['route', 'مسار الزيارة'], ['near', 'الأقرب لك'], ['wa', 'رسالة واتساب لمحل'], ['ask', 'نشر سؤال في اسأل الزلفي'], ['draft', 'كتابة نص لصاحب المحل'], ['remember', 'حفظ التفضيلات'], ['choices', 'أزرار الخيارات'], ['support', 'زر الدعم']];
  var RASHED_SKINS = [['business', 'بطاقة المحل'], ['landmark', 'بطاقة المعلم'], ['events', 'بطاقة الفعالية'], ['association', 'بطاقة الجمعية']];
  PAGES.rashed = { title: 'راشد', render: function () {
    return Promise.all([configRows(), Z.call('/api/v1/assistant/stats').catch(function () { return null; })]).then(function (r) {
      var c = r[0].rashed || {}, lim = r[0].assistant || {}, stats = r[1];
      var num = function (v, d) { return h('input', { type: 'number', min: '0', step: 'any', value: v == null ? d : v }); };
      var enabled = checkIn(lim.enabled !== false), daily = num(lim.daily, 5), weekly = num(lim.weekly, 10), monthly = num(lim.monthly, 30), budget = num(lim.budgetUsd, 5);
      var title = textIn(c.title, 80), subtitle = textIn(c.subtitle, 200), hint = textIn(c.hint, 40);
      var suggestions = areaIn((c.suggestions || []).join('\n'), 500);
      var banner = areaIn(c.banner, 8000, true);
      var instructions = areaIn(c.instructions, 1500);
      var off = RASHED_OFF.map(function (x) { return [x[0], checkIn((c.off || []).indexOf(x[0]) < 0), x[1]]; });
      var skins = RASHED_SKINS.map(function (x) { return [x[0], areaIn((c.skins || {})[x[0]], 8000, true), x[1]]; });
      var boxList = h('div'), boxes = [];
      function addBox(b) {
        var row = { key: textIn(b.key, 20, true), use: textIn(b.use, 200), fields: textIn((b.fields || []).join(', '), 200, true), html: areaIn(b.html, 8000, true) };
        var el = h('div', null, h('h3', null, 'صندوق'), fieldOf('الرمز (إنجليزي)', row.key), fieldOf('متى يستعمله راشد', row.use), fieldOf('الحقول (إنجليزي، مفصولة بفاصلة)', row.fields), fieldOf('الشكل HTML : اكتب {{اسم_الحقل}} مكان القيمة', row.html),
          act('حذف الصندوق', 'd', function () { boxes.splice(boxes.indexOf(row), 1); el.remove(); }));
        boxes.push(row); boxList.appendChild(el);
      }
      (c.boxes || []).forEach(addBox);
      var saveLimits = act('حفظ الحدود', '', function (b) {
        run(b, function () { return Z.write('app_config', 'assistant', 'upsert', { enabled: enabled.checked, daily: Number(daily.value) || 0, weekly: Number(weekly.value) || 0, monthly: Number(monthly.value) || 0, budgetUsd: Number(budget.value) || 0 }); }, 'انحفظ', 'تعديل حدود راشد');
      });
      var saveAll = act('حفظ الصفحة والمخرجات', '', function (b) {
        var skinOut = {};
        skins.forEach(function (x) { if (x[1].value.trim()) skinOut[x[0]] = x[1].value.trim(); });
        var out = boxes.map(function (x) { return { key: x.key.value.trim(), use: x.use.value.trim(), fields: x.fields.value.split(',').map(function (f) { return f.trim(); }).filter(Boolean), html: x.html.value.trim() }; });
        if (out.some(function (x) { return !/^[a-z0-9_]{1,20}$/i.test(x.key) || !x.use || !x.html; })) return Z.toast('كل صندوق يحتاج رمزاً إنجليزياً وشرط استعمال وشكلاً', true);
        run(b, function () {
          return Z.write('app_config', 'rashed', 'upsert', { title: title.value.trim(), subtitle: subtitle.value.trim(), hint: hint.value.trim(), suggestions: lines(suggestions.value).slice(0, 6), banner: banner.value.trim(), instructions: instructions.value.trim(), off: off.filter(function (x) { return !x[1].checked; }).map(function (x) { return x[0]; }), boxes: out, skins: skinOut });
        }, 'انحفظ', 'تعديل صفحة راشد ومخرجاته');
      });
      return h('div', null,
        stats ? h('p', { class: 'muted' }, 'أسئلة اليوم : ' + ar(stats.today) + '، هذا الشهر : ' + ar(stats.questions) + '، الصرف : ' + Number(stats.spentUsd || 0).toFixed(2) + ' دولار') : null,
        h('h3', null, 'التشغيل والحدود'), checkRow(enabled, 'راشد يعمل'), fieldOf('أسئلة اليوم لكل مستخدم', daily), fieldOf('الأسبوع', weekly), fieldOf('الشهر', monthly), fieldOf('ميزانية الشهر بالدولار', budget), h('div', { class: 'actions' }, saveLimits),
        h('h3', null, 'صفحته'), h('p', { class: 'muted' }, 'الفارغ يبقى على الأصل.'), fieldOf('الترحيب', title), fieldOf('السطر تحته', subtitle), fieldOf('تلميح خانة الكتابة', hint), fieldOf('الأسئلة المقترحة (سطر لكل سؤال، إلى ٦)', suggestions),
        fieldOf('إعلان أو ميزة أعلى الصفحة (HTML). الروابط : zulfi://events أو zulfi://section/المعرف أو zulfi://ask?text=السؤال', banner),
        h('h3', null, 'سلوكه'), fieldOf('تعليمات إضافية (لا تكتب أسراراً، الإعداد مقروء للتطبيق)', instructions), off.map(function (x) { return checkRow(x[1], x[2]); }),
        h('h3', null, 'أشكال البطاقات'), h('p', { class: 'muted' }, 'HTML فيه {{name}} {{about}} {{address}} {{image}} و {{link}} لفتح الصفحة. الفارغ يبقي بطاقة التطبيق.'), skins.map(function (x) { return fieldOf(x[2], x[1]); }),
        h('h3', null, 'صناديق جديدة'), boxList, act('صندوق جديد', 'o', function () { if (boxes.length < 8) addBox({}); }),
        h('div', { class: 'actions' }, saveAll));
    });
  } };

  // ───── إشعار «حدّث التطبيق» لمن إصداره أقدم من رقم معيّن ─────
  function verParts(v) {
    var p = String(v || '').split('+'), n = p[0].split('.').map(function (x) { return parseInt(x, 10) || 0; });
    while (n.length < 3) n.push(0);
    return [n[0], n[1], n[2], parseInt(p[1], 10) || 0];
  }
  function olderThan(a, b) {
    var x = verParts(a), y = verParts(b);
    for (var i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] < y[i];
    return false;
  }
  function updateNotice() {
    var platform = h('select', null, h('option', { value: 'ios' }, 'آيفون'), h('option', { value: 'android' }, 'أندرويد'));
    var version = h('input', { dir: 'ltr', value: '2.1.0', maxlength: '12' });
    var title = h('input', { maxlength: '80', value: 'تحديث جديد لدليل الزلفي' });
    var body = h('textarea', { maxlength: '400', value: 'حدّث التطبيق من المتجر لتستفيد من آخر المزايا والتحسينات.' });
    var info = h('p', { class: 'muted', role: 'status' });
    var ids = [], ticket = 0;
    function reset() { ids = []; ticket++; send.disabled = true; info.textContent = ''; }
    var count = act('احسب الأجهزة', 'o', function (b) {
      var v = version.value.trim();
      if (!/^\d+\.\d+\.\d+(\+\d+)?$/.test(v)) return Z.toast('اكتب رقم الإصدار مثل 2.1.0', true);
      reset(); b.disabled = true; info.textContent = 'جاري جلب الأجهزة';
      var mine = ticket;
      Promise.all([Z.call('/device-versions'), Z.load('devices', true)]).then(function (r) {
        b.disabled = false;
        if (mine !== ticket) return;
        var all = (r[0] && r[0].devices) || {}, tokens = {};
        r[1].forEach(function (d) { if (d.tokens && d.tokens.length) tokens[d.id] = true; });
        var old = Object.keys(all).filter(function (id) { return all[id].p === platform.value && olderThan(all[id].v, v); });
        ids = old.filter(function (id) { return tokens[id]; });
        info.textContent = 'أجهزة أقدم من ' + v + ' : ' + ar(old.length) + '، يوصل الإشعار منها إلى ' + ar(ids.length);
        send.disabled = !ids.length;
      }).catch(function (e) { b.disabled = false; info.textContent = ''; Z.toast('تعذّر جلب الأجهزة : ' + Z.errText(e), true); });
    });
    var send = act('إرسال إشعار التحديث', '', function (b) {
      var t = title.value.trim(), x = body.value.trim(), list = ids.slice();
      if (!t || !x) return Z.toast('اكتب العنوان والنص', true);
      if (!list.length || !confirm('يوصل الإشعار الآن إلى ' + ar(list.length) + ' جهاز\n\n' + t + '\n' + x)) return;
      var chunks = [];
      for (var i = 0; i < list.length; i += 200) chunks.push(list.slice(i, i + 200));
      run(b, function () {
        return chunks.reduce(function (p, c) {
          return p.then(function () {
            return Z.write('push_targeted', Z.newId(), 'create', { title: t, body: x, targets: c.map(function (id) { return { device: id }; }), urgent: false, status: 'queued', by: Z.S.uid, at: NOW });
          });
        }, Promise.resolve());
      }, 'انرسل', 'إشعار تحديث إلى ' + list.length + ' جهاز');
    });
    send.disabled = true;
    platform.addEventListener('change', reset);
    version.addEventListener('input', reset);
    return h('div', { class: 'card narrow' }, h('h2', { class: 'sec' }, 'إشعار «حدّث التطبيق»'),
      h('label', null, 'الجهاز'), platform, h('label', null, 'لكل من إصداره أقدم من'), version,
      h('label', null, 'العنوان'), title, h('label', null, 'النص'), body, info,
      h('div', { class: 'actions' }, count, send));
  }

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
        updateNotice(),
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
          act('حظر جهازه', 'd', function (b) { if (confirm('تحظر أجهزة «' + name + '» من التطبيق ؟')) run(b, function () { return Z.call('/device-ban', { uid: u.id, banned: true }); }, 'انحظر الجهاز', 'حظر أجهزة ' + name); }),
          act('رفع حظر الجهاز', 'o', function (b) { run(b, function () { return Z.call('/device-ban', { uid: u.id, banned: false }); }, 'انرفع', 'رفع حظر أجهزة ' + name); }),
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

  // طلبات الناس للجمعيات ولقراء الزلفي : الإدارة تراها كلها وترد باسم الجهة
  var REQ_TYPES = { recitation: 'إضافة تلاوة', question: 'سؤال', volunteer: 'تطوع', suggestion: 'اقتراح', other: 'طلب آخر' };
  PAGES.orgreq = { title: 'طلبات الجهات', render: function () {
    return Z.call('/api/v1/org/requests?org=all').then(function (j) {
      var rows = (j && j.items) || [];
      function form(r) {
        var reply = h('textarea', { rows: 5, maxlength: 1500 });
        reply.value = r.reply || '';
        var phone = r.phone ? h('p', null, 'الجوال : ' + r.phone) : null;
        var box = h('div', null,
          h('p', { class: 'muted' }, (r.orgName || r.org) + ' ، ' + (REQ_TYPES[r.type] || r.type) + ' ، ' + Z.date(r.at)),
          h('p', null, r.name));
        if (phone) box.appendChild(phone);
        [h('p', null, r.text), fieldOf('الرد (يصل صاحب الطلب داخل التطبيق)', reply),
          h('div', { class: 'actions' },
            act('إرسال الرد', '', function (b) { run(b, function () { return Z.call('/api/v1/org/reply', { id: r.id, reply: reply.value.trim() }); }, 'انرسل', 'رد على طلب «' + (r.orgName || r.org) + '»'); }),
            act('حذف', 'd', function (b) { if (confirm('حذف الطلب نهائياً ؟')) run(b, function () { return Z.call('/api/v1/org/reply', { id: r.id, remove: true }); }, 'انحذف', 'حذف طلب «' + (r.orgName || r.org) + '»'); }))
        ].forEach(function (n) { Z.add(box, n); });
        return box;
      }
      return table(rows, [['الجهة', function (r) { return r.orgName || r.org; }], ['النوع', function (r) { return REQ_TYPES[r.type] || r.type; }], ['المرسل', function (r) { return r.name; }], ['الحالة', function (r) { return r.status === 'done' ? 'تم' : 'جديد'; }], ['التاريخ', function (r) { return Z.date(r.at); }]],
        { search: ['name', 'text', 'orgName'], open: function (r) { drawer(r.name, form(r)); } });
    });
  } };

  var NAV = [
    ['', [['home', 'الرئيسية']]],
    ['الوارد', [['claims', 'استلام المحلات'], ['edits', 'تعديلات المحلات'], ['submissions', 'المساهمات'], ['support', 'رسائل الدعم'], ['orgreq', 'طلبات الجهات'], ['reports', 'البلاغات']]],
    ['المحتوى', [['businesses', 'المحلات'], ['landmarks', 'المعالم'], ['figures', 'الشخصيات'], ['events', 'الفعاليات'], ['matches', 'المباريات'], ['questions', 'الأسئلة'], ['ads', 'الحراج'], ['couriers', 'المناديب'], ['associations', 'الجمعيات'], ['sections', 'أقسام الخدمات'], ['services', 'خدمات التطبيق'], ['rashed', 'راشد'], ['memories', 'الذاكرة'], ['banners', 'البنرات']]],
    ['التواصل', [['notify', 'الإشعارات']]],
    ['النظام', [['users', 'الحسابات'], ['errors', 'الأخطاء'], ['audit', 'سجل العمليات'], ['trash', 'المحذوفات']]],
  ];

  var mainEl, side, seq = 0;
  window.ZAGroup = function (name) { if (!NAV.some(function (g) { return g[0] === name; })) NAV.splice(NAV.length - 1, 0, [name, []]); };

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

  window.ZAUI = { PAGES: PAGES, CATS: CATS, table: table, drawer: drawer, closeDrawer: closeDrawer, run: run, act: act, st: st, details: details, shots: shots, waLink: waLink };

  // لا تُعرض اللوحة داخل إطار موقع آخر
  if (window.top !== window.self) { $app.textContent = ''; return; }
  window.addEventListener('hashchange', function () { closeDrawer(); render(); });
  if (window.ADMIN_DEMO) { shell(); render(); extras(); }
  else if (Z.S.rt) Z.token().then(function () { shell(); render(); extras(); }).catch(login);
  else login();
})();
