# Website forms → Google Sheet + email

Every form on the site (Book appointment, Contact, For Business, For Good)
sends its details to a small Google Apps Script. The script:

- adds a row to the matching tab of a Google Sheet (**Bookings**, **Contact**,
  **Business**, **For Good**), with a **Status** dropdown (New, Contacted, Booked,
  Closed) and a **Team notes** column;
- saves any CV uploaded on the For Good form into a private Google Drive folder
  and links it from the row;
- emails a notification to the address(es) in `NOTIFY_EMAIL`, with Reply-to set
  to the customer.

It runs entirely on the Google account that owns the Sheet. There is nothing to
host and no monthly cost.

## One-time setup (about 15 minutes)

Do this signed in to the Google account that should **own** the enquiries
(ideally the clinic's, not a personal one: the Sheet, the CV folder and the
notification emails all live there).

1. **Create the Sheet.** Go to <https://sheets.new> and name it, for example,
   "Kinesphere website enquiries".
2. **Add the script.** In the Sheet: **Extensions → Apps Script**. Delete the
   starter code, paste in the whole of [`Code.gs`](./Code.gs), and press
   **Save** (the disk icon).
3. **Set the notification email.** In the Apps Script editor, click the gear
   icon (**Project Settings**). Scroll to **Script Properties**, click
   **Add script property**, and enter:
   - Property: `NOTIFY_EMAIL`
   - Value: the address to notify (several addresses: separate with commas)

   Click **Save script properties**. You can change this address any time,
   without redeploying.
4. **Run `setup` once.** Back in the editor (**<> Editor**), pick `setup` in the
   function dropdown at the top and click **Run**. Google asks for permission:
   choose the account, then **Advanced → Go to (project name) → Allow**. (The
   warning appears because you wrote the script yourself and it isn't
   published; it only gets access to this account's Sheets, Drive and email.)
   This creates the four tabs and a private Drive folder called
   "Kinesphere website uploads".
5. **Test it.** Pick `sendTestEnquiry` and click **Run**. A row should appear in
   the **Contact** tab and a test email should arrive. Delete the test row.
6. **Deploy as a web app.** Click **Deploy → New deployment**. Click the gear
   next to "Select type" and choose **Web app**. Set:
   - Description: `Website forms`
   - Execute as: **Me**
   - Who has access: **Anyone**

   Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).

   "Anyone" means anyone can *send* to the URL, which the public website needs.
   Nobody can read the Sheet or the Drive folder through it; they stay private
   to this account and whoever you share them with.
7. **Connect the website.** Put the URL in `ENQUIRY_ENDPOINT` in
   [`src/lib/site-data.ts`](../../src/lib/site-data.ts), rebuild and redeploy the
   site.

## Day to day

- New enquiries arrive with Status **New** (yellow). Change it to Contacted,
  Booked or Closed as you go; use **Team notes** for anything else.
- Share the Sheet and the "Kinesphere website uploads" folder only with staff
  who handle enquiries. Don't make either one "Anyone with the link".
- Delete rows and CVs you no longer need (see "How long we keep data" in the
  privacy policy).

## Changing the script later

Editing `Code.gs` in the Apps Script editor does **not** change the live web app
until you publish a new version: **Deploy → Manage deployments →** pencil icon
**→ Version: New version → Deploy**. The URL stays the same, so the website
doesn't need changing. Changing `NOTIFY_EMAIL` needs no redeploy.

If you add a field to a form, add it to that form's `fields` list in `Code.gs`
too, and add the matching column header to its tab by hand (the script only
writes headers when it creates a tab).

## Limits and spam

- A free Gmail account can send about 100 notification emails a day (Google
  Workspace: 1,500). If the limit is hit, the enquiry is still saved to the
  Sheet; only the email is skipped.
- Spam protection: a hidden "honeypot" field that bots fill in and people
  don't, a cap of 20 submissions a minute across the site, and checks for
  required fields. Text that looks like a spreadsheet formula is stored as
  plain text.
- CV uploads: PDF, DOC or DOCX, up to 5 MB.
