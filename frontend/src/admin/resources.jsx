/** Field + column definitions for every CMS content type. Drives the generic list/edit screens. */
const CASE_CATEGORIES = ['SaaS Products', 'Healthcare', 'Fitness & Wellness', 'Food & Hospitality', 'Business Automation', 'Custom Software'];
const INSIGHT_CATEGORIES = ['Artificial Intelligence', 'Software Development', 'Cloud Computing', 'Automation', 'Business Technology', 'SaaS Innovation'];
const EVENT_CATEGORIES = ['Company Event', 'Workshop', 'Technical Session', 'Team Activity', 'Product Launch', 'Conference', 'Celebration'];
export const TEAM_DOMAINS = ['Leadership', 'AI & Machine Learning', 'Software Development', 'Web & Mobile Apps', 'UI/UX Design', 'Cloud & DevOps', 'Quality Assurance', 'Product Management', 'Sales & Marketing', 'Operations & HR'];
export const GALLERY_CATEGORIES = ['Company Events', 'Team', 'Office Activities', 'Workshops', 'Product Demonstrations', 'Behind the Scenes'];

const publishFields = [
  { name: 'published', label: 'Published', type: 'checkbox', help: 'Visible on the public website' },
  { name: 'featured', label: 'Featured', type: 'checkbox', help: 'Highlight on the homepage' },
  { name: 'order', label: 'Display order', type: 'number', help: 'Lower numbers appear first' },
];
const seoFields = {
  section: 'SEO (optional)',
  fields: [
    { name: 'seo.title', label: 'SEO title', max: 120 },
    { name: 'seo.image', label: 'Social share image', type: 'media' },
    { name: 'seo.description', label: 'Meta description', type: 'textarea', rows: 2, max: 300, wide: true },
  ],
};
const slugField = { name: 'slug', label: 'URL slug', help: 'Leave empty to generate from the name' };

