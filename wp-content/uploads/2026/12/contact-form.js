/* Contact form handler for the static site.
 *
 * The mirrored page ships Forminator markup, whose submit posts to
 * /wp-admin/admin-ajax.php — that path does not exist on GitHub Pages, so the
 * form would silently fail. This handler takes over the submit and either
 *   a) posts to a form endpoint when WM_FORM.endpoint is set, or
 *   b) prepares a pre-filled email to WM_FORM.to in the visitor's mail app,
 *      with Gmail / Outlook web compose as fallbacks.
 *
 * Server-side delivery is live through FormSubmit (https://formsubmit.co):
 * the AJAX endpoint accepts the POST and emails the recipient directly, so the
 * visitor never leaves the page. The recipient address must be activated once
 * (FormSubmit mails an "Activate Form" link before the first delivery).
 * Swap endpoint for Static Forms (api.staticforms.dev/submit + accessKey) or
 * Formspree (https://formspree.io/f/<form-id>) if you ever move providers.
 */
(function () {
  'use strict';

  var WM_FORM = {
    endpoint: 'https://formsubmit.co/ajax/evita@winnermac.com',
    accessKey: '',
    to: 'evita@winnermac.com',
    subjectPrefix: 'Website inquiry'
  };

  var MSG = {
    sending: 'Sending your message…',
    sent: 'Thank you — your message has been sent. We reply within one business day.',
    noName: 'Please enter your name.',
    noEmail: 'Please enter a valid email address.'
  };

  function q(form, name) {
    var el = form.querySelector('[name="' + name + '"]');
    return el ? String(el.value || '').trim() : '';
  }

  function setStatus(form, html, kind) {
    var box = form.querySelector('.forminator-response-message');
    if (!box) return;
    box.innerHTML = html;
    box.className = 'forminator-response-message forminator-' + (kind || 'success');
    box.setAttribute('aria-hidden', 'false');
    box.style.display = 'block';
  }

  function clearStatus(form) {
    var box = form.querySelector('.forminator-response-message');
    if (!box) return;
    box.textContent = '';
    box.className = 'forminator-response-message forminator-error';
    box.setAttribute('aria-hidden', 'true');
    box.style.display = 'none';
  }

  function collect(form) {
    return {
      name: q(form, 'name-1'),
      email: q(form, 'email-1'),
      phone: q(form, 'phone-1'),
      subject: q(form, 'text-1'),
      message: q(form, 'textarea-1'),
      page: location.origin + location.pathname
    };
  }

  function validEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  }

  function plainBody(d) {
    var lines = [
      'Name: ' + d.name,
      'Email: ' + d.email,
      d.phone ? 'Phone: ' + d.phone : '',
      '',
      d.message || '(no message)',
      '',
      '---',
      'Sent from ' + d.page
    ].filter(function (l) { return l !== ''; });
    var body = lines.join('\n');
    if (body.length > 1400) body = body.slice(0, 1390) + '\n…';
    return body;
  }

  function subjectOf(d) {
    return (d.subject || (WM_FORM.subjectPrefix + ' from ' + d.name)).slice(0, 140);
  }

  function mailtoUrl(d) {
    return 'mailto:' + WM_FORM.to +
      '?subject=' + encodeURIComponent(subjectOf(d)) +
      '&body=' + encodeURIComponent(plainBody(d));
  }

  function webCompose(base, d) {
    return base +
      '?to=' + encodeURIComponent(WM_FORM.to) +
      '&su=' + encodeURIComponent(subjectOf(d)) +
      '&body=' + encodeURIComponent(plainBody(d));
  }

  function successHtml(d) {
    var subj = encodeURIComponent(subjectOf(d));
    var body = encodeURIComponent(plainBody(d));
    var gmail = 'https://mail.google.com/mail/?view=cm&fs=1&tf=1&to=' + encodeURIComponent(WM_FORM.to) + '&su=' + subj + '&body=' + body;
    var outlook = 'https://outlook.live.com/mail/0/deeplink/compose?to=' + encodeURIComponent(WM_FORM.to) + '&subject=' + subj + '&body=' + body;
    return '<strong>One last step — press Send.</strong> Your email app should have opened with the message ready; ' +
      'press <em>Send</em> there and it reaches ' + WM_FORM.to + '.' +
      '<span style="display:block;margin-top:8px;font-size:13px;line-height:1.6;color:#41556a">No mail app on this device? Send it from ' +
      '<a href="' + gmail + '" target="_blank" rel="noopener" style="color:#0f8cbb">Gmail</a> &middot; ' +
      '<a href="' + outlook + '" target="_blank" rel="noopener" style="color:#0f8cbb">Outlook</a> &middot; ' +
      '<a href="' + mailtoUrl(d) + '" style="color:#0f8cbb">try again</a> &middot; ' +
      '<a href="#" data-wm-copy="1" style="color:#0f8cbb">copy the message</a></span>';
  }

  function go(url) {
    var fn = (typeof window.WM_FORM_GO === 'function') ? window.WM_FORM_GO : null;
    if (fn) { fn(url); return; }
    window.location.href = url;
  }

  function isFormSubmit() {
    return WM_FORM.endpoint.indexOf('formsubmit.co') !== -1;
  }

  function payloadOf(d) {
    var base = {
      name: d.name,
      email: d.email,
      phone: d.phone,
      subject: subjectOf(d),
      message: d.message,
      page: d.page
    };
    if (isFormSubmit()) {
      base._subject = subjectOf(d);
      base._template = 'table';
      base._captcha = 'false';
      base._honey = '';
      return base;
    }
    base.accessKey = WM_FORM.accessKey;
    base._subject = subjectOf(d);
    base._replyto = d.email;
    base._captcha = 'false';
    return base;
  }

  function submitRemote(d) {
    return fetch(WM_FORM.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payloadOf(d))
    }).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + t.slice(0, 120));
        var data = {};
        try { data = JSON.parse(t) || {}; } catch (e) { data = {}; }
        if (data.success === false || data.success === 'false') {
          throw new Error(data.message || 'endpoint refused the message');
        }
        return data;
      });
    });
  }

  function handle(form, btn) {
    if (form.getAttribute('data-wm-busy') === '1') return;
    clearStatus(form);
    var d = collect(form);
    if (!d.name) { setStatus(form, MSG.noName, 'error'); return; }
    if (!validEmail(d.email)) { setStatus(form, MSG.noEmail, 'error'); return; }

    form.setAttribute('data-wm-busy', '1');
    if (btn) { btn.setAttribute('disabled', 'disabled'); btn.textContent = 'SENDING…'; }

    function reset() {
      form.removeAttribute('data-wm-busy');
      if (btn) { btn.removeAttribute('disabled'); btn.textContent = 'SUBMIT'; }
    }

    if (WM_FORM.endpoint) {
      setStatus(form, MSG.sending, 'info');
      submitRemote(d).then(function () {
        form.reset();
        reset();
        setStatus(form, MSG.sent, 'success');
      }).catch(function () {
        go(mailtoUrl(d));
        reset();
        setStatus(form, successHtml(d), 'success');
      });
      return;
    }

    go(mailtoUrl(d));
    reset();
    setStatus(form, successHtml(d), 'success');
    window.__wmLastMessage = 'To: ' + WM_FORM.to + '\nSubject: ' + subjectOf(d) + '\n\n' + plainBody(d);
  }

  /* ---- hook the form ---- */

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !/^forminator-module-/.test(form.id || '')) return;
    e.preventDefault();
    e.stopPropagation();
    handle(form, form.querySelector('.forminator-button-submit'));
  }, true);

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('[data-wm-copy]') : null;
    if (!a) return;
    e.preventDefault();
    var text = window.__wmLastMessage || '';
    var done = function () {
      a.textContent = 'copied';
      setTimeout(function () { a.textContent = 'copy the message'; }, 2000);
    };
    if (navigator.clipboard && text) {
      navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy this message:', text); });
    } else if (text) {
      window.prompt('Copy this message:', text);
    }
  }, true);

  /* ---- helpers rendered once the Forminator markup is on the page ---- */

  function installHint(form) {
    if (!form || form.querySelector('.wm-cf-hint')) return;
    var row = form.querySelector('.forminator-row-last');
    if (!row) return;
    var p = document.createElement('p');
    p.className = 'wm-cf-hint';
    p.textContent = WM_FORM.endpoint
      ? 'We reply to every inquiry within one business day. Fields marked * are required.'
      : 'Submitting opens a pre-filled email to ' + WM_FORM.to + ' — press Send there to reach us.';
    p.style.cssText = 'margin:12px 0 0;font-size:13px;line-height:1.5;color:#5b6b78';
    row.parentNode.insertBefore(p, row.nextSibling);
  }

  function enhance() {
    var form = document.querySelector('form[id^="forminator-module-"]');
    if (form) installHint(form);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhance);
  } else {
    enhance();
  }
  var tries = 0;
  var timer = setInterval(function () {
    enhance();
    if (++tries > 40) clearInterval(timer);
  }, 500);

  /* keep the character counter in sync after the maxlength change */
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !/forminator-field-textarea/.test(t.id || '')) return;
    var form = t.form;
    if (!form) return;
    var holder = form.querySelector('#' + t.id + '-description span[data-limit]');
    if (holder) holder.textContent = t.value.length + ' / ' + t.getAttribute('maxlength');
  }, true);
})();
