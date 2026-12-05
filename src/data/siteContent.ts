/**
 * All editable site copy lives here.
 *
 * DRAFT NOTICE: OneSash has not yet confirmed its service list, location or
 * contact details. Copy describing services and process is written to be
 * accurate for a typical engagement but must be reviewed by the company
 * before launch. Fields with `verified: false` are excluded from structured
 * data, llms.txt and other machine-readable output until confirmed.
 * Nothing here claims clients, awards, certifications or results.
 */

export const brand = {
  name: 'OneSash',
  tagline: 'One Vision. One Force. One Identity.',
  logo: '/assets/branding/onesash-logo.webp',
  logoNav: '/assets/branding/onesash-logo-nav.webp',
}

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about/' },
  { label: 'Services', href: '/services/' },
  { label: 'Projects', href: '/projects/' },
  { label: 'Contact', href: '/contact/' },
]

export const footerNav = [...nav, { label: 'FAQ', href: '/faq/' }, { label: 'Insights', href: '/blog/' }, { label: 'Privacy', href: '/privacy/' }]

export const hero = {
  headline: 'IDEAS, ALIVE.',
  subheading: "YOU'VE ENTERED THE WORLD OF ONESASH.",
  tagline: brand.tagline,
  summary: 'Websites, apps and custom software for businesses that want one accountable team.',
  cta: { label: 'START A PROJECT', href: '/contact/#enquiry' },
}

export const about = {
  label: 'Who we are',
  heading: ['ONE VISION.', 'INFINITE POSSIBILITIES.'],
  statement:
    'OneSash is a technology company. We build digital products and help businesses move forward with them.',
  body: [
    'Strategy, design and engineering sit in one team at OneSash. The people who shape the idea are the people who ship it, so nothing gets lost between a presentation and a production release.',
    'We prefer a few well-made things over many rushed ones, and we stay involved after launch.',
  ],
  image: {
    src: '/assets/robot/robot-visor.webp',
    alt: 'Close-up of the OneSash robot’s visor and amber eyes',
    caption: 'The OneSash robot. Same character, every screen.',
  },
  // About page (/about/)
  page: {
    intro:
      'OneSash designs and builds digital products — websites, web applications, mobile apps and custom software — for businesses that want one accountable team from first idea to long-term support.',
    whatWeDo: [
      'We plan, design, build and maintain software. A typical engagement starts with understanding the business problem, moves through interface design and engineering, and continues with hosting, monitoring and improvements after launch.',
      'Because strategy, design and development are handled by the same team, decisions made early on are carried through to the finished product instead of being reinterpreted at each hand-off.',
    ],
    principles: [
      { title: 'One team', text: 'Planning, design and engineering in one place, with one point of contact.' },
      { title: 'Plain communication', text: 'Honest estimates, visible progress and clear explanations of trade-offs.' },
      { title: 'Built to last', text: 'Maintainable code, documentation and tooling your team can work with.' },
      { title: 'Purposeful technology', text: 'Tools chosen for what they do for users and budgets, not novelty.' },
    ],
  },
}

export type Service = {
  slug: string
  title: string
  scope: string
  text: string
  /** /services/ page content */
  summary: string
  includes: string[]
  goodFor: string
}

