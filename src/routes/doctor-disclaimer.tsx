import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalHead, type LegalSection } from "@/components/legal-page";
import { SITE_URL } from "@/lib/site-data";
import { LegalContact } from "@/components/legal-contact";

export const Route = createFileRoute("/doctor-disclaimer")({
  component: DoctorDisclaimerPage,
  head: () =>
    legalHead(
      "Doctor Disclaimer",
      "How consultations with independent doctors relate to physiotherapy and training at Kinesphere.",
      "/doctor-disclaimer",
      SITE_URL,
    ),
});

const sections: LegalSection[] = [
  {
    id: "independent-opinion",
    title: "Independent medical opinion",
    body: (
      <p>
        I understand that any diagnosis, prescription, medical opinion or certificate given during a
        consultation with a doctor is issued independently by that doctor, in their own professional
        capacity.
      </p>
    ),
  },
  {
    id: "independent-doctors",
    title: "Doctors we refer you to",
    body: (
      <>
        <p>
          Kinesphere doesn't currently have doctors consulting at its centres. When we refer you to a
          doctor, that doctor works as an independent professional. They are not an employee of
          Kinesphere or Kinesphere Wellness Private Limited, and they are responsible for their own
          advice and services.
        </p>
        <p>
          If visiting or partner doctors consult at Kinesphere centres in future, the same applies to
          them: they will work in their own independent professional capacity.
        </p>
      </>
    ),
  },
  {
    id: "scope",
    title: "What Kinesphere provides",
    body: (
      <>
        <p>
          Kinesphere provides physiotherapy, exercise rehabilitation, and strength and conditioning.
          Medical diagnoses, prescriptions for medicines and medical certificates are outside
          Kinesphere's own services.
        </p>
        <p>
          Kinesphere is not liable for the acts, omissions or advice of independent doctors.
        </p>
      </>
    ),
  },
  {
    id: "working-together",
    title: "Working together on your care",
    body: (
      <p>
        With your permission, your physiotherapist can share relevant notes with your doctor, and
        follow the doctor's guidance in your plan, so that your care stays joined up.
      </p>
    ),
  },
  {
    id: "questions",
    title: "Questions",
    body: <LegalContact lead="For any questions about this disclaimer or our services, contact us:" />,
  },
];

function DoctorDisclaimerPage() {
  return (
    <LegalPage
      eyebrow="Please read"
      title="Doctor Disclaimer"
      updated="5 December 2026"
      intro={
        <p>
          Sometimes your care involves a doctor as well as your physiotherapist, such as an
          orthopaedic surgeon or a sports medicine physician we refer you to. This page explains how
          those consultations relate to Kinesphere.
        </p>
      }
      sections={sections}
    />
  );
}
