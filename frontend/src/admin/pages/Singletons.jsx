import SingletonForm from './SingletonForm';

const COMPANY_FIELDS = [
  { section: 'Company', fields: [
    { name: 'legalName', label: 'Legal name' }, { name: 'brandName', label: 'Brand name' },
    { name: 'tagline', label: 'Tagline', wide: true },
    { name: 'shortDescription', label: 'Short description', type: 'textarea', rows: 3, wide: true },
  ] },
  { section: 'About page', fields: [
    { name: 'story', label: 'Company story', type: 'textarea', rows: 8, wide: true, help: 'Separate paragraphs with a blank line. Replace draft copy with the founder-verified story.' },
    { name: 'storyVerified', label: 'Story verified by founder', type: 'checkbox' },
    { name: 'mission', label: 'Mission', type: 'textarea', rows: 3 }, { name: 'vision', label: 'Vision', type: 'textarea', rows: 3 },
    { name: 'coreValues', label: 'Core values', type: 'pairs', wide: true },
    { name: 'whyChooseUs', label: 'Why choose CENIZAS (homepage)', type: 'pairs', wide: true },
  ] },
  { section: 'Brand story — The Birth of CENIZAS', fields: [
    { name: 'brandStory.published', label: 'Publish brand story', type: 'checkbox', help: 'Keep off until the content is taken from the founder’s LinkedIn post and approved' },
    { name: 'brandStory.sourceUrl', label: 'Founder’s LinkedIn post URL' },
    { name: 'brandStory.intro', label: 'Introduction', type: 'textarea', rows: 4, wide: true },
    { name: 'brandStory.sections', label: 'Story chapters (origin, name, meaning, inspiration, vision, evolution, future)', type: 'pairs', keys: ['heading', 'body', 'image'], wide: true },
  ] },
  { section: 'Careers page', fields: [
    { name: 'cultureText', label: 'Company culture', type: 'textarea', rows: 4, wide: true },
    { name: 'whyWorkWithUs', label: 'Why work with us', type: 'pairs', wide: true },
    { name: 'applicationProcess', label: 'Application process steps', type: 'pairs', wide: true },
  ] },
];

export function CompanyProfilePage() {
  return <SingletonForm path="/admin/company" title="Company Profile" description="Company copy used on the About, Brand Story, Careers and Home pages. Founder and team are managed under Team & Founder." fields={COMPANY_FIELDS} />;
}

const SETTINGS_FIELDS = [
  { section: 'Branding', fields: [
    { name: 'siteName', label: 'Site name' }, { name: 'legalName', label: 'Legal name' },
    { name: 'logoUrl', label: 'Official logo (dark theme)', type: 'media', folder: 'branding', help: 'Upload the client-supplied logo file' },
    { name: 'logoLightUrl', label: 'Logo for light theme (optional)', type: 'media', folder: 'branding' },
    { name: 'zenImageUrl', label: 'Approved Zen character artwork (optional)', type: 'media', folder: 'branding', help: 'Replaces the built-in Zen illustration' },
    { name: 'brandBannerUrl', label: 'Brand story banner image', type: 'media', folder: 'branding' },
  ] },
  { section: 'Hero videos', fields: [
    { name: 'hero.videoUrl', label: 'Homepage hero video', type: 'media', accept: 'video', folder: 'branding', help: 'MP4/WebM, ideally under 8 MB' },
    { name: 'hero.posterUrl', label: 'Homepage hero poster image', type: 'media', folder: 'branding' },
    { name: 'aboutHero.videoUrl', label: 'About page hero video', type: 'media', accept: 'video', folder: 'branding' },
    { name: 'aboutHero.posterUrl', label: 'About page poster image', type: 'media', folder: 'branding' },
  ] },
  { section: 'Contact details', fields: [
    { name: 'contact.phone', label: 'Phone' }, { name: 'contact.generalEmail', label: 'General email' },
    { name: 'contact.contactEmail', label: 'Contact email' }, { name: 'contact.supportEmail', label: 'Support email' },
    { name: 'contact.address', label: 'Office address', type: 'textarea', rows: 3, help: 'Only add once verified. Zen will also use it.' },
    { name: 'contact.businessHours', label: 'Business hours' },
    { name: 'contact.mapEmbedUrl', label: 'Google Maps embed URL', wide: true },
  ] },
  { section: 'Social media', fields: ['linkedin', 'instagram', 'facebook', 'x', 'youtube', 'github'].map((k) => ({ name: `social.${k}`, label: k === 'x' ? 'X (Twitter)' : k[0].toUpperCase() + k.slice(1), placeholder: 'https://' })) },
  { section: 'SEO', fields: [
    { name: 'seo.defaultTitle', label: 'Default page title', wide: true },
    { name: 'seo.defaultDescription', label: 'Default meta description', type: 'textarea', rows: 2, wide: true },
    { name: 'seo.siteUrl', label: 'Public site URL', help: 'Used for canonical URLs and the sitemap, e.g. https://cenizas.in' },
    { name: 'seo.twitterHandle', label: 'X / Twitter handle' }, { name: 'seo.ogImage', label: 'Default social share image', type: 'media', folder: 'branding' },
  ] },
  { section: 'Appointment booking', fields: [
    { name: 'booking.enabled', label: 'Online booking enabled', type: 'checkbox' },
    { name: 'booking.timezone', label: 'Time zone' },
    { name: 'booking.workingDays', label: 'Working days', type: 'weekdays', wide: true },
    { name: 'booking.slots', label: 'Daily time slots (HH:mm)', type: 'list', rows: 7 },
    { name: 'booking.slotMinutes', label: 'Meeting length (minutes)', type: 'number' },
    { name: 'booking.minNoticeHours', label: 'Minimum notice (hours)', type: 'number' },
    { name: 'booking.maxDaysAhead', label: 'Book up to (days ahead)', type: 'number' },
    { name: 'booking.blockedDates', label: 'Blocked dates (YYYY-MM-DD)', type: 'list', rows: 4, help: 'Holidays and days off' },
  ] },
  { section: 'Zen assistant', fields: [
    { name: 'zen.enabled', label: 'Zen enabled', type: 'checkbox' },
    { name: 'zen.welcomeMessage', label: 'Welcome message', type: 'textarea', rows: 3, wide: true },
    { name: 'zen.suggestedQuestions', label: 'Suggested questions', type: 'list', rows: 6 },
    { name: 'zen.fallbackMessage', label: 'Fallback message (when no answer is found)', type: 'textarea', rows: 3 },
  ] },
  { section: 'Announcement bar', fields: [
    { name: 'announcement.enabled', label: 'Show announcement', type: 'checkbox' },
    { name: 'announcement.link', label: 'Link (optional)' },
    { name: 'announcement.text', label: 'Text', wide: true },
  ] },
];

export function WebsiteSettingsPage() {
  return (
    <SingletonForm
      path="/admin/settings"
      title="Website Settings"
      description="Branding, contact details, social links, SEO, booking availability and Zen settings."
      fields={SETTINGS_FIELDS}
    />
  );
}
