import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead, type LegalSection } from "@/components/legal-page";
import { SITE_URL } from "@/lib/site-data";
import { LegalContact } from "@/components/legal-contact";

export const Route = createFileRoute("/package-validity-policy")({
  component: PackageValidityPage,
  head: () =>
    legalHead(
      "Package Validity Policy",
      "How long Kinesphere physiotherapy and training packages stay valid, what happens at expiry, and how to ask for an extension.",
      "/package-validity-policy",
      SITE_URL,
    ),
});

const sections: LegalSection[] = [
  {
    id: "validity",
    title: "Every package has a validity period",
    body: (
      <>
        <p>
          Physiotherapy and training at Kinesphere are often booked as a package of sessions. Each
          package is valid for a set period, which depends on the package you choose. This applies to
          sessions at our centres, home visits and training programmes alike.
        </p>
        <p>
          We tell you the validity period when you buy the package: in person, on WhatsApp or email,
          or on your invoice. If you're not sure how long your package lasts, ask us before you pay.
        </p>
      </>
    ),
  },
  {
    id: "using-sessions",
    title: "Using your sessions",
    body: (
      <>
        <p>
          All sessions in a package need to be booked and completed before its expiry date. Your
          physiotherapist or coach will space your sessions to suit your plan, and we'll help you fit
          them in around work, travel and competitions.
        </p>
        <p>
          If you know you'll be away for a while, tell us early. It's much easier to plan around a
          break than to rescue a package that's about to run out.
        </p>
      </>
    ),
  },
  {
    id: "expiry",
    title: "When a package expires",
    body: (
      <p>
        A package expires automatically on its validity date. Any sessions not used by then lapse:
        they can't be carried forward to a new package or used later, unless we approved an
        extension before the expiry date.
      </p>
    ),
  },
  {
    id: "extensions",
    title: "Asking for an extension",
    body: (
      <>
        <p>
          Sometimes life gets in the way. If an illness, injury, surgery, hospital stay, family
          emergency or another genuine reason stops you attending, you can ask us to extend your
          package.
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Send your request before the package expires. We can't extend an expired package.</li>
          <li>Tell us the reason. We may ask for a short supporting note, such as a doctor's note.</li>
          <li>
            Our team looks at each request individually. Approval isn't guaranteed and depends on
            your circumstances and our scheduling.
          </li>
          <li>We'll confirm our decision, and any new expiry date, in writing.</li>
        </ul>
      </>
    ),
  },
  {
    id: "contact",
    title: "Questions and requests",
    body: <LegalContact lead="To ask about your package or request an extension, contact us:" />,
  },
];

function PackageValidityPage() {
  return (
    <LegalPage
      eyebrow="Your sessions"
      title="Package Validity Policy"
      updated="5 December 2026"
      intro={
        <p>
          How long your physiotherapy or training package stays valid, what happens when it expires,
          and what to do if you need more time.
        </p>
      }
      sections={sections}
    />
  );
}
