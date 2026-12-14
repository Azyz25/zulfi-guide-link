// أدوات مشتركة للأقسام الإضافية : رفع الصور، محرر الدوام، ونموذج مبني على وصف الحقول.
(function () {
  'use strict';
  var Z = window.ZA, U = window.ZAUI, h = Z.h, NOW = Z.NOW;
  var K = (window.ZAKit = {});

  // رفع صورة إلى خادم الملفات (أو وسيط تجريبي في وضع العرض)
  K.upload = function (file, kind) {
    if (window.ADMIN_DEMO) return Promise.resolve('https://zulfi.azyz.site/icon.png');
    return Z.token().then(function (t) {
      var fd = new FormData(); fd.append('file', file);
      return fetch('https://up.azyz.site/upload?kind=' + kind, { method: 'POST', headers: { Authorization: 'Bearer ' + t }, body: fd });
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'http_' + r.status); return j.url; }); });
  };
  function picker(kind, multi, done) {
    var input = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', multiple: multi, class: 'file' });
    input.addEventListener('change', function () {
      var files = Array.prototype.slice.call(input.files || []);
      if (!files.length) return;
      input.disabled = true; Z.toast('جاري الرفع');
      files.reduce(function (p, f) { return p.then(function () { return K.upload(f, kind).then(done); }); }, Promise.resolve())
        .then(function () { Z.toast('انرفعت'); input.disabled = false; input.value = ''; })
        .catch(function (e) { input.disabled = false; Z.toast(Z.errText(e), true); });
    });
    return input;
  }

  // ───── أوقات الدوام : لكل يوم فترتان، بالدقائق ؛ 1 = الاثنين ─────
  var DAYS = [['6', 'السبت'], ['7', 'الأحد'], ['1', 'الاثنين'], ['2', 'الثلاثاء'], ['3', 'الأربعاء'], ['4', 'الخميس'], ['5', 'الجمعة']];
  function hhmm(m) { m = m % 1440; return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
  function mins(s) { var p = String(s).split(':'); return Number(p[0]) * 60 + Number(p[1]); }
  K.hours = function (value) {
    var rows = DAYS.map(function (d) {
      var spans = (value && value[d[0]]) || [];
      var cells = [0, 1].map(function (i) {
        var s = spans[i];
        return [h('input', { type: 'time', value: s ? hhmm(s.o) : '', 'aria-label': d[1] + ' يفتح' }), h('input', { type: 'time', value: s ? hhmm(s.c) : '', 'aria-label': d[1] + ' يغلق' })];
      });
      return { key: d[0], label: d[1], cells: cells };
    });
    function copyAll() {
      var first = rows[0].cells;
      rows.slice(1).forEach(function (r) { r.cells.forEach(function (c, i) { c[0].value = first[i][0].value; c[1].value = first[i][1].value; }); });
      Z.toast('انتسخ دوام السبت على كل الأيام');
    }
    function read() {
      var out = {};
      rows.forEach(function (r) {
        r.cells.forEach(function (c) {
          if (!c[0].value || !c[1].value) return;
          var o = mins(c[0].value), cl = mins(c[1].value);
          if (cl <= o) cl += 1440; // يمتد بعد منتصف الليل
          (out[r.key] = out[r.key] || []).push({ o: o, c: cl });
        });
      });
      return out;
    }
    var el = h('div', { class: 'week' },
      h('p', { class: 'muted' }, 'اترك اليوم فاضي إذا مغلق. الإغلاق ١٢ الليل اكتبه 12:00 ص.'),
      rows.map(function (r) {
        return h('div', { class: 'day' }, h('b', null, r.label), r.cells.map(function (c, i) { return h('span', { class: 'span' }, h('small', null, i ? 'الفترة الثانية' : 'الفترة الأولى'), c[0], c[1]); }));
      }),
      h('div', { class: 'actions' },
        U.act('انسخ السبت للكل', 'o', copyAll),
        U.act('٢٤ ساعة', 'o', function () { rows.forEach(function (r) { r.cells[0][0].value = '00:00'; r.cells[0][1].value = '00:00'; r.cells[1][0].value = r.cells[1][1].value = ''; }); }),
        U.act('مسح', 'o', function () { rows.forEach(function (r) { r.cells.forEach(function (c) { c[0].value = c[1].value = ''; }); }); })));
    return { el: el, get: read };
  };

  // ───── حقل واحد حسب نوعه ─────
  function localTime(v) { var t = Z.ms(v); if (!t) return ''; var d = new Date(t - new Date().getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); }
  function field(f, v) {
    var type = f[2] || 'text', extra = f[3], el, get;
    if (type === 'bool') {
      el = h('input', { type: 'checkbox', checked: v === undefined ? !!extra : !!v });
      return { el: h('label', { class: 'check' }, el, f[1]), get: function () { return el.checked; }, bare: true };
    }
    if (type === 'sel') {
      el = h('select', null, extra.map(function (o) { return h('option', { value: o[0], selected: String(o[0]) === String(v == null ? extra[0][0] : v) }, o[1]); }));
      get = function () { return el.value; };
    } else if (type === 'num') {
      el = h('input', { type: 'number', step: 'any', value: v == null ? '' : v });
      get = function () { return el.value === '' ? null : Number(el.value); };
    } else if (type === 'area' || type === 'html') {
      el = h('textarea', { value: v || '', dir: type === 'html' ? 'ltr' : null }); get = function () { return el.value.trim(); };
    } else if (type === 'lines') {
      el = h('textarea', { value: (v || []).join('\n') }); get = function () { return el.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); };
    } else if (type === 'time') {
      el = h('input', { type: 'datetime-local', value: localTime(v) }); get = function () { return el.value ? { _t: new Date(el.value).getTime() } : null; };
    } else if (type === 'hours') {
      var w = K.hours(v); el = w.el; get = w.get;
    } else if (type === 'img' || type === 'imgs') {
      var list = type === 'img' ? (v ? [v] : []) : (v || []).slice();
      var strip = h('div', { class: 'thumbs' });
      var draw = function () {
        strip.textContent = '';
        list.forEach(function (u, i) {
          strip.appendChild(h('span', { class: 'thumb' }, h('img', { src: Z.safeUrl(u), alt: '' }),
            h('button', { type: 'button', class: 'btn d', onclick: function () { list.splice(i, 1); draw(); } }, 'حذف'),
            type === 'imgs' && i > 0 ? h('button', { type: 'button', class: 'btn o', onclick: function () { list.splice(i, 1); list.unshift(u); draw(); } }, 'رئيسية') : null));
        });
      };
      draw();
      var url = h('input', { dir: 'ltr', placeholder: 'أو الصق رابط صورة' });
      url.addEventListener('change', function () { var u = Z.safeUrl(url.value.trim()); if (!u) return; if (type === 'img') list.length = 0; list.push(u); url.value = ''; draw(); });
      el = h('div', null, strip, picker(extra || 'shop', type === 'imgs', function (u) { if (type === 'img') list.length = 0; list.push(u); draw(); }), url);
      get = function () { return type === 'img' ? (list[0] || '') : list; };
    } else {
      el = h('input', { value: v == null ? '' : v, dir: type === 'ltr' ? 'ltr' : null, list: extra ? 'dl-' + f[0] : null });
      if (extra) el = h('span', null, el, h('datalist', { id: 'dl-' + f[0] }, extra.map(function (o) { return h('option', { value: o }); })));
      var input = extra ? el.firstChild : el;
      get = function () { return input.value.trim(); };
    }
    return { el: el, get: get };
  }

  // fields: [key, label, type, extra]. يعيد {el, data(): الحقول المتغيّرة فقط عند التعديل}
  K.form = function (fields, doc) {
    var d = doc || {}, made = fields.map(function (f) { var x = field(f, d[f[0]]); x.key = f[0]; x.label = f[1]; x.start = JSON.stringify(x.get()); return x; });
    return {
      el: h('div', null, made.map(function (x) { return x.bare ? x.el : [h('label', null, x.label), x.el]; })),
      get: function (k) { return made.filter(function (x) { return x.key === k; })[0].get(); },
      data: function () {
        var out = {};
        made.forEach(function (x) { var v = x.get(); if (doc && JSON.stringify(v) === x.start) return; if (v === null) { if (doc) out[x.key] = { $del: true }; return; } out[x.key] = v; });
        return out;
      },
    };
  };

  // ───── قسم كامل : جدول + إضافة + تعديل + حذف ─────
  // cfg: {coll, title, one, fields, cols, label, search, filter, sort, create, extra(doc), before(data, doc), top}
  K.editDrawer = function (cfg, r) {
    var label = cfg.label || function (x) { return x.name || x.title || x.text || x.id; };
    var form = K.form(cfg.fields, r);
    var name = r ? String(label(r)).slice(0, 60) : cfg.one + ' جديد';
    U.drawer(name, h('div', null, cfg.extra && r ? cfg.extra(r, form) : null, form.el, h('div', { class: 'actions' },
      U.act('حفظ', '', function (b) {
        var data = form.data();
        if (cfg.before) { var msg = cfg.before(data, r, form); if (msg) return Z.toast(msg, true); }
        if (r && !Object.keys(data).length) return Z.toast('ما تغيّر شيء');
        var id = r ? r.id : (cfg.newId ? cfg.newId() : Z.newId());
        U.run(b, function () { return Z.write(cfg.coll, id, r ? 'update' : 'create', data); }, 'انحفظ', (r ? 'تعديل ' : 'إضافة ') + cfg.one + ' «' + (r ? name : (data.name || data.title || '')) + '»');
      }),
      r ? U.act('حذف', 'd', function (b) { if (confirm('تحذف «' + name + '» ؟')) U.run(b, function () { return Z.write(cfg.coll, r.id, 'delete'); }, 'انحذف', 'حذف ' + cfg.one + ' «' + name + '»'); }) : null)));
  };
  K.section = function (cfg) {
    return { title: cfg.title, render: function () {
      return Z.load(cfg.coll).then(function (rows) {
        rows = rows.slice().sort(cfg.sort || function (a, b) { return Z.ms(b.at || b.createdAt || b.start || b.updatedAt) - Z.ms(a.at || a.createdAt || a.start || a.updatedAt); });
        var label = cfg.label || function (x) { return x.name || x.title || x.text || x.id; };
        var cols = cfg.cols || [['العنوان', function (r) { return String(label(r)).slice(0, 90); }], ['الحالة', function (r) { return U.st(r.status); }]];
        return h('div', null,
          cfg.top ? cfg.top(rows) : null,
          cfg.create === false ? null : h('div', { class: 'actions' }, U.act('إضافة ' + cfg.one, '', function () { K.editDrawer(cfg, null); })),
          U.table(rows, cols, { search: cfg.search || ['name', 'title', 'text', 'author', 'phone'], filter: cfg.filter, open: function (r) { K.editDrawer(cfg, r); } }));
      });
    } };
  };
  K.LIVE = [['published', 'ظاهر'], ['pending', 'ينتظر'], ['rejected', 'مخفي']];
  K.config = function (id) { return Z.load('app_config').then(function (rows) { return rows.filter(function (r) { return r.id === id; })[0] || {}; }); };
  K.saveConfig = function (btn, id, data, log) { U.run(btn, function () { return Z.write('app_config', id, 'upsert', data); }, 'انحفظ', log); };
  K.NOW = NOW;
})();
