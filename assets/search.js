// البحث العام عن المحلات: يحمّل فهرس الأسماء عند أول استخدام، والنتائج تُكتب كنص لا كـHTML.
(function () {
  var q = document.getElementById('q'), list = document.getElementById('results'), none = document.getElementById('noresults');
  if (!q || !list) return;
  var index = null, loading = null;
  function norm(s) { return String(s).replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase(); }
  function load() {
    if (!loading) {
      loading = fetch('/assets/search.json').then(function (r) { return r.json(); }).then(function (rows) {
        index = rows.map(function (r) { return { id: r[0], name: r[1], cat: r[2], n: norm(r[1]), c: norm(r[2]) }; });
        draw();
      }).catch(function () { loading = null; });
    }
    return loading;
  }
  function draw() {
    var v = norm(q.value.trim());
    list.textContent = '';
    if (!v || !index) { list.hidden = true; none.hidden = true; return; }
    var hits = index.filter(function (x) { return x.n.indexOf(v) !== -1; })
      .concat(index.filter(function (x) { return x.n.indexOf(v) === -1 && x.c.indexOf(v) !== -1; })).slice(0, 12);
    hits.forEach(function (x) {
      var li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span');
      a.href = '/shop/' + encodeURIComponent(x.id) + '/';
      b.textContent = x.name; s.textContent = x.cat;
      a.appendChild(b); a.appendChild(s); li.appendChild(a); list.appendChild(li);
    });
    list.hidden = !hits.length;
    none.hidden = !!hits.length;
  }
  q.addEventListener('focus', load);
  q.addEventListener('input', function () { load(); draw(); });
})();
