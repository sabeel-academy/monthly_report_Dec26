'use strict';
/* ===== أدوات مساعدة ===== */
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function pad(n) { return n < 10 ? '0' + n : '' + n; }

var IC = {
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  flag: '<path d="M4 22V4"/><path d="M4 4h13l-2 4 2 4H4"/>',
  book: '<path d="M4 19.5V5.5A2.5 2.5 0 0 1 6.5 3H20v14H6.5A2.5 2.5 0 0 0 4 19.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  cross: '<path d="M18 6 6 18M6 6l12 12"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 21v-1.5A4.5 4.5 0 0 1 7 15h4a4.5 4.5 0 0 1 4.5 4.5V21"/><circle cx="17.5" cy="9" r="2.5"/><path d="M18 15h.5a3.5 3.5 0 0 1 3.5 3.5V21"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  coin: '<circle cx="12" cy="12" r="10"/><path d="M12 6.5v11M9 9.5h4.2a1.8 1.8 0 0 1 0 3.5H10.8a1.8 1.8 0 0 0 0 3.5H15"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2"/>',
  route: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5"/>',
  star: '<path d="m12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7L5.8 21l1.6-7L2 9.2l7.1-.6z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  sprout: '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  scale: '<path d="M12 3v18M5 21h14M5 7h14"/><path d="m5 7-3 7a3.5 3.5 0 0 0 6 0z"/><path d="m19 7-3 7a3.5 3.5 0 0 0 6 0z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  coin2: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h3.5a1.7 1.7 0 0 1 0 3.4h-2a1.7 1.7 0 0 0 0 3.4H15"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2z"/><path d="M16 14.5h.01"/>',
  hand: '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v4M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M16 9a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L3.5 14a1.6 1.6 0 0 1 2.5-2L7 13"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  arrowUp: '<path d="m18 15-6-6-6 6"/>', arrowDown: '<path d="m6 9 6 6 6-6"/>',
  filter: '<path d="M3 4h18l-7 8.5V19l-4 2v-8.5z"/>', pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  pie: '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>',
  retry: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'
};
function I(n, c) {
  return '<svg class="ic ' + (c || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>';
}

var SLIDES = [];
function add(o) { SLIDES.push(o); }

/* ===== تبويبات ===== */
function tabsInit(root, cb) {
  $$('.tabs', root).forEach(function (t) {
    var bs = $$('.tab', t), ps = $$('.panel', t), seen = {}, n = 0;
    bs.forEach(function (b, i) {
      b.onclick = function () {
        bs.forEach(function (x, j) { x.classList.toggle('on', i === j); x.setAttribute('aria-selected', i === j ? 'true' : 'false'); });
        ps.forEach(function (x, j) { x.classList.toggle('on', i === j); });
        if (!seen[i]) { seen[i] = 1; n++; b.classList.add('seen'); if (cb && n === bs.length) cb(); }
      };
    });
    if (bs.length) { seen[0] = 1; n = 1; bs[0].classList.add('seen'); if (bs.length === 1 && cb) cb(); }
  });
}

/* ===== قائمة + تفاصيل ===== */
function mdHtml(items, cls, hint) {
  return '<div class="md ' + (cls || '') + '"><div class="mdl">' + items.map(function (it, i) {
    return '<button class="mdb" data-i="' + i + '" style="' + (it.st || '') + '">' + (it.ic ? I(it.ic) : '') +
      '<span class="mt1">' + (it.n ? '<em>' + it.n + '</em>' : '') + it.t + '</span></button>';
  }).join('') + '</div><div class="mdd"><div class="mdh">' + I('eye') + '<span>' + (hint || 'اضغط على أحد العناصر لعرض تفاصيله.') + '</span></div></div></div>';
}
function mdInit(root, items, onAll) {
  var btns = $$('.mdb', root), pane = $('.mdd', root), seen = {}, n = 0;
  btns.forEach(function (b, i) {
    b.onclick = function () {
      btns.forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on'); b.classList.add('seen');
      pane.innerHTML = '<div class="mdc">' + items[i].d + '</div>';
      if (!seen[i]) {
        seen[i] = 1; n++;
        var c = $('.mdn', root.closest('#slide') || root.parentNode || root); if (c) c.textContent = n;
        if (n === items.length && onAll) onAll();
      }
    };
  });
}

/* ===== بطاقات تُقلب ===== */
function flipInit(root, cb) {
  var f = $$('.flip', root), n = 0;
  f.forEach(function (b) {
    b.onclick = function () {
      var on = b.classList.toggle('on');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (!b.getAttribute('data-s')) {
        b.setAttribute('data-s', '1'); n++;
        var c = $('.fcn', root); if (c) c.textContent = n;
        if (n === f.length && cb) cb();
      }
    };
  });
}

/* ===== كشف عنصر ===== */
function revealInit(root, sel, cb) {
  var f = $$(sel, root), n = 0;
  f.forEach(function (b) {
    b.onclick = function () {
      b.classList.toggle('open');
      if (!b.getAttribute('data-s')) { b.setAttribute('data-s', '1'); n++; if (n === f.length && cb) cb(); }
    };
  });
}

/* ===== مواقف وقرارات ===== */
var LET = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];
function scnHtml(cases) {
  return '<div class="scn">' +
    (cases.length > 1 ? '<div class="ctabs">' + cases.map(function (c, i) {
      return '<button class="ctab' + (i ? '' : ' on') + '" data-c="' + i + '">' + c.n + '<i class="ck">' + I('check') + '</i></button>';
    }).join('') + '</div>' : '') +
    cases.map(function (c, i) {
      return '<div class="case' + (i ? '' : ' on') + '" data-c="' + i + '"><div class="sit">' + I('msg') + '<p>' + c.s + '</p></div><div class="ops">' +
        c.o.map(function (o, j) { return '<button class="op" data-j="' + j + '"><span class="ol">' + LET[j] + '</span><span class="ot">' + o.t + '</span></button>'; }).join('') +
        '</div><div class="fb"></div></div>';
    }).join('') + '</div>';
}
function scnInit(root, cases, onAll) {
  var tabs = $$('.ctab', root), boxes = $$('.case', root), solved = {}, n = 0;
  tabs.forEach(function (t, i) {
    t.onclick = function () {
      tabs.forEach(function (x, j) { x.classList.toggle('on', i === j); });
      boxes.forEach(function (x, j) { x.classList.toggle('on', i === j); });
    };
  });
  boxes.forEach(function (bx, i) {
    var fb = $('.fb', bx);
    $$('.op', bx).forEach(function (b, j) {
      b.onclick = function () {
        if (solved[i]) return;
        var o = cases[i].o[j];
        if (o.ok) {
          b.classList.add('ok'); fb.className = 'fb good'; fb.innerHTML = I('check') + '<span><b>إجابة صحيحة.</b> ' + o.f + '</span>';
          solved[i] = 1; n++;
          if (tabs[i]) tabs[i].classList.add('fin');
          $$('.op', bx).forEach(function (x) { x.disabled = true; });
          if (n === cases.length && onAll) onAll();
        } else {
          b.classList.add('bad'); b.disabled = true; fb.className = 'fb wrong';
          fb.innerHTML = I('cross') + '<span><b>ليست الأنسب.</b> ' + o.f + ' جرّب خيارًا آخر.</span>';
        }
      };
    });
  });
}

