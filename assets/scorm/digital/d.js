'use strict';
/* مكوّنات رقمية: مؤلف المنشور، تدقيق الإعدادات، افتح الصندوق، رسم الأعمدة، إطار الهاتف */
function dgPhone(inner, who) {
  return '<div class="dgph"><div class="dgph-t"><i></i><b>' + (who || 'حساب المكتب الدعوي') + '</b><span>الآن</span></div><div class="dgph-b">' + inner + '</div><div class="dgph-a"><span>♡</span><span>💬</span><span>↗</span></div></div>';
}
function dgBars(title, data, unit) {
  var mx = Math.max.apply(null, data.map(function (d) { return d[1]; }));
  return '<div class="dgbars"><b class="dgbt">' + title + '</b>' + data.map(function (d) {
    return '<div class="dgbr"><span>' + d[0] + '</span><i><u style="width:' + Math.round(d[1] / mx * 100) + '%"></u></i><em>' + d[1] + (unit || '') + '</em></div>';
  }).join('') + '</div>';
}
/* مؤلف المنشور: اختر لكل خانة، وتظهر المعاينة داخل الهاتف */
function cmpHtml(cfg) {
  return '<div class="dgc"><div class="dgc-l"><div class="instr">' + I('eye') + '<span>' + cfg.lab + ' <b>أنجزت <span class="cmn">0</span> من ' + cfg.slots.length + '</b></span></div>' +
    cfg.slots.map(function (s, i) {
      return '<div class="cms" data-i="' + i + '"><b>' + s.n + '</b><div class="cmo">' + s.o.map(function (o, j) { return '<button class="cmb" data-j="' + j + '">' + o.t + '</button>'; }).join('') + '</div></div>';
    }).join('') + '<div class="fb" id="cmf"><span>اختر بديلًا لكل خانة.</span></div></div>' +
    '<div class="dgc-r">' + dgPhone(cfg.slots.map(function (s, i) { return '<p class="cmp" data-i="' + i + '"><em>' + s.n + '</em></p>'; }).join(''), cfg.who) + '</div></div>';
}
function cmpInit(root, cfg, cb) {
  var ok = {}, n = 0, fb = $('#cmf', root), fin = false;
  $$('.cms', root).forEach(function (row, i) {
    var bs = $$('.cmb', row);
    bs.forEach(function (b, j) {
      b.onclick = function () {
        if (fin || ok[i]) return;
        var o = cfg.slots[i].o[j];
        bs.forEach(function (x) { x.classList.remove('wr'); });
        if (o.ok) {
          ok[i] = 1; n++; b.classList.add('ok'); bs.forEach(function (x) { x.disabled = true; });
          var p = $('.cmp[data-i="' + i + '"]', root); p.classList.add('on'); p.textContent = o.t;
          $('.cmn', root).textContent = n;
          fb.className = 'fb good'; fb.innerHTML = I('check') + '<span>' + o.f + '</span>';
          if (n === cfg.slots.length) { fin = true; fb.innerHTML = I('check') + '<span><b>منشور مكتمل.</b> ' + cfg.done + '</span>'; cb(); }
        } else { b.classList.add('wr'); fb.className = 'fb wrong'; fb.innerHTML = I('cross') + '<span>' + o.f + '</span>'; }
      };
    });
  });
}
function CMP(id, k, t, cfg) { cfg.slots.forEach(function (s, i) { var o = s.o, ci = o.findIndex(function (x) { return x.ok; }), tg = (i + 1) % o.length, c = o.splice(ci, 1)[0]; o.splice(tg, 0, c); }); add({ id: id, req: 1, k: k, t: t, h: cmpHtml(cfg), init: function (el, c) { cmpInit(el, cfg, function () { c.done(); }); } }); }

