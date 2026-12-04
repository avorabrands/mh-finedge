/* MH FinEdge Consulting — enquiry form validation + submission.
   Success is shown ONLY when the server confirms the enquiry was delivered. */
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

  function fieldWrap(el) { return el.closest('.field') || el.closest('.consent'); }
  function setError(el, msg) {
    var wrap = fieldWrap(el); var out = document.getElementById(el.id + '-error');
    if (wrap) wrap.classList.toggle('has-error', !!msg);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (out) out.textContent = msg;
  }
  function validateField(el) { var r = rules[el.name]; if (!r) return ''; var msg = r(el.value || '', el); setError(el, msg); return msg; }

  forms.forEach(function (form) {
    var status = form.querySelector('.form-status');
    var btn = form.querySelector('button[type="submit"]');
    var btnLabel = btn ? btn.innerHTML : '';
    var started = form.querySelector('input[name="started"]');
    if (started) started.value = String(Date.now());
    var touched = {};

    Array.prototype.forEach.call(form.elements, function (el) {
      if (!rules[el.name]) return;
      el.addEventListener('blur', function () { touched[el.name] = true; validateField(el); });
      el.addEventListener('input', function () { if (touched[el.name]) validateField(el); });
      el.addEventListener('change', function () { if (touched[el.name] || el.type === 'checkbox' || el.tagName === 'SELECT') validateField(el); });
    });

    function show(type, html) {
      status.className = 'form-status is-visible ' + type;
      status.innerHTML = (type === 'success' ? ICON_OK : ICON_ERR) + '<div>' + html + '</div>';
      status.setAttribute('role', type === 'success' ? 'status' : 'alert');
      status.focus({ preventScroll: true });
      status.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    function loading(on) {
      if (!btn) return;
      btn.disabled = on; btn.classList.toggle('is-loading', on);
      btn.innerHTML = on ? '<span class="spinner" aria-hidden="true"></span> Sending…' : btnLabel;
      form.setAttribute('aria-busy', String(on));
    }
    var fallback = form.getAttribute('data-fallback') || '';
    var Fallback = fallback.charAt(0).toUpperCase() + fallback.slice(1);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.className = 'form-status'; status.innerHTML = '';
      var firstBad = null;
      Array.prototype.forEach.call(form.elements, function (el) { if (rules[el.name]) { touched[el.name] = true; if (validateField(el) && !firstBad) firstBad = el; } });
      if (firstBad) { show('error', 'Please correct the highlighted fields and try again.'); firstBad.focus(); return; }

      if (location.protocol === 'file:') {
        show('error', 'This form needs a web server with PHP to send enquiries (it cannot send from a local file preview). Your enquiry has <strong>not</strong> been sent. ' + Fallback);
        return;
      }

      loading(true);
      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);

      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json', 'X-Requested-With': 'fetch' }, signal: ctrl ? ctrl.signal : undefined, credentials: 'same-origin' })
        .then(function (res) {
          return res.text().then(function (txt) {
            var data = null; try { data = JSON.parse(txt); } catch (err) { /* non-JSON = server not configured */ }
            return { ok: res.ok, status: res.status, data: data };
          });
        })
        .then(function (r) {
          if (r.data && r.data.ok === true) {
            form.reset(); touched = {};
            if (started) started.value = String(Date.now());
            Array.prototype.forEach.call(form.elements, function (el) { if (rules[el.name]) setError(el, ''); });
            show('success', '<strong>Thank you — your enquiry has been sent.</strong> ' + (r.data.message || 'We will get back to you shortly.'));
            if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { form_id: form.id });
            return;
          }
          if (r.data && r.data.errors) {
            Object.keys(r.data.errors).forEach(function (k) { var el = form.elements[k]; if (el && el.id) setError(el, r.data.errors[k]); });
          }
          var msg = (r.data && r.data.message) ? r.data.message : (r.status === 404 ? 'The enquiry service could not be reached.' : 'We could not send your enquiry right now.');
          show('error', msg + ' Your enquiry has <strong>not</strong> been sent. ' + Fallback);
        })
        .catch(function () {
          show('error', 'We could not reach the server (network issue or timeout). Your enquiry has <strong>not</strong> been sent. Please try again, or ' + fallback);
        })
        .then(function () { clearTimeout(timer); loading(false); });
    });
  });
})();

/* Pre-select the service when a "Enquire about this" link is used */
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-service]'); if (!a) return;
    var sel = document.querySelector('#enquire select[name="service"]'); if (!sel) return;
    for (var i = 0; i < sel.options.length; i++) { if (sel.options[i].text === a.getAttribute('data-service')) { sel.selectedIndex = i; break; } }
  });
})();
