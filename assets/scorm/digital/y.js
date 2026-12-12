'use strict';
/* ===== مكوّنات جلسة «تزكية النفس (1)» ===== */

/* 1) بوصلة الأخلاق: مدخلات حرّة مع حفظ */
function inpHtml(rows, lab, cls) {
  return '<div class="instr">' + I('eye') + '<span>' + lab + ' <b>أجبت عن <span class="ipn">0</span> من ' + rows.length + '</b></span></div>' +
    '<div class="ipl ' + (cls || '') + '">' + rows.map(function (r, i) {
      return '<label class="ipr" data-i="' + i + '"><i class="num">' + (i + 1) + '</i><span class="ipq">' + r.q + '</span>' +
        '<input type="text" maxlength="90" placeholder="' + (r.ph || 'اكتب إجابتك بصدق ووضوح') + '" autocomplete="off"></label>';
    }).join('') + '</div><div class="fb" id="ipf"><span>تُحفظ إجاباتك لتعود إليها في نهاية الجلسة.</span></div>';
}
function inpInit(root, rows, keyp, cb, c) {
  var done = false;
  function upd() {
    var n = 0;
    $$('.ipr', root).forEach(function (r, i) { var v = $('input', r).value.trim(); r.classList.toggle('ok', v.length >= 3); if (v.length >= 3) n++; });
    $('.ipn', root).textContent = n;
    var f = $('#ipf', root);
    if (n === rows.length) { f.className = 'fb good'; f.innerHTML = I('check') + '<span><b>أحسنت.</b> سجّلت إجاباتك، وسنعود إليها في ختام الجلسة.</span>'; if (!done) { done = true; cb(); } }
    else { f.className = 'fb'; f.innerHTML = '<span>تُحفظ إجاباتك لتعود إليها في نهاية الجلسة.</span>'; }
  }
  $$('.ipr', root).forEach(function (r, i) {
    var inp = $('input', r); inp.value = c.get(keyp + i) || '';
    inp.oninput = function () { c.set(keyp + i, inp.value); upd(); };
  });
  upd();
}

/* 2) إكمال التعريف: املأ الفراغات من بنك العبارات */
function clzHtml(cfg) {
  var h = '<div class="clz"><div class="clt">';
  cfg.parts.forEach(function (p, i) {
    if (p.g !== undefined) {
      var nx = cfg.parts[i + 1], tail = nx && nx.t !== undefined && nx.t.length <= 2 ? nx.t : '';
      h += '<span class="nw"><button class="gp" data-g="' + p.g + '"><span>؟</span></button>' + tail + '</span>';
    } else if (!(i > 0 && cfg.parts[i - 1].g !== undefined && p.t.length <= 2)) h += '<span>' + p.t + '</span>';
  });
  h += '</div><div class="clh">' + I('eye') + '<span>اضغط على الفراغ ثم على العبارة التي تكمله. <b>أكملت <span class="cln">0</span> من ' + cfg.n + '</b></span></div>' +
    '<div class="clb">' + cfg.bank.map(function (b, i) { return '<button class="cb" data-i="' + i + '">' + b.t + '</button>'; }).join('') + '</div></div>' +
    '<div class="fb" id="clf"><span>ابدأ بالفراغ الأول.</span></div>';
  return h;
}
function clzInit(root, cfg, cb) {
  var gps = $$('.gp', root), cbs = $$('.cb', root), foc = 0, n = 0, fb = $('#clf', root), filled = {};
  function focus(g) { foc = g; gps.forEach(function (x) { x.classList.toggle('foc', Number(x.getAttribute('data-g')) === g && !filled[g]); }); }
  gps.forEach(function (g) { g.onclick = function () { var k = Number(g.getAttribute('data-g')); if (!filled[k]) focus(k); }; });
  cbs.forEach(function (b, i) {
    b.onclick = function () {
      if (b.disabled) return;
      var it = cfg.bank[i];
      if (it.g === foc) {
        filled[foc] = 1; n++;
        var g = gps.filter(function (x) { return Number(x.getAttribute('data-g')) === foc; })[0];
        g.classList.add('ok'); g.classList.remove('foc'); $('span', g).textContent = it.t; b.disabled = true; b.classList.add('used');
        $('.cln', root).textContent = n;
        fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>صحيح.</b> ' + it.f + '</span>';
        if (n === cfg.n) { cb(); return; }
        for (var k = 0; k < cfg.n; k++) if (!filled[k]) { focus(k); break; }
      } else {
        b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 450);
        fb.className = 'fb wrong'; fb.innerHTML = I('cross') + '<span><b>لا يتمّ به المعنى هنا.</b> ' + (it.g < 0 ? 'هذه العبارة ليست من التعريف.' : 'تصلح هذه العبارة لفراغ آخر؛ جرّب غيره.') + '</span>';
      }
    };
  });
  focus(0);
}