/* تدقيق الإعدادات: بدّل المفاتيح إلى الوضع الصحيح */
function audHtml(cfg) {
  return '<div class="instr">' + I('eye') + '<span>' + cfg.lab + ' <b>صحّحت <span class="aun">0</span> من ' + cfg.rows.length + '</b></span></div><div class="dga">' +
    cfg.rows.map(function (r, i) {
      return '<div class="aur" data-i="' + i + '"><span class="aut"><b>' + r.t + '</b><small>' + r.d + '</small></span><button class="aus' + (r.on ? ' on' : '') + '" role="switch" aria-checked="' + (r.on ? 'true' : 'false') + '"><i></i></button><em></em></div>';
    }).join('') + '</div><div class="sp-f"><div class="fb" id="auf"><span>بدّل المفاتيح التي تراها خاطئة ثم اضغط «تحقق».</span></div><button class="btn pri" id="auc">تحقق</button></div>';
}
function audInit(root, cfg, cb) {
  var rows = $$('.aur', root), fb = $('#auf', root), fin = false;
  rows.forEach(function (r) { var s = $('.aus', r); s.onclick = function () { if (fin) return; s.classList.toggle('on'); s.setAttribute('aria-checked', s.classList.contains('on')); r.classList.remove('bad'); }; });
  $('#auc', root).onclick = function () {
    if (fin) return;
    var wrong = 0;
    rows.forEach(function (r, i) { var on = $('.aus', r).classList.contains('on'); if (on !== cfg.rows[i].want) { wrong++; r.classList.add('bad'); } else r.classList.remove('bad'); });
    if (!wrong) {
      fin = true; rows.forEach(function (r, i) { $('em', r).textContent = cfg.rows[i].f; r.classList.add('ok'); $('.aus', r).disabled = true; });
      $('.aun', root).textContent = rows.length;
      fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>إعدادات سليمة.</b> ' + cfg.done + '</span>'; cb();
    } else { fb.className = 'fb wrong'; fb.innerHTML = I('cross') + '<span>بقي <b>' + wrong + '</b> من الإعدادات في وضع غير مناسب (إطار أحمر). أعد التفكير فيها.</span>'; $('.aun', root).textContent = rows.length - wrong; }
  };
}
function AUD(id, k, t, cfg) { add({ id: id, req: 1, k: k, t: t, h: audHtml(cfg), init: function (el, c) { audInit(el, cfg, function () { c.done(); }); } }); }

/* افتح الصندوق: كل صندوق سؤال وإجابة نموذجية */
function boxHtml(cfg) {
  return '<div class="instr">' + I('eye') + '<span>' + cfg.lab + ' <b>فتحت <span class="bxn">0</span> من ' + cfg.items.length + '</b></span></div><div class="dgx">' +
    cfg.items.map(function (x, i) { return '<button class="bxb" data-i="' + i + '"><span class="bxk">' + I(x.ic || 'star') + '</span><b>' + (i + 1) + '</b></button>'; }).join('') +
    '</div><div class="card bxq" id="bxq"><span class="mut">اضغط على أحد الصناديق لتظهر مهمتك.</span></div>';
}
function boxInit(root, cfg, cb) {
  var bs = $$('.bxb', root), q = $('#bxq', root), seen = {}, k = 0;
  bs.forEach(function (b, i) {
    b.onclick = function () {
      bs.forEach(function (x) { x.classList.remove('cur'); }); b.classList.add('cur', 'open');
      var x = cfg.items[i];
      q.innerHTML = '<h3>' + x.q + '</h3><button class="btn bxa">أظهر الإجابة النموذجية</button><p class="bxr" hidden>' + x.a + '</p>';
      $('.bxa', q).onclick = function () { $('.bxr', q).hidden = false; this.hidden = true; };
      if (!seen[i]) { seen[i] = 1; k++; $('.bxn', root).textContent = k; if (k === cfg.items.length) cb(); }
    };
  });
}
function BOX(id, k, t, cfg) { add({ id: id, req: 1, k: k, t: t, h: boxHtml(cfg), init: function (el, c) { boxInit(el, cfg, function () { c.done(); }); } }); }

