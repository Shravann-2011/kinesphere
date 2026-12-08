import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead, type LegalSection } from "@/components/legal-page";
import { SITE_URL } from "@/lib/site-data";
import { LegalContact } from "@/components/legal-contact";

export const Route = createFileRoute("/client-consent-waiver")({
  component: ClientConsentPage,
  head: () =>
    legalHead(
      "Client Consent & Waiver",
      "What you agree to when you receive physiotherapy, rehabilitation or training at Kinesphere.",
      "/client-consent-waiver",
      SITE_URL,
    ),
});

const sections: LegalSection[] = [
  {
    id: "consent",
    title: "Consent to care",
    body: (
      <>
        <p>
          I agree to receive assessments, physiotherapy, exercise therapy, manual therapy, strength
          and conditioning, and related services from Kinesphere, whether at a Kinesphere centre, at
          home or at my workplace.
        </p>
        <p>
          My physiotherapist or coach will explain my plan and what each part involves. I can ask
          questions at any time, and I can decline or stop any technique or exercise I'm not
          comfortable with.
        </p>
      </>
    ),
  },
  {
    id: "what-to-expect",
    title: "What to expect",
    body: (
      <p>
        I understand that results differ from person to person and can't be guaranteed. I also
        understand that temporary soreness, stiffness, tiredness or a short flare-up of symptoms can
        happen after treatment or a new exercise. I'll tell my physiotherapist or coach if anything
        feels wrong, during or after a session.
      </p>
    ),
  },
  {
    id: "health-information",
    title: "My health information",
    body: (
      <>
        <p>
          The health information I give Kinesphere is accurate and complete to the best of my
          knowledge. I'll tell my physiotherapist or coach about:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>any medical conditions, injuries or surgeries, past or present</li>
          <li>medicines I take and any allergies</li>
          <li>pregnancy, or the possibility of it</li>
          <li>any restrictions or advice from my doctor</li>
        </ul>
        <p>If any of this changes while I'm in Kinesphere's care, I'll let them know.</p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children and young people",
    body: (
      <p>
        For clients under 18, a parent or legal guardian gives this consent and the health
        information on the child's behalf. A parent or guardian should come with the child to
        sessions, unless agreed otherwise with the physiotherapist.
      </p>
    ),
  },
  {
    id: "questions",
    title: "Questions",
    body: <LegalContact lead="For any questions about your care or this consent, contact us:" />,
  },
];

function ClientConsentPage() {
  return (
    <LegalPage
      eyebrow="Before your first session"
      title="Client Consent & Waiver"
      updated="5 December 2026"
      intro={
        <p>
          By booking and receiving services at Kinesphere (operated by Kinesphere Wellness Private Limited),
          you confirm that you have read and agree to the following.
        </p>
      }
      sections={sections}
    />
  );
}
