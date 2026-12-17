# Website leads → Google Sheet + Gmail

Every quote request on resoline.in goes to `POST /api/lead` (a Vercel function).
That function forwards it to a small Google Apps Script, which:

1. adds a row to the **Leads** tab of a Google Sheet, and
2. emails the lead to your Gmail (reply goes straight to the customer).

No paid service and no extra account is needed. Setup takes about 10 minutes and
is done once, by the owner of the Google account that should receive leads.

## 1. Create the Sheet and script

1. Go to sheets.google.com and create a blank sheet called **Resoline Website Leads**.
2. Menu **Extensions → Apps Script**. Delete the sample code and paste the whole of `Code.gs` from this folder. Save.
3. Left sidebar **Project Settings (gear) → Script properties → Add script property**:
   - `LEAD_SECRET` = a long random password (for example 32 letters and digits). Keep it; Vercel needs the same value.
   - `NOTIFY_EMAIL` = the inbox(es) to alert, comma-separated (optional; defaults to your own Gmail).
4. Back in the editor, choose the function **testLead** and press **Run**. Google asks for permission to use Sheets and Gmail: allow it. A test row appears and a test email arrives. Delete the test row.

## 2. Publish the script as a web app

1. **Deploy → New deployment → type: Web app**.
2. Execute as: **Me**. Who has access: **Anyone**. (The secret blocks strangers.)
3. Press **Deploy** and copy the **Web app URL** (ends in `/exec`).

## 3. Add two settings in Vercel (raj only, needs approval)

Vercel project → **Settings → Environment Variables** (Production and Preview):

| Name | Value |
|---|---|
| `LEAD_SHEET_WEBHOOK_URL` | the Web app URL from step 2 |
| `LEAD_SHEET_SECRET` | the same value as `LEAD_SECRET` |

Redeploy (Deployments → latest → ⋯ → Redeploy). Settings only take effect after a redeploy.

Check it: open `https://resoline.in/api/health`. It should show
`"configured":true` and `"sheet_secret_set":true` (it never shows the values).
Then submit a test quote on the site; it should appear in the sheet and in Gmail.

If the form says it could not send: in Apps Script open **Executions** to see the
error. `unauthorized` means the two secrets do not match exactly (watch for a
space at the end).

## Adding a CRM later

Set `LEAD_WEBHOOK_URL` (and optionally `LEAD_WEBHOOK_TOKEN`) in Vercel. Leads then
go to the Sheet **and** the CRM. For a CRM that needs its own format, add one sink
object in `api/_lib/lead-sinks.js`.

## If the script code changes

Apps Script: **Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy**.
The URL stays the same.
