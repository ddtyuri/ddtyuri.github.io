/* Floating WhatsApp chat widget for the Winnermac static site.
 *
 * Injects its own styles and DOM so a single <script> tag is enough:
 *   <script src="/wp-content/uploads/2026/12/wm-whatsapp.js?v=20261210c" defer></script>
 *
 * Behaviour
 *  - fixed button bottom-right, expands to a pill on hover (desktop only)
 *  - soft pulse ring to draw the eye, disabled for prefers-reduced-motion
 *  - one dismissible greeting card per browser session (desktop only)
 *  - everything opens https://wa.me/<number> with a pre-filled first message
 */
(function () {
  'use strict';

  var WA = {
    number: '8618637192252',
    display: '+86 186 3719 2252',
    text: "Hello Winnermac, I'd like to know more about your crushing and mineral processing equipment.",
    greetAfter: 7000
  };

  if (window.__wmWaLoaded) return;
  window.__wmWaLoaded = true;

  var href = 'https://wa.me/' + WA.number + '?text=' + encodeURIComponent(WA.text);

  var GLYPH =
    '<svg class="wm-wa__ico" viewBox="0 0 448 512" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>' +
    '</svg>';

  var CSS = [
    '#wmWa{position:fixed;right:20px;bottom:24px;z-index:999998;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;display:flex;align-items:center;gap:12px;flex-direction:row}',
    '.wm-wa__btn{position:relative;display:inline-flex;align-items:center;gap:9px;height:58px;padding:0 17px;border-radius:999px;background:linear-gradient(145deg,#2fd06a 0%,#25d366 42%,#12a857 100%);color:#fff!important;text-decoration:none!important;box-shadow:0 10px 26px rgba(18,168,87,.38),0 2px 5px rgba(0,0,0,.12);transition:transform .22s cubic-bezier(.2,.8,.3,1),box-shadow .22s ease,filter .22s ease;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.wm-wa__btn:hover,.wm-wa__btn:focus-visible{transform:translateY(-2px);box-shadow:0 14px 32px rgba(18,168,87,.46),0 3px 7px rgba(0,0,0,.14);filter:saturate(1.05)}',
    '.wm-wa__btn:active{transform:translateY(0) scale(.975)}',
    '.wm-wa__btn:focus-visible{outline:3px solid #1b7f4b;outline-offset:3px}',
    '.wm-wa__ico{width:31px;height:31px;display:block;flex:0 0 auto;filter:drop-shadow(0 1px 1px rgba(0,0,0,.12))}',
    '.wm-wa__label{max-width:0;opacity:0;overflow:hidden;white-space:nowrap;font-size:15px;font-weight:600;letter-spacing:.01em;transition:max-width .28s ease,opacity .2s ease,margin .28s ease;margin-left:0}',
    '.wm-wa__btn:hover .wm-wa__label,.wm-wa__btn:focus-visible .wm-wa__label{max-width:130px;opacity:1;margin-left:1px}',
    '.wm-wa__btn::after{content:"";position:absolute;inset:0;border-radius:999px;pointer-events:none;box-shadow:0 0 0 0 rgba(37,211,102,.5);animation:wmWaPulse 2.6s cubic-bezier(.2,.6,.35,1) infinite}',
    '@keyframes wmWaPulse{0%{box-shadow:0 0 0 0 rgba(37,211,102,.5)}55%{box-shadow:0 0 0 17px rgba(37,211,102,0)}100%{box-shadow:0 0 0 0 rgba(37,211,102,0)}}',
    '.wm-wa__dot{display:none}',
    '@keyframes wmWaDot{0%{box-shadow:0 0 0 0 rgba(255,59,48,.55)}70%{box-shadow:0 0 0 7px rgba(255,59,48,0)}100%{box-shadow:0 0 0 0 rgba(255,59,48,0)}}',
    '.wm-wa__card{position:fixed;right:20px;bottom:98px;width:min(268px,calc(100vw - 40px));background:#fff;border-radius:16px;box-shadow:0 18px 44px rgba(9,32,22,.22),0 2px 8px rgba(9,32,22,.08);padding:15px 16px 14px;z-index:999999;opacity:0;transform:translateY(10px) scale(.97);transition:opacity .26s ease,transform .26s cubic-bezier(.2,.8,.3,1);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}',
    '.wm-wa__card.is-in{opacity:1;transform:none}',
    '.wm-wa__card::after{content:"";position:absolute;right:26px;bottom:-7px;width:15px;height:15px;background:#fff;transform:rotate(45deg);border-radius:2px;box-shadow:4px 4px 8px rgba(9,32,22,.05)}',
    '.wm-wa__card h4{margin:0 0 4px;font-size:14.5px;line-height:1.3;color:#0f2b20;font-weight:700}',
    '.wm-wa__card p{margin:0;font-size:13px;line-height:1.55;color:#4b6157}',
    '.wm-wa__card .wm-wa__go{display:inline-flex;align-items:center;gap:6px;margin-top:10px;font-size:13px;font-weight:600;color:#0e9f57!important;text-decoration:none!important}',
    '.wm-wa__card .wm-wa__go:hover{text-decoration:underline!important}',
    '.wm-wa__x{position:absolute;top:7px;right:7px;width:24px;height:24px;border:0;border-radius:50%;background:#f1f4f2;color:#6a7d74;font-size:15px;line-height:1;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;transition:background .18s ease,color .18s ease}',
    '.wm-wa__x:hover{background:#e3e9e5;color:#20372c}',
    '@media (max-width:860px){.wm-wa__card{display:none}}',
    '@media (max-width:768px){#wmWa{right:14px;bottom:16px}.wm-wa__btn{height:54px;padding:0 14px}.wm-wa__ico{width:29px;height:29px}.wm-wa__label,.wm-wa__btn:hover .wm-wa__label{max-width:0;opacity:0;margin-left:0}}',
    '@media (prefers-reduced-motion:reduce){.wm-wa__btn::after,.wm-wa__dot{animation:none}.wm-wa__btn,.wm-wa__card,.wm-wa__label{transition:none}}'
  ].join('');

  function injectCss() {
    if (document.getElementById('wmWaCss')) return;
    var s = document.createElement('style');
    s.id = 'wmWaCss';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function build() {
    if (document.getElementById('wmWa')) return;

    var wrap = document.createElement('div');
    wrap.id = 'wmWa';
    wrap.innerHTML =
      '<a class="wm-wa__btn" href="' + href + '" target="_blank" rel="noopener noreferrer" ' +
        'aria-label="Chat with Winnermac on WhatsApp (' + WA.display + ')">' +
        GLYPH +
        '<span class="wm-wa__label">Chat with us</span>' +
      '</a>';
    document.body.appendChild(wrap);

    /* greeting card, once per session, desktop only */
    if (window.innerWidth > 860 && !sessionStorage.getItem('wmWaGreet')) {
      setTimeout(function () {
        if (document.querySelector('.wm-wa__card')) return;
        sessionStorage.setItem('wmWaGreet', '1');
        var card = document.createElement('div');
        card.className = 'wm-wa__card';
        card.setAttribute('role', 'complementary');
        card.innerHTML =
          '<button class="wm-wa__x" type="button" aria-label="Close">&times;</button>' +
          '<h4>Need help choosing equipment?</h4>' +
          '<p>Message our sales engineer on WhatsApp — usually replies within minutes.</p>' +
          '<a class="wm-wa__go" href="' + href + '" target="_blank" rel="noopener noreferrer">Start chat &rarr;</a>';
        document.body.appendChild(card);
        requestAnimationFrame(function () { card.classList.add('is-in'); });
        card.querySelector('.wm-wa__x').addEventListener('click', function () {
          card.classList.remove('is-in');
          setTimeout(function () { card.remove(); }, 280);
        });
      }, WA.greetAfter);
    }
  }

  function start() {
    injectCss();
    build();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  /* expose for verification */
  window.WM_WA = { href: href, number: WA.number };
})();
