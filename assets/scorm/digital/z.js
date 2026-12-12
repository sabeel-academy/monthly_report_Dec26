'use strict';
/* ===== مكوّنات الوحدة الثانية ===== */

/* 1) حوار ميداني متفرّع */
function brnHtml(cfg) {
  return '<div class="brn"><div class="brh">' + I('msg') + '<p>' + cfg.intro + '</p></div><div class="brt" id="brt"></div>' +
    '<div class="brs" id="brs"></div><div class="bro" id="bro"></div><div class="brf"><div class="fb" id="brf"><span>' + (cfg.hint || 'اقرأ ما يقوله محاورك ثم اختر ردّك.') + '</span></div><button class="btn pri" id="brn" hidden>متابعة</button><button class="btn" id="brr" hidden>' + I('retry') + ' جرّب مسارًا آخر</button></div></div>';
}
function brnInit(root, cfg, cb) {
  var cur, trail, locked, fin = false;
  var t = $('#brt', root), s = $('#brs', root), o = $('#bro', root), f = $('#brf', root), nx = $('#brn', root), rr = $('#brr', root);
  var QL = { g: 'رد موفق', m: 'رد مقبول', b: 'رد يحتاج إلى تعديل' };
  function chips() { t.innerHTML = trail.map(function (q) { return '<i class="bc ' + q + '"></i>'; }).join('') + '<small>' + (cfg.nodes[cur] && cfg.nodes[cur].end ? 'نهاية الحوار' : 'القرار ' + (trail.length + 1)) + '</small>'; }
  function show() {
    var n = cfg.nodes[cur]; locked = false; nx.hidden = true; rr.hidden = true; chips();
    if (n.end) {
      s.innerHTML = '<div class="bre ' + n.end + '"><div class="cic">' + I(n.end === 'g' ? 'star' : n.end === 'm' ? 'compass' : 'alert') + '</div><div><h3>' + n.title + '</h3><p>' + n.say + '</p></div></div>';
      o.innerHTML = '';
      if (n.end === 'g') { f.className = 'fb good'; f.innerHTML = I('check') + '<span><b>أحسنت.</b> ' + cfg.ok + '</span>'; if (!fin) { fin = true; cb(); } }
      else { f.className = 'fb wrong'; f.innerHTML = I('cross') + '<span><b>لم يصل الحوار إلى أفضل نهاية.</b> ' + cfg.no + '</span>'; }
      rr.hidden = false; return;
    }
    s.innerHTML = '<div class="bb"><b>' + (n.who || cfg.who) + '</b><p>' + n.say + '</p></div>';
    o.innerHTML = n.opts.map(function (x, i) { return '<button class="op" data-i="' + i + '" data-q="' + x.q + '"><span class="ol">' + LET[i] + '</span><span class="ot">' + x.t + '</span></button>'; }).join('');
    f.className = 'fb'; f.innerHTML = '<span>' + (cfg.hint || 'اقرأ ما يقوله محاورك ثم اختر ردّك.') + '</span>';
    $$('.op', o).forEach(function (b) {
      b.onclick = function () {
        if (locked) return; locked = true;
        var x = n.opts[Number(b.getAttribute('data-i'))];
        trail.push(x.q); chips();
        $$('.op', o).forEach(function (y) { y.disabled = true; });
        b.classList.add(x.q === 'b' ? 'bad' : 'ok');
        f.className = 'fb ' + (x.q === 'b' ? 'wrong' : 'good'); f.innerHTML = I(x.q === 'b' ? 'cross' : 'check') + '<span><b>' + QL[x.q] + '.</b> ' + x.f + '</span>';
        nx.hidden = false; nx.onclick = function () { cur = x.n; show(); };
      };
    });
  }
  function start() { cur = cfg.start; trail = []; show(); }
  rr.onclick = start; start();
}

/* 2) صانع الشعار / الرسالة بعدد كلمات محدد */
function slgHtml(cfg) {
  return '<div class="instr">' + I('eye') + '<span>' + cfg.lab + '</span></div><div class="slg"><div class="slc card"><label for="slgi">' + cfg.field + '</label>' +
    '<input id="slgi" type="text" maxlength="90" autocomplete="off" placeholder="' + cfg.ph + '"><div class="slw"><span>عدد الكلمات: <b id="slgn">0</b></span><small>المطلوب من ' + cfg.min + ' إلى ' + cfg.max + ' كلمات</small></div></div>' +
    '<div class="slk"><span>كلمات من الجلسة تعينك (اضغط لإضافتها):</span><div>' + cfg.chips.map(function (w) { return '<button class="sck">' + w + '</button>'; }).join('') + '</div></div></div>' +
    '<div class="fb" id="slgf"><span>اكتب بكلماتك، ويمكنك الاستعانة بالكلمات المقترحة.</span></div>';
}
function slgInit(root, cfg, cb, c) {
  var inp = $('#slgi', root), fb = $('#slgf', root), done = false;
  function words() { return inp.value.trim().split(/\s+/).filter(Boolean).length; }
  function upd() {
    var n = words(); $('#slgn', root).textContent = n; c.set(cfg.key, inp.value);
    if (n >= cfg.min && n <= cfg.max) { fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>أحسنت.</b> ' + cfg.ok + '</span>'; if (!done) { done = true; cb(); } }
    else { fb.className = 'fb'; fb.innerHTML = '<span>' + (n > cfg.max ? 'زدت على الحد الأعلى؛ اختصر العبارة.' : 'اكتب ' + cfg.min + ' كلمات على الأقل.') + '</span>'; }
  }
  inp.value = c.get(cfg.key) || ''; inp.oninput = upd;
  $$('.sck', root).forEach(function (b) { b.onclick = function () { inp.value = (inp.value.trim() + ' ' + b.textContent).trim(); upd(); inp.focus(); }; });
  upd();
}

/* ترجيح موضع الإجابة الصحيحة في موقف واحد */
function rot(c, k) { var g = c.o.filter(function (x) { return x.ok; })[0], w = c.o.filter(function (x) { return !x.ok; }); w.splice(k, 0, g); c.o = w; return c; }
