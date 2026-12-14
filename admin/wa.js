// صندوق واتساب ورسائل الرد الجاهزة وربط الرقم.
(function () {
  'use strict';
  var Z = window.ZA, U = window.ZAUI, K = window.ZAKit, h = Z.h, ar = Z.ar, date = Z.date, NOW = Z.NOW;
  var ICON = '<path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z"/><path d="M9 9c0 3.500 2.500 6 6 6"/>';
  var SEND_ERR = { daily_new_limit: 'تجاوزت حد المحادثات الجديدة اليوم', no_reply_limit: 'ثلاث رسائل بلا رد منه، انتظر ردّه', unknown_chat: 'محادثة غير معروفة', expired: 'انتهت المهلة قبل الإرسال', invalid_phone: 'رقم غير صالح', not_on_whatsapp: 'الرقم ليس على واتساب', daily_limit: 'تجاوز السقف اليومي', phone_hourly_limit: 'تجاوز حد الرقم بالساعة', invalid_text: 'نص غير مقبول' };
  var timers = [];
  function every(ms, fn, alive) {
    var t = setInterval(function () { if (!alive.isConnected) return clearInterval(t); if (!document.hidden) fn(); }, ms);
    timers.push(t);
  }
  function feed(path) { return Z.call(path).then(function (j) { var d = (j && j.docs) || {}; return Object.keys(d).map(function (id) { return Object.assign({}, d[id], { id: id }); }); }); }
  function title(c) { return c.alias || c.name || (c.phone ? '+' + c.phone : 'رقم غير معروف'); }

  // وسائط المحادثة تحتاج توكن، فتُجلب ثم تُعرض من الذاكرة
  var blobs = {};
  function media(file) {
    if (!blobs[file]) blobs[file] = Z.token().then(function (t) { return fetch('https://up.azyz.site/wa/media/' + encodeURIComponent(file), { headers: { Authorization: 'Bearer ' + t } }); })
      .then(function (r) { if (!r.ok) throw new Error('not_found'); return r.blob(); }).then(function (b) { return URL.createObjectURL(b); });
    blobs[file].catch(function () { delete blobs[file]; });
    return blobs[file];
  }
  function attachment(m) {
    if (!m.mediaFile) return null;
    var box = h('span', { class: 'att' }, 'جاري التحميل');
    media(m.mediaFile).then(function (u) {
      box.textContent = '';
      if (m.mediaType === 'image') box.appendChild(h('a', { href: u, target: '_blank' }, h('img', { src: u, alt: 'صورة' })));
      else if (m.mediaType === 'audio') box.appendChild(h('audio', { src: u, controls: true }));
      else if (m.mediaType === 'video') box.appendChild(h('video', { src: u, controls: true }));
      else box.appendChild(h('a', { href: u, download: m.fileName || m.mediaFile }, 'تنزيل ' + (m.fileName || 'الملف')));
    }).catch(function () { box.textContent = 'تعذّر فتح المرفق'; });
    return box;
  }

  function inbox() {
    var list = h('div', { class: 'wa-list' }), pane = h('div', { class: 'wa-pane' }, h('p', { class: 'empty' }, 'اختر محادثة'));
    var q = '', chats = [], open = null, seen = '', unreadOnly = false, state = h('p', { class: 'muted' });
    var root = h('div', null);

    function drawList() {
      var shown = chats.filter(function (c) {
        if (unreadOnly && !c.unread) return false;
        return !q || (title(c) + ' ' + (c.phone || '') + ' ' + (c.lastText || '')).toLowerCase().indexOf(q) >= 0;
      }).slice(0, 200);
      list.textContent = '';
      if (!shown.length) list.appendChild(h('p', { class: 'empty' }, 'لا توجد محادثات'));
      shown.forEach(function (c) {
        list.appendChild(h('button', { class: 'wa-row' + (open === c.id ? ' on' : ''), onclick: function () { show(c); } },
          h('b', null, title(c)), c.unread ? h('span', { class: 'st bad' }, ar(c.unread) + ' جديد') : (c.lastDir === 'out' ? h('span', { class: 'st ok' }, 'رددنا') : null),
          h('small', null, String(c.lastText || '').slice(0, 70)), h('small', null, date(c.lastAt))));
      });
    }
    function refresh() {
      feed('/api/v1/admin/wa/chats').then(function (rows) {
        chats = rows.sort(function (a, b) { return Z.ms(b.lastAt) - Z.ms(a.lastAt); });
        drawList();
      }).catch(function (e) { list.textContent = Z.errText(e); });
      feed('/api/v1/admin/wa/state').then(function (rows) {
        var s = rows.filter(function (r) { return r.id === 'session'; })[0] || {};
        state.textContent = s.status === 'connected' ? 'واتساب متصل' + (s.phone ? ' على +' + s.phone : '') : 'واتساب غير متصل، اربطه من «ربط واتساب»';
      }).catch(function () {});
    }

    function show(c) {
      open = c.id; seen = ''; drawList();
      var box = h('div', { class: 'thread wa-msgs' });
      var text = h('textarea', { placeholder: 'اكتب الرد', rows: 3 });
      var alias = h('input', { value: c.alias || '', maxlength: '60', placeholder: 'اسم تميّزه به' });
      var quick = h('select', { 'aria-label': 'ردود جاهزة' }, h('option', { value: '' }, 'ردود جاهزة'));
      Z.load('quick_replies').then(function (rows) {
        rows.slice().sort(function (a, b) { return Z.ms(a.at) - Z.ms(b.at); }).forEach(function (r) { quick.appendChild(h('option', { value: r.text }, r.title)); });
      }).catch(function () {});
      quick.addEventListener('change', function () { if (quick.value) text.value = quick.value; quick.value = ''; });
      var send = U.act('إرسال', '', function (b) {
        var t = text.value.trim();
        if (!t) return Z.toast('اكتب الرد أولاً', true);
        b.disabled = true;
        Z.write('wa_messages', Z.newId(), 'create', { chatId: c.id, dir: 'out', text: t, status: 'queued', by: Z.S.uid, at: NOW })
          .then(function () { b.disabled = false; text.value = ''; load(); }).catch(function (e) { b.disabled = false; Z.toast(Z.errText(e), true); });
      });
      text.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send.click(); } });
      pane.textContent = '';
      [h('div', { class: 'wa-head' }, h('h3', null, title(c)), c.phone ? h('a', { class: 'btn o', target: '_blank', rel: 'noopener', href: 'https://wa.me/' + c.phone }, '+' + c.phone) : null,
        U.act('إغلاق', 'o', function () { open = null; pane.textContent = ''; pane.appendChild(h('p', { class: 'empty' }, 'اختر محادثة')); drawList(); })),
        h('div', { class: 'wa-alias' }, alias, U.act('حفظ الاسم', 'o', function (b) {
          var v = alias.value.trim(); b.disabled = true;
          Z.write('wa_chats', c.id, 'upsert', { alias: v || { $del: true } }).then(function () { b.disabled = false; c.alias = v; Z.toast('انحفظ'); drawList(); }).catch(function (e) { b.disabled = false; Z.toast(Z.errText(e), true); });
        })),
        box, quick, text, h('div', { class: 'actions' }, send)].forEach(function (n) { pane.appendChild(n); });

      function load() {
        if (open !== c.id) return;
        feed('/api/v1/admin/wa/messages?chat=' + encodeURIComponent(c.id)).then(function (rows) {
          if (open !== c.id) return;
          rows.sort(function (a, b) { return Z.ms(a.at) - Z.ms(b.at); });
          var sig = rows.map(function (m) { return m.id + m.status + (m.deliv || ''); }).join();
          if (sig === seen) return;
          seen = sig; box.textContent = '';
          rows.forEach(function (m) {
            var mark = m.dir !== 'out' ? '' : (m.status === 'failed' ? (SEND_ERR[m.error] || 'فشل الإرسال') : (m.status === 'queued' || m.status === 'sending' ? 'قيد الإرسال' : (m.deliv === 'read' ? 'انقرأت' : (m.deliv === 'delivered' ? 'وصلت' : 'انرسلت'))));
            box.appendChild(h('p', { class: m.dir === 'out' ? 'me' : '' }, attachment(m), m.text,
              (m.contacts || []).map(function (x) { return h('span', { class: 'att' }, (x.name || '') + ' : ' + (x.phones || []).join(' ، ')); }),
              h('b', null, date(m.at) + (mark ? ' : ' + mark : ''))));
          });
          box.scrollTop = box.scrollHeight;
        }).catch(function (e) { Z.toast(Z.errText(e), true); });
        if (c.unread) { c.unread = 0; drawList(); Z.write('wa_chats', c.id, 'update', { unread: 0 }).catch(function () {}); }
      }
      load(); every(5000, load, box);
    }

    function newNumber() {
      var phone = h('input', { dir: 'ltr', placeholder: '05xxxxxxxx' }), out = h('p', { class: 'muted', role: 'status' });
      U.drawer('رسالة لرقم جديد', h('div', null, h('label', null, 'رقم الجوال'), phone, out, h('div', { class: 'actions' }, U.act('ابحث', '', function (b) {
        var v = phone.value.trim();
        if (v.replace(/\D/g, '').length < 8) return Z.toast('اكتب الرقم كاملاً', true);
        var id = Z.newId(), tries = 0;
        b.disabled = true; out.textContent = 'جاري البحث';
        Z.write('wa_lookups', id, 'create', { phone: v, status: 'queued', by: Z.S.uid, at: NOW }).then(function wait() {
          return feed('/api/v1/admin/wa_lookups').then(function (rows) {
            var d = rows.filter(function (r) { return r.id === id; })[0] || {};
            if (d.status === 'done') {
              if (!d.exists) { b.disabled = false; out.textContent = 'الرقم ليس على واتساب'; return; }
              U.closeDrawer(); show({ id: d.chatId, phone: d.phone, unread: 0 }); return;
            }
            if (d.status === 'failed' || ++tries > 25) { b.disabled = false; out.textContent = SEND_ERR[d.error] || 'الخدمة لم تردّ، تأكد أن الرقم مربوط'; return; }
            return new Promise(function (r) { setTimeout(r, 2000); }).then(wait);
          });
        }).catch(function (e) { b.disabled = false; out.textContent = Z.errText(e); });
      }))));
    }

    var search = h('input', { type: 'search', placeholder: 'بحث بالاسم أو الرقم', oninput: function (e) { q = e.target.value.trim().toLowerCase(); drawList(); } });
    var only = h('input', { type: 'checkbox', onchange: function (e) { unreadOnly = e.target.checked; drawList(); } });
    Z.add(root, [state, h('div', { class: 'tools' }, h('div', { class: 'search' }, search), h('label', { class: 'check' }, only, 'غير المقروءة'), U.act('رسالة لرقم جديد', 'o', newNumber)), h('div', { class: 'wa' }, list, pane)]);
    refresh(); every(8000, refresh, root);
    return Promise.resolve(root);
  }

  window.ZAPanel({ key: 'wa', title: 'صندوق واتساب', group: 'التواصل', icon: ICON, render: inbox });

  var quick = { coll: 'quick_replies', title: 'ردود سريعة', one: 'رد', fields: [['title', 'الاسم'], ['text', 'النص', 'area']], cols: [['الاسم', function (r) { return r.title; }], ['النص', function (r) { return r.text; }]], sort: function (a, b) { return Z.ms(a.at) - Z.ms(b.at); }, before: function (d, r) { if (!r) { if (!d.title || !d.text) return 'اكتب الاسم والنص'; d.at = NOW; } } };
  window.ZAPanel({ key: 'quick', title: 'ردود سريعة', group: 'التواصل', icon: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>', render: K.section(quick).render });

  // ───── ربط الرقم : برمز الاقتران (بلا مسح باركود) ─────
  window.ZAPanel({ key: 'walink', title: 'ربط واتساب', group: 'التواصل', icon: '<path d="M9 15l6-6M10 6l2-2a5 5 0 0 1 7 7l-2 2M14 18l-2 2a5 5 0 0 1-7-7l2-2"/>', render: function () {
    var info = h('div', { class: 'card narrow' }), phone = h('input', { dir: 'ltr', placeholder: '9665xxxxxxxx' });
    function command(data, done) { Z.write('wa_state', 'command', 'upsert', Object.assign({ at: NOW }, data)).then(function () { Z.toast(done); }).catch(function (e) { Z.toast(Z.errText(e), true); }); }
    function draw() {
      feed('/api/v1/admin/wa/state').then(function (rows) {
        var s = rows.filter(function (r) { return r.id === 'session'; })[0] || {};
        info.textContent = '';
        info.appendChild(h('h2', { class: 'sec' }, s.status === 'connected' ? 'متصل' : (s.status === 'qr' || s.status === 'pairing' ? 'ينتظر الربط' : 'غير متصل')));
        if (s.phone) info.appendChild(h('p', null, 'الرقم : +' + s.phone));
        if (s.pairCode) info.appendChild(h('p', null, 'رمز الاقتران : ', h('b', { class: 'code', dir: 'ltr' }, s.pairCode)));
        if (s.pairError) info.appendChild(h('p', { class: 'err' }, 'تعذّر الاقتران : ' + s.pairError));
      }).catch(function (e) { info.textContent = Z.errText(e); });
    }
    var root = h('div', null, info, h('div', { class: 'card narrow' }, h('p', { class: 'muted' }, 'في جوال الرقم : واتساب ثم الأجهزة المرتبطة ثم «الربط برقم الهاتف»، واكتب الرمز الظاهر هنا.'), h('label', null, 'رقم الواتساب بمفتاح الدولة'), phone,
      h('div', { class: 'actions' }, U.act('طلب رمز اقتران', '', function () { var p = phone.value.replace(/\D/g, ''); if (p.length < 10) return Z.toast('اكتب الرقم كاملاً', true); command({ action: 'pair', phone: p }, 'انطلب الرمز'); }),
        U.act('إعادة تشغيل الربط', 'o', function () { command({ action: 'reconnect' }, 'انرسل الأمر'); }),
        U.act('تسجيل خروج الرقم', 'd', function () { if (confirm('تفصل رقم الواتساب عن السيرفر ؟')) command({ action: 'logout' }, 'انرسل الأمر'); }))));
    draw(); every(4000, draw, root);
    return Promise.resolve(root);
  } });
})();
