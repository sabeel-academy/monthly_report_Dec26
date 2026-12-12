'use strict';
/* ===== مكوّنات الوحدة الثالثة: قيادة وتقويم التعلّم ===== */

/* 1) محاكاة قرارات بمؤشرات حيّة */
function simHtml(cfg) {
  return '<div class="sim"><div class="sim-m">' + cfg.meters.map(function (m) {
    return '<div class="smt" data-k="' + m.k + '"><span class="smn">' + m.n + '</span><i class="smb"><b style="width:50%"></b></i><em>50</em><u></u></div>';
  }).join('') + '</div><div class="sim-b"><div class="sim-h">القرار <b id="simc">1</b> من ' + cfg.steps.length + '</div>' +
    '<div class="sit">' + I('msg') + '<p id="sims"></p></div><div class="ops" id="simo"></div>' +
    '<div class="sim-f"><div class="fb" id="simf"><span>اختر قرارك لترى أثره على المؤشرات.</span></div><button class="btn pri" id="simn" hidden>التالي</button></div></div></div>';
}
function simInit(root, cfg, cb) {
  var v = {}, i = 0, so = $('#sims', root), oo = $('#simo', root), fb = $('#simf', root), nx = $('#simn', root), cc = $('#simc', root);
  cfg.meters.forEach(function (m) { v[m.k] = 50; });
  function paint(d) {
    cfg.meters.forEach(function (m) {
      var e = $('.smt[data-k="' + m.k + '"]', root);
      $('b', e).style.width = v[m.k] + '%'; $('em', e).textContent = v[m.k];
      e.classList.remove('up', 'dn');
      var x = d && d[m.k] ? d[m.k] : 0;
      $('u', e).textContent = x ? (x > 0 ? '+' + x : String(x)) : '';
      if (x) e.classList.add(x > 0 ? 'up' : 'dn');
    });
  }
  function show() {
    var st = cfg.steps[i]; cc.textContent = i + 1; so.textContent = st.s;
    oo.innerHTML = st.o.map(function (o, j) { return '<button class="op" data-j="' + j + '"><span class="ol">' + LET[j] + '</span><span class="ot">' + o.t + '</span></button>'; }).join('');
    fb.className = 'fb'; fb.innerHTML = '<span>اختر قرارك لترى أثره على المؤشرات.</span>'; nx.hidden = true;
    $$('.op', oo).forEach(function (b, j) {
      b.onclick = function () {
        var o = st.o[j], s = 0;
        $$('.op', oo).forEach(function (x) { x.disabled = true; }); b.classList.add('sel');
        Object.keys(o.d).forEach(function (k) { v[k] = Math.max(0, Math.min(100, v[k] + o.d[k])); s += o.d[k]; });
        paint(o.d);
        fb.className = 'fb ' + (s >= 20 ? 'good' : s < 0 ? 'wrong' : '');
        fb.innerHTML = '<span><b>الأثر:</b> ' + o.f + '</span>';
        nx.textContent = i === cfg.steps.length - 1 ? 'اعرض الحصيلة' : 'القرار التالي'; nx.hidden = false;
      };
    });
  }
  nx.onclick = function () {
    if (i < cfg.steps.length - 1) { i++; paint(null); show(); return; }
    var sum = 0, low = cfg.meters[0];
    cfg.meters.forEach(function (m) { sum += v[m.k]; if (v[m.k] < v[low.k]) low = m; });
    var avg = sum / cfg.meters.length;
    so.textContent = 'حصيلة قراراتك الأربعة'; oo.innerHTML = ''; nx.hidden = true; $('.sim-h', root).style.visibility = 'hidden';
    fb.className = 'fb ' + (avg >= 65 ? 'good' : avg >= 52 ? '' : 'wrong');
    fb.innerHTML = '<span><b>' + (avg >= 65 ? 'قيادة تعلّم متمكنة.' : avg >= 52 ? 'أداء جيد يحتاج إلى ضبط.' : 'يحتاج إلى مراجعة القرارات.') + '</b> ' + cfg.verdict + ' أضعف مؤشر عندك: «' + low.n + '» (' + v[low.k] + ').</span>';
    cb();
  };
  paint(null); show();
}

