'use strict';

/* ---- تنويع مواضع الإجابات الصحيحة (حتمي، يُطبَّق مرة واحدة) ---- */
function rng(seed) { var a = seed * 2654435761 >>> 0; return function () { a = a + 0x6D2B79F5 >>> 0; var t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function badSeq(q, k, lim) {
  var n = q.length, i, run = 1, up = 0, dn = 0, eq = 0, pal = true, srt = true, srd = true;
  for (i = 1; i < n; i++) {
    if (q[i] === q[i - 1]) { eq++; run++; if (run > 2) return true; } else run = 1;
    if (q[i] - q[i - 1] === 1) { up++; if (up >= 2 && k > 2) return true; } else up = 0;
    if (q[i - 1] - q[i] === 1) { dn++; if (dn >= 2 && k > 2) return true; } else dn = 0;
    if (q[i] < q[i - 1]) srt = false;
    if (q[i] > q[i - 1]) srd = false;
  }
  for (i = 0; i < n; i++) if (q[i] !== q[n - 1 - i]) pal = false;
  if (n >= 3 && (srt || srd)) return true;
  if (k > 2 && n >= 5 && eq > (lim === undefined ? 2 : lim)) return true;
  if (k === 2 && n >= 4) { var alt = true; for (i = 1; i < n; i++) if (q[i] === q[i - 1]) alt = false; if (alt) return true; }
  return pal && n > 4;
}
function mixItems(items, key, k) {
  if (items._mx) return; items._mx = 1;
  var n = items.length, seed, a, b, j, t, r, q, best = null;
  for (seed = 1; seed < 800; seed++) {
    r = rng(seed); a = items.slice();
    for (j = n - 1; j > 0; j--) { b = Math.floor(r() * (j + 1)); t = a[j]; a[j] = a[b]; a[b] = t; }
    q = a.map(function (x) { return x._ci; });
    if (!badSeq(q, k, seed < 400 ? 1 : 2)) { best = a; break; }
  }
  if (best) best.forEach(function (x, i) { items[i] = x; });
}
function mixCls(items, cats) {
  if (items._mx) return;
  items.forEach(function (it) { it._ci = cats.map(function (c) { return c.k; }).indexOf(it.c); });
  mixItems(items, 'c', cats.length);
}
function hsh(t) { var h = 0; t = String(t || ''); for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 97; return h; }
function targetPos(n, k, salt) {
  var seed, r, q, j, seen;
  for (seed = 3 + (salt || 0); seed < 500 + (salt || 0); seed++) {
    r = rng(seed); q = []; for (j = 0; j < n; j++) q.push(Math.floor(r() * k));
    seen = {}; q.forEach(function (x) { seen[x] = 1; });
    if (Object.keys(seen).length >= Math.min(n, k) && !badSeq(q, k)) return q;
  }
  return q;
}
function mixPk(rows) {
  if (rows._mx) return; rows._mx = 1;
  var tp = targetPos(rows.length, rows[0].o.length, hsh(rows[0].l + rows[rows.length - 1].l) + 11 * (window._mxc = (window._mxc || 0) + 1));
  rows.forEach(function (r, i) {
    var good = r.o[r.a], w = r.o.filter(function (x, j) { return j !== r.a; });
    w.splice(tp[i], 0, good); r.o = w; r.a = tp[i];
  });
}
function mixScn(cases) {
  if (cases._mx || cases._keep) return; cases._mx = 1;
  var tp = targetPos(cases.length, cases[0].o.length, hsh(cases[0].s + cases[cases.length - 1].s) + 11 * (window._mxc = (window._mxc || 0) + 1));
  cases.forEach(function (c, i) {
    var gi = 0; c.o.forEach(function (o, j) { if (o.ok) gi = j; });
    var good = c.o[gi], w = c.o.filter(function (x, j) { return j !== gi; });
    w.splice(tp[i], 0, good); c.o = w;
  });
}
var _add = add;
add = function (o) { if (!window.KEEP || window.KEEP[o.id]) _add(o); };
var _scnHtml = scnHtml, _scnInit = scnInit;
scnHtml = function (c) { mixScn(c); return _scnHtml(c); };
scnInit = function (r, c, f) { mixScn(c); return _scnInit(r, c, f); };
/* ===== مكوّنات تفاعلية إضافية لحقيبة إدارة التعلّم الذاتي ===== */

/* تصنيف: كل عبارة تُسند إلى فئة صحيحة */
function clsHtml(items, cats, lab) {
  mixCls(items, cats);
  return '<div class="instr">' + I('eye') + '<span>' + (lab || 'اختر الفئة المناسبة لكل عبارة.') + ' <b>أنجزت <span class="cn">0</span> من ' + items.length + '</b></span></div>' +
    '<div class="cls">' + items.map(function (it, i) {
      return '<div class="cr" data-i="' + i + '"><span class="cq"><i class="num">' + (i + 1) + '</i><span>' + it.t + '</span></span><div class="ucb">' +
        cats.map(function (c) { return '<button class="cbtn" data-k="' + c.k + '">' + c.n + '</button>'; }).join('') + '</div></div>';
    }).join('') + '</div><div class="fb" id="clf"><span>اضغط على الفئة التي تراها مناسبة.</span></div>';
}
function clsInit(root, items, cats, cb) {
  mixCls(items, cats);
  var n = 0, fb = $('#clf', root);
  $$('.cr', root).forEach(function (r) {
    var i = Number(r.getAttribute('data-i')), bs = $$('.cbtn', r), solved = false;
    bs.forEach(function (b) {
      b.onclick = function () {
        if (solved) return;
        var k = b.getAttribute('data-k');
        if (k === items[i].c) {
          solved = true; r.classList.add('ok'); b.classList.add('ok');
          bs.forEach(function (x) { if (x !== b) x.disabled = true; });
          fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>صحيح.</b> ' + items[i].f + '</span>';
          n++; $('.cn', root).textContent = n;
          if (n === items.length && cb) cb();
        } else {
          b.classList.add('bad'); b.disabled = true; r.classList.add('ushk'); setTimeout(function () { r.classList.remove('ushk'); }, 400);
          fb.className = 'fb wrong'; fb.innerHTML = I('cross') + '<span><b>ليست الفئة الأنسب.</b> ' + (items[i].h || 'أعد التفكير في العبارة وجرّب فئة أخرى.') + '</span>';
        }
      };
    });
  });
}

/* ترتيب بالنقر: تُعرض البطاقات مبعثرة وتُختار بالترتيب الصحيح */
function ordHtml(steps, perm, lab) {
  var sc = perm.map(function (p) { return { s: steps[p], i: p }; });
  return '<div class="instr">' + I('eye') + '<span>' + (lab || 'اضغط على البطاقات بالترتيب الصحيح.') + ' <b>رتّبت <span class="on2">0</span> من ' + steps.length + '</b></span></div>' +
    '<div class="ordw"><div class="ordp">' + sc.map(function (x) {
      return '<button class="uob" data-i="' + x.i + '"><i class="obn"></i><span>' + x.s.t + '</span></button>';
    }).join('') + '</div><div class="ordf"><div class="fb" id="orf"><span>ابدأ باختيار الخطوة الأولى.</span></div><button class="btn" id="orr">' + I('retry') + ' إعادة الترتيب</button></div></div>';
}
function ordInit(root, steps, cb) {
  var next = 0, fb = $('#orf', root), bs = $$('.uob', root);
  function reset() {
    next = 0; $('.on2', root).textContent = 0;
    bs.forEach(function (b) { b.className = 'uob'; b.disabled = false; $('.obn', b).textContent = ''; });
    fb.className = 'fb'; fb.innerHTML = '<span>ابدأ باختيار الخطوة الأولى.</span>';
  }
  bs.forEach(function (b) {
    b.onclick = function () {
      var i = Number(b.getAttribute('data-i'));
      if (i === next) {
        b.classList.add('ok'); b.disabled = true; $('.obn', b).textContent = next + 1; next++;
        $('.on2', root).textContent = next;
        fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>الخطوة ' + next + ':</b> ' + steps[i].d + '</span>';
        if (next === steps.length && cb) cb();
      } else if (!b.disabled) {
        b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 500);
        fb.className = 'fb wrong'; fb.innerHTML = I('cross') + '<span><b>ليست الخطوة التالية.</b> فكّر: ما الذي يسبق غيره في هذه العملية؟</span>';
      }
    };
  });
  $('#orr', root).onclick = function () { if (next < steps.length) reset(); };
}

/* حكم: صحيح / خطأ مع تعليل */
function tfHtml(rows) {
  return '<div class="instr">' + I('eye') + '<span>احكم على كل عبارة. <b>أجبت عن <span class="tn">0</span> من ' + rows.length + ' · صحيحة <span class="tg">0</span></b></span></div>' +
    '<div class="tfs">' + rows.map(function (r, i) {
      return '<div class="utf" data-i="' + i + '"><div class="tfm"><span class="tfq"><i class="num">' + (i + 1) + '</i>' + r.q + '</span><div class="tfb"><button class="tfx" data-v="1">صحيح</button><button class="tfx" data-v="0">خطأ</button></div></div><div class="tft"></div></div>';
    }).join('') + '</div>';
}
function tfInit(root, rows, cb) {
  var n = 0, g = 0;
  $$('.utf', root).forEach(function (r) {
    var i = Number(r.getAttribute('data-i')), bs = $$('.tfx', r), t = $('.tft', r), done = false;
    bs.forEach(function (b) {
      b.onclick = function () {
        if (done) return; done = true;
        var v = Number(b.getAttribute('data-v')), ok = (v === rows[i].a);
        bs.forEach(function (x) { x.disabled = true; });
        b.classList.add(ok ? 'ok' : 'bad');
        if (!ok) bs.forEach(function (x) { if (Number(x.getAttribute('data-v')) === rows[i].a) x.classList.add('ok'); });
        r.classList.add(ok ? 'g' : 'w');
        t.innerHTML = I(ok ? 'check' : 'cross') + '<span><b>' + (ok ? 'أحسنت.' : 'الصواب: ' + (rows[i].a ? 'صحيح' : 'خطأ') + '.') + '</b> ' + rows[i].f + '</span>';
        n++; if (ok) g++;
        $('.tn', root).textContent = n; $('.tg', root).textContent = g;
        if (n === rows.length && cb) cb();
      };
    });
  });
}

/* مطابقة: اختر عنصرًا من العمود الأول ثم ما يناسبه من العمود الثاني */
function mtHtml(pairs, perm, lab) {
  return '<div class="instr">' + I('eye') + '<span>' + (lab || 'اختر عنصرًا من اليمين ثم ما يناسبه من اليسار.') + ' <b>طابقت <span class="mn">0</span> من ' + pairs.length + '</b></span></div>' +
    '<div class="mtw"><div class="umtc" id="mta">' + pairs.map(function (p, i) { return '<button class="mti" data-i="' + i + '">' + p[0] + '</button>'; }).join('') + '</div>' +
    '<div class="umtc" id="mtb">' + perm.map(function (i) { return '<button class="mti" data-i="' + i + '">' + pairs[i][1] + '</button>'; }).join('') + '</div></div>' +
    '<div class="fb" id="mtf"><span>ابدأ باختيار عنصر.</span></div>';
}
function mtInit(root, pairs, cb) {
  var A = $$('#mta .mti', root), B = $$('#mtb .mti', root), sel = null, n = 0, fb = $('#mtf', root);
  A.forEach(function (a) {
    a.onclick = function () { if (a.disabled) return; A.forEach(function (x) { x.classList.remove('pk'); }); a.classList.add('pk'); sel = a; };
  });
  B.forEach(function (b) {
    b.onclick = function () {
      if (b.disabled) return;
      if (!sel) { fb.className = 'fb wrong'; fb.innerHTML = I('alert') + '<span>اختر أولًا عنصرًا من العمود الأيمن.</span>'; return; }
      var i = Number(sel.getAttribute('data-i')), j = Number(b.getAttribute('data-i'));
      if (i === j) {
        var c = 'm' + (n % 4);
        sel.classList.remove('pk'); sel.classList.add('ok', c); b.classList.add('ok', c); sel.disabled = true; b.disabled = true; sel = null; n++;
        $('.mn', root).textContent = n; fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>مطابقة صحيحة.</b> ' + (pairs[i][2] || '') + '</span>';
        if (n === pairs.length && cb) cb();
      } else {
        b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 450);
        fb.className = 'fb wrong'; fb.innerHTML = I('cross') + '<span><b>لا يتطابقان.</b> جرّب عنصرًا آخر.</span>';
      }
    };
  });
}