/* 3) ميزان الوسيلة: ضع المؤشر في المنطقة الصحيحة */
function spcHtml(cfg) {
  return '<div class="spc"><div class="spz">' + cfg.zones.map(function (z, i) {
    return '<div class="z z' + i + '"><b>' + z.n + '</b><small>' + z.d + '</small></div>';
  }).join('') + '</div><div class="spw"><input type="range" id="spr" min="0" max="100" value="50" aria-label="موضع الحالة"></div>' +
    '<div class="spd">' + cfg.cases.map(function (x, i) { return '<i data-i="' + i + '"></i>'; }).join('') + '</div>' +
    '<div class="sit">' + I('msg') + '<p id="sps"></p></div>' +
    '<div class="sp-f"><div class="fb" id="spf"><span>حرّك المؤشر إلى المنطقة التي تقع فيها الحالة ثم اضغط «ثبّت».</span></div><button class="btn pri" id="spk" disabled>ثبّت موضعي</button></div></div>';
}
function spcInit(root, cfg, cb) {
  root.__cfg = cfg;
  var r = $('#spr', root), k = $('#spk', root), fb = $('#spf', root), so = $('#sps', root), dots = $$('.spd i', root), i = 0, moved = false, locked = false;
  function zone(v) { return v < 34 ? 0 : v < 67 ? 1 : 2; }
  function show() {
    var x = cfg.cases[i]; so.textContent = x.s; r.value = x.z === 0 ? 90 : x.z === 2 ? 10 : (i % 2 ? 90 : 10);
    moved = false; locked = false; k.disabled = true; k.textContent = 'ثبّت موضعي'; r.disabled = false;
    fb.className = 'fb'; fb.innerHTML = '<span>حرّك المؤشر إلى المنطقة التي تقع فيها الحالة ثم اضغط «ثبّت».</span>';
    dots.forEach(function (d, j) { d.className = j < i ? 'ok' : j === i ? 'on' : ''; });
    paint();
  }
  function paint() { $$('.spz .z', root).forEach(function (z, j) { z.classList.toggle('hot', j === zone(Number(r.value))); }); }
  r.oninput = function () { moved = true; paint(); if (!locked) k.disabled = false; };
  k.onclick = function () {
    if (locked) { if (i < cfg.cases.length - 1) { i++; show(); } else cb(); return; }
    var x = cfg.cases[i];
    if (zone(Number(r.value)) === x.z) {
      locked = true; r.disabled = true;
      fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>موضع صحيح.</b> ' + x.f + '</span>';
      k.textContent = i < cfg.cases.length - 1 ? 'الحالة التالية' : 'إنهاء النشاط'; k.disabled = false;
      dots[i].className = 'ok';
      if (i === cfg.cases.length - 1) cb();
    } else {
      fb.className = 'fb wrong'; fb.innerHTML = I('cross') + '<span><b>ليس هذا موضعها.</b> ' + x.h + '</span>';
    }
  };
  show();
}

