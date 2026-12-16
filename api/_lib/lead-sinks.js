/**
 * Lead sinks: every place a validated lead is delivered to.
 *
 * Each sink is { name, enabled(env), send(lead, env) }. send() must throw on
 * failure. To plug in a CRM later, add one more sink object to SINKS and set
 * its environment variables in Vercel: nothing else needs to change.
 */
'use strict';

const SINK_TIMEOUT_MS = 10000;

async function postJson(url, body, extraHeaders) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SINK_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, extraHeaders || {}),
      body: JSON.stringify(body),
      redirect: 'follow', // Google Apps Script answers through a 302 redirect
      signal: controller.signal
    });
    const text = await res.text();
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return text;
  } finally {
    clearTimeout(timer);
  }
}

const SINKS = [
  {
    // Google Apps Script web app: appends a row to the leads Sheet and
    // emails the sales inbox through Gmail. See integrations/google-sheets/.
    name: 'google-sheet',
    enabled: env => Boolean(env.LEAD_SHEET_WEBHOOK_URL),
    async send(lead, env) {
      const text = await postJson(env.LEAD_SHEET_WEBHOOK_URL, {
        secret: env.LEAD_SHEET_SECRET || '',
        lead
      });
      let parsed = null;
      try { parsed = JSON.parse(text); } catch (_) { /* not JSON */ }
      if (!parsed || parsed.ok !== true) {
        throw new Error('Sheet script rejected the lead: ' + (parsed && parsed.error ? parsed.error : 'unexpected response'));
      }
    }
  },
  {
    // Generic JSON webhook, reserved for the future CRM (Zoho, HubSpot, etc.).
    name: 'crm-webhook',
    enabled: env => Boolean(env.LEAD_WEBHOOK_URL),
    async send(lead, env) {
      const headers = { 'X-Idempotency-Key': lead.id };
      if (env.LEAD_WEBHOOK_TOKEN) headers.Authorization = 'Bearer ' + env.LEAD_WEBHOOK_TOKEN;
      await postJson(env.LEAD_WEBHOOK_URL, lead, headers);
    }
  }
];

/**
 * Deliver a lead to every enabled sink.
 * @returns {Promise<{configured:number, delivered:string[], failed:{name:string,error:string}[]}>}
 */
async function deliverLead(lead, env, sinks) {
  const active = (sinks || SINKS).filter(s => s.enabled(env));
  const results = await Promise.allSettled(active.map(s => s.send(lead, env)));
  const delivered = [];
  const failed = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') delivered.push(active[i].name);
    else failed.push({ name: active[i].name, error: String(r.reason && r.reason.message || r.reason) });
  });
  return { configured: active.length, delivered, failed };
}

module.exports = { SINKS, deliverLead };
