// «مفتوح الآن» حسب ساعات الدوام المسجلة وتوقيت الرياض (اليوم ١ الاثنين إلى ٧ الأحد، والإغلاق قد يتجاوز منتصف الليل).
(function () {
  var el = document.getElementById('state');
  if (!el) return;
  var h;
  try { h = JSON.parse(el.getAttribute('data-hours')); } catch (_) { return; }
  var now = new Date(Date.now() + 3 * 3600000);
  var day = now.getUTCDay() || 7, min = now.getUTCHours() * 60 + now.getUTCMinutes();
  function inShift(d, m) { return (h[String(d)] || []).some(function (s) { var c = s.c <= s.o ? s.c + 1440 : s.c; return m >= s.o && m < c; }); }
  var open = inShift(day, min) || inShift(day === 1 ? 7 : day - 1, min + 1440);
  el.textContent = open ? 'مفتوح الآن' : 'مغلق الآن';
  if (!open) el.className += ' off';
  el.hidden = false;
})();