export const RESOURCES = {
  services: {
    title: 'Services', singular: 'Service', publicPath: (r) => `/services/${r.slug}`,
    description: 'Service pages shown on the homepage and the Services section.',
    columns: [{ key: 'title', label: 'Title' }, { key: 'tagline', label: 'Tagline' }],
    defaults: { icon: 'Code2', published: false, offerings: [], problemsSolved: [], features: [], benefits: [], process: [] },
    fields: [
      { section: 'Basics', fields: [
        { name: 'title', label: 'Title', required: true }, slugField,
        { name: 'icon', label: 'Icon', type: 'icon' },
        { name: 'tagline', label: 'Tagline' },
        { name: 'shortDescription', label: 'Short description (cards)', type: 'textarea', rows: 2, max: 400, wide: true },
        { name: 'introduction', label: 'Service introduction', type: 'textarea', wide: true },
        { name: 'image', label: 'Image', type: 'media' },
      ] },
      { section: 'Content', fields: [
        { name: 'offerings', label: 'Services offered', type: 'list' },
        { name: 'problemsSolved', label: 'Problems solved', type: 'list' },
        { name: 'features', label: 'Features', type: 'list' },
        { name: 'benefits', label: 'Business benefits', type: 'list' },
        { name: 'process', label: 'Development process', type: 'pairs', wide: true },
        { name: 'relatedCaseStudies', label: 'Related projects', type: 'refs', resource: 'case-studies', labelKey: 'name', wide: true },
      ] },
      { section: 'Publishing', fields: publishFields },
      seoFields,
    ],
  },
  products: {
    title: 'Products', singular: 'Product', publicPath: (r) => `/products/${r.slug}`,
    description: 'SaaS products, each with its own detail page. Use only official product branding and screenshots.',
    columns: [{ key: 'name', label: 'Name' }, { key: 'category', label: 'Category' }, { key: 'websiteUrl', label: 'Website' }],
    defaults: { accentColor: '#FF6A00', features: [], benefits: [], workflow: [], targetAudience: [], screenshots: [] },
    fields: [
      { section: 'Basics', fields: [
        { name: 'name', label: 'Product name', required: true }, slugField,
        { name: 'category', label: 'Category' }, { name: 'tagline', label: 'Tagline' },
        { name: 'headline', label: 'Headline', wide: true },
        { name: 'description', label: 'Description', type: 'textarea', rows: 6, wide: true, help: 'Separate paragraphs with a blank line' },
        { name: 'websiteUrl', label: 'External website', placeholder: 'https://', help: 'Leave empty if there is no public website' },
        { name: 'ctaLabel', label: 'Button label' },
      ] },
      { section: 'Branding & media', fields: [
        { name: 'logo', label: 'Product logo', type: 'media', folder: 'products' },
        { name: 'heroImage', label: 'Hero / card image', type: 'media', folder: 'products' },
        { name: 'accentColor', label: 'Accent colour', type: 'color' },
        { name: 'screenshots', label: 'Screenshots', type: 'mediaList', folder: 'products', wide: true },
      ] },
      { section: 'Product story', fields: [
        { name: 'problemStatement', label: 'Problem statement', type: 'textarea' },
        { name: 'solutionOverview', label: 'Solution overview', type: 'textarea' },
        { name: 'features', label: 'Features', type: 'list' },
        { name: 'additionalCapabilities', label: 'Additional capabilities', type: 'list' },
        { name: 'benefits', label: 'Benefits', type: 'list' },
        { name: 'targetAudience', label: 'Target audience', type: 'list' },
        { name: 'workflow', label: 'Workflow steps', type: 'pairs', wide: true },
      ] },
      { section: 'Publishing', fields: publishFields },
      seoFields,
    ],
  },
  'case-studies': {
    title: 'Case Studies', singular: 'Case study', publicPath: (r) => `/case-studies/${r.slug}`,
    description: 'Project portfolio. Only list technology stacks and results that have been verified.',
    columns: [{ key: 'name', label: 'Project' }, { key: 'title', label: 'Title', className: 'max-w-sm truncate' }, { key: 'businessCategory', label: 'Category' }],
    filters: [{ name: 'categories', label: 'Category', options: CASE_CATEGORIES }],
    defaults: { categories: [], capabilities: [], techStack: [], gallery: [] },
    fields: [
      { section: 'Basics', fields: [
        { name: 'name', label: 'Project / client name', required: true }, slugField,
        { name: 'title', label: 'Case study title', required: true, wide: true },
        { name: 'businessCategory', label: 'Business category' },
        { name: 'websiteUrl', label: 'Website', placeholder: 'https://' },
        { name: 'categories', label: 'Portfolio filters', type: 'multiselect', options: CASE_CATEGORIES, wide: true },
        { name: 'summary', label: 'Summary', type: 'textarea', rows: 3, max: 600, wide: true },
        { name: 'description', label: 'Detailed description', type: 'textarea', rows: 6, wide: true },
      ] },
      { section: 'Details', fields: [
        { name: 'capabilities', label: 'Features / capabilities', type: 'list' },
        { name: 'techStack', label: 'Technology stack (verified only)', type: 'list', help: 'Leave empty unless confirmed by the delivery team' },
        { name: 'coverImage', label: 'Cover image', type: 'media', folder: 'case-studies' },
        { name: 'product', label: 'Related product', type: 'ref', resource: 'products', labelKey: 'name' },
        { name: 'gallery', label: 'Project images', type: 'mediaList', folder: 'case-studies', wide: true },
      ] },
      { section: 'Publishing', fields: publishFields },
      seoFields,
    ],
  },
  clients: {
    title: 'Clients', singular: 'Client',
    description: 'Client logos only appear publicly when both "Assets approved" and "Published" are on.',
    columns: [{ key: 'name', label: 'Name' }, { key: 'industry', label: 'Industry' }, { key: 'assetsApproved', label: 'Approved', render: (r) => (r.assetsApproved ? 'Yes' : 'No') }],
    fields: [
      { name: 'name', label: 'Name', required: true }, { name: 'industry', label: 'Industry' },
      { name: 'logo', label: 'Logo', type: 'media', folder: 'clients' }, { name: 'websiteUrl', label: 'Website' },
      { name: 'description', label: 'Description', type: 'textarea', wide: true },
      { name: 'assetsApproved', label: 'Assets approved by client', type: 'checkbox', help: 'Confirm the client approved their logo and description' },
      { name: 'published', label: 'Published', type: 'checkbox' }, { name: 'order', label: 'Display order', type: 'number' },
    ],
  },
  team: {
    title: 'Team & Employees', singular: 'Team member',
    description: 'Founder and employees shown on the About page, grouped by domain. Only add real people, with their consent.',
    columns: [
      { key: 'name', label: 'Name', render: (r) => <><p className="font-medium">{r.name}</p><p className="text-xs text-muted">{r.designation}</p></> },
      { key: 'domain', label: 'Domain', render: (r) => r.domain || '—' },
      { key: 'isFounder', label: 'Founder', render: (r) => (r.isFounder ? 'Yes' : '') },
    ],
    filters: [{ name: 'domain', label: 'Domain', options: TEAM_DOMAINS }],
    defaults: { skills: [], published: true },
    fields: [
      { section: 'Profile', fields: [
        { name: 'name', label: 'Full name', required: true }, { name: 'designation', label: 'Designation / role', required: true },
        { name: 'domain', label: 'Domain', suggestions: TEAM_DOMAINS, help: 'Area of expertise. Pick one or type your own. Used for the filter on the About page.' },
        { name: 'skills', label: 'Key skills', type: 'list', help: 'Short tags, e.g. React, Python' },
        { name: 'photo', label: 'Photo', type: 'media', folder: 'team', help: 'Upload a transparent PNG cut-out (head and shoulders, background removed). It stands in front of animated orange waves on the About page. Initials are shown if empty.' },
        { name: 'linkedinUrl', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/in/…' },
        { name: 'bio', label: 'Short bio', type: 'textarea', rows: 4, wide: true },
      ] },
      { section: 'Founder', fields: [
        { name: 'isFounder', label: 'Founder', type: 'checkbox', help: 'Shown in the founder section on About instead of the team grid' },
        { name: 'leadershipMessage', label: 'Vision / leadership message (founder)', type: 'textarea', wide: true },
      ] },
      { section: 'Publishing', fields: [
        { name: 'published', label: 'Published', type: 'checkbox', help: 'Visible on the About page' }, { name: 'order', label: 'Display order', type: 'number', help: 'Lower numbers appear first' },
      ] },
    ],
  },
  insights: {
    title: 'Insights / Blogs', singular: 'Article', publicPath: (r) => `/insights/${r.slug}`,
    description: 'Articles. Attribute authors only to real team members who wrote or approved the article.',
    columns: [{ key: 'title', label: 'Title', className: 'max-w-md truncate' }, { key: 'category', label: 'Category' }],
    filters: [{ name: 'category', label: 'Category', options: INSIGHT_CATEGORIES }],
    defaults: { category: INSIGHT_CATEGORIES[0], authorName: 'CENIZAS Team', tags: [] },
    fields: [
      { section: 'Article', fields: [
        { name: 'title', label: 'Title', required: true, wide: true }, slugField,
        { name: 'category', label: 'Category', type: 'select', options: INSIGHT_CATEGORIES, required: true },
        { name: 'excerpt', label: 'Short description', type: 'textarea', rows: 2, max: 400, wide: true },
        { name: 'featuredImage', label: 'Featured image', type: 'media', folder: 'insights' },
        { name: 'tags', label: 'Tags', type: 'list', rows: 3 },
        { name: 'content', label: 'Article content', type: 'markdown', wide: true },
      ] },
      { section: 'Author', fields: [
        { name: 'author', label: 'Author (team member)', type: 'ref', resource: 'team', labelKey: 'name', placeholder: '— Use author name below —' },
        { name: 'authorName', label: 'Author name', help: 'Used when no team member is selected, e.g. "CENIZAS Team"' },
        { name: 'publishedAt', label: 'Published date', type: 'date' },
      ] },
      { section: 'Publishing', fields: publishFields },
      seoFields,
    ],
  },
  events: {
    title: 'Events', singular: 'Event', publicPath: (r) => `/events/${r.slug}`,
    description: 'Company events, workshops, launches and celebrations.',
    columns: [{ key: 'title', label: 'Title' }, { key: 'category', label: 'Category' }, { key: 'date', label: 'Date', render: (r) => new Date(r.date).toLocaleDateString('en-IN') }],
    filters: [{ name: 'category', label: 'Category', options: EVENT_CATEGORIES }],
    defaults: { category: EVENT_CATEGORIES[0], images: [], videos: [] },
    fields: [
      { section: 'Event', fields: [
        { name: 'title', label: 'Title', required: true, wide: true }, slugField,
        { name: 'category', label: 'Category', type: 'select', options: EVENT_CATEGORIES, required: true },
        { name: 'date', label: 'Date', type: 'date', required: true }, { name: 'endDate', label: 'End date', type: 'date' },
        { name: 'location', label: 'Location' },
        { name: 'summary', label: 'Summary', type: 'textarea', rows: 2, max: 400, wide: true },
        { name: 'description', label: 'Description', type: 'markdown', rows: 8, wide: true },
      ] },
      { section: 'Media', fields: [
        { name: 'coverImage', label: 'Cover image', type: 'media', folder: 'events' },
        { name: 'images', label: 'Event images', type: 'mediaList', folder: 'events', wide: true },
        { name: 'videos', label: 'Event videos', type: 'mediaList', accept: 'video', folder: 'events', wide: true },
      ] },
      { section: 'Publishing', fields: publishFields },
      seoFields,
    ],
  },
  gallery: {
    title: 'Gallery', singular: 'Gallery item',
    description: 'Photos and videos for the gallery. Use "Bulk upload" to add many at once.',
    columns: [
      { key: 'thumb', label: '', render: (r) => (r.type === 'video' ? <video src={r.url} muted className="h-12 w-16 rounded-lg object-cover" /> : <img src={r.thumbnail || r.url} alt="" className="h-12 w-16 rounded-lg object-cover" />) },
      { key: 'title', label: 'Title' }, { key: 'category', label: 'Category' }, { key: 'type', label: 'Type' },
    ],
    filters: [{ name: 'category', label: 'Category', options: GALLERY_CATEGORIES }, { name: 'type', label: 'Type', options: ['image', 'video'] }],
    defaults: { category: GALLERY_CATEGORIES[0], type: 'image', published: true },
    fields: [
      { name: 'title', label: 'Title', required: true }, { name: 'category', label: 'Category', type: 'select', options: GALLERY_CATEGORIES, required: true },
      { name: 'type', label: 'Type', type: 'select', options: ['image', 'video'], required: true },
      { name: 'event', label: 'Event', type: 'ref', resource: 'events' },
      { name: 'url', label: 'Image / video', type: 'media', accept: 'any', required: true, folder: 'gallery' },
      { name: 'thumbnail', label: 'Video thumbnail (optional)', type: 'media', folder: 'gallery' },
      { name: 'caption', label: 'Caption', type: 'textarea', rows: 2, wide: true },
      { name: 'published', label: 'Published', type: 'checkbox' }, { name: 'featured', label: 'Featured', type: 'checkbox' },
      { name: 'order', label: 'Display order', type: 'number' },
    ],
  },
  careers: {
    title: 'Careers', singular: 'Job opening', publicPath: (r) => `/careers/${r.slug}`,
    description: 'Job openings. Openings close automatically after the application deadline.',
    columns: [{ key: 'title', label: 'Title' }, { key: 'department', label: 'Department' }, { key: 'employmentType', label: 'Type' }, { key: 'deadline', label: 'Deadline', render: (r) => (r.deadline ? new Date(r.deadline).toLocaleDateString('en-IN') : '—') }],
    filters: [{ name: 'employmentType', label: 'Type', options: ['Full-time', 'Part-time', 'Contract', 'Internship'] }],
    defaults: { employmentType: 'Full-time', responsibilities: [], skills: [] },
    fields: [
      { name: 'title', label: 'Job title', required: true }, slugField,
      { name: 'department', label: 'Department', required: true },
      { name: 'employmentType', label: 'Employment type', type: 'select', options: ['Full-time', 'Part-time', 'Contract', 'Internship'], required: true },
      { name: 'location', label: 'Location', required: true }, { name: 'experience', label: 'Experience required' },
      { name: 'deadline', label: 'Application deadline', type: 'date' },
      { name: 'description', label: 'Job description', type: 'textarea', rows: 6, wide: true },
      { name: 'responsibilities', label: 'Responsibilities', type: 'list' }, { name: 'skills', label: 'Required skills', type: 'list' },
      { name: 'published', label: 'Published', type: 'checkbox' }, { name: 'order', label: 'Display order', type: 'number' },
    ],
  },
  knowledge: {
    title: 'Zen Knowledge Base', singular: 'Knowledge entry',
    description: 'Approved facts Zen may use. Only published entries are ever shared with the AI. Never add private information.',
    columns: [{ key: 'title', label: 'Title' }, { key: 'category', label: 'Category' }, { key: 'priority', label: 'Priority' }],
    defaults: { category: 'General', priority: 0, keywords: [], published: true },
    fields: [
      { name: 'title', label: 'Title', required: true }, { name: 'category', label: 'Category' },
      { name: 'question', label: 'Example question', wide: true, help: 'How a visitor might ask about this' },
      { name: 'content', label: 'Approved answer / facts', type: 'textarea', rows: 7, required: true, wide: true, max: 6000, help: 'Markdown links like [Contact](/contact) are supported' },
      { name: 'keywords', label: 'Keywords', type: 'list', rows: 4, help: 'One per line — helps Zen find this entry' },
      { name: 'priority', label: 'Priority', type: 'number', help: 'Higher wins when entries tie' },
      { name: 'published', label: 'Published', type: 'checkbox', help: 'Unpublished entries are never used by Zen' },
    ],
  },
};