/* 4) خطتي الأسبوعية: خمس ممارسات مكتوبة مع ختم المنهج */
function plnHtml(rows, o) {
  o = o || {};
  return '<div class="instr">' + I('eye') + '<span>' + (o.lab || 'اكتب ممارسة محددة لكل عنصر، ثم أكّد أنها تستند إلى دليل شرعي وتصلح للتطبيق هذا الأسبوع.') + ' <b>اكتمل <span class="pln">0</span> من ' + rows.length + '</b></span></div>' +
    '<div class="plr-w">' + rows.map(function (r, i) {
      return '<div class="plr" data-i="' + i + '"><span class="num">' + (i + 1) + '</span><div class="plk"><b>' + r.k + '</b><small>' + r.d + '</small></div>' +
        '<input type="text" maxlength="90" placeholder="' + r.ph + '" autocomplete="off"><button class="plc" aria-pressed="false">' + I('check') + '<span>' + (o.chk || 'مستندة إلى دليل شرعي') + '</span></button></div>';
    }).join('') + '</div><div class="fb" id="plf"><span>' + (o.hint || 'ابدأ بالعنصر الأول واكتب ممارسة عملية صغيرة يمكنك الالتزام بها.') + '</span></div>';
}
function plnInit(root, rows, cb, c, o) {
  var done = false; o = o || {};
  function upd() {
    var n = 0;
    $$('.plr', root).forEach(function (r) {
      var ok = $('input', r).value.trim().length >= 6 && r.classList.contains('sl'); r.classList.toggle('ok', ok); if (ok) n++;
    });
    $('.pln', root).textContent = n;
    var f = $('#plf', root);
    if (n === rows.length) { f.className = 'fb good'; f.innerHTML = I('check') + '<span>' + (o.done || '<b>خطتك الأسبوعية جاهزة.</b> خمس ممارسات تجمع النية والقلب والنفس والهوى والصلة بالله، وسنعود إليها في الملخص.') + '</span>'; if (!done) { done = true; cb(); } }
    else { f.className = 'fb'; f.innerHTML = '<span>' + (o.more || 'أكمل الكتابة وأكّد الاستناد الشرعي في كل صف.') + '</span>'; }
  }
  $$('.plr', root).forEach(function (r, i) {
    var inp = $('input', r), b = $('.plc', r);
    inp.value = c.get('pl' + i) || '';
    if (c.get('pk' + i) === '1') { r.classList.add('sl'); b.setAttribute('aria-pressed', 'true'); }
    inp.oninput = function () { c.set('pl' + i, inp.value); upd(); };
    b.onclick = function () { var on = r.classList.toggle('sl'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); c.set('pk' + i, on ? '1' : '0'); upd(); };
  });
  upd();
}

/* 5) التقاط العبارات: اختر عبارتين من النص */
function phrHtml(cfg) {
  return '<div class="instr">' + I('eye') + '<span>' + cfg.lab + ' <b>اخترت <span class="phn">0</span> من ' + cfg.k + '</b></span></div>' +
    '<div class="phq card"><span class="phk">' + cfg.head + '</span><p class="pht">' + cfg.segs.map(function (s, i) {
      return s.ok === undefined ? '<span>' + s.t + '</span>' : '<button class="phs" data-i="' + i + '">' + s.t + '</button>';
    }).join(' ') + '</p></div><div class="sp-f"><div class="fb" id="phf"><span>اضغط على العبارات التي تراها صفات ثم اضغط «تحقق».</span></div><button class="btn pri" id="phc">تحقق</button></div>';
}
function phrInit(root, cfg, cb) {
  root.__cfg = cfg;
  var bs = $$('.phs', root), fb = $('#phf', root), fin = false;
  function cnt() { return bs.filter(function (b) { return b.classList.contains('on'); }); }
  bs.forEach(function (b) { b.onclick = function () { if (fin) return; b.classList.toggle('on'); b.classList.remove('wr'); $('.phn', root).textContent = cnt().length; }; });
  $('#phc', root).onclick = function () {
    if (fin) return;
    var on = cnt();
    if (on.length !== cfg.k) { fb.className = 'fb'; fb.innerHTML = '<span>المطلوب اختيار ' + (cfg.k === 2 ? 'عبارتين' : cfg.k + ' عبارات') + ' بالضبط.</span>'; return; }
    var bad = on.filter(function (b) { return !cfg.segs[Number(b.getAttribute('data-i'))].ok; });
    if (!bad.length) {
      fin = true; bs.forEach(function (b) { b.disabled = true; });
      fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>أحسنت.</b> ' + cfg.ok + '</span>'; cb();
    } else {
      on.forEach(function (b) { if (!cfg.segs[Number(b.getAttribute('data-i'))].ok) b.classList.add('wr'); });
      fb.className = 'fb wrong'; fb.innerHTML = I('cross') + '<span><b>' + (cfg.bad || 'إحدى العبارتين ليست صفة تعين الداعية.') + '</b> ' + cfg.no + '</span>';
    }
  };
}

