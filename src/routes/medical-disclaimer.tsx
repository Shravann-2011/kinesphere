import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead, type LegalSection } from "@/components/legal-page";
import { SITE_URL } from "@/lib/site-data";

export const Route = createFileRoute("/medical-disclaimer")({
  component: MedicalDisclaimerPage,
  head: () =>
    legalHead(
      "Medical Disclaimer",
      "Kinesphere website content is general information and does not replace an individual assessment by a qualified professional.",
      "/medical-disclaimer",
      SITE_URL,
    ),
});

const sections: LegalSection[] = [
  {
    id: "general-information",
    title: "General information only",
    body: (
      <p>
        The content on this website, including descriptions of conditions, treatments, programmes,
        exercises and videos, is general information. It is not a diagnosis, and it does not replace
        an individual assessment by a qualified physiotherapist, doctor or other healthcare
        professional.
      </p>
    ),
  },
  {
    id: "no-relationship",
    title: "No treatment relationship from browsing",
    body: (
      <p>
        Reading this site or sending an enquiry does not create a clinician–patient relationship.
        Treatment advice is given only after an in-person (or agreed remote) assessment with one of
        our clinicians.
      </p>
    ),
  },
  {
    id: "before-exercise",
    title: "Before you start exercising",
    body: (
      <p>
        If you have pain, a recent injury or surgery, a heart, lung or other medical condition, or
        you are pregnant, check with a qualified professional before starting a new exercise or
        training programme. Stop and seek advice if an exercise causes pain, dizziness or
        breathlessness.
      </p>
    ),
  },
  {
    id: "results",
    title: "Results vary",
    body: (
      <p>
        Recovery and performance outcomes differ from person to person. Testimonials, stories and
        statistics on this site describe individual experiences or past results and are not a
        guarantee of your results.
      </p>
    ),
  },
  {
    id: "emergencies",
    title: "Emergencies",
    body: (
      <p>
        This website and our enquiry forms are not monitored for emergencies. In a medical emergency
        in India, call{" "}
        <a href="tel:112" className="text-[color:var(--clinical)] underline underline-offset-2">
          112
        </a>{" "}
        or go to the nearest hospital.
      </p>
    ),
  },
];

function MedicalDisclaimerPage() {
  return (
    <LegalPage
      eyebrow="Please read"
      title="Medical Disclaimer"
      updated="29 November 2026"
      intro={
        <p>
          Our goal is to help you move better, safely. That starts with knowing what this website
          can and can't do.
        </p>
      }
      sections={sections}
    />
  );
}
