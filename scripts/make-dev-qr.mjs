// Regenerates src/lib/dev-contact.ts (the Credits card's WhatsApp QR).
// qrcode-generator is not a site dependency, so run this from a scratch folder:
//   mkdir /tmp/qr && cd /tmp/qr && npm i qrcode-generator@2.0.4
//   cp <repo>/scripts/make-dev-qr.mjs . && node make-dev-qr.mjs 9198XXXXXXXX "Hi! ..." > <repo>/src/lib/dev-contact.ts
// The number is digits only, with country code and no +.
import qrcode from 'qrcode-generator';
const [phone, message] = process.argv.slice(2);
const chat = `https://wa.me/${phone}`;
const url = `${chat}?text=${encodeURIComponent(message)}`;
const qr = qrcode(0, 'H'); qr.addData(chat, 'Byte'); qr.make();
const n = qr.getModuleCount(); const rows = [];
for (let r = 0; r < n; r++) { let s = ''; for (let c = 0; c < n; c++) s += qr.isDark(r, c) ? '1' : '0'; rows.push(s); }
console.log(`/* Developer contact for the footer Credits card (the people who built the
   site, not Kinesphere's own number).

   QR_ROWS is a pre-computed QR code for WHATSAPP_CHAT (error correction H, so
   the logo in the middle is safe), which keeps a QR library out of the bundle.
   It encodes the bare chat link: adding the pre-filled message would make the
   code too dense to scan at card size, so only the tap/click link carries it.
   Regenerate this whole file to change the number; never edit QR_ROWS by hand. */
export const WHATSAPP_CHAT = ${JSON.stringify(chat)};
export const WHATSAPP_URL = ${JSON.stringify(url)};
export const QR_ROWS: readonly string[] = ${JSON.stringify(rows, null, 2)};
`);
console.error('modules', n, chat);
