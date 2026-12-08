import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, legalHead, type LegalSection } from "@/components/legal-page";
import { SITE_URL } from "@/lib/site-data";

export const Route = createFileRoute("/terms-and-conditions")({
  component: TermsPage,
  head: () =>
    legalHead(
      "Terms and Conditions",
      "The terms that apply when you use the Kinesphere website and request appointments through it.",
      "/terms-and-conditions",
      SITE_URL,
    ),
});

const L = ({
  to,
  children,
}: {
  to: "/privacy-policy" | "/medical-disclaimer";
  children: React.ReactNode;
}) => (
  <Link to={to} className="text-[color:var(--clinical)] underline underline-offset-2">
    {children}
  </Link>
);

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <p>
        These terms apply to your use of this website, operated by Kinesphere Wellness Private Limited
        (“Kinesphere”). By using the site you agree to them. If you don't agree, please don't use
        the site.
      </p>
    ),
  },
  {
    id: "information",
    title: "Website content",
    body: (
      <p>
        Content on this site is general information about our services and approach. It isn't
        medical advice for your situation. Please read our{" "}
        <L to="/medical-disclaimer">Medical disclaimer</L>.
      </p>
    ),
  },
  {
    id: "appointments",
    title: "Appointment requests",
    body: (
      <>
        <p>
          Sending the booking form is a request, not a confirmed appointment. An appointment is
          confirmed only when our team contacts you to confirm the date, time and centre.
        </p>
      </>
    ),
  },
  {
    id: "your-responsibilities",
    title: "Using the site fairly",
    body: (
      <>
        <p>When you use this site, please give accurate details, and don't:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>submit someone else's details without their permission;</li>
          <li>send spam, malicious files or automated submissions;</li>
          <li>try to disrupt, probe or gain unauthorised access to the site or its systems.</li>
        </ul>
        <p>
          If you find a security issue, please report it responsibly as described in our security
          policy rather than testing it on the live site.
        </p>
      </>
    ),
  },
  {
    id: "content-ownership",
    title: "Our content",
    body: (
      <p>
        Text, photographs, videos, logos and design on this site belong to Kinesphere or are used
        with permission. You may view and share links to pages for personal use, but please don't
        copy or reuse the content commercially without our written consent.
      </p>
    ),
  },
  {
    id: "third-parties",
    title: "Links to other services",
    body: (
      <p>
        The site links to services such as WhatsApp, Google Maps, Instagram and LinkedIn. Those
        services are run by other companies under their own terms and privacy policies, which we
        don't control.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Availability and liability",
    body: (
      <p>
        We work to keep the site accurate and available, but we can't promise it will always be
        error-free or uninterrupted.
      </p>
    ),
  },
  {
    id: "privacy",
    title: "Privacy",
    body: (
      <p>
        How we handle personal data is explained in our <L to="/privacy-policy">Privacy Policy</L>.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law and changes",
    body: (
      <p>
        These terms are governed by the laws of India. We may update these terms; the date at the
        top shows the latest version.
      </p>
    ),
  },
];

function TermsPage() {
  return (
    <LegalPage
      eyebrow="The fine print"
      title="Terms and Conditions"
      updated="5 December 2026"
      intro={
        <p>
          Plain-language terms for using the Kinesphere website and requesting appointments through
          it.
        </p>
      }
      sections={sections}
    />
  );
}