/* اختيار لكل صف من بدائل خاصة به (ورشة بناء الخطة) */
function pkHtml(rows, lab) {
  mixPk(rows);
  return '<div class="instr">' + I('eye') + '<span>' + (lab || 'اختر الأنسب في كل بند.') + ' <b>أنجزت <span class="pkn">0</span> من ' + rows.length + '</b></span></div>' +
    '<div class="pks">' + rows.map(function (r, i) {
      return '<div class="pk" data-i="' + i + '"><b class="pkl">' + r.l + '</b><div class="pko">' + r.o.map(function (t, j) { return '<button class="pkb" data-j="' + j + '">' + t + '</button>'; }).join('') + '</div></div>';
    }).join('') + '</div><div class="fb" id="pkf"><span>اختر البديل الذي تراه أنسب.</span></div>';
}
function pkInit(root, rows, cb) {
  mixPk(rows);
  var n = 0, fb = $('#pkf', root);
  $$('.pk', root).forEach(function (r) {
    var i = Number(r.getAttribute('data-i')), bs = $$('.pkb', r), done = false;
    bs.forEach(function (b) {
      b.onclick = function () {
        if (done) return;
        var j = Number(b.getAttribute('data-j'));
        if (j === rows[i].a) {
          done = true; b.classList.add('ok'); r.classList.add('ok'); bs.forEach(function (x) { if (x !== b) x.disabled = true; });
          fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>اختيار مناسب.</b> ' + rows[i].f + '</span>';
          n++; $('.pkn', root).textContent = n; if (n === rows.length && cb) cb();
        } else {
          b.classList.add('bad'); b.disabled = true;
          fb.className = 'fb wrong'; fb.innerHTML = I('cross') + '<span><b>لا يناسب هذا البند.</b> ارجع إلى الحالة والمعطيات، وجرّب بديلًا آخر.</span>';
        }
      };
    });
  });
}