export const services: { label: string; heading: string[]; intro: string; items: Service[] } = {
  label: 'What we do',
  heading: ['WE TURN IDEAS', 'INTO REALITY.'],
  intro: 'Six disciplines, one team. Most projects use several of them at once.',
  // DRAFT — confirm which services OneSash offers before launch.
  items: [
    {
      slug: 'web-development',
      title: 'Web development',
      scope: 'Sites, web apps',
      text: 'Websites and web applications that load fast, read well and are easy for your team to maintain.',
      summary:
        'Business websites and browser-based applications built with modern frameworks, designed to load quickly, rank well in search and stay easy to update.',
      includes: ['Marketing and company websites', 'Web applications and customer portals', 'Content management integration', 'Technical SEO, accessibility and performance work'],
      goodFor: 'Businesses launching a new site, replacing an outdated one, or moving a manual process online.',
    },
    {
      slug: 'mobile-app-development',
      title: 'Mobile apps',
      scope: 'iOS, Android',
      text: 'Apps for iOS and Android, designed around how people actually hold and use their phones.',
      summary:
        'iOS and Android apps, usually built cross-platform from one codebase, covering design, development, app store release and updates.',
      includes: ['Cross-platform or native app development', 'App interface and interaction design', 'Back-end and API integration', 'App Store and Google Play release'],
      goodFor: 'Products where customers or staff need the service in their pocket, offline access or device features.',
    },
    {
      slug: 'ui-ux-design',
      title: 'Product & interface design',
      scope: 'Research, UI, prototypes',
      text: 'User flows, interfaces and prototypes, tested with real users before a line of production code.',
      summary:
        'User research, information architecture, interface design and clickable prototypes that let you test an idea before paying to build it.',
      includes: ['User flows and wireframes', 'Interface (UI) design systems', 'Interactive prototypes', 'Usability testing with real users'],
      goodFor: 'Teams validating a new product idea or fixing a product that people find hard to use.',
    },
    {
      slug: 'custom-software-development',
      title: 'Custom software',
      scope: 'Platforms, internal tools',
      text: 'Internal tools, dashboards and platforms shaped around the way your business already works.',
      summary:
        'Software built for one business’s processes — internal tools, dashboards, booking or ordering systems and integrations between existing tools.',
      includes: ['Internal tools and admin systems', 'Dashboards and reporting', 'Workflow automation', 'Integrations between existing software'],
      goodFor: 'Businesses whose work no longer fits spreadsheets or off-the-shelf software.',
    },
    {
      slug: 'cloud-devops',
      title: 'Cloud & delivery',
      scope: 'Infrastructure, CI/CD',
      text: 'Infrastructure, deployment pipelines and monitoring, so releases are routine rather than risky.',
      summary:
        'Hosting, deployment pipelines, monitoring and backups set up so software can be released safely and kept running reliably.',
      includes: ['Cloud hosting setup and migration', 'Automated testing and deployment (CI/CD)', 'Monitoring, logging and alerts', 'Backups and security updates'],
      goodFor: 'Teams whose releases are manual and stressful, or whose hosting has grown without a plan.',
    },
    {
      slug: 'digital-identity',
      title: 'Digital identity',
      scope: 'Brand systems, web presence',
      text: 'Brand systems carried consistently across your website, product and everything in between.',
      summary:
        'Turning a brand into a consistent digital system — colours, type, components and guidelines applied across website, product and social channels.',
      includes: ['Digital brand guidelines', 'Design systems and component libraries', 'Website and social templates', 'Brand consistency across products'],
      goodFor: 'Companies whose brand looks different on every screen or that are preparing a launch.',
    },
  ],
}

export type Project = {
  name: string
  description: string
  tech: string[]
  category?: string
  year?: string
  image?: string // e.g. '/assets/projects/my-project.webp'
  href?: string
  placeholder?: boolean
  /** slugs from services.items, for internal links */
  services?: string[]
  /** anchor on /projects/ */
  slug?: string
  /** which line drawing represents it until screenshots are added */
  drawing?: string
  /** kind of solution, explained in the project deck (see solutions) */
  solution?: SolutionKey
  /** screenshots of the live site (captured with scripts/capture-project-shots.mjs) */
  shots?: ProjectShots
  /** who it is for, in a word or two */
  industry?: string
  /** what kind of product it is */
  platform?: 'Website' | 'Web application' | 'Software'
  /** features visible on the live site, pinned to a point on a screenshot */
  features?: ProjectFeature[]
}

/**
 * A feature visible in the screenshots. view: 0 / 1 = desktop views,
 * 'm' = mobile; x / y = position of the marker in % of that screenshot.
 */
export type ProjectFeature = { title: string; text: string; view: 0 | 1 | 'm'; x: number; y: number }

export type ProjectShots = { desktop: string[]; mobile: string; thumb: string }
const shotSet = (slug: string): ProjectShots => ({
  desktop: [`/assets/projects/${slug}/desktop-1.webp`, `/assets/projects/${slug}/desktop-2.webp`],
  mobile: `/assets/projects/${slug}/mobile.webp`,
  thumb: `/assets/projects/${slug}/desktop-1-sm.webp`,
})

export type SolutionKey = 'crm' | 'erp' | 'cms' | 'portfolio' | 'brand'

