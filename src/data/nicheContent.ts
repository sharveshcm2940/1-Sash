/**
 * Deeper, niche content for Home, About and Services.
 *
 * DRAFT NOTICE: everything here is general know-how (what an industry
 * usually needs, what a launch-ready site has, what terms mean) or facts
 * about this website itself. It does not claim clients, results, awards or
 * prices. Review before launch, like the rest of siteContent.ts.
 */

/* ------------------------------------------------------------ Home: industries */

export type Industry = {
  key: string
  name: string
  /** the problems businesses in this field usually describe */
  pains: string[]
  /** what we would typically build for them */
  builds: { title: string; text: string }[]
  /** services from services.items */
  services: string[]
  /** related projects from projects.items (by slug) */
  projects: string[]
}

export const industries: { label: string; heading: string[]; intro: string; items: Industry[] } = {
  label: 'Industries',
  heading: ['Built for', 'your trade.'],
  intro: 'Every industry has its own paperwork, habits and customers. Pick yours to see the problems we usually hear and what we would build for them.',
  items: [
    {
      key: 'legal',
      name: 'Legal',
      pains: ['Matters tracked across spreadsheets and diaries', 'Hearing dates that depend on one person remembering', 'Case documents scattered across email and WhatsApp'],
      builds: [
        { title: 'Client and matter CRM', text: 'Every client, matter, contact and note in one searchable place.' },
        { title: 'Hearing calendar', text: 'Dates per matter, with reminders to the right people before each one.' },
        { title: 'Document vault', text: 'Files stored against each case, with access limited by role.' },
        { title: 'Firm website', text: 'Practice areas, team profiles and an enquiry form that reaches the right partner.' },
      ],
      services: ['custom-software-development', 'web-development', 'ui-ux-design'],
      projects: ['law-crm', 'dmk-legal-wing'],
    },
    {
      key: 'fashion',
      name: 'Fashion & retail',
      pains: ['The whole catalogue lives on Instagram', 'Fittings and appointments booked through DMs', 'A new collection launches with no place of its own'],
      builds: [
        { title: 'Collection lookbooks', text: 'Pieces shown large, by collection, with fabric and fit details.' },
        { title: 'Appointment booking', text: 'Customers pick a slot for a fitting or consultation without a phone call.' },
        { title: 'Launch pages', text: 'A cinematic page for a drop, ready for the day you announce it.' },
        { title: 'Enquire on any piece', text: 'One tap sends the exact product to you on WhatsApp or email.' },
      ],
      services: ['web-development', 'digital-identity', 'ui-ux-design'],
      projects: ['raaga-boutique', 'melanist'],
    },
    {
      key: 'food',
      name: 'Food & drink',
      pains: ['The menu is a PDF or a photo', 'Every online order goes through a commission app', 'No list of your own regular customers'],
      builds: [
        { title: 'Live menu', text: 'Items, prices and availability your staff can change in seconds.' },
        { title: 'Direct ordering', text: 'Orders and pick-up slots on your own site, not only an aggregator’s.' },
        { title: 'Brand site', text: 'A place that feels like the shop: colour, photography, personality.' },
        { title: 'Locations and hours', text: 'Correct opening times and directions, also shown in search results.' },
      ],
      services: ['web-development', 'digital-identity', 'mobile-app-development'],
      projects: ['pulp-smoothies'],
    },
    {
      key: 'culture',
      name: 'Culture & travel',
      pains: ['Visitors cannot find timings, rules or directions', 'Festivals and events announced only by word of mouth', 'The story of the place is hard to tell in a brochure'],
      builds: [
        { title: 'Story-led website', text: 'A scroll-driven experience that shows the place before people arrive.' },
        { title: 'Event calendar', text: 'Festivals, rituals and events with dates people can save.' },
        { title: 'Visitor guide', text: 'Timings, dress code, how to get there and what to expect.' },
        { title: 'Multiple languages', text: 'The same pages for visitors from other regions and countries.' },
      ],
      services: ['web-development', 'ui-ux-design', 'digital-identity'],
      projects: ['sash-temple'],
    },
    {
      key: 'construction',
      name: 'Construction & property',
      pains: ['Past projects shown only in printed brochures', 'Leads from calls and site visits never written down', 'Buyers asking for progress photos one by one'],
      builds: [
        { title: 'Project portfolio', text: 'Completed and ongoing projects with plans, photos and specifications.' },
        { title: 'Lead capture per project', text: 'Every enquiry tagged with the project it came from.' },
        { title: 'Progress updates', text: 'A page per project where buyers see the latest site photos.' },
        { title: 'Enquiry tracking', text: 'A simple list of leads, follow-ups and site visits for the sales team.' },
      ],
      services: ['web-development', 'custom-software-development', 'digital-identity'],
      projects: ['rs-builders'],
    },
    {
      key: 'finance',
      name: 'Finance & operations',
      pains: ['Month-end reports put together by hand', 'Approvals chased over email', 'The same data typed into three different tools'],
      builds: [
        { title: 'ERP modules', text: 'Accounts, inventory or payroll connected in one system.' },
        { title: 'Approval workflows', text: 'Requests routed to the right person, with a record of every decision.' },
        { title: 'Dashboards', text: 'Live numbers instead of a report someone builds each month.' },
        { title: 'Role-based access', text: 'Each person sees and changes only what their role needs.' },
      ],
      services: ['custom-software-development', 'cloud-devops', 'ui-ux-design'],
      projects: ['financial-erp'],
    },
  ],
}