/* مولّد التقويم البنائي (اختيار من متعدد) */
function makeQuiz(cfg) {
  add({
    id: cfg.id, req: 1, k: cfg.k, t: 'اختبر فهمك',
    h: '<div class="qz"></div>',
    init: function (el, c) {
      var Q = cfg.Q, box = $('.qz', el), qi = 0, picks = [], res = [], S = App.state(), QS = S.q[cfg.key];
      function intro() {
        box.innerHTML = '<div class="card qin"><div class="cic">' + I('target') + '</div><h3>' + cfg.title + '</h3><p>' + cfg.intro + ' ' + (window.QKEYS && window.QKEYS.length === 1 ? 'درجة النجاح ' + App.PASS + '٪.' : 'درجة النجاح الكلية ' + App.PASS + '٪ وتُحتسب من التقويمين معًا.') + '</p><button class="btn pri big" id="qs">ابدأ التقويم</button></div>';
        $('#qs', box).onclick = function () { qi = 0; res = []; question(); };
      }
      function question() {
        var q = Q[qi]; picks = [];
        box.innerHTML = '<div class="qh2"><span>السؤال ' + (qi + 1) + ' من ' + Q.length + '</span><span class="qty">اختيار من متعدد</span><div class="qbar"><i style="width:' + (qi / Q.length * 100) + '%"></i></div></div>' +
          '<div class="card qq"><p>' + q.q + '</p></div>' +
          '<div class="qo">' + q.o.map(function (t, i) { return '<button class="qop" data-i="' + i + '"><span class="ol">' + LET[i] + '</span><span>' + t + '</span></button>'; }).join('') + '</div>' +
          '<div class="fb" id="qf"></div><div class="qa"><button class="btn pri" id="qc" disabled>تأكيد الإجابة</button></div>';
        var ops = $$('.qop', box), cb = $('#qc', box), fb = $('#qf', box), locked = false;
        ops.forEach(function (b) {
          b.onclick = function () {
            if (locked) return; picks = [Number(b.getAttribute('data-i'))];
            ops.forEach(function (x) { x.classList.remove('pk'); }); b.classList.add('pk'); cb.disabled = false;
          };
        });
        cb.onclick = function () {
          if (!locked) {
            locked = true; var ok = picks[0] === q.a; res.push(ok ? 1 : 0);
            ops.forEach(function (b) { var i = Number(b.getAttribute('data-i')); b.classList.remove('pk'); b.disabled = true; if (i === q.a) b.classList.add('ok'); else if (picks[0] === i) b.classList.add('bad'); });
            fb.className = 'fb ' + (ok ? 'good' : 'wrong');
            fb.innerHTML = I(ok ? 'check' : 'cross') + '<span><b>' + (ok ? 'إجابة صحيحة.' : 'إجابة غير صحيحة.') + '</b> ' + q.f + '</span>';
            cb.textContent = qi < Q.length - 1 ? 'السؤال التالي' : 'إظهار النتيجة';
          } else { if (qi < Q.length - 1) { qi++; question(); } else finish(); }
        };
      }
      function finish() { var n = res.reduce(function (a, b) { return a + b; }, 0); App.report(cfg.key, n, Q.length, res); c.done(); result(n, res); }
      function result(n, r) {
        var p = Math.round(n / Q.length * 100), pass = p >= App.PASS, C = 2 * Math.PI * 54;
        var m = p >= 80 ? 'أحسنت! أتقنت أفكار هذه الجلسة.' : pass ? 'نتيجة جيدة. راجع الأفكار التي أخطأت فيها لتزداد إتقانًا.' : 'تحتاج إلى مراجعة أفكار الجلسة ثم إعادة المحاولة بثقة.';
        box.innerHTML = '<div class="res"><div class="ring"><svg viewBox="0 0 130 130"><circle cx="65" cy="65" r="54" fill="none" stroke="#efeadf" stroke-width="12"/><circle cx="65" cy="65" r="54" fill="none" stroke="' + (pass ? '#2e8b57' : '#c8503a') + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + (C * p / 100).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 65 65)"/></svg><b>' + p + '٪</b></div>' +
          '<div class="rt"><h3>' + (pass ? 'اجتزت هذا التقويم' : 'لم تجتز هذا التقويم بعد') + '</h3><p class="rs">أجبت إجابة صحيحة عن <b>' + n + '</b> من <b>' + Q.length + '</b> أسئلة، والنسبة المئوية <b>' + p + '٪</b>.</p><p>' + m + '</p><div class="rv2">' +
          r.map(function (x, i) { return '<span class="' + (x ? 'g' : 'w') + '">' + (i + 1) + ' ' + I(x ? 'check' : 'cross') + '</span>'; }).join('') + '</div><button class="btn" id="rt">' + I('retry') + ' إعادة المحاولة</button></div></div>';
        $('#rt', box).onclick = function () { qi = 0; res = []; question(); };
      }
      if (c.isDone() && QS && QS.l >= 0) result(QS.l, QS.r ? QS.r.split('').map(Number) : []); else intro();
    }
  });
}
