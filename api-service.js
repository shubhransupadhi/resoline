/**
 * Resoline Techbis API Service Layer
 * Enterprise external integration service with timeouts, exponential backoff retries,
 * idempotency keys, and graceful fallbacks.
 */
(function(global) {
  'use strict';

  const DEFAULT_TIMEOUT_MS = 8000;
  const MAX_RETRIES = 2;
  const INITIAL_RETRY_DELAY_MS = 1000;

  // Generate unique idempotency key for lead deduplication
  function generateIdempotencyKey() {
    return 'res_lead_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 9);
  }

  // Sleep helper for backoff
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  const ApiService = {
    /**
     * Submit an Engineering Quote / RFQ lead with timeout, backoff, and idempotency
     * @param {Object} leadData - { name, email, phone, product, scope }
     * @returns {Promise<Object>}
     */
    async submitQuoteLead(leadData) {
      // One key for all retries, so a retried request never creates a duplicate lead.
      const idempotencyKey = generateIdempotencyKey();
      const payload = {
        ...leadData,
        idempotencyKey,
        sourceUrl: window.location.href
      };

      // Always our own server endpoint: it validates and forwards the lead to
      // Google Sheet + Gmail (and a CRM later). Never fake a success here.
      const endpoint = '/api/lead';
      let lastError = 'network';

      for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS + 7000);

        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Idempotency-Key': idempotencyKey
            },
            body: JSON.stringify(payload),
            signal: controller.signal
          });
          clearTimeout(timeoutId);

          let data = null;
          try { data = await response.json(); } catch (_) { data = null; }

          if (response.ok && data && data.ok === true) {
            return { success: true, id: data.id, idempotencyKey };
          }

          // 4xx (bad input, rate limit) and 503 (not configured) will not fix
          // themselves on retry: report straight away.
          if (response.status < 500 || response.status === 503) {
            return { success: false, status: response.status, error: (data && data.error) || 'Request failed.' };
          }
          lastError = 'HTTP ' + response.status;
        } catch (err) {
          clearTimeout(timeoutId);
          lastError = err && err.name === 'AbortError' ? 'timeout' : (err && err.message) || 'network';
        }

        if (attempt < MAX_RETRIES) {
          const delay = INITIAL_RETRY_DELAY_MS * Math.pow(2, attempt);
          console.warn(`[ApiService] Lead submission attempt ${attempt + 1} failed (${lastError}). Retrying in ${delay}ms...`);
          await sleep(delay);
        }
      }

      console.error('[ApiService] All lead submission attempts failed:', lastError);
      return { success: false, error: 'We could not send your request right now.' };
    },

    /**
     * Generate pre-filled WhatsApp consultation URL
     * @param {string} companyOrProduct
     * @param {string} scopeDetails
     * @returns {string}
     */
    getWhatsAppConsultUrl(companyOrProduct, scopeDetails) {
      const phone = '916370953100';
      const text = `Hello Resoline Techbis, I would like to inquire about industrial engineering solutions for: ${companyOrProduct}.\n\nScope details: ${scopeDetails || 'General inquiry'}.\n\nPlease provide technical specs and equipment availability.`;
      return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    }
  };

  global.ResolineApi = ApiService;
})(typeof window !== 'undefined' ? window : this);
