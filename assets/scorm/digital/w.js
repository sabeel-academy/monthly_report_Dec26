'use strict';
/* ===== مكوّنات حقيبة التواصل المؤثر ===== */

/* 1) منشئ العبارات: ثلاث خانات لصياغة عبارة انعكاسية صحيحة */
function bldHtml(cfg) {
  return '<div class="instr">' + I('eye') + '<span>' + cfg.lab + ' <b>أنجزت <span class="bdn">0</span> من ' + cfg.items.length + '</b></span></div>' +
    '<div class="bld"><div class="brt" id="bdt"></div><div class="bb" id="bds"></div><div class="bsl" id="bsl"></div><div class="bpv" id="bpv"></div>' +
    '<div class="brf"><div class="fb" id="bdf"><span>اختر عبارة لكل خانة، ثم اضغط «تحقق».</span></div><button class="btn pri" id="bdc" disabled>تحقق</button><button class="btn pri" id="bdx" hidden>الموقف التالي</button></div></div>';
}
function bldInit(root, cfg, cb) {
  root.__cfg = cfg;
  var cur = 0, solved = [], picks, locked, T = cfg.items.length;
  var chips = $('#bdt', root), sit = $('#bds', root), sl = $('#bsl', root), pv = $('#bpv', root), fb = $('#bdf', root), ck = $('#bdc', root), nx = $('#bdx', root);
  for (var z = 0; z < T; z++) solved.push(0);
  function cnt() { return solved.reduce(function (a, b) { return a + b; }, 0); }
  function preview() {
    var it = cfg.items[cur], parts = it.slots.map(function (s, i) { return picks[i] < 0 ? '<span class="em">…</span>' : s.o[picks[i]]; });
    pv.innerHTML = '<small>صياغتك للموقف:</small>' + parts.join(' ');
  }
  function show() {
    var it = cfg.items[cur]; picks = it.slots.map(function () { return -1; }); locked = false;
    chips.innerHTML = solved.map(function (s, i) { return '<i class="bc' + (s ? ' g' : '') + '"></i>'; }).join('') + '<small>الموقف ' + (cur + 1) + ' من ' + T + '</small>';
    $('.bdn', root).textContent = cnt();
    sit.innerHTML = '<b>' + (it.who || 'المدعو يقول') + '</b><p>' + it.sit + '</p>';
    sl.innerHTML = it.slots.map(function (s, i) {
      return '<div class="bsr" data-s="' + i + '"><span class="bsn">' + s.lab + '</span><div class="bso">' + s.o.map(function (t, j) { return '<button class="bsb" data-o="' + j + '">' + t + '</button>'; }).join('') + '</div></div>';
    }).join('');
    ck.disabled = true; ck.hidden = false; nx.hidden = true;
    fb.className = 'fb'; fb.innerHTML = '<span>اختر عبارة لكل خانة، ثم اضغط «تحقق».</span>';
    preview();
    $$('.bsr', sl).forEach(function (row) {
      var s = Number(row.getAttribute('data-s'));
      $$('.bsb', row).forEach(function (b) {
        b.onclick = function () {
          if (locked) return;
          $$('.bsb', row).forEach(function (x) { x.classList.remove('pk', 'bad'); });
          b.classList.add('pk'); picks[s] = Number(b.getAttribute('data-o'));
          ck.disabled = picks.some(function (p) { return p < 0; });
          preview();
        };
      });
    });
  }
  ck.onclick = function () {
    var it = cfg.items[cur], bad = -1;
    it.slots.forEach(function (s, i) {
      var row = $$('.bsr', sl)[i], b = $$('.bsb', row)[picks[i]];
      $$('.bsb', row).forEach(function (x) { x.classList.remove('pk'); });
      if (picks[i] === s.a) b.classList.add('ok'); else { b.classList.add('bad'); if (bad < 0) bad = i; }
    });
    if (bad < 0) {
      locked = true; solved[cur] = 1; $('.bdn', root).textContent = cnt();
      chips.innerHTML = solved.map(function (s) { return '<i class="bc' + (s ? ' g' : '') + '"></i>'; }).join('') + '<small>الموقف ' + (cur + 1) + ' من ' + T + '</small>';
      fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>صياغة سليمة.</b> ' + it.f + '</span>';
      ck.hidden = true;
      if (cnt() === T) cb(); else nx.hidden = false;
    } else {
      var s = it.slots[bad];
      fb.className = 'fb wrong'; fb.innerHTML = I('cross') + '<span><b>خانة «' + s.lab + '» تحتاج إلى مراجعة.</b> ' + s.f + ' غيّر اختيارك وأعد المحاولة.</span>';
      ck.disabled = true;
    }
  };
  nx.onclick = function () { cur = (cur + 1) % T; while (solved[cur] && cnt() < T) cur = (cur + 1) % T; show(); };
  show();
}