/** Plain-language explanations of each kind of solution — general definitions, not project claims. */
export const solutions: Record<SolutionKey, { name: string; short: string; what: string; usefulFor: string[]; tellUs: string[] }> = {
  crm: {
    name: 'CRM',
    short: 'customer relationship management system',
    what: 'A CRM keeps every client, conversation and follow-up in one place, so nothing slips through the cracks and anyone on the team can pick up where someone else left off.',
    usefulFor: ['Law firms and consultancies', 'Service businesses with repeat clients', 'Sales teams tracking leads'],
    tellUs: ['Who your clients are and how you track them today', 'The follow-ups and reminders you need', 'Any documents or cases attached to each client'],
  },
  erp: {
    name: 'ERP',
    short: 'enterprise resource planning system',
    what: 'An ERP connects finance, records and day-to-day operations in one system, instead of separate spreadsheets that never quite agree with each other.',
    usefulFor: ['Finance and accounts teams', 'Growing businesses with many records', 'Companies replacing spreadsheets'],
    tellUs: ['Which records and reports you keep today', 'Who needs access, and to what', 'The tools it must connect to (accounting, billing)'],
  },
  cms: {
    name: 'Website with CMS',
    short: 'website with a content management system',
    what: 'A content management system lets your own team publish and update pages, news and documents — without waiting for a developer every time.',
    usefulFor: ['Organisations that publish news or updates', 'Teams that change content often', 'Groups with several editors'],
    tellUs: ['What you publish, and how often', 'Who will edit the site', 'Any pages or content that already exist'],
  },
  portfolio: {
    name: 'Portfolio website',
    short: 'portfolio website',
    what: 'A portfolio website presents your work, products and story. It is often the first place customers check before they call or visit.',
    usefulFor: ['Boutiques and retailers', 'Builders and contractors', 'Studios and independent professionals'],
    tellUs: ['The work or products you want to show', 'Photos and text you already have', 'How customers should contact you'],
  },
  brand: {
    name: 'Brand website',
    short: 'brand website',
    what: 'A brand website turns a product or business into an experience: strong visuals, motion and storytelling that make people remember it, with clear paths to order, book or get in touch.',
    usefulFor: ['Product launches and fashion drops', 'Cafés, food and drink brands', 'Experiences, venues and destinations'],
    tellUs: ['The product or story you want to show', 'The feeling the site should give', 'What visitors should do next (order, book, contact)'],
  },
}