/* 2) مصيدة الأخطاء داخل نصّ */
function spotHtml(S, lab) {
  return '<div class="instr">' + I('eye') + '<span>' + lab + ' <b>حددت <span class="spn">0</span></b></span></div>' +
    '<div class="spl">' + S.map(function (s, i) { return '<button class="spb" data-i="' + i + '"><i class="num">' + (i + 1) + '</i><span>' + s.t + '</span></button>'; }).join('') + '</div>' +
    '<div class="sp-f"><div class="fb" id="spf"><span>اضغط على الجمل التي تكشف خللًا ثم اضغط «تحقق».</span></div><button class="btn pri" id="spc">تحقق</button></div>';
}
function spotInit(root, S, cb) {
  var bs = $$('.spb', root), fb = $('#spf', root), cnt = $('.spn', root), fin = false;
  function count() { cnt.textContent = bs.filter(function (b) { return b.classList.contains('on'); }).length; }
  bs.forEach(function (b) { b.onclick = function () { if (fin) return; b.classList.toggle('on'); b.classList.remove('wr'); count(); }; });
  $('#spc', root).onclick = function () {
    if (fin) return;
    var wr = 0, ms = 0, any = 0;
    bs.forEach(function (b, i) {
      var on = b.classList.contains('on'), bad = !!S[i].bad; b.classList.remove('wr', 'ok'); if (on) any++;
      if (on && !bad) { b.classList.add('wr'); wr++; } else if (!on && bad) ms++; else if (on && bad) b.classList.add('ok');
    });
    if (!any) { fb.className = 'fb'; fb.innerHTML = '<span>حدد جملة واحدة على الأقل ثم اضغط «تحقق».</span>'; return; }
    if (!wr && !ms) {
      fin = true;
      bs.forEach(function (b, i) { b.disabled = true; if (S[i].bad) $('span', b).insertAdjacentHTML('beforeend', '<small>' + S[i].f + '</small>'); else b.classList.add('nu'); });
      fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>أحسنت!</b> كشفت كل مواضع الخلل، وتحت كل جملة منها سبب كونها خللًا.</span>'; cb();
    } else {
      fb.className = 'fb wrong';
      fb.innerHTML = I('cross') + '<span>' + (wr ? '<b>' + wr + '</b> من الجمل المحددة سليمة (إطار أحمر). ' : '') + (ms ? 'ولا تزال <b>' + ms + '</b> جمل تكشف خللًا لم تحددها. ' : '') + 'عدّل اختيارك ثم تحقق.</span>';
    }
  };
}

