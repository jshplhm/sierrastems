/* Contact form: posts to the same Apps Script as orders, with type "contact". */
(function () {
  'use strict';
  var C = window.SS_CONFIG || {};
  var form = document.querySelector('[data-contact-form]');
  if (!form) return;
  var errEl = form.querySelector('[data-form-error]');
  var btn = form.querySelector('[data-submit]');
  var sent = document.querySelector('[data-contact-sent]');
  var el = form.elements;

  function fail(msg, field) {
    errEl.textContent = msg;
    errEl.hidden = false;
    if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
  }
  function done(p) {
    sent.querySelector('[data-sent-text]').textContent = 'We will reply by ' + (p.email ? 'email at ' + p.email : 'phone at ' + p.phone) + '.';
    form.hidden = true;
    sent.hidden = false;
    sent.focus({ preventScroll: true });
    sent.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  form.addEventListener('input', function (e) {
    e.target.removeAttribute('aria-invalid');
    errEl.hidden = true;
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errEl.hidden = true;
    [el.name, el.email, el.phone, el.message].forEach(function (f) { f.removeAttribute('aria-invalid'); });
    var p = {
      type: 'contact', name: el.name.value.trim(), email: el.email.value.trim(), phone: el.phone.value.trim(),
      kind: el.kind.value, message: el.message.value.trim(), website: el.website.value, page: location.href
    };
    if (!p.name) return fail('Add your name.', el.name);
    if (!p.email && !p.phone) return fail('Add an email or phone number so we can reply.', el.email);
    if (p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) return fail('Check the email address.', el.email);
    if (!p.message) return fail('Add a message.', el.message);
    if (p.website) return done(p); /* honeypot: quietly drop bots */
    btn.disabled = true;
    btn.textContent = 'Sending...';
    fetch(C.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, /* simple request: no CORS preflight */
      body: JSON.stringify(p)
    })
      .then(function (res) { return res.json(); })
      .then(function (r) {
        if (!r || !r.ok) throw new Error((r && r.error) || 'Message not saved');
        done(p);
      })
      .catch(function (err) {
        if (window.console) console.warn('[Sierra Stems] Contact form failed:', err);
        btn.disabled = false;
        btn.textContent = 'Send message';
        fail('That did not go through. Try again.');
      });
  });
})();