/* ===== صفوف نعم / ليس بعد ===== */
function ynHtml(rows) {
  return '<div class="yns">' + rows.map(function (r, i) {
    return '<div class="yn" data-i="' + i + '"><span class="yq"><i class="num">' + (i + 1) + '</i>' + r.q + '</span><div class="yb"><button class="ynb y" data-v="1">' + I('check') + 'نعم</button><button class="ynb n" data-v="0">ليس بعد</button></div><span class="yt"></span></div>';
  }).join('') + '</div>';
}
function ynInit(root, rows, ans, onChange) {
  $$('.yn', root).forEach(function (r) {
    var i = Number(r.getAttribute('data-i')), bs = $$('.ynb', r), t = $('.yt', r);
    function show() {
      bs.forEach(function (b) { b.classList.toggle('on', ans[i] !== undefined && String(ans[i]) === b.getAttribute('data-v')); });
      t.className = 'yt' + (ans[i] === 0 ? ' w' : ans[i] === 1 ? ' g' : '');
      t.textContent = ans[i] === 0 ? rows[i].tip : ans[i] === 1 ? rows[i].ok : '';
    }
    bs.forEach(function (b) { b.onclick = function () { ans[i] = Number(b.getAttribute('data-v')); show(); if (onChange) onChange(); }; });
    show();
  });
}
function ansPack(a, n) { var s = ''; for (var i = 0; i < n; i++) s += (a[i] === undefined ? '-' : a[i]); return s; }
function ansUnpack(s, n) { var a = []; for (var i = 0; i < n; i++) { var ch = (s || '').charAt(i); a[i] = ch === '1' ? 1 : ch === '0' ? 0 : undefined; } return a; }