export const projects: { label: string; heading: string[]; intro: string; items: Project[] } = {
  label: 'Our work',
  heading: ['BUILT TO MAKE', 'AN IMPACT.'],
  intro: 'Selected work by OneSash — from legal CRM and finance software to websites with content management. Browse screenshots of the live sites below; full case studies are being prepared.',
  // Supplied by OneSash. Descriptions only state what each project is; href is
  // the live site. Add screenshots (image), technology (tech) and year when ready.
  items: [
    {
      slug: 'law-crm',
      industry: 'Legal',
      platform: 'Web application',
      features: [
        { title: "Role-based sign-in", text: "Separate access for senior partner, associate and client, each seeing what their role needs.", view: 0, x: 76, y: 37 },
        { title: "Built for Indian legal practice", text: "Madras High Court cause lists, Limitation Act 1963 warnings, Aadhaar eSign and DPDP Act 2023 compliance.", view: 0, x: 22, y: 61 },
        { title: "Practice management", text: "Clients, matters and cause lists, case filings and stages, calendar and tasks, and a document vault with e-sign.", view: 1, x: 11, y: 33 },
        { title: "The firm at a glance", text: "Active matters, pending dues, upcoming hearings and limitation alerts on one dashboard.", view: 1, x: 63, y: 38 },
        { title: "Finance and compliance", text: "GST invoicing and retainers, legal research and precedents, and statutory limitation tracking.", view: 1, x: 12, y: 55 },
        { title: "Quick actions", text: "Conflict-of-interest search, precedent research and GST invoice creation in one click.", view: 1, x: 80, y: 64 },
      ],
      solution: 'crm',
      name: 'LAW CRM',
      category: 'Custom software · CRM',
      description: 'A customer relationship management system built for legal work — keeping clients, cases and follow-ups in one place.',
      tech: [],
      services: ['custom-software-development', 'ui-ux-design'],
      drawing: 'custom-software-development',
      href: 'https://law-crown-crm.netlify.app',
      shots: shotSet('law-crm'),
    },
    {
      slug: 'dmk-legal-wing',
      industry: 'Legal',
      platform: 'Website',
      solution: 'cms',
      name: 'DMK Legal Wing',
      category: 'Website with CMS',
      description: 'A website for DMK Legal Wing with a content management system, so the team can publish and update content themselves.',
      tech: [],
      services: ['web-development'],
      drawing: 'web-development',
    },
    {
      slug: 'raaga-boutique',
      industry: 'Fashion & couture',
      platform: 'Website',
      features: [
        { title: "Editorial first impression", text: "“Heritage, re-imagined”: sarees, lehengas and bespoke couture from a Chennai atelier, presented like a magazine.", view: 0, x: 22, y: 58 },
        { title: "Clear navigation", text: "Collections, appointments, reviews and contact, always one click away.", view: 0, x: 45, y: 5 },
        { title: "Book a visit", text: "Appointment booking from every page, not buried in a contact form.", view: 0, x: 88, y: 5 },
        { title: "Collections as chapters", text: "Sarees, kurtis and lehengas, each presented as its own chapter.", view: 1, x: 52, y: 46 },
        { title: "Made for phones", text: "Shop and booking buttons sit right under the thumb on mobile.", view: 'm', x: 30, y: 78 },
      ],
      solution: 'portfolio',
      name: 'Raaga Boutique',
      category: 'Portfolio website',
      description: 'A portfolio website presenting Raaga Boutique and its work online.',
      tech: [],
      services: ['web-development', 'digital-identity'],
      drawing: 'digital-identity',
      href: 'https://raaga-boutique-phi.vercel.app',
      shots: shotSet('raaga-boutique'),
    },
    {
      slug: 'melanist',
      industry: 'Fashion',
      platform: 'Website',
      features: [
        { title: "Film-style opening", text: "The drop opens like a short film, led by a black leopard staring into the camera.", view: 0, x: 50, y: 30 },
        { title: "Sound the visitor controls", text: "An ambient soundtrack (“Wake him”) that the visitor switches on or off.", view: 0, x: 7, y: 86 },
        { title: "Shopping bag", text: "A bag in the header follows the visitor through the story.", view: 0, x: 93, y: 4 },
        { title: "Size and add to bag", text: "XS to XL, quantity, and a limit of three per size, right beside the product.", view: 1, x: 72, y: 56 },
        { title: "Product details", text: "Edition size, leather, fit, closure, lining and trims in one tidy grid.", view: 1, x: 77, y: 76 },
        { title: "Product gallery", text: "Six views of the jacket with thumbnails and arrows.", view: 1, x: 25, y: 93 },
      ],
      solution: 'brand',
      name: 'Melanist',
      category: 'Brand website · Fashion launch',
      description: 'A cinematic launch site for MELANIST Drop 01, the Rosette Bomber, told like a short film with sound, scroll storytelling and a shopping bag.',
      tech: [],
      services: ['web-development', 'ui-ux-design'],
      drawing: 'ui-ux-design',
      href: 'https://mealnist.vercel.app',
      shots: shotSet('melanist'),
    },
    {
      slug: 'pulp-smoothies',
      industry: 'Food & drink',
      platform: 'Website',
      features: [
        { title: "Running ticker", text: "“Blended to order, real fruit, no added sugar, fresh every day” runs across the top.", view: 0, x: 50, y: 3 },
        { title: "Illustrated flavours", text: "Each smoothie is drawn with its own fruit, colour and character.", view: 0, x: 50, y: 62 },
        { title: "Price and ingredients", text: "Price, size (16 oz · 473 ml) and ingredient tags beside each flavour.", view: 0, x: 77, y: 73 },
        { title: "Flavour switcher", text: "Arrows and colour dots move through the five flavours.", view: 0, x: 13, y: 93 },
        { title: "Add to cart", text: "Order straight from the hero, with a cart in the header.", view: 0, x: 79, y: 93 },
        { title: "Full menu", text: "Menu cards with price, description and ingredients for every smoothie.", view: 1, x: 50, y: 45 },
      ],
      solution: 'brand',
      name: 'PULP',
      category: 'Brand website · Online ordering',
      description: 'A website for PULP, a premium smoothie bar, with its flavours, an order menu and a cart for ordering online.',
      tech: [],
      services: ['web-development', 'ui-ux-design'],
      drawing: 'web-development',
      href: 'https://smoothie-pulp.vercel.app',
      shots: shotSet('pulp-smoothies'),
    },
    {
      slug: 'sash-temple',
      industry: 'Culture & travel',
      platform: 'Website',
      features: [
        { title: "Told in chapters", text: "The journey unfolds chapter by chapter, starting at the hidden gate.", view: 0, x: 16, y: 23 },
        { title: "A night in Kyoto", text: "A temple gate at night beneath a vermilion moon sets the scene.", view: 0, x: 50, y: 44 },
        { title: "Japanese lettering", text: "Vertical Japanese text runs alongside the English story.", view: 0, x: 94, y: 20 },
        { title: "Four paths", text: "Thresholds, still gardens, sacred craft and night rituals: four ways into the story.", view: 0, x: 17, y: 93 },
        { title: "The story in numbers", text: "Five chapters, ninety-two minutes, and the hall raised in 1611, set as large figures.", view: 1, x: 55, y: 47 },
      ],
      solution: 'brand',
      name: 'Sash Temple',
      category: 'Experience website',
      description: 'An immersive, scroll-driven journey through the hidden temples, gardens and rituals of Kyoto.',
      tech: [],
      services: ['web-development', 'ui-ux-design'],
      drawing: 'ui-ux-design',
      href: 'https://sash-temple-mqd7.vercel.app',
      shots: shotSet('sash-temple'),
    },
    {
      slug: 'rs-builders',
      industry: 'Construction',
      platform: 'Website',
      solution: 'portfolio',
      name: 'RS Builders',
      category: 'Portfolio website',
      description: 'A portfolio website presenting RS Builders and its projects.',
      tech: [],
      services: ['web-development'],
      drawing: 'web-development',
    },
    {
      slug: 'financial-erp',
      industry: 'Finance',
      platform: 'Software',
      solution: 'erp',
      name: 'Financial ERP',
      category: 'Custom software · ERP',
      description: 'Enterprise resource planning software for financial operations — replacing manual records with one connected system.',
      tech: [],
      services: ['custom-software-development'],
      drawing: 'custom-software-development',
    },
  ],
}