/* 6) بطاقة تصحيح: اختر فكرة خاطئة واكتب تصحيحها في سطرين */
function crdHtml(cfg) {
  return '<div class="crd"><div class="instr">' + I('eye') + '<span>اختر فكرة خاطئة، واكتب تصحيحها في سطرين، ثم أنشئ البطاقة.</span></div>' +
    '<div class="crc">' + cfg.ideas.map(function (x, i) { return '<button class="crb" data-i="' + i + '">' + x.n + '</button>'; }).join('') + '</div>' +
    '<div class="crf"><input type="text" maxlength="90" placeholder="السطر الأول: التصور الخاطئ يظنّ أن…" id="cr1"><input type="text" maxlength="90" placeholder="السطر الثاني: والصواب أن…" id="cr2"></div>' +
    '<div class="sp-f"><div class="fb" id="crfb"><span>اختر الفكرة أولًا ثم اكتب السطرين.</span></div><button class="btn pri" id="crk" disabled>أنشئ البطاقة</button></div>' +
    '<div class="crv" id="crv" hidden></div></div>';
}
function crdInit(root, cfg, cb, c) {
  var bs = $$('.crb', root), a = $('#cr1', root), b = $('#cr2', root), k = $('#crk', root), sel = -1, fin = false;
  function upd() { k.disabled = fin || sel < 0 || a.value.trim().length < 6 || b.value.trim().length < 6; }
  bs.forEach(function (x, i) { x.onclick = function () { if (fin) return; sel = i; bs.forEach(function (y, j) { y.classList.toggle('on', i === j); }); c.set('cri', String(i)); upd(); }; });
  a.value = c.get('cr1') || ''; b.value = c.get('cr2') || '';
  a.oninput = function () { c.set('cr1', a.value); upd(); }; b.oninput = function () { c.set('cr2', b.value); upd(); };
  k.onclick = function () {
    fin = true; k.disabled = true; var x = cfg.ideas[sel];
    var v = $('#crv', root); v.hidden = false;
    v.innerHTML = '<div class="crw"><div class="crh">' + I('flag') + '<b>بطاقتك: ' + x.n + '</b></div><p class="cra"><em>تصورٌ خاطئ</em>' + a.value + '</p><p class="crbp"><em>تصحيحك</em>' + b.value + '</p></div>' +
      '<div class="crw ref"><div class="crh">' + I('book') + '<b>التصحيح الوارد في الحقيبة</b></div><p>' + x.fix + '</p></div>';
    var f = $('#crfb', root); f.className = 'fb good'; f.innerHTML = I('check') + '<span><b>تمّت البطاقة.</b> قارن صياغتك بما ورد في الحقيبة، وعدّل إن رأيت.</span>';
    cb();
  };
  upd();
}

/* 7) العودة إلى البوصلة */
function rvtHtml(rows, lab) {
  return '<div class="instr">' + I('eye') + '<span>' + lab + '</span></div><div class="rvt">' + rows.map(function (r, i) {
    return '<div class="rvr"><span class="rvk">' + I('compass') + r.k + '</span><div class="rvv" data-i="' + i + '"></div></div>';
  }).join('') + '</div><div class="card reflect"><label for="rv9">ما الذي تغيّر في نظرتك بعد هذه الجلسة؟ (اختياري)</label><input id="rv9" type="text" maxlength="90" placeholder="اكتب جملة واحدة"></div>';
}
