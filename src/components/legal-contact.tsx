/* Contact block shared by the policy pages (Kinesphere's public contacts). */
export function LegalContact({ lead }: { lead: string }) {
  const a = "text-[color:var(--clinical)] underline underline-offset-2";
  return (
    <>
      <p>{lead}</p>
      <ul className="space-y-1">
        <li>
          Email: <a className={a} href="mailto:info@kinesphere.in">info@kinesphere.in</a>
        </li>
        <li>
          WhatsApp or call:{" "}
          <a className={a} href="https://wa.me/919008449909" target="_blank" rel="noopener noreferrer">
            +91 90084 49909
          </a>
        </li>
      </ul>
    </>
  );
}
