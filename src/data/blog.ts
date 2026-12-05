/**
 * Blog / Insights.
 *
 * Posts are structured content (no HTML strings) so they render with the
 * site's own typography and produce clean Article structured data.
 *
 * EDITORIAL RULE: only posts with status 'published' are routed, linked,
 * prerendered and listed in the sitemap. Drafts are visible in `npm run dev`
 * at their URL for review, never in production builds. A person at OneSash
 * must review a draft before switching it to 'published'.
 */

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }

export type Post = {
  slug: string
  status: 'draft' | 'published'
  title: string
  /** optional shorter <title> (aim for under 60 characters) */
  seoTitle?: string
  description: string
  category: 'Web Development' | 'Software Development' | 'Business Automation' | 'Digital Innovation' | 'Project Insights' | 'Development Guides'
  author: string // a real person once confirmed; falls back to the organisation
  datePublished: string // YYYY-MM-DD, set when publishing
  dateModified?: string
  readingMinutes: number
  related: { label: string; href: string }[]
  body: Block[]
}

export const posts: Post[] = [
  {
    slug: 'website-vs-web-application',
    status: 'draft',
    title: 'Website or web application: what is the difference, and which do you need?',
    seoTitle: 'Website vs Web Application: Which Do You Need? | OneSash',
    description:
      'How websites and web applications differ in purpose, build effort and running costs, plus five questions that tell you which one your project needs.',
    category: 'Development Guides',
    author: 'OneSash',
    datePublished: '',
    readingMinutes: 6,
    related: [
      { label: 'Web development at OneSash', href: '/services/#web-development' },
      { label: 'Custom software', href: '/services/#custom-software-development' },
    ],
    body: [
      { type: 'p', text: 'The short answer: a website mainly presents information, while a web application lets people get something done. The line between them is blurry, and many projects are both. Knowing which side your idea sits on changes the budget, the timeline and the team you need.' },
      { type: 'h2', text: 'What counts as a website' },
      { type: 'p', text: 'A website is a set of pages people read: a company homepage, service descriptions, articles, a contact page. Most visitors arrive, read, and leave or get in touch. Content changes occasionally and is usually edited through a content management system.' },
      { type: 'p', text: 'Because the pages are the same for everyone, websites can often be generated ahead of time and served from a content delivery network. That makes them fast, inexpensive to host and well suited to search engines.' },
      { type: 'h2', text: 'What counts as a web application' },
      { type: 'p', text: 'A web application runs in the browser but behaves like software. People sign in, enter data, book appointments, place orders, manage records or collaborate. What each person sees depends on who they are and what they have done.' },
      { type: 'p', text: 'That behaviour needs more moving parts: user accounts and permissions, a database, business rules, integrations with payment or email providers, and careful handling of security and personal data.' },
      { type: 'h2', text: 'The practical differences' },
      {
        type: 'table',
        head: ['', 'Website', 'Web application'],
        rows: [
          ['Main purpose', 'Inform and persuade', 'Let users complete tasks'],
          ['Content', 'Mostly the same for every visitor', 'Personal to each user'],
          ['Typical parts', 'Pages, CMS, forms', 'Accounts, database, business logic, integrations'],
          ['Testing effort', 'Layout, content, performance', 'All of that, plus logic, permissions and data integrity'],
          ['Running costs', 'Usually low and predictable', 'Grow with users, data and support needs'],
          ['Search visibility', 'Central to the job', 'Usually only for public pages'],
        ],
      },
      { type: 'h2', text: 'Questions that tell you which you need' },
      {
        type: 'ol',
        items: [
          'Do visitors need to sign in? If yes, you are building an application, at least in part.',
          'Does each person need to see different information? Personal data points to an application.',
          'Will people create, change or delete records? That needs a database and business rules.',
          'Is the main goal to be found and to explain what you offer? That is a website.',
          'Will the tool replace a spreadsheet or manual process inside your business? That is usually custom software delivered as a web application.',
        ],
      },
      { type: 'h2', text: 'When it is both' },
      { type: 'p', text: 'Many businesses need a public website that explains the service and wins search traffic, plus an application behind a login for customers or staff. Treating them as two connected parts usually works better than forcing one tool to do both jobs: the website stays fast and easy to edit, and the application can change without affecting it.' },
      { type: 'h2', text: 'What to prepare before talking to a developer' },
      {
        type: 'ul',
        items: [
          'Who will use it, and what they need to accomplish.',
          'The process it replaces today, including the awkward parts.',
          'Any systems it must connect to, such as payments, accounting or email.',
          'What success looks like six months after launch.',
        ],
      },
      { type: 'p', text: 'With those answers, a development team can tell you which parts are a website, which are an application, and what a sensible first release looks like.' },
    ],
  },
  {
    slug: 'what-is-custom-software-development',
    status: 'draft',
    title: 'What is custom software development, and when is it worth it?',
    seoTitle: 'What Is Custom Software Development? | OneSash',
    description:
      'What custom software is, how it compares with off-the-shelf tools, the signs a business has outgrown them, and how to reduce the risk of a custom build.',
    category: 'Software Development',
    author: 'OneSash',
    datePublished: '',
    readingMinutes: 7,
    related: [
      { label: 'Custom software at OneSash', href: '/services/#custom-software-development' },
      { label: 'How OneSash approaches a project', href: '/about/#process' },
    ],
    body: [
      { type: 'p', text: 'Custom software is software designed and built for one organisation’s way of working, rather than bought as a product that thousands of businesses share. It can be an internal tool, a customer portal, a reporting dashboard or the glue that connects systems you already use.' },
      { type: 'h2', text: 'Off-the-shelf versus custom' },
      { type: 'p', text: 'Off-the-shelf software is quick to start and the cost is shared across many customers. The trade-off is that you adapt your process to the product. Custom software reverses that: it fits your process, but you pay for building and maintaining it.' },
      {
        type: 'table',
        head: ['', 'Off-the-shelf', 'Custom'],
        rows: [
          ['Time to start', 'Days', 'Weeks to months'],
          ['Upfront cost', 'Low', 'Higher'],
          ['Fit with your process', 'You adapt to it', 'It adapts to you'],
          ['Ownership', 'Vendor controls the roadmap', 'You control the roadmap'],
          ['Ongoing cost', 'Subscription per user', 'Hosting and maintenance'],
        ],
      },
      { type: 'h2', text: 'Signs you have outgrown off-the-shelf tools' },
      {
        type: 'ul',
        items: [
          'Staff copy the same data between several tools by hand.',
          'Important work lives in spreadsheets that only one person understands.',
          'You pay for many tools but still rely on workarounds.',
          'The way you work is part of what makes the business different, and generic tools flatten it.',
          'Per-user subscription costs grow faster than the value they deliver.',
        ],
      },
      { type: 'h2', text: 'When custom software is not the answer' },
      { type: 'p', text: 'If a well-known product already does what you need, buying it is usually cheaper and faster. Custom work makes most sense for the part of your process that is specific to you, while standard functions such as accounting or email stay on proven products and are connected through integrations.' },
      { type: 'h2', text: 'How to reduce the risk of a custom build' },
      {
        type: 'ol',
        items: [
          'Start with the problem, not a feature list: describe the process and where it breaks.',
          'Ship a small first version that solves one painful part, then grow it.',
          'See working software regularly rather than waiting for a big reveal.',
          'Insist on documentation and access to the code, hosting and accounts, so you are never locked in.',
          'Plan for maintenance from the start; software needs updates after launch.',
        ],
      },
      { type: 'h2', text: 'What a typical engagement looks like' },
      { type: 'p', text: 'A sensible custom project moves from conversation to a written scope, then into short design and build cycles with demos, followed by launch and ongoing support. The details vary, but visible progress and a clear owner for decisions matter more than any particular methodology.' },
    ],
  },
]

export const publishedPosts = () => posts.filter((p) => p.status === 'published')
