// هيكل تكنيك : قائمة قصيرة قابلة للطي، تبويبات للصفحات الفرعية، ورئيسية مرتبة. لا تغيّر أي منطق.
(function () {
  'use strict';
  var Z = window.ZA, h = Z.h, U = window.ZAUI, ar = Z.ar, date = Z.date;
  var ICON = {
    'الرئيسية': '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
    'الوارد': '<path d="M4 13h5l1.5 2.5h3L15 13h5M5 5h14l1 8v6H4v-6z"/>',
    'الدليل': '<path d="M4 9l1.500-5h13L20 9M4 9h16M4 9v11h16V9M9 20v-6h6v6"/>',
    'المجتمع': '<circle cx="9" cy="8.500" r="3.500"/><path d="M3 19.500a6 6 0 0 1 12 0M16 5.500a3.500 3.500 0 0 1 0 6.500M17.500 14.500a6 6 0 0 1 3.500 5"/>',
    'واجهة التطبيق': '<rect x="6" y="3" width="12" height="18" rx="2.500"/><path d="M9 7h6M9 11h6"/>',
    'المحتوى': '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    'التواصل': '<path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z"/>',
    'قراء الزلفي': '<path d="M5 5a3 3 0 0 1 3-2h11v16H8a3 3 0 0 0-3 2z"/><path d="M9 8h6M9 12h4"/>',
    'النظام': '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.400 16.400l2 2M5.600 18.400l2-2M16.400 7.600l2-2"/>',
    out: '<path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9"/>',
    mini: '<path d="M9 5l7 7-7 7"/>',
  };
  function svg(d) { var s = document.createElement('span'); s.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; return s.firstChild; }
  var SPLIT = [
    ['الدليل', ['businesses', 'landmarks', 'figures', 'associations', 'couriers', 'sections', 'services']],
    ['المجتمع', ['events', 'matches', 'questions', 'ads', 'coffee', 'memories', 'rashed']],
    ['واجهة التطبيق', ['banners', 'highlights']],
  ];
  var last = {}, tabPos = {}, mini = false;

  // ───── الرئيسية ─────
  U.PAGES.home.render = function () {
    var want = ['claims', 'business_edits', 'submissions', 'support_requests', 'review_reports', 'users', 'businesses', 'error_logs'];
    var chats = Z.call('/api/v1/admin/wa/chats').then(function (j) { var d = (j && j.docs) || {}; return Object.keys(d).map(function (k) { return d[k]; }); }).catch(function () { return []; });
    var session = Z.call('/api/v1/admin/wa/state').then(function (j) { return ((j && j.docs) || {}).session || {}; }).catch(function () { return {}; });
    return Promise.all(want.map(function (c) { return Z.load(c).catch(function () { return []; }); }).concat([chats, session])).then(function (r) {
      var d = {}; want.forEach(function (c, i) { d[c] = r[i]; });
      var wa = r[want.length], s = r[want.length + 1];
      var pending = function (x) { return (x.status || 'pending') === 'pending'; };
      var waiting = [
        ['claims', 'استلام المحلات', d.claims.filter(function (x) { return ['pending', 'codeSent', 'verified'].indexOf(x.status || 'pending') >= 0; }).length],
        ['edits', 'تعديلات المحلات', d.business_edits.filter(function (x) { return x.status === 'pending'; }).length],
        ['support', 'رسائل الدعم', d.support_requests.filter(function (x) { return !x.done; }).length],
        ['submissions', 'المساهمات', d.submissions.filter(pending).length],
        ['reports', 'البلاغات على الآراء', d.review_reports.length],
      ];
      var errors = ['errors', 'أخطاء مسجّلة', d.error_logs.length];
      var unread = wa.reduce(function (a, c) { return a + (c.unread || 0); }, 0);
      var total = waiting.reduce(function (a, x) { return a + x[2]; }, 0);
      var live = d.businesses.filter(function (x) { return x.status === 'published'; });
      var noHours = live.filter(function (x) { return !x.hoursKnown; }).length;
      var feed = [].concat(
        wa.map(function (c) { return ['wa', 'التواصل', c.alias || c.name || '+' + c.phone, c.lastText, c.lastAt]; }),
        d.support_requests.map(function (x) { return ['support', 'الوارد', x.author, x.message, x.lastAt || x.at]; }),
        d.claims.map(function (x) { return ['claims', 'الوارد', x.requesterName, 'يطلب استلام «' + x.businessName + '»', x.createdAt]; })
      ).sort(function (a, b) { return Z.ms(b[4]) - Z.ms(a[4]); }).slice(0, 7);
      var day = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Riyadh' }).format(new Date());
      var hour = Number(new Intl.DateTimeFormat('en', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Riyadh' }).format(new Date()));
      function count(value) {
        var b = h('b', null, ar(value)), start = null;
        if (!value || matchMedia('(prefers-reduced-motion: reduce)').matches) return b;
        b.textContent = ar(0);
        requestAnimationFrame(function step(t) {
          if (start === null) start = t;
          var p = Math.min(1, (t - start) / 850);
          b.textContent = ar(Math.round(value * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step);
        });
        return b;
      }
      function tile(href, icon, label, value, hot) { return h('a', { class: 'tile' + (hot && value ? ' hot' : ''), href: '#' + href }, h('span', { class: 'ico' }, svg(icon)), h('small', null, label), count(value)); }
      return h('div', { class: 'enter' },
        h('div', { class: 'title-row' }, h('div', null, h('h2', null, hour < 12 ? 'صباح الخير' : 'مساء الخير'), h('p', null, 'هذا ملخص دليل الزلفي، ' + day)),
          h('span', { class: 'state' + (s.status === 'connected' ? '' : ' off') }, h('i'), s.status === 'connected' ? 'واتساب متصل' : 'واتساب غير متصل')),
        h('div', { class: 'band' }, h('div', null, h('small', null, 'ينتظرك الآن'), h('h3', null, total ? ar(total) + ' طلب يحتاج قرارك' : 'ما فيه شي ينتظرك'), h('p', null, unread ? ar(unread) + ' رسالة واتساب ما انقرأت' : 'كل رسائل الواتساب مقروءة')),
          h('div', { class: 'quick' }, h('a', { href: '#wa' }, 'افتح الواتساب'), h('a', { href: '#businesses' }, 'المحلات'), h('a', { href: '#notify' }, 'إرسال إشعار'))),
        h('div', { class: 'four' },
          tile('businesses', ICON['الدليل'], 'محل منشور', live.length),
          tile('hours', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 'بلا أوقات دوام', noHours, true),
          tile('users', '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>', 'حساب مسجّل', d.users.length),
          tile('wa', ICON['التواصل'], 'رسالة غير مقروءة', unread, true)),
        h('div', { class: 'duo' },
          h('div', { class: 'panel' }, h('h3', null, 'آخر النشاطات'), feed.length ? feed.map(function (x) {
            return h('a', { class: 'row-a', href: '#' + x[0] }, h('span', { class: 'ico' }, svg(ICON[x[1]])), h('div', null, h('b', null, x[2] || ''), h('span', { class: 's' }, x[3] || '')), h('time', null, date(x[4])));
          }) : h('p', { class: 'empty' }, 'لا يوجد نشاط')),
          h('div', { class: 'panel' }, h('h3', null, 'ينتظرك'), waiting.concat([errors]).map(function (x) {
            return h('a', { class: 'row-a', href: '#' + x[0] }, h('div', null, h('b', null, x[1])), h('span', { class: 'n' }, ar(x[2])));
          }))));
    });
  };

  // ───── القائمة والتبويبات ─────
  function groups(side) {
    var out = [{ name: 'الرئيسية', pages: [['home', 'الرئيسية']] }], cur = null;
    Array.prototype.forEach.call(side.children, function (el) {
      if (el.tagName === 'H4') { cur = { name: el.textContent, pages: [] }; out.push(cur); }
      else if (cur && el.tagName === 'A' && el.hasAttribute('data-k')) cur.pages.push([el.getAttribute('data-k'), el.textContent]);
    });
    // «المحتوى» كبير، فيتوزّع على أقسام مستقلة. أي صفحة غير مذكورة تبقى في أولها.
    var at = out.map(function (g) { return g.name; }).indexOf('المحتوى');
    if (at >= 0) {
      var parts = SPLIT.map(function (x) { return { name: x[0], pages: [] }; });
      out[at].pages.forEach(function (p) {
        var i = SPLIT.map(function (x) { return x[1].indexOf(p[0]) >= 0; }).indexOf(true);
        parts[i < 0 ? 0 : i].pages.push(p);
      });
      Array.prototype.splice.apply(out, [at, 1].concat(parts.filter(function (g) { return g.pages.length; })));
    }
    return out;
  }
  function dress() {
    var side = document.querySelector('.side'), main = document.querySelector('main');
    if (!side || !main) return;
    var key = location.hash.slice(1) || 'home', all = groups(side);
    var here = all.filter(function (g) { return g.pages.some(function (p) { return p[0] === key; }); })[0] || all[0];
    last[here.name] = key;
    var brand = side.querySelector('.brand');
    if (!brand.querySelector('.names')) {
      var logo = brand.querySelector('img'); brand.textContent = '';
      Z.add(brand, [logo, h('span', { class: 'names' }, h('b', null, 'دليل الزلفي'), h('small', null, 'لوحة الإدارة'))]);
    }
    var sig = all.map(function (g) { return g.name + g.pages.length; }).join();
    if (side.dataset.sig !== sig) {
      side.dataset.sig = sig;
      var old = side.querySelector('.nav'); if (old) { old.remove(); side.querySelector('.foot').remove(); }
      side.appendChild(h('div', { class: 'nav' }, h('i', { class: 'glide' }), all.map(function (g, i) {
        return h('a', { href: '#' + g.pages[0][0], 'data-g': g.name, title: g.name, style: null }, svg(ICON[g.name] || ICON['المحتوى']), h('span', null, g.name));
      })));
      side.appendChild(h('div', { class: 'foot' },
        h('button', { class: 'mini-btn', title: 'طي القائمة', onclick: function () { mini = !mini; side.parentNode.classList.toggle('mini', mini); setTimeout(dress, 360); } }, svg(ICON.mini), h('span', null, 'طي القائمة')),
        h('button', { class: 'bad', title: 'تسجيل الخروج', onclick: function () { side.querySelector('a.out').click(); } }, svg(ICON.out), h('span', null, 'خروج'))));
      side.parentNode.classList.toggle('mini', mini);
      Array.prototype.forEach.call(side.querySelectorAll('.nav a'), function (link, i) { link.style.animationDelay = (i * 55) + 'ms'; });
    }
    var nav = side.querySelector('.nav');
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (link) {
      var name = link.getAttribute('data-g'), on = name === here.name;
      link.classList.toggle('on', on);
      var g = all.filter(function (x) { return x.name === name; })[0];
      var href = '#' + (last[name] || g.pages[0][0]);
      if (link.getAttribute('href') !== href) link.setAttribute('href', href);
    });
    var active = nav.querySelector('a.on'), glide = nav.querySelector('.glide');
    if (active && active.offsetHeight) {
      var pos = active.offsetTop + 'px|' + active.offsetHeight + 'px';
      if (glide.dataset.pos !== pos) { glide.dataset.pos = pos; glide.style.transform = 'translateY(' + active.offsetTop + 'px)'; glide.style.height = active.offsetHeight + 'px'; }
    }

    // صفوف واتساب ورسائله تتحرك عند أول ظهور فقط، لا مع كل تحديث دوري
    Array.prototype.forEach.call(main.querySelectorAll('.wa-list, .wa-msgs'), function (box) {
      if (box.dataset.intro || !box.querySelector('.wa-row, p:not(.empty)')) return;
      box.dataset.intro = '1'; box.classList.add('intro'); setTimeout(function () { box.classList.remove('intro'); }, 900);
    });
    Array.prototype.forEach.call(main.querySelectorAll('p.empty'), function (p) { var w = p.textContent === 'جاري التحميل'; if (p.classList.contains('loading') !== w) p.classList.toggle('loading', w); });

    var head = main.querySelector('.head'), tabs = main.querySelector('.tabs');
    if (head && here.pages.length > 1 && (!tabs || tabs.dataset.key !== key + here.pages.length)) {
      if (tabs) tabs.remove();
      var ind = h('i', { class: 'glide' });
      tabs = h('nav', { class: 'tabs', 'data-key': key + here.pages.length }, ind, here.pages.map(function (p) { return h('a', { href: '#' + p[0], class: p[0] === key ? 'on' : '' }, p[1]); }));
      head.after(tabs);
      var on = tabs.querySelector('a.on'), before = tabPos[here.name];
      if (on) {
        if (before) tabs.scrollLeft = before.scroll;
        var put = function (x, w) { ind.style.transform = 'translateX(' + x + 'px)'; ind.style.width = w + 'px'; };
        put(before ? before.x : on.offsetLeft, before ? before.w : on.offsetWidth);
        var x = on.offsetLeft, w = on.offsetWidth;
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          ind.classList.add('go'); put(x, w);
          tabs.scrollTo({ left: x - tabs.offsetWidth / 2 + w / 2, behavior: 'smooth' });
        }); });
        tabs.addEventListener('scroll', function () { tabPos[here.name].scroll = tabs.scrollLeft; });
        tabPos[here.name] = { x: x, w: w, scroll: tabs.scrollLeft };
      }
    }
    if (head) head.classList.toggle('plain', key === 'home');
    if (head && key === 'home') Array.prototype.forEach.call(head.querySelectorAll('.avatar,.t'), function (e) { e.style.display = 'none'; });
  }
  new MutationObserver(dress).observe(document.getElementById('app'), { childList: true, subtree: true });
  // المؤشر يلحق بالتبويب إذا تغيّر المقاس أو اكتمل تحميل الخط
  function realign() {
    var tabs = document.querySelector('.tabs'), on = tabs && tabs.querySelector('a.on');
    if (on) { var ind = tabs.querySelector('.glide'); ind.style.transform = 'translateX(' + on.offsetLeft + 'px)'; ind.style.width = on.offsetWidth + 'px'; }
    var side = document.querySelector('.side');
    if (side) dress();
  }
  window.addEventListener('resize', realign);
  if (document.fonts) document.fonts.ready.then(realign);
  dress();
  window.dispatchEvent(new HashChangeEvent('hashchange'));
})();
