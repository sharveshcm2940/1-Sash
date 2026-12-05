/**
 * Questions and answers shown on /faq/ (all) and the homepage (featured).
 * Answers must stay consistent with siteContent.ts. DRAFT: review with OneSash.
 * `links` render as related internal links under the answer.
 */
export type Faq = {
  q: string
  a: string
  group: 'Company' | 'Services' | 'Working together'
  featured?: boolean
  links?: { label: string; href: string }[]
}

export const faqs: Faq[] = [
  {
    group: 'Company',
    featured: true,
    q: 'What does OneSash do?',
    a: 'OneSash is a technology company that designs and builds digital products: websites, web applications, mobile apps and custom software. Strategy, design and engineering are handled by one team, from the first conversation through launch and ongoing support.',
    links: [{ label: 'About OneSash', href: '/about/' }],
  },
  {
    group: 'Company',
    q: 'Who founded OneSash?',
    a: 'OneSash was founded by Sharvesh CM and Sarveshvaran A, two engineering students who set out to help businesses replace time-consuming manual work — paperwork, record keeping and repetitive daily tasks — with practical software.',
    links: [{ label: 'A message from our founders', href: '/about/' }],
  },
  {
    group: 'Services',
    featured: true,
    q: 'What services does OneSash provide?',
    a: 'Web development, mobile app development, product and interface (UI/UX) design, custom software development, cloud and delivery (hosting, CI/CD and monitoring), and digital identity work such as design systems. Most projects combine several of these.',
    links: [{ label: 'All services', href: '/services/' }],
  },
  {
    group: 'Services',
    featured: true,
    q: 'Who can benefit from working with OneSash?',
    a: 'Businesses that need a new website or application, want to replace a manual process with software, or have a product that has become hard to use or maintain — and prefer one accountable team over coordinating several suppliers.',
  },
  {
    group: 'Working together',
    featured: true,
    q: 'How does OneSash approach a project?',
    a: 'In four stages: a conversation to understand the goal; a written scope and estimate; design and development in short cycles with regular demos; and launch followed by monitoring, improvements or a documented hand-over.',
    links: [{ label: 'How we work', href: '/about/#process' }],
  },
  {
    group: 'Services',
    q: 'What technologies does OneSash work with?',
    a: 'Technology is chosen per project based on users, budget and the team that will maintain it. Typical choices include modern JavaScript and TypeScript frameworks for the web, cross-platform frameworks for mobile, and managed cloud hosting. Ask about a specific stack and we will tell you plainly whether it suits your project.',
  },
  {
    group: 'Services',
    q: 'What is the difference between a website and a web application?',
    a: 'A website mainly presents information — pages people read. A web application lets people do things — sign in, book, order, manage data — and usually needs accounts, a database and business logic. Many projects are a mix: a public website with an application behind a login.',
    links: [{ label: 'Web development', href: '/services/#web-development' }],
  },
  {
    group: 'Services',
    q: 'What is custom software development?',
    a: 'Custom software is built for one organisation’s processes rather than bought off the shelf. It makes sense when existing tools force workarounds, when several systems need to be connected, or when the process itself is what sets the business apart.',
    links: [{ label: 'Custom software', href: '/services/#custom-software-development' }],
  },
  {
    group: 'Working together',
    featured: true,
    q: 'How do I start a project with OneSash?',
    a: 'Fill in the project enquiry on the contact page — it takes about two minutes. The form prepares your message and you send it through WhatsApp or your own email app, so you can read it first. We then arrange a conversation and, if it is a good fit, send a written scope and estimate.',
    links: [{ label: 'Project enquiry', href: '/contact/#enquiry' }],
  },
  {
    group: 'Working together',
    q: 'Does OneSash support products after launch?',
    a: 'Yes. Support can include hosting, monitoring, security updates and new features, or a hand-over to your own team with documentation if you prefer to run it in-house.',
  },
]