export const why = {
  label: 'Why OneSash',
  intro: 'What working with one accountable team changes, compared with the usual way software gets built.',
  heading: ['ONE FORCE.', 'ONE DIRECTION.'],
  values: [
    { title: 'One team, start to finish', instead: 'Separate suppliers for design, build and hosting', oneSash: 'One team plans, builds and supports it', text: 'The people who plan your project are the people who build it. No hand-offs between agencies, no lost context.' },
    { title: 'Decisions you can follow', instead: 'News only at milestones, surprises at the end', oneSash: 'Working software at every demo', text: 'You see the work as it happens, with honest estimates and plain explanations of every trade-off.' },
    { title: 'Built to be maintained', instead: 'Code only the original developer understands', oneSash: 'Documented code your team can own', text: 'Clean code, documentation and sensible tooling, so the product stays healthy long after launch.' },
    { title: 'Technology that earns its place', instead: 'Tools chosen because they are new', oneSash: 'Tools chosen for your users and budget', text: 'We choose tools for what they do for your users and your budget, not for how new they are.' },
  ],
}

/** How an engagement runs — shown on home, /about/, /services/ and /contact/. DRAFT: confirm. */
export const process = [
  {
    title: 'Conversation',
    text: 'You describe the goal, the audience and any constraints. We ask questions and tell you honestly whether we are the right fit.',
    youGet: 'A straight answer on fit, a suggested approach and clear next steps.',
    yourPart: 'Share what you want to build, who it is for and any deadline.',
  },
  {
    title: 'Scope and estimate',
    text: 'We agree what will be built first, how long it should take and what it will cost, in writing.',
    youGet: 'A written scope, timeline and cost for the first release.',
    yourPart: 'Review it, question anything unclear and agree the scope.',
  },
  {
    title: 'Design and build',
    text: 'Work happens in short cycles with regular demos, so you see progress and can change direction early.',
    youGet: 'Working software shown at every demo, not just at the end.',
    yourPart: 'Join the demos, give feedback and make decisions early.',
  },
  {
    title: 'Launch and support',
    text: 'We release, monitor and keep improving the product, or hand it over to your team with documentation.',
    youGet: 'A live product, documentation and a support or hand-over plan.',
    yourPart: 'Choose ongoing support with us or ownership in-house.',
  },
]

