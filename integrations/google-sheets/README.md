# Website forms → Google Sheet + email

Every form on the site (Book appointment, Contact, For Business, For Good)
sends its details to a small Google Apps Script. The script:

- adds a row to the matching tab of a Google Sheet (**Bookings**, **Contact**,
  **Business**, **For Good**), with a **Status** dropdown (New, Contacted, Booked,
  Closed) and a **Team notes** column;
- stores the Google Drive link For Good applicants give for their CV / profile
  (the form reminds them to set it to "Anyone with the link");
- emails a notification to the address(es) in `NOTIFY_EMAIL`, with Reply-to set
  to the customer.

It runs entirely on the Google account that owns the Sheet. There is nothing to
host and no monthly cost.

## One-time setup (about 15 minutes)

Do this signed in to the Google account that should **own** the enquiries
(ideally the clinic's, not a personal one: the Sheet and the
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
   published; it only gets access to this account's Sheets and email.)
   This creates the four tabs. Running it again later is safe: it only
   refreshes the column titles and never touches the rows.
5. **Test it.** Pick `sendTestEnquiry` and click **Run**. A row should appear in
   the **Contact** tab and a test email should arrive. Delete the test row.
6. **Deploy as a web app.** Click **Deploy → New deployment**. Click the gear
   next to "Select type" and choose **Web app**. Set:
   - Description: `Website forms`
   - Execute as: **Me**
   - Who has access: **Anyone**

   Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).

   "Anyone" means anyone can *send* to the URL, which the public website needs.
   Nobody can read the Sheet through it; it stays private
   to this account and whoever you share them with.
7. **Connect the website.** Put the URL in `ENQUIRY_ENDPOINT` in
   [`src/lib/site-data.ts`](../../src/lib/site-data.ts), rebuild and redeploy the
   site.

## Day to day

- New enquiries arrive with Status **New** (yellow). Change it to Contacted,
  Booked or Closed as you go; use **Team notes** for anything else.
- Questions the visitor left blank show **NA**. (For rows saved before this was
  added, run `fillBlanksWithNA` once from the Apps Script editor.)
- Share the Sheet only with staff who handle enquiries. Don't make it
  "Anyone with the link".
- If an applicant's Drive link says "You need access", ask them to change its
  sharing to "Anyone with the link".
- Delete rows you no longer need (see "How long we keep data" in the
  privacy policy).

## Changing the script later

Editing `Code.gs` in the Apps Script editor does **not** change the live web app
until you publish a new version: **Deploy → Manage deployments →** pencil icon
**→ Version: New version → Deploy**. The URL stays the same, so the website
doesn't need changing. Changing `NOTIFY_EMAIL` needs no redeploy.

To **rename** a column, change its title in that form's `fields` list in
`Code.gs`, deploy a new version, and run `setup` once to update the header row.
To **add or remove** a field, plan it first: existing rows don't move, so a new
column in the middle would misalign older rows with the new headers.

## Limits and spam

- A free Gmail account can send about 100 notification emails a day (Google
  Workspace: 1,500). If the limit is hit, the enquiry is still saved to the
  Sheet; only the email is skipped.
- Spam protection: a hidden "honeypot" field that bots fill in and people
  don't, a cap of 20 submissions a minute across the site, and checks for
  required fields. Text that looks like a spreadsheet formula is stored as
  plain text.
- CVs are not uploaded: applicants paste a Google Drive link, which must start
  with `https://drive.google.com/` or `https://docs.google.com/`.
