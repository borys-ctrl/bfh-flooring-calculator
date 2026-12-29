/* Lead origin for forms inside our Shopify pages (chat 2, 29 Dec 2026, Borys "yes please" via 99).
   This page runs in an iframe on bestflooringhonolulu.com, so it can't see the visitor's first page or referring site.
   It asks the parent page (theme snippet bfh-lead-origin) with postMessage and adds the answer as bfhLanding /
   bfhReferrer to every POST to bfh-lead-relay (fetch and XMLHttpRequest). No answer = the request goes out unchanged
   (the relay then writes "(not recorded)"). Customers see nothing. Any error = unchanged request. */
(function () {
  try {
    var PARENT = /^https:\/\/(www\.)?bestflooringhonolulu\.com$/, o = null;
    window.addEventListener('message', function (ev) {
      try { if (PARENT.test(ev.origin) && ev.data && ev.data.type === 'bfhOrigin' && typeof ev.data.bfhLanding === 'string')
        o = { l: ev.data.bfhLanding.slice(0, 1000), r: String(ev.data.bfhReferrer || '').slice(0, 500) }; } catch (e) {}
    });
    var ask = function () { try { if (!o && window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'bfhOriginAsk' }, 'https://bestflooringhonolulu.com');
      window.parent.postMessage({ type: 'bfhOriginAsk' }, 'https://www.bestflooringhonolulu.com'); } } catch (e) {} };
    ask(); setTimeout(ask, 1500); setTimeout(ask, 5000);
    var RELAY = /bfh-lead-relay\.vercel\.app\/api\//;
    var isRelay = function (u) { try { return RELAY.test(String(u && u.url ? u.url : u)); } catch (e) { return false; } };
    var add = function (body) {
      try {
        if (!o || body == null) return body;
        if (typeof body === 'string') {
          var t = body.trim();
          if (t.charAt(0) === '{') { var j = JSON.parse(t); if (j && typeof j === 'object' && !Array.isArray(j)) { if (!j.bfhLanding) { j.bfhLanding = o.l; j.bfhReferrer = o.r; } return JSON.stringify(j); } return body; }
          if (/(^|&)bfhLanding=/.test(t)) return body;
          return t + (t ? '&' : '') + 'bfhLanding=' + encodeURIComponent(o.l) + '&bfhReferrer=' + encodeURIComponent(o.r);
        }
        if (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams) { if (!body.has('bfhLanding')) { body.set('bfhLanding', o.l); body.set('bfhReferrer', o.r); } return body; }
        if (typeof FormData !== 'undefined' && body instanceof FormData) { if (!body.has('bfhLanding')) { body.set('bfhLanding', o.l); body.set('bfhReferrer', o.r); } return body; }
      } catch (e) {}
      return body;
    };
    var f = window.fetch;
    if (f) window.fetch = function (input, init) {
      try { if (isRelay(input) && init && init.body != null) init = Object.assign({}, init, { body: add(init.body) }); } catch (e) {}
      return f.call(this, input, init);
    };
    var xo = XMLHttpRequest.prototype.open, xs = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (m, u) { try { this.__bfhRelay = isRelay(u); } catch (e) {} return xo.apply(this, arguments); };
    XMLHttpRequest.prototype.send = function (b) { if (this.__bfhRelay) { try { b = add(b); } catch (e) {} } return xs.call(this, b); };
  } catch (e) {}
})();