/** "Who we work with" — helps visitors recognise themselves. DRAFT: confirm. */
export const audiences = {
  label: 'Who we work with',
  heading: ['WHERE ARE', 'YOU STARTING?'],
  intro: 'Projects look different depending on where a business is. Choose the closest description.',
  items: [
    {
      key: 'founders',
      tab: 'Founders with a new idea',
      situation: 'You have an idea for a product and need to know what to build first, how long it will take and what it should cost.',
      helps: ['ui-ux-design', 'web-development', 'mobile-app-development'],
      firstStep: 'A clickable prototype tested with real users before committing to full development.',
    },
    {
      key: 'growing',
      tab: 'Growing businesses',
      situation: 'Your website no longer reflects the business, or manual work in spreadsheets and email is slowing the team down.',
      helps: ['web-development', 'custom-software-development', 'digital-identity'],
      firstStep: 'Fix the most painful process or page first, then build on it in small releases.',
    },
    {
      key: 'teams',
      tab: 'Established teams',
      situation: 'You already have products and people, and need extra capacity or a specialist partner for a clearly defined piece of work.',
      helps: ['custom-software-development', 'cloud-devops', 'ui-ux-design'],
      firstStep: 'A scoped project alongside your team, documented so your people can own it afterwards.',
    },
  ],
}

/** What every engagement includes — shown with the projects. DRAFT: confirm these are OneSash policy. */
export const commitments = [
  { title: 'Regular demos', text: 'You see working software throughout, not only at launch.' },
  { title: 'Written scope', text: 'What is included, the timeline and the cost are agreed in writing first.' },
  { title: 'Documentation', text: 'Clear notes on how the product works and how to run it.' },
  { title: 'Access and ownership', text: 'Access to the code, hosting and accounts, so you are never locked in.' },
]

type Field = { value: string; verified: boolean }

export const contact = {
  label: "Let's connect",
  heading: ['READY TO BUILD', 'SOMETHING', 'EXTRAORDINARY?'],
  text: "Every great idea starts with a conversation. Tell us what you want to build — we will tell you honestly how we would approach it.",
  cta: { label: 'START A PROJECT' },
  // PLACEHOLDER — replace with real details and set verified: true.
  // Unverified values are never linked, shown as contact options or put in
  // structured data, so a placeholder can never reach a visitor as a channel.
  email: { value: 'onesash.contact@gmail.com', verified: true } as Field,
  /** Indian mobile numbers (+91 assumed from the 10-digit format). */
  phones: [
    { value: '+91 89034 67843', verified: true },
    { value: '+91 99803 99557', verified: true },
  ] as Field[],
  /** Official WhatsApp Business number, international format, e.g. "+91 98xxxxxxxx". */
  whatsapp: { value: '+91 89034 67843', verified: true } as Field,
  location: { value: 'City, Country', verified: false } as Field,
  // Set href to the real profile URL. Only verified profiles go into sameAs.
  socials: [
    { label: 'Instagram', handle: '@_onesash', href: 'https://www.instagram.com/_onesash/', verified: true },
    { label: 'LinkedIn', handle: '', href: '#', verified: false },
    { label: 'X', handle: '', href: '#', verified: false },
    { label: 'GitHub', handle: '', href: '#', verified: false },
  ],
}

/**
 * Project enquiry form (/contact/#enquiry). Frontend-only: the form prepares
 * a message that the visitor sends themselves via WhatsApp or their email app.
 */
export const enquiry = {
  heading: ['Tell us about', 'your project.'],
  intro:
    'Answer a few questions and we will prepare your message. You choose how to send it — WhatsApp or your own email app — and you can read it before it goes.',
  emailSubject: 'New Project Enquiry — OneSash',
  // Service options come from services.items, plus this catch-all.
  otherService: 'Not sure yet / something else',
  // CONFIRM WITH ONESASH — indicative ranges only, not a price list.
  budgets: ['Not sure yet', 'Under ₹1 lakh', '₹1–5 lakh', '₹5–15 lakh', '₹15 lakh or more'],
  timelines: ['Immediately', 'Within 2–4 weeks', 'Within 1–3 months', 'More than 3 months', 'Just exploring'],
  privacy:
    'This form does not store or send anything. Your details go only into the message you choose to send, through WhatsApp or your email app. Read our privacy notice.',
}

export const isChannel = (f: Field) => f.verified && f.value.trim() !== ''

/* ---------------------------------------------------------- inner pages */

