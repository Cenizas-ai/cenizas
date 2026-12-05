import { Section } from '../components/ui';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../hooks/useSeo';

/**
 * Baseline policy text describing how this website actually handles data.
 * Have it reviewed by the company's legal advisor before going live.
 */
export default function Legal({ kind }) {
  const { settings } = useSite();
  const name = settings?.legalName || 'CENIZAS AI Technology Pvt. Ltd.';
  const email = settings?.contact?.contactEmail || 'contactus@cenizas.in';
  const privacy = kind === 'privacy';
  useSeo({ title: privacy ? 'Privacy Policy' : 'Terms & Conditions' });

  const sections = privacy ? [
    ['Who we are', `This website is operated by ${name} ("CENIZAS", "we", "us").`],
    ['Information we collect', 'We collect the information you submit through our forms: contact enquiries, demo and meeting requests, support requests and job applications. This may include your name, email, phone number, company, message, preferred meeting time and, for job applications, your resume and profile links.'],
    ['How we use it', 'We use this information only to respond to your enquiry, arrange and manage meetings, provide support, and assess job applications. We send transactional emails related to your request (for example, a booking confirmation).'],
    ['Zen AI assistant', 'Questions you ask Zen are processed by our servers and an AI service provider to generate a reply. Before chatting, you may choose to share your name, email and phone number so our team can follow up. If you accepted analytics cookies or shared your details, we store the conversation together with those details for up to 180 days so our team can review and respond to it. Otherwise your conversation is kept only in your browser for the current session. Please do not share sensitive personal information with Zen.'],
    ['Storage and security', 'Submissions are stored in our secured database. Resumes are stored privately and are only accessible to authorised members of our team.'],
    ['Sharing', 'We do not sell your personal information. We share it only with service providers that help us operate this website (such as hosting, email delivery and AI processing), and when required by law.'],
    ['Cookies and local storage', 'Essential storage remembers your theme preference, your cookie choice and your current Zen conversation. If you choose "Accept all" on our cookie banner, we also set a visitor identifier and record your device type, browser, operating system, screen size, language, timezone, the site that referred you, a shortened (anonymised) IP address and the pages you visit, and link these to any Zen conversations or forms you submit. If you choose "Essential only", page visits are counted anonymously and nothing identifies you. You can change your choice at any time with the "Cookie settings" link in the footer. We do not use advertising cookies.'],
    ['Your choices', `You can ask us to access, correct or delete the personal information you have submitted by emailing ${email}.`],
    ['Changes', 'We may update this policy. The latest version will always be available on this page.'],
  ] : [
    ['Acceptance', `By using this website you agree to these terms. The website is operated by ${name}.`],
    ['Use of the website', 'You agree to use this website lawfully and not to attempt to disrupt it, access restricted areas, or submit false or harmful information.'],
    ['Information on this website', 'We aim to keep information accurate and up to date, but it is provided for general information and may change without notice. Product and service details do not constitute an offer; pricing depends on project requirements and is provided by quotation.'],
    ['Zen AI assistant', 'Zen provides automated answers based on company-approved information. Answers are for general guidance only. For commitments, quotations or specific advice, please contact our team.'],
    ['Meeting requests', 'Booking requests are subject to confirmation by our team. A slot is not confirmed until you receive a confirmation email.'],
    ['Intellectual property', 'The content, branding, product names and designs on this website belong to CENIZAS or their respective owners and may not be used without permission.'],
    ['Third-party links', 'Links to external websites are provided for convenience. We are not responsible for their content.'],
    ['Limitation of liability', 'To the extent permitted by law, CENIZAS is not liable for any loss arising from use of this website.'],
    ['Contact', `Questions about these terms can be sent to ${email}.`],
  ];

  return (
    <Section className="pt-36">
      <div className="container-x max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="h-display mt-4 text-4xl sm:text-6xl">{privacy ? 'Privacy Policy' : 'Terms & Conditions'}</h1>
        <div className="prose-cz mt-10">
          {sections.map(([h, t]) => <section key={h}><h2>{h}</h2><p>{t}</p></section>)}
        </div>
      </div>
    </Section>
  );
}