/* 2) مبارزة السلوك: سلوكان متقابلان، اختر التطبيق الصحيح */
function dulHtml(cfg) {
  return '<div class="instr">' + I('eye') + '<span>' + cfg.lab + ' <b>أنجزت <span class="dln">0</span> من ' + cfg.rounds.length + '</b></span></div>' +
    '<div class="dul"><div class="brt" id="dlt"></div><div class="dlh" id="dlh"></div><div class="dlc" id="dlc"></div>' +
    '<div class="brf"><div class="fb" id="dlf"><span>اقرأ السلوكين، ثم اختر التطبيق الصحيح للجدارة.</span></div><button class="btn pri" id="dlx" hidden>التالي</button></div></div>';
}
function dulInit(root, cfg, cb) {
  var cur = 0, first = 0, locked, R = cfg.rounds, T = R.length;
  var t = $('#dlt', root), h = $('#dlh', root), c = $('#dlc', root), f = $('#dlf', root), nx = $('#dlx', root);
  function chips(n) { t.innerHTML = R.map(function (r, i) { return '<i class="bc' + (i < n ? ' g' : '') + '"></i>'; }).join('') + '<small>الجدارة ' + (Math.min(cur, T - 1) + 1) + ' من ' + T + '</small>'; $('.dln', root).textContent = n; }
  function show() {
    var r = R[cur]; locked = false; nx.hidden = true; chips(cur);
    h.innerHTML = '<span class="dlk">' + I('compass') + r.n + '</span>' + (r.s ? '<p>' + r.s + '</p>' : '');
    var A = { k: 'a', t: r.a }, W = { k: 'w', t: r.w }, L = r.first ? [W, A] : [A, W];
    c.innerHTML = L.map(function (x, i) { return '<button class="dcd" data-k="' + x.k + '"><span class="dtg">' + (i ? 'السلوك ب' : 'السلوك أ') + '</span><p>' + x.t + '</p></button>'; }).join('');
    f.className = 'fb'; f.innerHTML = '<span>اقرأ السلوكين، ثم اختر التطبيق الصحيح للجدارة.</span>';
    $$('.dcd', c).forEach(function (b) {
      b.onclick = function () {
        if (locked) return; locked = true;
        var ok = b.getAttribute('data-k') === 'a';
        if (ok) first++;
        $$('.dcd', c).forEach(function (x) {
          var good = x.getAttribute('data-k') === 'a';
          x.classList.add(good ? 'ok' : 'bad'); x.disabled = true;
          $('.dtg', x).textContent = good ? 'تطبيق صحيح' : 'تطبيق خاطئ';
        });
        f.className = 'fb ' + (ok ? 'good' : 'wrong');
        f.innerHTML = I(ok ? 'check' : 'cross') + '<span><b>' + (ok ? 'اختيار صحيح.' : 'اختيار غير صحيح.') + '</b> ' + r.f + '</span>';
        chips(cur + 1);
        if (cur < T - 1) { nx.hidden = false; nx.textContent = 'الجدارة التالية'; }
        else { f.innerHTML += '<span class="dls">أصبت من المحاولة الأولى في <b>' + first + '</b> من ' + T + '.</span>'; cb(); }
      };
    });
  }
  nx.onclick = function () { cur++; show(); };
  show();
}