/* 3) رادار التوازن (مختبر) والتقييم الذاتي بالمنزلقات */
function radSvg() {
  return '<svg class="rad" viewBox="0 0 300 270" aria-hidden="true"><g class="rg"></g><polygon class="rt" points=""></polygon><polygon class="rv" points=""></polygon><g class="rp"></g><g class="rl"></g></svg>';
}
function radDraw(root, axes, vals, max, tgt) {
  var cx = 150, cy = 150, R = 100, ang = [-90, 30, 150];
  function pt(i, f) { var a = ang[i] * Math.PI / 180; return [cx + R * f * Math.cos(a), cy + R * f * Math.sin(a)]; }
  var g = '';
  [0.33, 0.66, 1].forEach(function (f) { g += '<polygon points="' + axes.map(function (x, i) { return pt(i, f).join(','); }).join(' ') + '" fill="none" stroke="#b5c4d2" stroke-width="1.2"/>'; });
  axes.forEach(function (x, i) { var p = pt(i, 1); g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#b5c4d2" stroke-width="1.2"/>'; });
  $('.rg', root).innerHTML = g;
  $('.rt', root).setAttribute('points', tgt ? axes.map(function (x, i) { return pt(i, tgt / max).join(','); }).join(' ') : '');
  $('.rv', root).setAttribute('points', axes.map(function (x, i) { return pt(i, vals[i] / max).join(','); }).join(' '));
  $('.rp', root).innerHTML = axes.map(function (x, i) { var p = pt(i, vals[i] / max); return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5.5" fill="#2f5f95" stroke="#fff" stroke-width="2"/>'; }).join('');
  $('.rl', root).innerHTML = axes.map(function (x, i) {
    var p = pt(i, 1.2); return '<text x="' + p[0] + '" y="' + (p[1] + (i === 0 ? -2 : 8)) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#1a3c65">' + x.n + '</text>';
  }).join('');
}
function balHtml(cfg) {
  return '<div class="bal"><div class="ctabs">' + cfg.cases.map(function (c, i) {
    return '<button class="ctab' + (i ? '' : ' on') + '" data-c="' + i + '">' + c.n + '<i class="ck">' + I('check') + '</i></button>';
  }).join('') + '</div><div class="bal-b"><div class="bal-r">' + radSvg() + '<div class="bal-k"><i></i> المنطقة المتوازنة المستهدفة</div></div>' +
    '<div class="bal-c"><div class="sit">' + I('msg') + '<p id="bal-s"></p></div><div class="bal-s" id="bal-sl"></div>' +
    '<div class="bal-cap">طاقة البرنامج المتبقية: <b id="bal-rem">0</b> من ' + cfg.cap + ' نقطة</div><div class="fb" id="bal-f"><span></span></div></div></div></div>';
}
function balInit(root, cfg, cb) {
  var cur = 0, solved = {}, vals = [], tabs = $$('.ctab', root), sl = $('#bal-sl', root), fb = $('#bal-f', root);
  function sum() { return vals[0] + vals[1] + vals[2]; }
  function test() {
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    $('#bal-rem', root).textContent = cfg.cap - sum();
    radDraw(root, cfg.axes, vals, 100, cfg.min);
    if (mn >= cfg.min && mx - mn <= cfg.spread) {
      fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>توازن مثالي.</b> ' + cfg.cases[cur].ok + '</span>';
      if (!solved[cur]) { solved[cur] = 1; tabs[cur].classList.add('ok'); if (Object.keys(solved).length === cfg.cases.length) cb(); }
    } else {
      var lo = vals.indexOf(mn), hi = vals.indexOf(mx);
      fb.className = 'fb';
      fb.innerHTML = '<span>' + (mn < cfg.min ? 'الضلع الأضعف «' + cfg.axes[lo].n + '» (' + mn + ') دون الحد الأدنى ' + cfg.min + '. ' : '') + (mx - mn > cfg.spread ? 'الفارق بين «' + cfg.axes[hi].n + '» و«' + cfg.axes[lo].n + '» ' + (mx - mn) + ' ونحتاج ألا يتجاوز ' + cfg.spread + '. ' : '') + 'خفّض الأقوى لتفرّغ الطاقة للأضعف.</span>';
    }
  }
  function load(i) {
    cur = i; var c = cfg.cases[i]; vals = c.v.slice(); $('#bal-s', root).textContent = c.s;
    tabs.forEach(function (t, j) { t.classList.toggle('on', j === i); });
    sl.innerHTML = cfg.axes.map(function (a, k) {
      return '<label class="bsl"><span>' + a.n + '</span><input type="range" min="0" max="100" step="5" value="' + vals[k] + '" data-k="' + k + '"><b>' + vals[k] + '</b></label>';
    }).join('');
    $$('input', sl).forEach(function (r) {
      r.oninput = function () {
        var k = Number(r.getAttribute('data-k')), others = sum() - vals[k], v = Number(r.value);
        if (v > cfg.cap - others) { v = cfg.cap - others; r.value = v; }
        vals[k] = v; r.nextElementSibling.textContent = v; test();
      };
    });
    test();
  }
  tabs.forEach(function (t, i) { t.onclick = function () { load(i); }; });
  load(0);
}
function selfHtml(cfg) {
  return '<div class="bal"><div class="bal-b"><div class="bal-r">' + radSvg() + '</div><div class="bal-c"><div class="bal-s" id="sf-sl">' +
    cfg.axes.map(function (a, k) { return '<label class="bsl big"><span>' + a.n + '<small>' + a.d + '</small></span><input type="range" min="1" max="5" step="1" value="3" data-k="' + k + '"><b>—</b></label>'; }).join('') +
    '</div><div class="fb" id="sf-f"><span>حرّك كل منزلق لتقيّم نفسك من 1 إلى 5.</span></div>' +
    '<label class="sf-t">أكتب خطوة تنفيذية واحدة خلال أسبوعين لرفع البعد الأضعف:<input id="sf-i" maxlength="90" placeholder="مثال: أحضر جلسة لأحد المعلمين وأدوّن ملاحظاتي"></label></div></div></div>';
}
function selfInit(root, cfg, cb, c) {
  var vals = [3, 3, 3], touched = [0, 0, 0], inp = $('#sf-i', root), fb = $('#sf-f', root);
  inp.value = c.get('sf') || '';
  function upd() {
    radDraw(root, cfg.axes, vals, 5, 0);
    var mn = Math.min.apply(null, vals), lo = vals.indexOf(mn), ok = touched[0] && touched[1] && touched[2];
    if (!ok) { fb.className = 'fb'; fb.innerHTML = '<span>حرّك كل منزلق لتقيّم نفسك من 1 إلى 5.</span>'; return; }
    fb.className = 'fb good'; fb.innerHTML = I('check') + '<span>البعد الأضعف عندك: <b>«' + cfg.axes[lo].n + '»</b>. اكتب خطوة واحدة محددة لرفعه درجة.</span>';
    if (inp.value.trim().length > 5) cb();
  }
  $$('#sf-sl input', root).forEach(function (r) {
    r.oninput = function () { var k = Number(r.getAttribute('data-k')); vals[k] = Number(r.value); touched[k] = 1; r.nextElementSibling.textContent = r.value + ' / 5'; upd(); };
  });
  inp.oninput = function () { c.set('sf', inp.value); upd(); };
  upd();
}

/* 4) ورشة بناء منظومة تقويم بميزانية */
function bldHtml(cfg) {
  return '<div class="bld"><div class="bld-lv">' + cfg.levels.map(function (l) { return '<div class="blv" data-k="' + l.k + '"><i></i><span>' + l.n + '</span></div>'; }).join('') + '</div>' +
    '<div class="bld-g">' + cfg.tools.map(function (t, i) {
      return '<button class="bt" data-i="' + i + '"><b>' + t.n + '</b><small>' + t.d + '</small><em>يقيس: ' + t.c.map(function (k) { return cfg.levels.filter(function (l) { return l.k === k; })[0].n; }).join(' + ') + '</em></button>';
    }).join('') + '</div><div class="sim-f"><div class="fb" id="bf"><span>اختر الأدوات التي تغطي المستويات الخمسة بأقل عدد ممكن.</span></div><div class="bld-n">الأدوات <b id="bn">0</b>/' + cfg.budget + '</div></div></div>';
}
function bldInit(root, cfg, cb) {
  var sel = {}, bs = $$('.bt', root), fb = $('#bf', root), fired = false;
  function upd() {
    var cov = {}, n = 0;
    Object.keys(sel).forEach(function (i) { n++; cfg.tools[i].c.forEach(function (k) { cov[k] = 1; }); });
    $$('.blv', root).forEach(function (e) { e.classList.toggle('on', !!cov[e.getAttribute('data-k')]); });
    $('#bn', root).textContent = n;
    var miss = cfg.levels.filter(function (l) { return !cov[l.k]; });
    if (!miss.length) {
      fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>منظومة متكاملة!</b> غطّت المستويات الخمسة بـ ' + n + ' أدوات فقط، فلا تكرار ولا فجوة.</span>';
      if (!fired) { fired = true; cb(); }
    } else {
      fb.className = 'fb'; fb.innerHTML = '<span>' + (n ? 'لم تُغطَّ بعد: ' + miss.map(function (l) { return '«' + l.n + '»'; }).join('، ') + '.' : 'اختر الأدوات التي تغطي المستويات الخمسة بأقل عدد ممكن.') + '</span>';
    }
  }
  bs.forEach(function (b) {
    b.onclick = function () {
      var i = b.getAttribute('data-i');
      if (sel[i]) { delete sel[i]; b.classList.remove('on'); }
      else {
        if (Object.keys(sel).length >= cfg.budget) { fb.className = 'fb wrong'; fb.innerHTML = I('cross') + '<span>الميزانية ' + cfg.budget + ' أدوات فقط. ألغِ أداة لتضيف غيرها.</span>'; return; }
        sel[i] = 1; b.classList.add('on');
      }
      upd();
    };
  });
  upd();
}

/* ===== قوالب مشتركة للشرائح ===== */
function tb(id, kicker, title, lead, T) {
  add({
    id: id, req: 1, k: kicker, t: title,
    h: '<p class="lead">' + lead + '</p><div class="tabs"><div class="tabbar" role="tablist">' +
      T.map(function (t, i) { return '<button class="tab' + (i ? '' : ' on') + '" role="tab">' + t[1] + '</button>'; }).join('') + '</div><div class="panels">' +
      T.map(function (p, i) { return '<div class="panel col' + (i ? '' : ' on') + '"><div class="card def2"><div class="cic">' + I(p[0]) + '</div><div><h3>' + p[2] + '</h3>' + p[3] + '</div></div></div>'; }).join('') + '</div></div>',
    init: function (el, c) { tabsInit(el, function () { c.done(); }); }
  });
}
function coverSlide(o) {
  add({
    id: 's1', cover: 1, k: '', t: '',
    h: '<div class="cover"><div class="cv-txt"><div class="cv-k">برنامج سبيل · تأهيل الدعاة ومعلمي الدعاة الناطقين بغير العربية</div>' +
      '<div class="cv-m">' + o.prog + '</div><div class="cv-u">' + o.unit + '</div>' +
      '<h1 class="cv-t">' + o.title + '</h1><div class="cv-s">' + o.sess + ' · ' + o.mins + ' دقيقة</div><p class="cv-d">' + o.desc + '</p>' +
      '<button class="btn pri big" id="go">ابدأ التعلّم</button></div><div class="cv-art">' + o.svg + '</div></div>',
    init: function (el) { $('#go', el).onclick = function () { App.next(); }; }
  });
}
function revealSlide(id, t, lead, items, label, key) {
  add({
    id: id, k: 'تمهيد', t: t,
    h: '<p class="lead">' + lead + '</p><div class="g2">' + items.map(function (x) {
      return '<button class="opt"><span class="oq"><i class="plus">+</i>' + x[0] + '</span><span class="oa"><b>' + x[1] + ':</b> ' + x[2] + '</span></button>';
    }).join('') + '</div><div class="card reflect"><label for="r1">' + label + '</label><input id="r1" type="text" maxlength="90" placeholder="اكتب إجابتك هنا (اختياري)"></div>',
    init: function (el, c) {
      revealInit(el, '.opt');
      var r = $('#r1', el); r.value = c.get(key) || ''; r.oninput = function () { c.set(key, r.value); };
    }
  });
}
function mapSlide(id, sess, title, rows, mins) {
  add({
    id: id, k: 'خريطة الجلسة', t: 'خريطة رحلتك في الجلسة',
    h: '<p class="lead">' + rows.length + ' محطات في ' + mins + ' دقيقة، وتنتهي بتقويم بنائي ثم تقويم ذاتي.</p><div class="g2 jm one"><div class="card"><div class="jh"><span class="num">' + sess + '</span><h3>' + title + '</h3></div><ul class="jl">' +
      rows.map(function (r) { return '<li>' + I('check') + r + '</li>'; }).join('') + '</ul></div></div>' +
      '<div class="finish">' + I('flag') + '<span>الدرجة النهائية هي نتيجة التقويم البنائي في هذه الجلسة</span></div>'
  });
}
function objSlide(id, sess, objs, topics) {
  add({
    id: id, k: sess, t: 'ماذا ستكتسب في هذه الجلسة؟',
    h: '<p class="lead">في نهاية ' + sess + ' يُتوقع منك أن:</p><div class="g2 objs2">' + objs.map(function (x, i) {
      return '<div class="card obj"><span class="num">' + (i + 1) + '</span><div class="cic">' + I(x[0]) + '</div><p>' + x[1] + '</p></div>';
    }).join('') + '</div><div class="card tps2">' + I('book') + '<p><b>موضوعات الجلسة:</b> ' + topics + '</p></div>'
  });
}
function sumSlide(id, t, items, key) {
  add({
    id: id, k: 'ملخص الجلسة', t: t,
    h: '<div class="instr">' + I('eye') + '<span>اضغط على الفكرة التي تشعر أنك أتقنتها لتعلّمها بعلامة صح.</span></div><div class="g3 sums">' + items.map(function (x) {
      return '<button class="sm"><span class="smk">' + I('check') + '</span><span class="cic">' + I(x[0]) + '</span><h3>' + x[1] + '</h3><p>' + x[2] + '</p></button>';
    }).join('') + '</div><div class="card reflect"><label for="r6">بطاقة أفكاري: أهم فكرة خرجتُ بها (اختياري)</label><input id="r6" type="text" maxlength="90" placeholder="اكتب أهم فكرة"></div>',
    init: function (el, c) {
      $$('.sm', el).forEach(function (b) { b.onclick = function () { b.classList.toggle('on'); }; });
      var r = $('#r6', el); r.value = c.get(key) || ''; r.oninput = function () { c.set(key, r.value); };
    }
  });
}
function evalSlide(id, groups, advice) {
  var L = [['3', 'ممتاز'], ['2', 'متوسط'], ['1', 'ضعيف']], T = 0, k = 0;
  groups.forEach(function (g) { T += g[1].length; });
  var rows = groups.map(function (g) {
    return '<tr class="gr"><td colspan="4">' + g[0] + '</td></tr>' + g[1].map(function (s) {
      var r = k++;
      return '<tr><td class="et">' + s + '</td>' + L.map(function (l) { return '<td><button class="evb" data-r="' + r + '" data-v="' + l[0] + '" aria-label="' + l[1] + '"></button></td>'; }).join('') + '</tr>';
    }).join('');
  }).join('');
  add({
    id: id, req: 1, k: 'التقويم الذاتي', t: 'قيّم نفسك',
    h: '<div class="instr">' + I('eye') + '<span>قيّم نفسك بوضع علامة أمام المستوى المناسب لكل عبارة. <b>أجبت عن <span class="evn">0</span> من ' + T + '</b></span></div>' +
      '<table class="tbl evt ev6"><thead><tr><th>العبارة</th><th>ممتاز</th><th>متوسط</th><th>ضعيف</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="fb" id="evf"><span>التقدير العام يظهر بعد إجابتك عن العبارات كلها.</span></div>',
    init: function (el, c) {
      var v = (c.get('ev') || '').split('');
      while (v.length < T) v.push('-');
      function paint() {
        var n = 0, sum = 0;
        $$('.evb', el).forEach(function (b) { b.classList.toggle('on', v[Number(b.getAttribute('data-r'))] === b.getAttribute('data-v')); });
        v.forEach(function (x) { if (x !== '-') { n++; sum += Number(x); } });
        $('.evn', el).textContent = n;
        var f = $('#evf', el);
        if (n === T) {
          var avg = sum / T, lv = avg >= 2.5 ? 'متمكن' : avg >= 1.8 ? 'في الطريق الصحيح' : 'أحتاج خطة تطوير';
          f.className = 'fb ' + (avg >= 1.8 ? 'good' : 'wrong');
          f.innerHTML = '<span><b>تقديرك العام: ' + lv + '.</b> ' + (avg >= 2.5 ? advice[0] : avg >= 1.8 ? advice[1] : advice[2]) + '</span>';
          c.set('evl', lv); c.done();
        } else { f.className = 'fb'; f.innerHTML = '<span>التقدير العام يظهر بعد إجابتك عن العبارات كلها.</span>'; }
      }
      $$('.evb', el).forEach(function (b) { b.onclick = function () { v[Number(b.getAttribute('data-r'))] = b.getAttribute('data-v'); c.set('ev', v.join('')); paint(); }; });
      paint();
    }
  });
}
function endSlide(id, title, cards, next) {
  add({
    id: id, k: 'الختام', t: 'ختام الجلسة',
    h: '<div class="end"><div class="card fin2"><div class="cic">' + I('star') + '</div><div><h3>' + title + '</h3><p id="en">تم حفظ تقدمك ونتيجتك.</p></div></div>' +
      '<div class="g3">' + cards.map(function (x) { return '<div class="card"><div class="cic">' + I(x[0]) + '</div><h3>' + x[1] + '</h3><p>' + x[2] + '</p></div>'; }).join('') + '</div>' +
      '<div class="quote"><span>' + next[0] + '</span>' + next[1] + '</div></div>',
    init: function (el) { var p = App.overall(); if (p >= 0) $('#en', el).textContent = 'درجتك في التقويم البنائي: ' + p + '٪.'; }
  });
}
function C3(n, s, ok, okf, w1, w1f, w2, w2f) { return { n: n, s: s, o: [{ t: ok, ok: 1, f: okf }, { t: w1, f: w1f }, { t: w2, f: w2f }] }; }