/** /about/ — the tagline as three working principles. DRAFT: confirm with OneSash. */
export const manifesto = [
  {
    word: 'VISION',
    title: 'Agree the destination first.',
    text: 'Before anything is designed or built, we agree what success looks like for your business and your users — and we write it down.',
    inPractice: ['A short written brief everyone signs off', 'Clear priorities for the first release', 'Decisions recorded, not remembered'],
  },
  {
    word: 'FORCE',
    title: 'One team does the work.',
    text: 'Strategy, design and engineering sit together, so momentum is not lost in hand-offs between separate suppliers.',
    inPractice: ['One point of contact from start to finish', 'Designers and developers in the same conversations', 'Working software shown at regular demos'],
  },
  {
    word: 'IDENTITY',
    title: 'Everything works as one.',
    text: 'Your product, website and brand should feel like the same company wherever people meet it — today and after the next ten releases.',
    inPractice: ['A shared design system', 'Consistent language and visuals', 'Documentation that keeps it consistent'],
  },
]

/** /services/ — what visitors are trying to achieve, mapped to services. DRAFT. */
export const serviceGoals = [
  { key: 'launch', label: 'Launch a new product', services: ['ui-ux-design', 'web-development', 'mobile-app-development', 'cloud-devops'], note: 'Design and test first, build the first release, then put it on reliable infrastructure.' },
  { key: 'automate', label: 'Replace manual work', services: ['ui-ux-design', 'custom-software-development', 'cloud-devops'], note: 'Map the process, build the tool around it, and keep it running without fuss.' },
  { key: 'refresh', label: 'Refresh how you look online', services: ['digital-identity', 'ui-ux-design', 'web-development'], note: 'Set the identity system, design the experience, then rebuild the site on it.' },
  { key: 'reliable', label: 'Make releases reliable', services: ['cloud-devops', 'custom-software-development'], note: 'Automate testing and deployment, then fix the parts of the product that make releases risky.' },
]

/** /projects/ — what every published case study will contain. */
export const caseStudyAnatomy = [
  { title: 'Context', text: 'Who the client is, their market and where they started.' },
  { title: 'Challenge', text: 'The problem in their words, and what it was costing them.' },
  { title: 'Approach', text: 'What we chose to build first, and why.' },
  { title: 'What we built', text: 'The screens, features and integrations that were delivered.' },
  { title: 'Technology', text: 'The stack used, and why it suited this project.' },
  { title: 'Outcome', text: 'Measured results, published only with the client’s permission.' },
]

/** Founders — supplied by OneSash (verified). Message condensed from the founders' own text. */
export const founders = {
  people: [
    { name: 'Sharvesh CM', role: 'Co-founder', linkedin: 'https://www.linkedin.com/in/c-m-sharvesh-847066332/' },
    { name: 'Sarveshvaran A', role: 'Co-founder', linkedin: 'https://www.linkedin.com/in/sarvesh-arun-8b1904337/' },
  ],
  heading: ['A message from', 'our founders.'],
  lead: ['Built to simplify business.', 'Driven to make it better.'],
  body: [
    'OneSash was started by two engineering students with one simple question: why should businesses spend valuable time on work that technology can handle?',
    'Too many hours go into paperwork, records, customer tracking and repetitive daily tasks. We build practical software that automates that routine — so owners can spend their time on growth, customers and profitability.',
    'As student founders, we know meaningful work takes curiosity and consistency. We work closely with every business, understand its challenges, and build technology that creates measurable value.',
  ],
  quote: 'We aren’t building software just to keep up with technology. We’re building it to make everyday business better.',
  signOff: 'Sharvesh CM & Sarveshvaran A',
  signOffRole: 'Founders, OneSash',
}

/** Home "before / after" — the problems named in the founders' message. */
export const beforeAfter = [
  { before: 'Paper files and registers', after: 'Searchable digital records', how: 'Records kept securely online, found in seconds, with control over who sees what.' },
  { before: 'Spreadsheets passed around by email', after: 'One shared, always-current system', how: 'Everyone works from the same live data — no more versions to reconcile.' },
  { before: 'Customer details scattered everywhere', after: 'One view of every customer', how: 'Each customer’s history, notes, documents and follow-ups on one screen.' },
  { before: 'Repetitive daily tasks done by hand', after: 'Routine work automated', how: 'Reminders, reports and approvals that run on their own, on schedule.' },
]