/* خريطة البرنامج العامة (لكل الجلسات) */
function dcMap(id, cur) {
  var U = [['الوحدة الأولى', 'أسس الدعوة الرقمية: المفاهيم والبنية التقنية', 'u1', ['مدخل إلى الدعوة الرقمية', 'أهمية الدعوة الرقمية وقواعد البيانات', 'الحوسبة السحابية والذكاء الاصطناعي']],
    ['الوحدة الثانية', 'الإعلام الدعوي الرقمي', 'u2', ['الإعلام الدعوي الرقمي', 'منصات التواصل الاجتماعي', 'قياس الأثر الدعوي الرقمي']],
    ['الوحدة الثالثة', 'الكفايات والمُمكّنات للدعوة الرقمية', 'u3', ['مهارات الدعوة الرقمية وضوابطها', 'الضوابط والتمكين والتحول الرقمي', 'كفايات الداعية وإدارة المخاطر']]];
  var nm = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة'];
  add({
    id: id, k: 'خريطة البرنامج', t: 'حقيبة التواصل الرقمي وصناعة الحضور المؤثر',
    h: '<p class="lead">ثلاثة أيام بواقع 15 ساعة تدريبية في ثلاث وحدات وتسع جلسات. أنت الآن في الجلسة ' + nm[cur - 1] + ' من البرنامج.</p><div class="pg g3c">' +
      U.map(function (u, k) {
        return '<div class="pgu ' + u[2] + '"><div class="pgh"><span class="num">' + (k + 1) + '</span><div><small>' + u[0] + '</small><b>' + u[1] + '</b></div></div>' +
          u[3].map(function (s, j) { var n = k * 3 + j + 1, c = n === cur; return '<div class="pgs' + (c ? ' cur' : '') + '"><i>' + n + '</i><span>' + s + '</span>' + (c ? '<em>أنت هنا</em>' : '') + '</div>'; }).join('') + '</div>';
      }).join('') + '</div><div class="finish">' + I('flag') + '<span>هذا الملف يغطي هذه الجلسة فقط، وكل جلسة لها ملفها المستقل.</span></div>'
  });
}

/* مستعلم قاعدة البيانات: اضبط المرشحات لاستخراج المطلوب */
function qryHtml(cfg) {
  return '<div class="qry"><div class="qry-g card"><span class="qry-gl">' + I('search') + '<b id="qyg"></b></span><div class="qry-s">' +
    cfg.filters.map(function (f, i) { return '<label>' + f.n + '<select data-i="' + i + '"><option value="">الكل</option>' + f.v.map(function (v) { return '<option>' + v + '</option>'; }).join('') + '</select></label>'; }).join('') +
    '</div></div><table class="tbl qry-t"><thead><tr>' + cfg.cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody id="qyb"></tbody></table>' +
    '<div class="sp-f"><div class="fb" id="qyf"><span>اضبط المرشحات لتطابق المطلوب، ثم اضغط «نفّذ الاستعلام».</span></div><button class="btn pri" id="qyx">نفّذ الاستعلام</button></div></div>';
}
function qryInit(root, cfg, cb) {
  var sel = $$('select', root), g = 0, done = 0, fb = $('#qyf', root), tb2 = $('#qyb', root);
  function vals() { return sel.map(function (s) { return s.value; }); }
  function draw() {
    var v = vals(), n = 0;
    tb2.innerHTML = cfg.rows.map(function (r) {
      var ok = cfg.filters.every(function (f, i) { return !v[i] || r[f.c] === v[i]; });
      if (ok) n++;
      return ok ? '<tr>' + r.map(function (c, i) { return '<td' + (i === 0 ? ' class="k"' : '') + '>' + c + '</td>'; }).join('') + '</tr>' : '';
    }).join('');
    return n;
  }
  function goal() { $('#qyg', root).textContent = 'المطلوب (' + (g + 1) + ' من ' + cfg.goals.length + '): ' + cfg.goals[g].q; sel.forEach(function (s) { s.value = ''; }); draw(); }
  sel.forEach(function (s) { s.onchange = draw; });
  $('#qyx', root).onclick = function () {
    if (done) return;
    var v = vals(), want = cfg.goals[g].w, ok = cfg.filters.every(function (f, i) { return (v[i] || '') === (want[f.c] || ''); });
    if (!ok) { fb.className = 'fb wrong'; fb.innerHTML = I('cross') + '<span>النتيجة لا تطابق المطلوب. راجع المرشحات؛ كل شرط زائد أو ناقص يغيّر النتيجة.</span>'; return; }
    fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>صحيح.</b> ' + cfg.goals[g].f + '</span>';
    g++; if (g === cfg.goals.length) { done = 1; $('#qyx', root).disabled = true; cb(); } else setTimeout(goal, 900);
  };
  goal();
}
function QRY(id, k, t, lead, cfg) { add({ id: id, req: 1, k: k, t: t, h: '<p class="lead">' + lead + '</p>' + qryHtml(cfg), init: function (el, c) { qryInit(el, cfg, function () { c.done(); }); } }); }
