/**
 * Contact page quote form. Sends to /api/lead through ResolineApi
 * (api-service.js) and only confirms when the server stored the lead.
 */
(function () {
  'use strict';
  var form = document.getElementById('contactForm');
  if (!form) return;

  var $ = function (id) { return document.getElementById(id); };
  var errorEl = $('contactError');
  var submitBtn = $('contactSubmit');
  var productSel = $('contactProduct');
  var PHONE_DISPLAY = '+91 6370953100';
  var PHONE_TEL = '+916370953100';

  // Pre-select the product passed as ?product=... from other pages.
  var wanted = new URLSearchParams(window.location.search).get('product');
  if (wanted && productSel) {
    wanted = wanted.slice(0, 120);
    var match = Array.prototype.find.call(productSel.options, function (o) { return o.value === wanted; });
    if (!match) {
      match = new Option(wanted, wanted);
      productSel.insertBefore(match, productSel.firstElementChild); // options sit inside groups, so add it at the top
    }
    productSel.value = wanted;
  }

  function showError(message, withFallback) {
    errorEl.textContent = message;
    if (withFallback) {
      errorEl.appendChild(document.createTextNode(' Your details are still here. Please try again, or reach us on '));
      var wa = document.createElement('a');
      wa.href = window.ResolineApi ? window.ResolineApi.getWhatsAppConsultUrl(productSel.value, $('contactScope').value) : 'https://wa.me/916370953100';
      wa.target = '_blank';
      wa.rel = 'noopener';
      wa.textContent = 'WhatsApp';
      var tel = document.createElement('a');
      tel.href = 'tel:' + PHONE_TEL;
      tel.textContent = PHONE_DISPLAY;
      errorEl.append(wa, document.createTextNode(' or call '), tel, document.createTextNode('.'));
    }
    errorEl.style.display = 'block';
  }

  function resetButton() {
    submitBtn.textContent = 'Request a quote';
    submitBtn.disabled = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorEl.style.display = 'none';
    errorEl.textContent = '';

    if ($('contactHp').value) { // bot
      form.style.display = 'none';
      $('contactSuccess').style.display = '';
      return;
    }

    var lead = {
      name: $('contactName').value.trim(),
      company: $('contactCompany').value.trim(),
      email: $('contactEmail').value.trim(),
      phone: $('contactPhone').value.trim(),
      product: productSel.value,
      scope: $('contactScope').value.trim()
    };

    if (lead.name.length < 2) { showError('Please enter your full name.'); $('contactName').focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) { showError('Please enter a valid email address.'); $('contactEmail').focus(); return; }
    if (lead.phone.replace(/\D/g, '').length < 10) { showError('Please enter a phone number with at least 10 digits.'); $('contactPhone').focus(); return; }

    if (!window.ResolineApi) { showError('We could not send your request right now.', true); return; }

    submitBtn.textContent = 'Sending your request';
    submitBtn.disabled = true;

    window.ResolineApi.submitQuoteLead(lead).then(function (res) {
      if (res && res.success) {
        form.reset();
        form.style.display = 'none';
        $('contactSuccess').style.display = '';
      } else if (res && res.status === 400) {
        showError(res.error);
      } else {
        showError(res && res.status === 429 ? res.error : 'We could not send your request right now.', true);
      }
      resetButton();
    }).catch(function () {
      showError('We could not send your request right now.', true);
      resetButton();
    });
  });
})();
