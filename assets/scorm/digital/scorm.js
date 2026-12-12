'use strict';
/* طبقة SCORM 1.2 — مع حفظ احتياطي محلي عند فتح الملف خارج المنصة */
var SC = (function () {
  var api = null, found = false, mem = {}, KEY = window.PKGKEY || 'sbl_learn_u1s23_v1';
  function find(w) {
    var n = 0;
    while (w && !w.API && w.parent && w.parent !== w && n < 12) { w = w.parent; n++; }
    return (w && w.API) ? w.API : null;
  }
  function init() {
    try { api = find(window) || (window.opener ? find(window.opener) : null); } catch (e) { api = null; }
    if (api) { try { found = String(api.LMSInitialize('')) === 'true'; } catch (e) { found = false; } }
    if (!found) { try { mem = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { mem = {}; } }
    return found;
  }
  function get(k) {
    if (found) { try { return String(api.LMSGetValue(k)); } catch (e) { return ''; } }
    return mem[k] || '';
  }
  function set(k, v) {
    if (found) { try { api.LMSSetValue(k, String(v)); } catch (e) { } }
    else { mem[k] = String(v); try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { } }
  }
  function commit() { if (found) { try { api.LMSCommit(''); } catch (e) { } } }
  function finish() { if (found) { try { api.LMSFinish(''); } catch (e) { } found = false; } }
  return { init: init, get: get, set: set, commit: commit, finish: finish, isLms: function () { return found; } };
})();
