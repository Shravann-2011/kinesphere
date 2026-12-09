import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, legalHead, type LegalSection } from "@/components/legal-page";
import { SITE_URL } from "@/lib/site-data";

export const Route = createFileRoute("/privacy-policy")({
  component: PrivacyPolicyPage,
  head: () =>
    legalHead(
      "Privacy Policy",
      "How Kinesphere handles the personal data you share through this website, and how to exercise your rights.",
      "/privacy-policy",
      SITE_URL,
    ),
});

const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} className="text-[color:var(--clinical)] underline underline-offset-2">
    {children}
  </a>
);

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>
          Kinesphere (“we”, “us”) runs physiotherapy and performance training centres in Bengaluru,
          with more centres planned. For the personal data described here we act as the Data
          Fiduciary under India's Digital Personal Data Protection Act, 2023.
        </p>
        <p>
          Kinesphere is operated by Kinesphere Wellness Private Limited, 21013, Prestige
          Shantiniketan, ITPL Main Road, Whitefield, Hoodi, Bengaluru, Karnataka 560048, India.
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect and why",
    body: (
      <>
        <p>We only ask for what we need to respond to you. Through this website that means:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Appointment requests</strong>: your name, mobile number, optional email, how
            you'd like us to confirm (call or WhatsApp), the service, centre, preferred date and
            time, and an optional note. Used to arrange and confirm your appointment.
          </li>
          <li>
            <strong>Contact enquiries</strong>: your name, how you'd like a reply, phone and/or
            email, and an optional message. Used to answer you.
          </li>
          <li>
            <strong>For Business enquiries</strong>: your name, company, work email, optional phone,
            team size, the programmes you're interested in, and an optional note. Used to reply
            about corporate programmes.
          </li>
          <li>
            <strong>Kinesphere for Good applications</strong> (athletes, sponsors, volunteers): your
            name, contact details, the answers you give, and an optional CV or profile file.
            Applicants also share age, sport and level. Used to review your application and get back
            to you.
          </li>
        </ul>
        <p>
          Please don't send medical reports or detailed medical history through the website. Your
          physiotherapist will take a proper history in person at your assessment.
        </p>
        <p>
          We don't use your data for advertising, we don't sell it, and we don't use it to build
          profiles of you.
        </p>
      </>
    ),
  },
  {
    id: "principles",
    title: "How we use your data",
    body: (
      <>
        <p>These principles apply to all personal and health data we hold:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Clear purposes.</strong> We collect personal information only for specific,
            clear and legitimate purposes, which we tell you about when we collect it.
          </li>
          <li>
            <strong>Only what's relevant.</strong> We use data only for purposes relevant to the
            services we provide: your clinical care, improving your performance, and the operations
            that support them, such as scheduling and reminders.
          </li>
          <li>
            <strong>Kept safe.</strong> We maintain appropriate safeguards to protect personal and
            health data from unauthorised access, disclosure or misuse.
          </li>
          <li>
            <strong>Kept only as long as needed.</strong> We keep data only as long as necessary to
            deliver our services, comply with the law and meet operational requirements.
          </li>
          <li>
            <strong>Open about it.</strong> We're transparent about how data is collected, used and
            shared. This policy is where we explain it, and you can always ask us.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "legal-basis",
    title: "Consent and your choices",
    body: (
      <>
        <p>
          We process the details you submit on the basis of your consent. Each form shows its own
          short notice stating the specific purpose, and asks you to tick an unticked box before you
          can send it. We use the details only for that purpose. Withdrawing consent is as easy as
          giving it: write to us at any time (see{" "}
          <a href="#contact" className="text-[color:var(--clinical)] underline underline-offset-2">
            Contact
          </a>
          ). Withdrawing won't affect anything we did before, but we may then be unable to arrange
          your appointment or review your application.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <>
        <p>
          Under the DPDP Act a child is anyone under 18. We treat children and families at our
          paediatric centre. The law allows healthcare providers to process a child's data to the
          extent needed to provide health services. We use it only for that, keep clinical details
          for the assessment rather than the website, and don't track children's behaviour, profile
          them or show them targeted advertising.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who else processes data",
    body: (
      <>
        <p>We use a small number of service providers to run this website:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Vercel</strong> hosts the website. Like any web host, it processes technical
            request data (such as IP address and browser type) to serve pages and keep the service
            secure.
          </li>
          <li>
            <strong>Google Fonts</strong> serves the typefaces, so your browser contacts Google's
            servers when a page loads.
          </li>
          <li>
            <strong>Google Maps</strong> shows the map on our Contact page. Google may set its own
            cookies when the map loads.
          </li>
          <li>
            <strong>Google Workspace</strong> stores what you send through our website forms (in a
            private Google Sheet, with any uploaded CV in a private Google Drive folder) and emails
            our team a notification. Only Kinesphere staff can open them.
          </li>
          <li>
            <strong>WhatsApp, phone and email</strong>: if you contact us this way, the relevant
            provider's own terms and privacy policy also apply.
          </li>
        </ul>
        <p>We share data with authorities only where the law requires us to.</p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and similar technologies",
    body: (
      <>
        <p>
          This website does not use analytics, advertising or tracking cookies, and it sets no
          cookies of its own. The embedded Google Map on the Contact page may set cookies controlled
          by Google; you can block third-party cookies in your browser settings without losing
          access to the rest of the site.
        </p>
        <p>The site doesn't store anything in your browser's local or session storage either.</p>
        <p>
          If we ever add optional analytics, we'll ask for your permission first and update this
          section.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep data",
    body: (
      <p>
        We keep enquiry, appointment-request and application details only as long as necessary for
        delivering our services, complying with the law and meeting operational requirements. After
        that we delete them. Clinical records created during treatment are kept as required by
        applicable healthcare record rules and are outside the scope of this website notice.
      </p>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <p>
        The site is served only over HTTPS, uses strict browser security headers, and loads no
        third-party tracking scripts. Access to enquiry details is limited to the staff who need
        them.
      </p>
    ),
  },
  {
    id: "breach",
    title: "If something goes wrong",
    body: (
      <p>
        If a personal data breach affects you, we will tell you without delay, in plain language:
        what happened, the likely consequences for you, what we have done about it, what you can do
        to protect yourself, and who to contact for help. We will also report it to the Data
        Protection Board of India as the law requires.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>Under the DPDP Act and DPDP Rules, 2025 you can:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>ask what personal data we hold about you and how we use it, and get a copy;</li>
          <li>ask us to correct, complete or update it;</li>
          <li>ask us to erase it, unless we must keep it by law;</li>
          <li>withdraw your consent at any time;</li>
          <li>nominate someone to exercise these rights for you, for example if you're unwell;</li>
          <li>raise a grievance with us, and then with the Data Protection Board.</li>
        </ul>
        <p>
          To make a request, write to the contact below with the subject “Data request”, saying what
          you'd like and giving the name and phone number or email you used with us, so we can find
          your details. We may ask you to confirm who you are. We'll respond as soon as we can, and
          always within 90 days.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact and grievances",
    body: (
      <>
        <p>
          Our Grievance Officer, who handles questions about personal data, rights requests and
          grievances, is Ganesh Gogi. Reach him at{" "}
          <A href="mailto:info@kinesphere.in">info@kinesphere.in</A> or{" "}
          <A href="tel:+919008449909">+91 90084 49909</A>.
        </p>
        <p>
          We'll resolve grievances within 90 days. If you're not satisfied with our response, you
          can complain to the Data Protection Board of India through its online complaint platform.
          Appeals against the Board's decisions go to the Telecom Disputes Settlement and Appellate
          Tribunal (TDSAT).
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We'll update this page when our practices change and show the date at the top. See also our{" "}
        <Link
          to="/terms-and-conditions"
          className="text-[color:var(--clinical)] underline underline-offset-2"
        >
          Terms
        </Link>{" "}
        and{" "}
        <Link
          to="/medical-disclaimer"
          className="text-[color:var(--clinical)] underline underline-offset-2"
        >
          Medical disclaimer
        </Link>
        .
      </p>
    ),
  },
];

function PrivacyPolicyPage() {
  return (
    <LegalPage
      eyebrow="Your data"
      title="Privacy Policy"
      updated="5 December 2026"
      intro={
        <p>
          This policy explains what personal data Kinesphere collects through this website, why, who
          processes it, and the rights you have over it under India's Digital Personal Data
          Protection Act, 2023 and the DPDP Rules, 2025 (notified 14 November 2025 and coming into
          force in phases over 18 months).
        </p>
      }
      sections={sections}
    />
  );
}