/* ------------------------------------------------------------ Home: site check */

export type CheckItem = { id: string; label: string; why: string }
export type CheckGroup = { key: string; name: string; items: CheckItem[] }

export const siteCheck: { label: string; heading: string[]; intro: string; groups: CheckGroup[] } = {
  label: 'Site check',
  heading: ['Is your site', 'launch-ready?'],
  intro: 'Tick what your current website already does. You get an honest picture of the gaps, and you can send that list straight into an enquiry.',
  groups: [
    {
      key: 'speed',
      name: 'Speed',
      items: [
        { id: 'fast-mobile', label: 'Opens in under 3 seconds on a phone', why: 'Most visits are on mobile data. Many people leave a page that is still blank after a few seconds.' },
        { id: 'modern-images', label: 'Images are compressed (WebP or AVIF)', why: 'Photos are usually the heaviest part of a page. Modern formats keep the quality at a fraction of the size.' },
        { id: 'no-jump', label: 'Nothing jumps around while loading', why: 'Google measures layout shift as part of Core Web Vitals, and visitors hate tapping the wrong button.' },
      ],
    },
    {
      key: 'search',
      name: 'Search',
      items: [
        { id: 'titles', label: 'Every page has its own title and description', why: 'These are what search results show. Duplicates make pages compete with each other.' },
        { id: 'share', label: 'Links show a proper preview when shared', why: 'Open Graph tags control the image and text that appear on WhatsApp, LinkedIn and others.' },
        { id: 'console', label: 'Sitemap submitted to Google Search Console', why: 'It tells Google which pages exist, and Search Console tells you when something breaks.' },
        { id: 'local', label: 'Business details marked up for search engines', why: 'Structured data helps search engines show your name, hours and contact details correctly.' },
      ],
    },
    {
      key: 'trust',
      name: 'Trust',
      items: [
        { id: 'https', label: 'HTTPS on every page', why: 'Browsers mark plain HTTP pages as “Not secure”, right next to your name.' },
        { id: 'contact', label: 'Phone or WhatsApp one tap away', why: 'Someone ready to talk should not have to hunt for a number.' },
        { id: 'form', label: 'Enquiry form tested and actually received', why: 'Forms quietly break after hosting or email changes. Many businesses find out months later.' },
        { id: 'privacy', label: 'A privacy notice that matches what the site does', why: 'If you collect names or run analytics, visitors are entitled to know how it is handled.' },
      ],
    },
    {
      key: 'access',
      name: 'Access',
      items: [
        { id: 'contrast', label: 'Text is easy to read on its background', why: 'Low contrast is the most common accessibility problem, and it hurts everyone in sunlight.' },
        { id: 'keyboard', label: 'Usable with a keyboard alone', why: 'Some people cannot use a mouse. It is also a good test of whether the page is built properly.' },
        { id: 'alt', label: 'Images have text descriptions', why: 'Screen readers read them aloud, and search engines use them to understand pictures.' },
      ],
    },
    {
      key: 'control',
      name: 'Control',
      items: [
        { id: 'edit', label: 'You can change text and photos yourself', why: 'Small edits should not wait for a developer or cost a ticket.' },
        { id: 'own', label: 'The domain and hosting are in your name', why: 'If they sit in someone else’s account, moving or renewing them can become a negotiation.' },
        { id: 'backup', label: 'Backups exist and someone has restored one', why: 'A backup nobody has tested is a hope, not a plan.' },
      ],
    },
  ],
}

/* ------------------------------------------------------------ About: questions to ask */

