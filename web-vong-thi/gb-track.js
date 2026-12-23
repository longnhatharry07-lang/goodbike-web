/* GOODBIKE Tourist (goodbikerental.com) — bộ đếm lượt truy cập và lượt bấm liên hệ (23/12/2026)
 * File độc lập, không sửa bundle. Nạp sau gb-lang.js, trước bundle:
 *   <script src="/gb-track.js?v=231226"></script>
 * Ghi vào bảng site_events của Supabase web bán hàng, cùng cấu trúc với goodbikevietnamrental.com (src/lib/track.ts).
 * vid và sid của web này luôn bắt đầu bằng "vt-": web quản lí dựa vào đó để tách Võng Thị với Kim Mã, KHÔNG bỏ tiền tố.
 * ev: view | contact (extra.ch = phone / zalo / whatsapp / …) | form_open | leave. Đơn đặt xe đếm từ bảng bookings, không ghi ở đây.
 * Không ghi tên, số điện thoại, IP. Không đếm máy của mình: mở web 1 lần với ?notrack=1 (đếm lại: ?notrack=0).
 */
(function () {
  'use strict';
  if (window.__gbTrack) return; window.__gbTrack = 1;
  var URL_ = '__SB_URL__/rest/v1/site_events';
  var KEY = '__ANON_KEY__';                       // __SB_URL__ và __ANON_KEY__: thay bằng địa chỉ và khoá anon đang có sẵn trong bundle (assets/index-*.js) khi đưa lên
  var HOST = /(^|\.)goodbikerental\.com$/i;
  function kho(s, k, v) { try { if (v === undefined) return s().getItem(k); s().setItem(k, v); } catch (e) {} return null; }
  var L = function () { return localStorage; }, S = function () { return sessionStorage; };
  function cut(v, n) { return v == null ? null : String(v).slice(0, n); }
  function ma() { var c = 'abcdefghijklmnopqrstuvwxyz0123456789', o = 'vt-'; for (var i = 0; i < 12; i++) o += c[Math.floor(Math.random() * c.length)]; return o; }

  try {
    var qs = new URLSearchParams(location.search), ua = navigator.userAgent;
    if (qs.get('notrack') === '1') kho(L, 'gb_notrack', '1');
    if (qs.get('notrack') === '0') kho(L, 'gb_notrack', '0');
    if (!HOST.test(location.hostname) || kho(L, 'gb_notrack') === '1' || navigator.webdriver || /bot|crawl|spider|slurp|preview|lighthouse/i.test(ua)) return;

    var vid = kho(L, 'gb_vt_vid'), moi = !vid; if (!vid) { vid = ma(); kho(L, 'gb_vt_vid', vid); }
    var sid = kho(S, 'gb_vt_sid'); if (!sid) { sid = ma(); kho(S, 'gb_vt_sid', sid); }
    var src = null; try { src = JSON.parse(kho(S, 'gb_vt_src') || 'null'); } catch (e) {}
    if (!src) {
      var ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
      if (HOST.test(ref)) ref = '';
      src = { us: cut(qs.get('utm_source'), 60), um: cut(qs.get('utm_medium'), 60), uc: cut(qs.get('utm_campaign'), 80), kw: cut(qs.get('utm_term') || qs.get('keyword'), 80),
        g: qs.has('gclid') || qs.has('gbraid') || qs.has('wbraid') ? 1 : 0, fb: qs.has('fbclid') ? 1 : 0, ref: cut(ref, 80), land: cut(location.pathname + location.hash, 80) };
      kho(S, 'gb_vt_src', JSON.stringify(src));
    }
    var base = { vid: vid, sid: sid, nv: moi ? 1 : 0, us: src.us, um: src.um, uc: src.uc, kw: src.kw, g: src.g, fb: src.fb, ref: src.ref, land: src.land,
      dev: /iPad|Tablet/i.test(ua) ? 'tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop',
      os: /iPhone|iPad|iOS/i.test(ua) ? 'iOS' : /Android/i.test(ua) ? 'Android' : /Windows/i.test(ua) ? 'Windows' : /Mac OS/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : 'khac',
      br: /Zalo/i.test(ua) ? 'Zalo' : /FBAN|FBAV|Instagram/i.test(ua) ? 'Facebook app' : /Edg\//.test(ua) ? 'Edge' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : /Firefox/i.test(ua) ? 'Firefox' : 'khac',
      bl: cut(navigator.language, 10), tz: cut(Intl.DateTimeFormat().resolvedOptions().timeZone, 40), sw: Math.round(screen.width) };

    var q = [], hen = 0;
    function gui(roi) {
      if (hen) { clearTimeout(hen); hen = 0; }
      if (!q.length) return;
      var b = q.splice(0, q.length);
      try { window.fetch(URL_, { method: 'POST', keepalive: !!roi, headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(b) }).catch(function () {}); } catch (e) {}
    }
    function ghi(ev, extra, bike) {
      var o = {}; for (var k in base) o[k] = base[k];
      o.ev = ev; o.page = cut(location.pathname + location.hash, 80); o.lang = cut((window.__gbLang && window.__gbLang.lang) || 'en', 10); o.bike = cut(bike, 60); o.extra = extra || null;
      q.push(o); if (q.length >= 15) gui(); else if (!hen) hen = setTimeout(gui, 4000);
    }

    /* Lượt xem */
    var cu = '';
    function xem() { var p = location.pathname + location.hash; if (p !== cu) { cu = p; ghi('view'); } }
    xem(); window.addEventListener('hashchange', xem); window.addEventListener('popstate', xem);

    /* Bấm liên hệ: thẻ <a>, và nút xác nhận đặt xe của gb-lang.js (mở bằng window.open) */
    function kenh(h) {
      return /^tel:/i.test(h) ? 'phone' : /zalo\.me|zaloapp/i.test(h) ? 'zalo' : /wa\.me|whatsapp/i.test(h) ? 'whatsapp' : /m\.me|messenger|facebook\.com/i.test(h) ? 'messenger' :
        /^mailto:/i.test(h) ? 'email' : /google\.[a-z.]+\/maps|maps\.app\.goo|goo\.gl\/maps/i.test(h) ? 'maps' : '';
    }
    function lienHe(h) { var c = kenh(String(h || '')); if (c) { ghi('contact', { ch: c }); gui(true); } }
    window.addEventListener('click', function (e) { try { var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (a) lienHe(a.href); } catch (er) {} }, true);
    var mo = window.open;
    window.open = function (u) { try { lienHe(u); } catch (e) {} return mo.apply(window, arguments); };

    /* Mở form đặt xe: hộp thoại z-[90] được bundle gắn thẳng vào <body> */
    function theoDoi() {
      new MutationObserver(function (ms) {
        ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) {
          if (n.nodeType === 1 && n.getAttribute('role') === 'dialog' && n.classList.contains('z-[90]')) { var h = n.querySelector('h3'); ghi('form_open', null, h ? h.textContent.trim() : null); }
        }); });
      }).observe(document.body, { childList: true });
    }
    if (document.body) theoDoi(); else document.addEventListener('DOMContentLoaded', theoDoi);

    /* Rời trang */
    var roi = false, tu = Date.now();
    function di() { if (roi) return; roi = true; ghi('leave', { sec: Math.round((Date.now() - tu) / 1000) }); gui(true); }
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') di(); else { roi = false; tu = Date.now(); } });
    window.addEventListener('pagehide', di);
  } catch (e) {}
})();
