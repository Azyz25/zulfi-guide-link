// المحتوى : المحلات (كل الحقول والدوام والصور)، التوثيق، التصنيفات، وبقية الأقسام بنماذج إضافة وتعديل.
(function () {
  'use strict';
  var Z = window.ZA, U = window.ZAUI, K = window.ZAKit, h = Z.h, ar = Z.ar, date = Z.date, NOW = Z.NOW;
  var P = U.PAGES;
  var CATS = [['food', 'مطاعم'], ['cafe', 'مقاهي وحلويات'], ['grocery', 'بقالات وأسواق']];
  function categories() {
    return K.config('categories').then(function (c) {
      var list = (c.items || []).map(function (x) { return [x.id, x.name]; });
      return list.length ? list : Object.keys(U.CATS).map(function (k) { return [k, U.CATS[k]]; });
    }).catch(function () { return CATS; });
  }
  var lower = function (s) { return String(s || '').toLowerCase(); };

  function csv(rows, cats) {
    var names = {}; cats.forEach(function (c) { names[c[0]] = c[1]; });
    var head = ['الاسم', 'التصنيف', 'الجوال', 'واتساب', 'العنوان', 'خط العرض', 'خط الطول', 'الحالة'];
    var cell = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var text = [head].concat(rows.map(function (r) { return [r.name, names[r.category] || r.category, r.phone, r.whatsapp, r.address, r.lat, r.lng, r.status]; })).map(function (l) { return l.map(cell).join(','); }).join('\r\n');
    var a = h('a', { href: URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv' })), download: 'zulfi-businesses.csv' });
    document.body.appendChild(a); a.click(); a.remove();
  }

  function bizFields(cats) {
    return [['name', 'الاسم'], ['category', 'التصنيف', 'sel', cats], ['status', 'الحالة', 'sel', K.LIVE], ['description', 'الوصف', 'area'], ['phone', 'الجوال', 'ltr'], ['whatsapp', 'واتساب', 'ltr'], ['website', 'الموقع أو حساب التواصل', 'ltr'],
      ['address', 'العنوان'], ['lat', 'خط العرض', 'num'], ['lng', 'خط الطول', 'num'], ['mobile', 'نشاط متنقل (بلا موقع ثابت)', 'bool'], ['coverage', 'نطاق الخدمة (للمتنقل)'], ['verified', 'موثّق', 'bool'],
      ['hoursKnown', 'أوقات الدوام معروفة', 'bool'], ['hours', 'أوقات الدوام', 'hours'], ['logo', 'الشعار', 'img', 'logo'], ['photos', 'الصور', 'imgs', 'shop']];
  }
  // رابط خرائط فيه الإحداثيات أو نص «lat,lng»
  function coords(text) {
    var m = /@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(text) || /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(text) || /(-?\d{1,2}\.\d{3,}),\s*(-?\d{1,3}\.\d{3,})/.exec(text);
    return m ? [Number(m[1]), Number(m[2])] : null;
  }
  function bizCfg(cats) {
    return {
      coll: 'businesses', one: 'محل', fields: bizFields(cats),
      before: function (d, r, form) {
        var name = form.get('name'), lat = form.get('lat'), lng = form.get('lng');
        if (!name) return 'اكتب اسم المحل';
        if (!r) { d.lat = lat || 0; d.lng = lng || 0; d.createdAt = NOW; }
        if (d.hours && Object.keys(d.hours).length) d.hoursKnown = true;
        if (form.get('status') === 'published' && !lat && !lng && !form.get('mobile')) return 'محل بلا موقع : ضع الإحداثيات أو علّم «متنقل» واكتب النطاق';
      },
      extra: null,
    };
  }
  function openBiz(cats, r) {
    var cfg = bizCfg(cats);
    cfg.extra = function (b, form) {
      var link = h('input', { dir: 'ltr', placeholder: 'الصق رابط خرائط قوقل أو الإحداثيات' });
      return h('div', null,
        h('div', { class: 'actions' },
          b.phone ? h('a', { class: 'btn o', href: 'tel:' + b.phone }, 'اتصال') : null,
          b.whatsapp || b.phone ? U.waLink(b.whatsapp || b.phone) : null,
          b.lat ? h('a', { class: 'btn o', target: '_blank', rel: 'noopener', href: 'https://maps.google.com/?q=' + b.lat + ',' + b.lng }, 'الموقع على الخريطة') : null,
          b.status === 'published' ? h('a', { class: 'btn o', target: '_blank', rel: 'noopener', href: 'https://zulfi.azyz.site/p/' + b.id + '/' }, 'صفحته بالموقع') : null,
          b.ownerUid ? U.act('فك ربط المالك', 'd', function (btn) { if (confirm('تفك ربط المالك عن «' + b.name + '» ؟')) U.run(btn, function () { return Z.write('businesses', b.id, 'update', { ownerUid: { $del: true } }); }, 'انفك الربط', 'فك ربط مالك «' + b.name + '»'); }) : null),
        h('label', null, 'تعبئة الموقع من رابط'), link, h('div', { class: 'actions' }, U.act('خذ الإحداثيات', 'o', function () {
          var c = coords(link.value);
          if (!c) return Z.toast('الرابط المختصر ما فيه إحداثيات، افتحه وانسخ الرابط الكامل', true);
          var nums = form.el.querySelectorAll('input[type=number]');
          nums[0].value = c[0]; nums[1].value = c[1]; Z.toast('انعبّت، اضغط حفظ');
        })));
    };
    // المساعد (اتصال وإحداثيات) يظهر عند تعديل محل موجود
    K.editDrawer(cfg, r);
  }
  function bizTable(rows, cats, filterFn) {
    var names = {}; cats.forEach(function (c) { names[c[0]] = c[1]; });
    var opts = [['st:pending', 'ينتظر النشر'], ['st:published', 'المنشور'], ['st:rejected', 'المخفي'], ['x:nohours', 'بلا أوقات دوام'], ['x:nophone', 'بلا جوال'], ['x:noloc', 'بلا موقع'], ['x:nophoto', 'بلا صور'], ['x:verify', 'طالب توثيق']]
      .concat(cats.map(function (c) { return ['c:' + c[0], c[1]]; }));
    return U.table(rows, [['الاسم', function (r) { return r.name; }], ['التصنيف', function (r) { return names[r.category] || r.category; }], ['الجوال', function (r) { return r.phone; }],
      ['الدوام', function (r) { return r.hoursKnown ? 'معروف' : ''; }], ['الحالة', function (r) { return U.st(r.status || 'pending'); }]],
    { search: ['name', 'phone', 'whatsapp', 'address'], filter: { all: 'كل التصنيفات والحالات', options: opts, match: filterFn || function (r, v) {
      var p = v.split(':');
      if (p[0] === 'st') return (r.status || 'pending') === p[1];
      if (p[0] === 'c') return r.category === p[1];
      return { nohours: !r.hoursKnown, nophone: !r.phone, noloc: !r.lat && !r.mobile, nophoto: !(r.photos || []).length, verify: !!r.verifyRequested && !r.verified }[p[1]];
    } }, open: function (r) { openBiz(cats, r); } });
  }
  function byName(a, b) { return String(a.name || '').localeCompare(String(b.name || ''), 'ar'); }

  P.businesses = { title: 'المحلات', render: function () {
    return Promise.all([Z.load('businesses'), categories()]).then(function (r) {
      var rows = r[0].slice().sort(byName), cats = r[1];
      var to = h('select', { 'aria-label': 'تصنيف النقل' }, cats.map(function (c) { return h('option', { value: c[0] }, c[1]); }));
      var find = h('input', { placeholder: 'كلمة في الاسم' });
      return h('div', null,
        h('div', { class: 'actions' },
          U.act('إضافة محل', '', function () { openBiz(cats, null); }),
          U.act('تصدير Excel (CSV)', 'o', function () { csv(rows, cats); }),
          U.act('نقل مجموعة لتصنيف', 'o', function () {
            U.drawer('نقل مجموعة محلات', h('div', null, h('label', null, 'كل محل اسمه يحتوي'), find, h('label', null, 'انقله إلى'), to, h('div', { class: 'actions' }, U.act('نقل', '', function (b) {
              var w = lower(find.value.trim());
              var hit = w.length < 2 ? [] : rows.filter(function (x) { return lower(x.name).indexOf(w) >= 0; });
              if (!hit.length) return Z.toast('ما فيه محلات تطابق', true);
              if (hit.length > 100) return Z.toast('أكثر من ١٠٠ محل، ضيّق الكلمة', true);
              if (!confirm('ينتقل ' + ar(hit.length) + ' محل :\n' + hit.slice(0, 12).map(function (x) { return x.name; }).join('\n'))) return;
              U.run(b, function () { return hit.reduce(function (p, x) { return p.then(function () { return Z.write('businesses', x.id, 'update', { category: to.value }); }); }, Promise.resolve()); }, 'انتقلت', 'نقل ' + hit.length + ' محل لتصنيف');
            }))));
          })),
        bizTable(rows, cats));
    });
  } };

  P.hours = { title: 'أوقات المحلات', render: function () {
    return Promise.all([Z.load('businesses'), categories()]).then(function (r) {
      var cats = r[1], rows = r[0].filter(function (x) { return x.status === 'published'; }).sort(byName);
      var none = rows.filter(function (x) { return !x.hoursKnown; }).length;
      function open(b) {
        var w = K.hours(b.hours);
        U.drawer(b.name, h('div', null, b.phone ? h('p', null, 'الجوال : ' + b.phone) : null, w.el, h('div', { class: 'actions' }, U.act('حفظ الدوام', '', function (btn) {
          var v = w.get(), known = Object.keys(v).length > 0;
          U.run(btn, function () { return Z.write('businesses', b.id, 'update', { hours: v, hoursKnown: known }); }, 'انحفظ', 'تعديل دوام «' + b.name + '»');
        }))));
      }
      return h('div', null, h('p', { class: 'muted' }, ar(none) + ' محل منشور بلا أوقات دوام'),
        U.table(rows, [['الاسم', function (x) { return x.name; }], ['الجوال', function (x) { return x.phone; }], ['الدوام', function (x) { return x.hoursKnown ? 'معروف' : 'ناقص'; }]],
          { search: ['name', 'phone'], initial: 'no', filter: { all: 'الكل', options: [['no', 'الناقصة'], ['yes', 'المعروفة']], match: function (x, v) { return v === 'no' ? !x.hoursKnown : !!x.hoursKnown; } }, open: open }));
    });
  } };

  P.verify = { title: 'التوثيق', render: function () {
    return Z.load('businesses').then(function (all) {
      var rows = all.filter(function (x) { return x.verifyRequested || x.verified; }).sort(function (a, b) { return (a.verified ? 1 : 0) - (b.verified ? 1 : 0); });
      return U.table(rows, [['المحل', function (x) { return x.name; }], ['الجوال', function (x) { return x.phone; }], ['الحالة', function (x) { return x.verified ? 'موثّق' : 'يطلب التوثيق'; }]], { search: ['name', 'phone'], open: function (b) {
        U.drawer(b.name, h('div', null, U.details(b, ['photos', 'logo', 'hours', 'menu', 'offers', 'reviews', 'gReviews', 'stats', 'hoursEst']), h('div', { class: 'actions' },
          U.act(b.verified ? 'سحب التوثيق' : 'توثيق', b.verified ? 'd' : '', function (btn) { U.run(btn, function () { return Z.write('businesses', b.id, 'update', { verified: !b.verified, verifyRequested: false }); }, 'تم', (b.verified ? 'سحب توثيق «' : 'توثيق «') + b.name + '»'); }),
          !b.verified ? U.act('رفض الطلب', 'o', function (btn) { U.run(btn, function () { return Z.write('businesses', b.id, 'update', { verifyRequested: false }); }, 'انرفض', 'رفض توثيق «' + b.name + '»'); }) : null,
          b.phone ? U.waLink(b.phone) : null)));
      } });
    });
  } };

  // ───── تصنيفات الدليل وبنراتها ─────
  P.categories = { title: 'تصنيفات الدليل', render: function () {
    return Promise.all([K.config('categories'), K.config('category_banners'), Z.load('businesses')]).then(function (r) {
      var items = JSON.parse(JSON.stringify(r[0].items || [])), banners = r[1], count = {};
      r[2].forEach(function (b) { count[b.category] = (count[b.category] || 0) + 1; });
      var list = h('div');
      function save(b, log) { K.saveConfig(b, 'categories', { items: items }, log); }
      function draw() {
        list.textContent = '';
        items.forEach(function (c, i) {
          var name = h('input', { value: c.name, maxlength: '40' }), hidden = h('input', { type: 'checkbox', checked: c.hidden });
          name.addEventListener('input', function () { c.name = name.value.trim(); });
          hidden.addEventListener('change', function () { c.hidden = hidden.checked; });
          function move(d) { var j = i + d; if (j < 0 || j >= items.length) return; items.splice(i, 1); items.splice(j, 0, c); draw(); }
          list.appendChild(h('div', { class: 'card row' }, name, h('span', { class: 'muted' }, ar(count[c.id] || 0) + ' محل'), h('label', { class: 'check' }, hidden, 'مخفي'),
            U.act('فوق', 'o', function () { move(-1); }), U.act('تحت', 'o', function () { move(1); }),
            U.act('البنر', 'o', function () {
              var f = K.form([['url', 'صورة بنر «' + c.name + '»', 'img', 'category']], { url: banners[c.id] || '' });
              U.drawer('بنر التصنيف', h('div', null, f.el, h('div', { class: 'actions' }, U.act('حفظ', '', function (b) { var d = {}; d[c.id] = f.get('url'); K.saveConfig(b, 'category_banners', d, 'بنر تصنيف «' + c.name + '»'); }))));
            })));
        });
      }
      draw();
      var nid = h('input', { dir: 'ltr', placeholder: 'معرّف إنجليزي مثل gifts' }), nname = h('input', { placeholder: 'اسم التصنيف' });
      return h('div', null, h('div', { class: 'actions' }, U.act('حفظ التصنيفات والترتيب', '', function (b) { save(b, 'تعديل تصنيفات الدليل'); })), list,
        h('div', { class: 'card narrow' }, h('h3', null, 'تصنيف جديد'), h('label', null, 'المعرّف'), nid, h('label', null, 'الاسم'), nname, h('div', { class: 'actions' }, U.act('إضافة', 'o', function (b) {
          var id = nid.value.trim().toLowerCase();
          if (!/^[a-z_]{2,30}$/.test(id) || !nname.value.trim()) return Z.toast('اكتب المعرّف بالإنجليزي والاسم', true);
          if (items.some(function (x) { return x.id === id; })) return Z.toast('المعرّف موجود', true);
          items.push({ id: id, name: nname.value.trim(), icon: 'store', hidden: false }); save(b, 'تصنيف جديد «' + nname.value.trim() + '»');
        }))));
    });
  } };

  // ───── بقية الأقسام ─────
  function add(key, cfg) { cfg.title = P[key] ? P[key].title : cfg.title; P[key] = K.section(cfg); }
  add('landmarks', { coll: 'landmarks', one: 'معلم', fields: [['name', 'الاسم'], ['status', 'الحالة', 'sel', K.LIVE], ['type', 'النوع', 'text', ['natural', 'heritage', 'park', 'market']], ['description', 'الوصف', 'area'], ['built', 'تاريخ البناء'], ['fee', 'الرسوم'], ['hours', 'أوقات الزيارة'], ['phone', 'الجوال', 'ltr'], ['lat', 'خط العرض', 'num'], ['lng', 'خط الطول', 'num'], ['must', 'من المعالم اللي لا تفوتك', 'bool'], ['rank', 'الترتيب', 'num'], ['tourOrder', 'ترتيبه في الجولة', 'num'], ['audience', 'يناسب (كل واحد بسطر)', 'lines'], ['highlights', 'مميزاته (كل واحدة بسطر)', 'lines'], ['photos', 'الصور', 'imgs', 'landmark'], ['credit', 'مصدر الصور']], sort: function (a, b) { return (a.rank || 999) - (b.rank || 999); } });
  add('figures', { coll: 'figures', one: 'شخصية', fields: [['name', 'الاسم'], ['title', 'التصنيف', 'text', ['وجهاء الزلفي', 'شيخ ووجيه', 'قاضٍ']], ['status', 'الحالة', 'sel', K.LIVE], ['summary', 'نبذة قصيرة', 'area'], ['bio', 'السيرة', 'area'], ['born', 'سنة الميلاد (هجري)', 'num'], ['deceased', 'متوفى', 'bool'], ['died', 'سنة الوفاة (هجري)', 'num'], ['source', 'المصدر']], cols: [['الاسم', function (r) { return r.name; }], ['التصنيف', function (r) { return r.title; }], ['الحالة', function (r) { return U.st(r.status); }]], sort: byName, before: function (d) { if (d.name) d.tokens = d.name.split(/\s+/).filter(Boolean); } });
  add('events', { coll: 'events', one: 'فعالية', fields: [['title', 'العنوان'], ['status', 'الحالة', 'sel', K.LIVE], ['start', 'البداية', 'time'], ['end', 'النهاية', 'time'], ['place', 'المكان'], ['mapUrl', 'رابط الخريطة', 'ltr'], ['description', 'الوصف', 'area'], ['image', 'الصورة', 'img', 'banner']], before: function (d, r, f) { if (!f.get('title') || !f.get('start')) return 'اكتب العنوان وموعد البداية'; d.updatedAt = NOW; } });
  add('matches', { coll: 'matches', one: 'مباراة', fields: [['category', 'الفئة', 'text', ['الفريق الأول', 'الشباب', 'الناشئين']], ['opponent', 'الخصم'], ['competition', 'البطولة'], ['venue', 'الملعب'], ['home', 'على أرضنا', 'bool', true], ['start', 'الموعد', 'time'], ['state', 'حالة المباراة', 'sel', [['scheduled', 'قادمة'], ['live', 'مباشرة'], ['finished', 'انتهت']]], ['ours', 'أهدافنا', 'num'], ['theirs', 'أهداف الخصم', 'num'], ['status', 'الظهور', 'sel', K.LIVE]], cols: [['الخصم', function (r) { return r.opponent; }], ['الموعد', function (r) { return date(r.start); }], ['النتيجة', function (r) { return r.ours == null ? '' : ar(r.ours) + ' : ' + ar(r.theirs); }]], search: ['opponent', 'competition'], label: function (r) { return r.opponent; }, before: function (d, r, f) { if (!f.get('opponent') || !f.get('start')) return 'اكتب الخصم والموعد'; },
    top: function () {
      var box = h('div'); K.config('club').then(function (c) { var f = K.form([['logo', 'شعار النادي', 'img', 'official']], c); box.appendChild(h('div', { class: 'card narrow' }, f.el, h('div', { class: 'actions' }, U.act('حفظ الشعار', 'o', function (b) { K.saveConfig(b, 'club', { logo: f.get('logo') }, 'تعديل شعار النادي'); })))); }); return box;
    } });
  add('memories', { coll: 'memories', one: 'عنصر', fields: [['kind', 'النوع', 'text', ['photo', 'beforeAfter']], ['title', 'العنوان'], ['place', 'المكان'], ['year', 'السنة'], ['description', 'الوصف', 'area'], ['oldPhoto', 'الصورة القديمة', 'img', 'memory'], ['newPhoto', 'الصورة الحديثة (للمقارنة)', 'img', 'memory'], ['order', 'الترتيب', 'num'], ['status', 'الحالة', 'sel', K.LIVE]] });
  add('banners', { coll: 'banners', one: 'بنر', fields: [['title', 'العنوان'], ['subtitle', 'السطر الثاني'], ['kind', 'النوع', 'sel', [['image', 'صورة'], ['video', 'فيديو']]], ['mediaUrl', 'الصورة', 'img', 'banner'], ['link', 'يفتح (رابط أو مسار مثل /events)', 'ltr'], ['order', 'الترتيب', 'num'], ['status', 'الحالة', 'sel', K.LIVE]], sort: function (a, b) { return (a.order || 0) - (b.order || 0); }, label: function (r) { return r.title || r.link || 'بنر'; }, before: function (d) { d.updatedAt = NOW; } });
  window.ZAPanel({ key: 'popups', title: 'النوافذ المنبثقة', group: 'التواصل', icon: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4 9h16"/>', render: K.section({ coll: 'popups', one: 'نافذة', fields: [['title', 'العنوان'], ['body', 'النص', 'area'], ['kind', 'النوع', 'sel', [['image', 'صورة'], ['text', 'نص'], ['video', 'فيديو']]], ['imageUrl', 'الصورة', 'img', 'popup'], ['buttonLabel', 'نص الزر'], ['link', 'رابط الزر', 'ltr'], ['size', 'الحجم', 'sel', [['medium', 'وسط'], ['small', 'صغير'], ['large', 'كبير']]], ['everyTime', 'تظهر كل مرة يفتح التطبيق', 'bool'], ['status', 'الحالة', 'sel', K.LIVE]], before: function (d) { d.updatedAt = NOW; } }).render });

  // ستوريات الرئيسية : دوائر، وكل دائرة فيها شرائح
  var slideFields = [['image', 'صورة الشريحة', 'img', 'highlight'], ['video', 'رابط فيديو (اختياري)', 'ltr'], ['seconds', 'مدة العرض بالثواني', 'num'], ['showButton', 'يظهر زر', 'bool'], ['buttonLabel', 'نص الزر'], ['link', 'رابط الزر', 'ltr']];
  function group(r) {
    var head = K.form([['title', 'اسم الدائرة'], ['cover', 'صورة الغلاف', 'img', 'highlight'], ['order', 'الترتيب', 'num'], ['status', 'الحالة', 'sel', K.LIVE]], r);
    var slides = [], box = h('div');
    function addSlide(s) {
      var f = K.form(slideFields, s || { seconds: 6 });
      var el = h('div', { class: 'card' }, f.el, U.act('حذف الشريحة', 'd', function () { slides.splice(slides.indexOf(f), 1); el.remove(); }));
      slides.push(f); box.appendChild(el);
    }
    ((r && r.slides) || []).forEach(addSlide);
    U.drawer(r ? r.title : 'دائرة جديدة', h('div', null, head.el, h('h3', null, 'الشرائح'), box, U.act('إضافة شريحة', 'o', function () { addSlide(); }), h('div', { class: 'actions' },
      U.act('حفظ', '', function (b) {
        var out = slides.map(function (f) { var s = { image: f.get('image'), buttonLabel: f.get('buttonLabel'), link: f.get('link'), seconds: f.get('seconds') || 6, showButton: f.get('showButton') }; if (f.get('video')) s.video = f.get('video'); return s; });
        var title = head.get('title');
        if (!title || !out.length) return Z.toast('اكتب الاسم وأضف شريحة', true);
        U.run(b, function () { return Z.write('story_groups', r ? r.id : Z.newId(), r ? 'update' : 'create', { title: title, cover: head.get('cover'), order: head.get('order') || 0, status: head.get('status'), slides: out, updatedAt: NOW }); }, 'انحفظ', 'ستوري الرئيسية «' + title + '»');
      }),
      r ? U.act('حذف', 'd', function (b) { if (confirm('تحذف الدائرة ؟')) U.run(b, function () { return Z.write('story_groups', r.id, 'delete'); }, 'انحذف', 'حذف دائرة «' + r.title + '»'); }) : null)));
  }
  window.ZAPanel({ key: 'highlights', title: 'ستوريات الرئيسية', group: 'المحتوى', icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>', render: function () {
    return Z.load('story_groups').then(function (rows) {
      rows = rows.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
      return h('div', null, h('div', { class: 'actions' }, U.act('دائرة جديدة', '', function () { group(null); })), U.table(rows, [['الدائرة', function (r) { return r.title; }], ['الشرائح', function (r) { return ar((r.slides || []).length); }], ['الحالة', function (r) { return U.st(r.status); }]], { search: ['title'], open: group }));
    });
  } });

  // قهوة الجمعة : الكوفي المختار لكل جمعة
  window.ZAPanel({ key: 'coffee', title: 'قهوة الجمعة', group: 'المحتوى', icon: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1a3 3 0 0 1 0 6h-1M8 3v3M12 3v3"/>', render: function () {
    return Promise.all([K.config('friday_coffee'), Z.load('businesses')]).then(function (r) {
      var picks = r[0].picks || {}, cafes = r[1].filter(function (x) { return x.category === 'cafe' && x.status === 'published'; }).sort(byName);
      var d = new Date(); d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7));
      var rows = [0, 1, 2, 3, 4, 5].map(function (i) {
        var x = new Date(d.getTime() + i * 7 * 86400000), key = x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2);
        var sel = h('select', null, h('option', { value: '' }, 'اختيار تلقائي'), cafes.map(function (c) { return h('option', { value: c.id, selected: picks[key] === c.id }, c.name); }));
        sel.addEventListener('change', function () { var data = {}; data['picks.' + key] = sel.value || { $del: true }; Z.write('app_config', 'friday_coffee', 'upsert', data).then(function () { Z.audit('قهوة الجمعة ' + key); Z.toast('انحفظ'); }).catch(function (e) { Z.toast(Z.errText(e), true); }); });
        return h('div', { class: 'card row' }, h('b', null, 'الجمعة ' + key), sel);
      });
      return h('div', null, rows);
    });
  } });

  // ردّ رسمي على سؤال
  P.questions = K.section({ coll: 'questions', title: 'أسئلة الزلفي', one: 'سؤال', fields: [['text', 'السؤال', 'area'], ['author', 'الكاتب'], ['status', 'الحالة', 'sel', K.LIVE]], label: function (r) { return r.text; }, create: false,
    extra: function (q) {
      var answer = h('textarea', { placeholder: 'رد رسمي باسم دليل الزلفي' });
      return h('div', null, (q.answers || []).map(function (a) { return h('div', { class: 'card' }, h('b', null, a.author), h('p', null, a.text), U.act('حذف الإجابة', 'd', function (b) { if (confirm('تحذف الإجابة ؟')) U.run(b, function () { return Z.write('questions', q.id, 'update', { answers: { $remove: [a] } }); }, 'انحذفت', 'حذف إجابة'); })); }),
        h('label', null, 'ردّ رسمي'), answer, h('div', { class: 'actions' }, U.act('نشر الرد', 'o', function (b) {
          if (!answer.value.trim()) return Z.toast('اكتب الرد', true);
          U.run(b, function () { return Z.write('questions', q.id, 'update', { answers: { $union: [{ author: 'دليل الزلفي', text: answer.value.trim(), isBusiness: false, official: true, uid: Z.S.uid, at: Date.now() }] } }); }, 'انتشر الرد', 'رد رسمي على سؤال');
        })));
    } });
  P.questions.title = 'أسئلة الزلفي';
})();