export const agencyQuestions: { label: string; heading: string[]; intro: string; items: { q: string; good: string; flag: string }[] } = {
  label: 'Before you hire anyone',
  heading: ['Questions to ask', 'any agency.'],
  intro: 'Including us. Tap a card to see what a good answer sounds like, and the answer that should worry you.',
  items: [
    { q: 'Who will actually build it?', good: 'Named people you can speak to directly during the project.', flag: '“Our team” with no names, or work passed quietly to someone else.' },
    { q: 'Who owns the code, domain and hosting?', good: 'You do, in accounts set up in your name from day one.', flag: 'Everything sits in the agency’s account “for convenience”.' },
    { q: 'How will I see progress?', good: 'Working versions you can click through at regular points.', flag: 'Only screenshots and status emails until the launch date.' },
    { q: 'What is not included?', good: 'A written list of exclusions alongside the scope.', flag: 'A quote with one line and one total.' },
    { q: 'What happens when I change my mind?', good: 'Changes written down with their effect on time and cost, before work starts.', flag: 'Surprise invoices at the end.' },
    { q: 'Can I edit the content myself?', good: 'A demo of the editing screen before you sign.', flag: 'Every change to text is a paid request.' },
    { q: 'What happens after launch?', good: 'A defined support period, and a clear way to request changes after it.', flag: '“We’ll see when we get there.”' },
    { q: 'How is my customers’ data protected?', good: 'Backups, access rules and updates, explained in plain words.', flag: 'Vague answers, or “the hosting handles that”.' },
  ],
}

/* ------------------------------------------------------------ Services: what should I build */

export type BuildKind = 'website' | 'webapp' | 'mobile' | 'custom'

export const buildKinds: Record<BuildKind, { name: string; what: string; examples: string; services: string[]; projects: string[] }> = {
  website: {
    name: 'A website',
    what: 'Pages that present your business, get found in search and turn visitors into enquiries. You edit the content; visitors do not need to log in.',
    examples: 'Company sites, portfolios, launch pages, menus.',
    services: ['web-development', 'digital-identity'],
    projects: ['raaga-boutique', 'melanist', 'sash-temple'],
  },
  webapp: {
    name: 'A web application',
    what: 'Something people log in to and use in the browser: book, order, track or manage. Works on any device without an app store.',
    examples: 'Customer portals, booking and ordering systems.',
    services: ['web-development', 'ui-ux-design', 'cloud-devops'],
    projects: ['pulp-smoothies', 'law-crm'],
  },
  mobile: {
    name: 'A mobile app',
    what: 'An app installed from the App Store or Google Play, for things a browser does poorly: camera, offline use, notifications, everyday habits.',
    examples: 'Field-staff apps, loyalty apps, on-the-go tools.',
    services: ['mobile-app-development', 'ui-ux-design'],
    projects: [],
  },
  custom: {
    name: 'Custom software',
    what: 'A system for your own team, shaped around how your business already works: records, approvals, reports and the links between them.',
    examples: 'CRMs, ERPs, dashboards, internal tools.',
    services: ['custom-software-development', 'cloud-devops'],
    projects: ['law-crm', 'financial-erp'],
  },
}

export const buildQuiz: { q: string; options: { label: string; score: Partial<Record<BuildKind, number>> }[] }[] = [
  {
    q: 'Who will use it most?',
    options: [
      { label: 'The public, finding out about us', score: { website: 3 } },
      { label: 'Customers with their own account', score: { webapp: 3, mobile: 1 } },
      { label: 'Our own staff', score: { custom: 3 } },
    ],
  },
  {
    q: 'What should it mainly do?',
    options: [
      { label: 'Show what we do and bring enquiries', score: { website: 3 } },
      { label: 'Let people book, order or track something', score: { webapp: 2, mobile: 1 } },
      { label: 'Replace spreadsheets and manual steps', score: { custom: 3, webapp: 1 } },
    ],
  },
  {
    q: 'Does it need phone features?',
    options: [
      { label: 'No, a browser is fine', score: { website: 1, webapp: 1, custom: 1 } },
      { label: 'Yes: camera, offline or notifications', score: { mobile: 4 } },
      { label: 'Not sure yet', score: {} },
    ],
  },
  {
    q: 'How often will the content change?',
    options: [
      { label: 'Now and then', score: { website: 2 } },
      { label: 'Daily, by customers or staff', score: { webapp: 2, custom: 2 } },
      { label: 'Constantly, with numbers and records', score: { custom: 3 } },
    ],
  },
]
