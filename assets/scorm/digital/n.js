'use strict';
/* ===== مكوّنات حقيبة إدارة البرامج والمبادرات ===== */

/* 1) رادار متعدد الأضلاع بمنزلقات 1–10 (قبل / بعد) */
function rdrGeom(n) { var a = []; for (var i = 0; i < n; i++) a.push((-90 + i * 360 / n) * Math.PI / 180); return a; }
function rdrDraw(svg, axes, vals, before) {
  var cx = 190, cy = 168, R = 104, an = rdrGeom(axes.length);
  function pt(i, f) { return [cx + R * f * Math.cos(an[i]), cy + R * f * Math.sin(an[i])]; }
  function poly(v) { return v.map(function (x, i) { return pt(i, x / 10).map(function (q) { return q.toFixed(1); }).join(','); }).join(' '); }
  var g = '';
  [0.2, 0.4, 0.6, 0.8, 1].forEach(function (f) { g += '<polygon points="' + axes.map(function (x, i) { return pt(i, f).join(','); }).join(' ') + '" fill="none" stroke="#cfc6b4" stroke-width="1.1"/>'; });
  axes.forEach(function (x, i) { var p = pt(i, 1); g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#cfc6b4" stroke-width="1.1"/>'; });
  if (before) g += '<polygon points="' + poly(before) + '" fill="rgba(166,139,82,.18)" stroke="#a68b52" stroke-width="2.4" stroke-dasharray="6 5"/>';
  g += '<polygon points="' + poly(vals) + '" fill="rgba(114,51,22,.28)" stroke="#723316" stroke-width="3"/>';
  vals.forEach(function (v, i) { var p = pt(i, v / 10); g += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5.5" fill="#034124" stroke="#fff" stroke-width="2"/>'; });
  axes.forEach(function (x, i) {
    var p = pt(i, 1.2), c = Math.cos(an[i]), anc = Math.abs(c) < 0.3 ? 'middle' : (c > 0 ? 'start' : 'end');
    g += '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + (Math.sin(an[i]) < -0.5 ? -4 : Math.sin(an[i]) > 0.5 ? 14 : 5)).toFixed(1) + '" text-anchor="' + anc + '" font-size="16" font-weight="700" fill="#034124">' + x.n + '</text>';
  });
  svg.innerHTML = g;
}
function rdrHtml(cfg) {
  return '<div class="rdr"><div class="rdr-c"><svg viewBox="0 0 380 340" aria-hidden="true"></svg>' +
    (cfg.post ? '<div class="rdr-k"><span><i class="k1"></i>تقييمك الآن</span><span><i class="k2"></i>تقييمك في البداية</span></div>' : '') + '</div>' +
    '<div class="rdr-s">' + cfg.axes.map(function (a, i) {
      return '<label class="rsl"><span class="rq">' + a.d + '</span><input type="range" min="1" max="10" step="1" value="5" data-k="' + i + '"><b>—</b></label>';
    }).join('') + '<div class="rdr-f"><div class="fb" id="rdf"><span>' + (cfg.hint || 'حرّك كل منزلق، ثم اضغط «اعتماد التقييم».') + '</span></div><button class="btn pri" id="rdb">اعتماد التقييم</button></div></div></div>';
}
function rdrInit(root, cfg, cb, c) {
  var n = cfg.axes.length, vals = [], before = null, touched = {}, sl = $$('.rsl input', root), svg = $('.rdr-c svg', root), fb = $('#rdf', root), bt = $('#rdb', root);
  var i, v;
  if (cfg.post) { before = []; for (i = 0; i < n; i++) before.push(Number(c.get('rd' + i)) || 5); }
  for (i = 0; i < n; i++) { v = cfg.post ? before[i] : (Number(c.get('rd' + i)) || 5); vals.push(v); }
  sl.forEach(function (r, k) {
    r.value = vals[k]; r.nextElementSibling.textContent = vals[k];
    if (cfg.post && cfg.editable.indexOf(k) < 0) { r.disabled = true; r.closest('.rsl').classList.add('lk'); }
    else if (cfg.post) { r.closest('.rsl').classList.add('ed'); }
    r.oninput = function () { vals[k] = Number(r.value); r.nextElementSibling.textContent = vals[k]; touched[k] = 1; rdrDraw(svg, cfg.axes, vals, before); };
  });
  rdrDraw(svg, cfg.axes, vals, before);
  bt.onclick = function () {
    var need = cfg.post ? cfg.editable : cfg.axes.map(function (x, j) { return j; }), miss = need.filter(function (k) { return !touched[k] && !(!cfg.post && c.get('rd' + k)); });
    if (miss.length && !cfg.post) { fb.className = 'fb wrong'; fb.innerHTML = I('cross') + '<span>حرّك منزلق كل بند ولو إلى القيمة نفسها لتؤكد تقييمك. المتبقي: ' + miss.length + '.</span>'; return; }
    if (cfg.post) {
      var d = cfg.editable.map(function (k) { return cfg.axes[k].n + ': ' + before[k] + ' ← ' + vals[k]; }).join('،  ');
      cfg.editable.forEach(function (k) { c.set('rp' + k, vals[k]); });
      fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>تم الاعتماد.</b> ' + d + '.</span>';
    } else {
      vals.forEach(function (x, k) { c.set('rd' + k, x); });
      var lo = 0; vals.forEach(function (x, k) { if (x < vals[lo]) lo = k; });
      fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>تم حفظ تقييمك.</b> أضعف ركن لديك الآن: «' + cfg.axes[lo].n + '». سنعود إلى الرادار في ختام الجلسة.</span>';
    }
    bt.disabled = false; cb();
  };
}

/* 2) مخطط دائري: عقد حول مركز + لوحة تفاصيل */
function ringHtml(cfg) {
  var n = cfg.nodes.length, rx = 35, ry = 36;
  return '<div class="instr">' + I('eye') + '<span>' + cfg.lab + ' <b>فتحت <span class="rgn">0</span> من ' + n + '</b></span></div><div class="rgx"><div class="rg-d" id="rgd"><div class="rg-h">' + I('eye') + '<span>اضغط على أحد العناصر المحيطة بالمركز.</span></div></div><div class="rg-w">' +
    '<svg class="rg-l" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + cfg.nodes.map(function (x, i) { var a = (-90 + i * 360 / n) * Math.PI / 180; return '<line x1="50" y1="50" x2="' + (50 + rx * Math.cos(a)).toFixed(1) + '" y2="' + (50 + ry * Math.sin(a)).toFixed(1) + '"/>'; }).join('') + '</svg>' +
    '<div class="rg-m"><b>' + cfg.center + '</b></div>' + cfg.nodes.map(function (x, i) {
      var a = (-90 + i * 360 / n) * Math.PI / 180;
      return '<button class="rg-n" data-i="' + i + '" style="left:' + (50 + rx * Math.cos(a)).toFixed(1) + '%;top:' + (50 + ry * Math.sin(a)).toFixed(1) + '%"><i>' + (i + 1) + '</i>' + x.n + '</button>';
    }).join('') + '</div></div>';
}
function ringInit(root, cfg, cb) {
  var bs = $$('.rg-n', root), pane = $('#rgd', root), seen = {}, k = 0;
  bs.forEach(function (b, i) {
    b.onclick = function () {
      bs.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on', 'seen');
      pane.innerHTML = '<div class="rg-c"><div class="cic">' + I(cfg.nodes[i].ic) + '</div><div><h3>' + cfg.nodes[i].n + '</h3>' + cfg.nodes[i].d + '</div></div>';
      if (!seen[i]) { seen[i] = 1; k++; $('.rgn', root).textContent = k; if (k === bs.length) cb(); }
    };
  });
}

/* 3) خط زمني بمحطات */
function tmlHtml(cfg) {
  return '<div class="instr">' + I('eye') + '<span>' + cfg.lab + ' <b>زرت <span class="tmn">1</span> من ' + cfg.st.length + '</b></span></div><div class="tml"><div class="tml-r">' +
    cfg.st.map(function (s, i) { return '<button class="tml-s' + (i ? '' : ' on seen') + '" data-i="' + i + '"><i>' + (i + 1) + '</i><span>' + s.t + '</span></button>'; }).join('<em></em>') +
    '</div><div class="tml-p card" id="tmp"></div><div class="tml-b"><button class="btn" id="tmv">' + I('right') + 'السابقة</button><button class="btn pri" id="tmx">المحطة التالية' + I('left') + '</button></div></div>';
}
function tmlInit(root, cfg, cb) {
  var bs = $$('.tml-s', root), p = $('#tmp', root), cur = 0, seen = { 0: 1 }, k = 1, N = cfg.st.length;
  function show(i) {
    cur = i; bs.forEach(function (b, j) { b.classList.toggle('on', j === i); if (j <= Math.max.apply(null, Object.keys(seen).map(Number))) { } });
    p.innerHTML = '<div class="cic">' + I(cfg.st[i].ic) + '</div><div><h3>' + cfg.st[i].t + '</h3>' + cfg.st[i].d + '</div>';
    if (!seen[i]) { seen[i] = 1; k++; bs[i].classList.add('seen'); $('.tmn', root).textContent = k; }
    $('#tmv', root).disabled = i === 0; $('#tmx', root).disabled = i === N - 1;
    if (k === N) cb();
  }
  bs.forEach(function (b, i) { b.onclick = function () { show(i); }; });
  $('#tmv', root).onclick = function () { if (cur > 0) show(cur - 1); };
  $('#tmx', root).onclick = function () { if (cur < N - 1) show(cur + 1); };
  show(0);
}

/* 4) موزّع الموارد: توزيع 100 نقطة */
function alcHtml(cfg) {
  return '<div class="alc"><div class="alc-l">' + cfg.items.map(function (x, i) {
    return '<label class="asl"><span class="an"><i class="cic">' + I(x.ic) + '</i><span>' + x.n + '<small>' + x.d + '</small></span></span><input type="range" min="0" max="100" step="5" value="0" data-k="' + i + '"><b>0</b></label>';
  }).join('') + '</div><div class="alc-r"><div class="alc-bar" id="alb">' + cfg.items.map(function (x, i) { return '<i class="s' + i + '" style="width:0"></i>'; }).join('') + '</div>' +
    '<div class="alc-cap">النقاط المتبقية: <b id="alr">' + cfg.total + '</b> من ' + cfg.total + '</div><div class="fb" id="alf"><span>وزّع النقاط كلها، وخصص لكل ' + (cfg.noun || 'مورد') + ' ' + cfg.min + ' نقاط على الأقل.</span></div></div></div>';
}
function alcInit(root, cfg, cb, c) {
  var sl = $$('.asl input', root), v = cfg.items.map(function () { return 0; }), fb = $('#alf', root), done = false;
  function sum() { return v.reduce(function (a, b) { return a + b; }, 0); }
  function draw() {
    $$('#alb i', root).forEach(function (e, i) { e.style.width = (v[i] / cfg.total * 100) + '%'; e.textContent = v[i] >= 10 ? v[i] : ''; });
    $('#alr', root).textContent = cfg.total - sum();
    var rem = cfg.total - sum(), lo = Math.min.apply(null, v);
    if (rem === 0 && lo >= cfg.min) {
      var hi = v.indexOf(Math.max.apply(null, v));
      fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>توزيع مكتمل.</b> أعطيت أكبر وزن لـ«' + cfg.items[hi].n + '». ' + cfg.ok + '</span>';
      cfg.items.forEach(function (x, i) { c.set('al' + i, v[i]); });
      if (!done) { done = true; cb(); }
    } else {
      fb.className = 'fb';
      fb.innerHTML = '<span>' + (rem > 0 ? 'بقي ' + rem + ' نقطة لم توزّعها. ' : '') + (lo < cfg.min ? (cfg.minMsg || ('خصص لكل مورد ' + cfg.min + ' نقاط على الأقل؛ فالكتاب يذكر هذه الموارد جميعها في تعريف الإدارة.')) : '') + '</span>';
    }
  }
  sl.forEach(function (r, k) {
    r.oninput = function () {
      var val = Number(r.value), others = sum() - v[k];
      if (val > cfg.total - others) { val = cfg.total - others; r.value = val; }
      v[k] = val; r.nextElementSibling.textContent = val; draw();
    };
  });
  draw();
}

/* 5) معجم المصطلحات (لوحة منبثقة) وحفظ الإجابات */
function glsBoot() {
  if (!window.GLOSS || $('#glb')) return;
  var rail = $('#rail'), main = $('#main');
  var b = document.createElement('button'); b.id = 'glb'; b.className = 'nb gl'; b.setAttribute('aria-label', 'معجم المصطلحات');
  b.innerHTML = I('book') + '<span>المصطلحات</span>'; rail.style.position='relative'; rail.appendChild(b);
  var p = document.createElement('div'); p.id = 'glp'; p.hidden = true;
  p.innerHTML = '<div class="glh"><b>معجم مصطلحات الجلسة</b><button id="glx" aria-label="إغلاق">' + I('cross') + '</button></div><div class="glb">' +
    window.GLOSS.map(function (g) { return '<div class="gli"><b>' + g[0] + '</b><span>' + g[1] + '</span></div>'; }).join('') + '</div>';
  main.appendChild(p);
  b.onclick = function () { p.hidden = !p.hidden; };
  $('#glx', p).onclick = function () { p.hidden = true; };
  if (window.MutationObserver) new MutationObserver(function () { p.hidden = true; }).observe($('#slide'), { childList: true });
}
function saveAnswers(title, rows) {
  var t = title + '\r\n' + new Array(title.length + 1).join('=') + '\r\n\r\n' + rows.map(function (r) { return '• ' + r[0] + '\r\n  ' + (r[1] || '— لم تكتب شيئًا —') + '\r\n'; }).join('\r\n');
  try {
    var bl = new Blob(['﻿' + t], { type: 'text/plain;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(bl); a.download = 'إجاباتي.txt'; document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 500);
    return true;
  } catch (e) { return false; }
}
window.addEventListener('load', glsBoot);

/* ===== قوالب مشتركة بين جلسات الحقيبة ===== */
var PMS = ['مدخل إلى إدارة العمل الدعوي', 'التخطيط والتنظيم والتوظيف في العمل الدعوي', 'أركان الإدارة: التوجيه والرقابة', 'إدارة المنظمات والمشاريع الدعوية', 'استراتيجية العمل الدعوي', 'قياس الأثر الدعوي'];
function pmMap(id, cur) {
  var U = [['الوحدة الأولى', 'القواعد التأسيسية لإدارة العمل الدعوي', 'u1'], ['الوحدة الثانية', 'سيادة الضبط وديناميكية البناء المنظم', 'u2'], ['الوحدة الثالثة', 'التمكين الاستراتيجي واستدامة الأثر', 'u3']];
  add({
    id: id, k: 'خريطة البرنامج', t: 'برنامج إدارة البرامج والمبادرات',
    h: '<p class="lead">ثلاثة أيام بواقع 15 ساعة تدريبية في ثلاث وحدات وست جلسات. أنت الآن في الجلسة ' + ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة'][cur - 1] + '.</p><div class="pg g3c">' +
      U.map(function (u, k) {
        return '<div class="pgu ' + u[2] + '"><div class="pgh"><span class="num">' + (k + 1) + '</span><div><small>' + u[0] + '</small><b>' + u[1] + '</b></div></div>' +
          [1, 2].map(function (j) { var n = k * 2 + j; return '<div class="pgs' + (n === cur ? ' cur' : '') + '"><i>' + n + '</i><span>' + PMS[n - 1] + '</span>' + (n === cur ? '<em>أنت هنا</em>' : '') + '</div>'; }).join('') + '</div>';
      }).join('') + '</div><div class="finish">' + I('flag') + '<span>هذا الملف يغطي هذه الجلسة فقط، وكل جلسة لها ملفها المستقل.</span></div>'
  });
}
function pmObj(id, sess, objs, topics) {
  add({
    id: id, k: sess, t: 'ماذا ستكتسب في هذه الجلسة؟',
    h: '<p class="lead">في نهاية الجلسة التدريبية يُتوقع منك أن:</p><div class="obl">' + objs.map(function (x, i) {
      return '<div class="obr"><span class="num">' + (i + 1) + '</span><div class="cic">' + I(x[0]) + '</div><p>' + x[1] + '</p></div>';
    }).join('') + '</div><div class="card tps2">' + I('book') + '<p><b>موضوعات الجلسة:</b> ' + topics + '</p></div>'
  });
}
function tbl(heads, rows, cls) {
  return '<table class="tbl ' + (cls || '') + '"><thead><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
    rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i === 0 ? ' class="k"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
}
function qt(t) { return '<p class="qt">' + t + '</p>'; }
function ul(a) { return '<ul class="ulk">' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
function PR(l, o, a, f) { return { l: l, o: o, a: a, f: f }; }
function CL(id, k, t, lab, cats, items) {
  var C = cats.map(function (n, i) { return { k: 'abcd'.charAt(i), n: n }; });
  var I2 = items.map(function (x) { return { t: x[0], c: 'abcd'.charAt(x[1]), f: x[2], h: x[3] || 'فكّر في معنى العبارة.' }; });
  add({ id: id, req: 1, k: k, t: t, h: clsHtml(I2, C, lab), init: function (el, c) { clsInit(el, I2, C, function () { c.done(); }); } });
}
function MT(id, k, t, lab, pairs, perm) {
  add({ id: id, req: 1, k: k, t: t, h: mtHtml(pairs, perm, lab), init: function (el, c) { mtInit(el, pairs, function () { c.done(); }); } });
}
function PK(id, k, t, lead, lab, rows) {
  add({ id: id, req: 1, k: k, t: t, h: (lead ? '<p class="lead">' + lead + '</p>' : '') + pkHtml(rows, lab).replace('class="pks"', 'class="pks wl"'), init: function (el, c) { pkInit(el, rows, function () { c.done(); }); } });
}
function IN(id, k, t, lead, rows, key, cls) {
  add({ id: id, req: 1, k: k, t: t, h: '<p class="lead">' + lead + '</p>' + inpHtml(rows, 'اكتب إجاباتك.', cls || 'wide'), init: function (el, c) { inpInit(el, rows, key, function () { c.done(); }, c); } });
}
function SM(id, k, t, lead, SIM) {
  add({ id: id, req: 1, k: k, t: t, h: '<p class="lead">' + lead + '</p>' + simHtml(SIM), init: function (el, c) { simInit(el, SIM, function () { c.done(); }); } });
}
function OD(id, k, t, lab, steps, perm) {
  add({ id: id, req: 1, k: k, t: t, h: ordHtml(steps, perm, lab), init: function (el, c) { ordInit(el, steps, function () { c.done(); }); } });
}
function TF(id, k, t, rows) {
  add({ id: id, req: 1, k: k, t: t, h: '<p class="lead">احكم على كل عبارة، ثم اقرأ التعليل.</p>' + tfHtml(rows), init: function (el, c) { tfInit(el, rows, function () { c.done(); }); } });
}
function SCN(id, k, t, lead, cases) {
  cases.forEach(function (c, i) { rot(c, (i * 2 + 1) % 3); }); cases._keep = 1;
  add({ id: id, req: 1, k: k, t: t, h: '<p class="lead">' + lead + '</p>' + scnHtml(cases), init: function (el, c) { scnInit(el, cases, function () { c.done(); }); } });
}
function BL(id, k, t, cfg) { add({ id: id, req: 1, k: k, t: t, h: bldHtml(cfg), init: function (el, c) { bldInit(el, cfg, function () { c.done(); }); } }); }
function SL(lab, o, a, f) { return { lab: lab, o: o, a: a, f: f }; }
function CLOSE(base, n, opts) {
  /* base: رقم أول شريحة ختامية؛ opts: {plan:[rows],PO,sl:{...},sum:[...],rv:[...],quiz,evalG,advice,end} */
  var i = base;
  add({ id: 'c' + (i++), req: 1, k: 'خطتي', t: opts.plT, h: plnHtml(opts.plan, opts.PO), init: function (el, c) { plnInit(el, opts.plan, function () { c.done(); }, c, opts.PO); } });
  add({ id: 'c' + (i++), req: 1, k: 'الختام', t: 'عبارة الختام', h: slgHtml(opts.sl), init: function (el, c) { slgInit(el, opts.sl, function () { c.done(); }, c); } });
  sumSlide('c' + (i++), 'أهم ما تعلمته في ' + opts.sess, opts.sum, 'r6');
  add({
    id: 'c' + (i++), k: 'تأمل ختامي', t: 'عُد إلى ما كتبته',
    h: '<div id="rvh"></div><div class="dlr"><button class="btn" id="dlb">' + I('arrowDown') + 'حفظ نسخة من إجاباتي</button><span id="dlm" class="mut"></span></div>',
    init: function (el, c) {
      var R = opts.rv.map(function (r) { return { k: r[0], v: c.get(r[1]) }; });
      $('#rvh', el).innerHTML = rvtHtml(R, 'هذا ما كتبته في أنشطة الجلسة. اقرأه الآن بعين ما تعلمته.');
      $$('.rvv', el).forEach(function (n, k) { n.textContent = R[k].v || 'لم تكتب شيئًا هنا؛ يمكنك العودة إلى الشريحة المناسبة لإضافته.'; if (!R[k].v) n.classList.add('em'); });
      var r = $('#rv9', el); r.value = c.get('rv9') || ''; r.oninput = function () { c.set('rv9', r.value); };
      $('#dlb', el).onclick = function () {
        var rows = opts.rv.map(function (q) { return [q[0], c.get(q[1])]; }); rows.push(['ما تغيّر في نظرتي', c.get('rv9')]);
        $('#dlm', el).textContent = saveAnswers('إدارة البرامج والمبادرات — ' + opts.sess + ': إجاباتي', rows) ? 'تم إنشاء الملف.' : 'تعذّر الحفظ في هذه البيئة.';
      };
    }
  });
  makeQuiz({ id: 'c' + (i++), key: 'a', k: 'تقويم ' + opts.sess, title: 'التقويم البنائي للجلسة', intro: opts.quizIntro, Q: opts.quiz });
  evalSlide('c' + (i++), opts.evalGroups || [['أولًا: أهداف الجلسة', opts.evalG]], opts.advice);
  endSlide('c' + (i++), 'أحسنت! أنهيت ' + opts.sess + ': ' + opts.name + '.', opts.end, opts.next);
}
