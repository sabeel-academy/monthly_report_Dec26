'use strict';
var App = (function () {
  var PASS = 60, N = SLIDES.length, cur = -1, t0 = Date.now(), closed = false;
  var S = { mx: 0, d: {}, i: {}, q: { a: { bn: -1, l: -1, t: 0, r: '' }, c: { bn: -1, l: -1, t: 0, r: '' } } };

  function pack() { return JSON.stringify({ p: cur < 0 ? 0 : cur, m: S.mx, d: Object.keys(S.d).join(','), i: S.i, q: S.q }); }
  function persist(now) {
    SC.set('cmi.suspend_data', pack()); SC.set('cmi.core.lesson_location', String(cur < 0 ? 0 : cur));
    if (now) SC.commit();
  }
  function load() {
    var start = 0, sd, o;
    SC.init();
    sd = SC.get('cmi.suspend_data');
    if (sd) {
      try {
        o = JSON.parse(sd); S.mx = Math.min(N - 1, o.m || 0); S.i = o.i || {}; if (o.q) { if (o.q.a) S.q.a = o.q.a; if (o.q.c) S.q.c = o.q.c; }
        (o.d || '').split(',').forEach(function (k) { if (k) S.d[k] = 1; });
        start = Math.min(o.p || 0, S.mx);
      } catch (e) { start = 0; }
    }
    var st = SC.get('cmi.core.lesson_status');
    if (!st || st === 'not attempted' || st === 'unknown') SC.set('cmi.core.lesson_status', 'incomplete');
    return start;
  }
  function canNext(i) { var s = SLIDES[i]; return !s.req || !!S.d[s.id]; }

  function ctx(sl) {
    return {
      done: function () { if (!S.d[sl.id]) { S.d[sl.id] = 1; persist(true); nav(); } },
      isDone: function () { return !!S.d[sl.id]; },
      get: function (k) { return S.i[k]; },
      set: function (k, v) { S.i[k] = String(v).slice(0, 90); persist(false); }
    };
  }

  function render() {
    var sl = SLIDES[cur], el = $('#slide');
    el.className = 'slide' + (sl.cover ? ' cov' : '');
    el.innerHTML = (sl.cover ? '' : '<div class="hd"><span class="kick' + (sl.req ? ' act' : '') + '">' + sl.k + '</span><h1>' + sl.t + '</h1></div>') + '<div class="bd">' + sl.h + '</div>';
    void el.offsetWidth;
    if (sl.init) sl.init(el, ctx(sl));
    autofit(el);
  }
  var fitMO = null, fitT = 0;
  function autofit(el) {
    var bd = $('.bd', el);
    if (fitMO) { fitMO.disconnect(); fitMO = null; }
    if (!bd || el.classList.contains('cov')) return;
    var minZ = 0.8;
    function over() {
      var b = bd.getBoundingClientRect(), mx = 0, k = $$('*', bd), i, r, sc = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
      for (i = 0; i < k.length; i++) { if (k[i].closest('[hidden]')) continue; r = k[i].getBoundingClientRect(); if (r.height && r.bottom > mx) mx = r.bottom; }
      return { h: b.height, need: mx - b.top, sc: sc };
    }
    function watch() {
      if (window.MutationObserver && fitMO) fitMO.observe(bd, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    }
    function run() {
      if (fitMO) fitMO.disconnect();
      var z = parseFloat(bd.style.zoom) || 1, i, o;
      for (i = 0; i < 4; i++) {
        o = over();
        if (o.need <= o.h + 1) break;
        z = Math.max(minZ, z * (o.h / o.need) * 0.995);
        bd.style.zoom = z;
        if (z <= minZ) break;
      }
      var ov = (over().need > over().h + 2) ? 'auto' : '';
      if (bd.style.overflowY !== ov) bd.style.overflowY = ov;
      setTimeout(watch, 0);
    }
    if (window.MutationObserver) fitMO = new MutationObserver(function () { clearTimeout(fitT); fitT = setTimeout(run, 80); });
    run();
  }
  function nav() {
    var last = cur === N - 1, ok = canNext(cur);
    $('#cn').textContent = pad(cur + 1); $('#ct').textContent = pad(N);
    $('#bar').style.width = ((cur + 1) / N * 100) + '%';
    $('#pv').disabled = cur === 0;
    $('#nx').disabled = last || !ok;
    $('#nx').style.visibility = last ? 'hidden' : 'visible';
    $('#hint').textContent = (!ok && !last) ? 'أكمل النشاط للمتابعة.' : '';
    $$('#dots button').forEach(function (b, i) {
      b.classList.toggle('on', i === cur); b.classList.toggle('vis', i <= S.mx && i !== cur);
      b.disabled = i > S.mx;
    });
  }
  function go(i, quiet) {
    if (i < 0 || i >= N || i === cur) return;
    if (i > S.mx) { if (i !== S.mx + 1 || cur !== S.mx || !canNext(cur)) return; S.mx = i; }
    cur = i; render(); nav(); persist(true);
  }
  function next() { if (cur < N - 1 && canNext(cur)) go(cur + 1); }
  function prev() { if (cur > 0) go(cur - 1); }

  function overall() {
    var ks = window.QKEYS || ['a', 'c'], bn = 0, t = 0, i;
    for (i = 0; i < ks.length; i++) { if (S.q[ks[i]].bn < 0) return -1; bn += S.q[ks[i]].bn; t += S.q[ks[i]].t; }
    return Math.round(bn / t * 100);
  }
  function report(key, n, total, res) {
    var q = S.q[key], p;
    q.l = n; q.t = total; q.r = res.join(''); if (n > q.bn) q.bn = n;
    p = overall();
    if (p >= 0) {
      SC.set('cmi.core.score.min', '0'); SC.set('cmi.core.score.max', '100'); SC.set('cmi.core.score.raw', String(p));
      SC.set('cmi.core.lesson_status', p >= PASS ? 'passed' : 'failed');
    }
    persist(true);
  }
  function fmt(ms) {
    var s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    function z(n) { return n < 10 ? '0' + n : '' + n; }
    return '0' + z(h).slice(-2) + ':' + z(m) + ':' + z(s % 60);
  }
  function exit() {
    if (closed) return; closed = true;
    persist(false); SC.set('cmi.core.exit', overall() >= PASS ? '' : 'suspend');
    SC.set('cmi.core.session_time', fmt(Date.now() - t0)); SC.commit(); SC.finish();
  }
  function fit() {
    var s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    $('#stage').style.transform = 'scale(' + s + ')';
  }
  function toast(t) { var e = $('#toast'); e.textContent = t; e.classList.add('on'); setTimeout(function () { e.classList.remove('on'); }, 3500); }

  function boot() {
    var start = load(), d = $('#dots');
    d.innerHTML = SLIDES.map(function (s, i) { return '<button aria-label="الشريحة ' + (i + 1) + '" title="' + (s.t || 'الغلاف') + '" data-i="' + i + '"></button>'; }).join('');
    $$('#dots button').forEach(function (b) { b.onclick = function () { go(Number(b.getAttribute('data-i'))); }; });
    $('#nx').onclick = next; $('#pv').onclick = prev;
    document.addEventListener('keydown', function (e) {
      var t = e.target && e.target.tagName;
      if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
      if (e.key === 'ArrowLeft') next(); else if (e.key === 'ArrowRight') prev();
    });
    window.addEventListener('resize', fit); window.addEventListener('pagehide', exit); window.addEventListener('beforeunload', exit); window.addEventListener('unload', exit);
    fit();
    cur = start; render(); nav(); persist(true);
    if (start > 0) toast('تم استئناف الجلسة من حيث توقفت.');
  }
  return { PASS: PASS, boot: boot, next: next, prev: prev, go: go, state: function () { return S; }, report: report, overall: overall };
})();
window.addEventListener('load', App.boot);
