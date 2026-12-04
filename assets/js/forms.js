/* MH FinEdge Consulting - enquiry form (static site, no server code).
   Validates in the browser, then either:
     A) (default) opens WhatsApp with the enquiry pre-filled, or
     B) posts to a form service (e.g. Formspree) if FORM_CONFIG.endpoint is set. */
var FORM_CONFIG = {
  whatsapp: '916305639455',                      // WhatsApp number, country code first, digits only
  email: 'mhfinedgeconsulting@gmail.com',        // shown as the email fallback
  endpoint: ''                                   // e.g. 'https://formspree.io/f/abcdwxyz' - leave '' to use WhatsApp
};

(function () {
  'use strict';
  var forms = document.querySelectorAll('form[data-enquiry-form]');
  if (!forms.length) return;

  var ICON_OK = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.3l2.6 2.6 4.9-5.2"/></svg>';
  var ICON_ERR = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16h.01"/></svg>';

  var rules = {
    name: function (v) { v = v.trim(); if (!v) return 'Please enter your full name.'; if (v.length < 2) return 'Name looks too short.'; if (v.length > 80) return 'Please keep the name under 80 characters.'; if (!/^[\p{L} .'-]+$/u.test(v)) return 'Please use letters only.'; return ''; },
    phone: function (v) { var d = v.replace(/[\s()-]/g, ''); if (!d) return 'Please enter your phone number.'; if (!/^(\+?91)?[6-9]\d{9}$/.test(d) && !/^\+\d{8,15}$/.test(d)) return 'Enter a valid 10-digit Indian mobile number (or an international number with +country code).'; return ''; },
    email: function (v) { v = v.trim(); if (!v) return 'Please enter your email address.'; if (v.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Please enter a valid email address.'; return ''; },
    business: function (v) { return v.trim().length > 120 ? 'Please keep this under 120 characters.' : ''; },
    service: function (v) { return v ? '' : 'Please choose the service you need.'; },
    message: function (v) { v = v.trim(); if (!v) return 'Please tell us briefly how we can help.'; if (v.length < 10) return 'Please add a little more detail (at least 10 characters).'; if (v.length > 2000) return 'Please keep your message under 2000 characters.'; return ''; },
    consent: function (v, el) { return el.checked ? '' : 'Please agree so we can contact you about your enquiry.'; }
  };

  function setError(el, msg) {
    var out = document.getElementById(el.id + '-error');
    el.classList.toggle('is-invalid', !!msg);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (out) out.textContent = msg;
  }
  function validateField(el) { var r = rules[el.name]; if (!r) return ''; var msg = r(el.value || '', el); setError(el, msg); return msg; }
  function val(form, n) { return form.elements[n] ? String(form.elements[n].value || '').trim() : ''; }

  forms.forEach(function (form) {
    var status = form.querySelector('.form-status');
    var btn = form.querySelector('button[type="submit"]');
    var btnLabel = btn ? btn.innerHTML : '';
    var source = form.getAttribute('data-source') || '';
    var touched = {};

    Array.prototype.forEach.call(form.elements, function (el) {
      if (!rules[el.name]) return;
      el.addEventListener('blur', function () { touched[el.name] = true; validateField(el); });
      el.addEventListener('input', function () { if (touched[el.name]) validateField(el); });
      el.addEventListener('change', function () { if (touched[el.name] || el.type === 'checkbox' || el.tagName === 'SELECT') validateField(el); });
    });

    function show(type, html) {
      status.className = 'form-status is-visible ' + type;
      status.innerHTML = (type === 'error' ? ICON_ERR : ICON_OK) + '<div>' + html + '</div>';
      status.setAttribute('role', type === 'error' ? 'alert' : 'status');
      status.focus({ preventScroll: true });
      status.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    function loading(on) {
      if (!btn) return;
      btn.disabled = on; btn.classList.toggle('is-loading', on);
      btn.innerHTML = on ? '<span class="spinner" aria-hidden="true"></span> Sending...' : btnLabel;
      form.setAttribute('aria-busy', String(on));
    }
    var fallback = form.getAttribute('data-fallback') || '';

    function messageText() {
      var lines = ['Hello MH FinEdge Consulting, I would like to enquire about ' + val(form, 'service') + '.', '',
        'Name: ' + val(form, 'name'), 'Phone: ' + val(form, 'phone'), 'Email: ' + val(form, 'email')];
      if (val(form, 'business')) lines.push('Business: ' + val(form, 'business'));
      lines.push('', val(form, 'message'));
      if (source) lines.push('', '(Sent from: ' + source + ')');
      return lines.join('\n');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.className = 'form-status'; status.innerHTML = '';
      var firstBad = null;
      Array.prototype.forEach.call(form.elements, function (el) { if (rules[el.name]) { touched[el.name] = true; if (validateField(el) && !firstBad) firstBad = el; } });
      if (firstBad) { show('error', 'Please correct the highlighted fields and try again.'); firstBad.focus(); return; }
      if (val(form, 'website')) { return; } // honeypot: bots fill this hidden field

      /* B) Form service (Formspree etc.) */
      if (FORM_CONFIG.endpoint) {
        loading(true);
        var ctrl = 'AbortController' in window ? new AbortController() : null;
        var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
        var data = new FormData(form); data.append('_subject', 'Website enquiry: ' + val(form, 'service')); data.append('source', source);
        fetch(FORM_CONFIG.endpoint, { method: 'POST', body: data, headers: { 'Accept': 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
          .then(function (res) {
            if (res.ok) {
              form.reset(); touched = {};
              Array.prototype.forEach.call(form.elements, function (el) { if (rules[el.name]) setError(el, ''); });
              show('success', '<strong>Thank you, your enquiry has been sent.</strong> We will get back to you shortly.');
            } else { show('error', 'We could not send your enquiry right now. Your enquiry has <strong>not</strong> been sent. Please ' + fallback); }
          })
          .catch(function () { show('error', 'We could not reach the server (network issue or timeout). Your enquiry has <strong>not</strong> been sent. Please try again, or ' + fallback); })
          .then(function () { clearTimeout(timer); loading(false); });
        return;
      }

      /* A) Default: hand the enquiry to WhatsApp (nothing is stored or sent until the visitor presses Send there) */
      var text = messageText();
      var wa = 'https://wa.me/' + FORM_CONFIG.whatsapp + '?text=' + encodeURIComponent(text);
      var mail = 'mailto:' + FORM_CONFIG.email + '?subject=' + encodeURIComponent('Website enquiry: ' + val(form, 'service')) + '&body=' + encodeURIComponent(text);
      window.open(wa, '_blank', 'noopener');
      show('success', '<strong>Your enquiry is ready to send.</strong> WhatsApp should have opened with your details filled in. Press <em>Send</em> there to complete it. If it did not open, <a href="' + wa + '" target="_blank" rel="noopener">open WhatsApp</a> or <a href="' + mail + '">send it by email</a>.');
    });
  });
})();

/* Pre-select the service when an "Enquire about this" link is used */
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-service]'); if (!a) return;
    var sel = document.querySelector('#enquire select[name="service"]'); if (!sel) return;
    for (var i = 0; i < sel.options.length; i++) { if (sel.options[i].text === a.getAttribute('data-service')) { sel.selectedIndex = i; break; } }
  });
})();
