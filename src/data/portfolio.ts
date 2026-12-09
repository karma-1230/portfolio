export type Project = {
  id: string
  type: string
  title: string
  description: string
  technologies: string[]
  status: string
  linkLabel: string
  href: string
  githubHref: string
  imageUrl: string
  screen: string
}

export type SkillGroup = {
  label: string
  skills: string
}

export type Interest = {
  label: string
  title: string
  description: string
}

export type PortfolioContent = {
  name: string
  tagline: string
  roleLine: string
  heroTitle: string
  heroDescription: string
  heroPhotoUrl: string
  aboutText: string
  aboutPhotoUrl: string
  contactEmail: string
  projects: Project[]
  skillGroups: SkillGroup[]
  interests: Interest[]
}

export const DEFAULT_CONTENT: PortfolioContent = {
  name: 'KARMA',
  tagline: 'Easy for you to say.',
  roleLine: 'FULL-STACK DEVELOPER / WEB · MOBILE · GAMES',
  heroTitle: 'KARMA',
  heroDescription: 'I build across web, mobile and games.',
  heroPhotoUrl: '',
  aboutText:
    'I enjoy logical and analytical challenges, and an IQ assessment I took gave me a score of 137. More importantly, I like using that curiosity to get to the root of a problem and explain ideas clearly. I’m also naturally approachable; people often feel comfortable sharing things with me, and I try to meet that trust with patience, care, and respect.',
  aboutPhotoUrl: '',
  contactEmail: '',
  projects: [
    {
      id: 'notiflowgency',
      type: 'WEB / DJANGO',
      title: 'Notiflowgency',
      description:
        'Marketing agencies set a topic; the platform finds SEO keywords, creates a blog post, and publishes it.',
      technologies: ['Django', 'Python', 'SEO'],
      status: 'GITHUB SOURCE',
      linkLabel: 'VIEW SOURCE',
      href: '',
      githubHref: 'https://github.com/AliKazmiii/notiflowgency-main',
      imageUrl: '',
      screen: 'signal',
    },
    {
      id: 'timeless',
      type: 'WEB / E-COMMERCE',
      title: 'Timeless',
      description:
        'A complete storefront with JWT authentication, Stripe checkout, and an admin dashboard to manage the product catalogue.',
      technologies: ['React', 'MERN', 'JWT', 'Stripe'],
      status: 'LIVE WEBSITE',
      linkLabel: 'PLAY LIVE',
      href: 'https://timeless.vercel.app',
      githubHref: '',
      imageUrl: '',
      screen: 'timeless',
    },
    {
      id: 'clinic',
      type: 'MOBILE / HEALTHCARE',
      title: 'Clinic Management App',
      description:
        'A clinic companion for patient bookings and PDF reports, with focused views and tools for doctors and administrators.',
      technologies: ['Flutter', 'Dart', 'PDF'],
      status: 'APK LINK TO ADD',
      linkLabel: 'DOWNLOAD APK',
      href: '',
      githubHref: '',
      imageUrl: '',
      screen: 'clinic',
    },
    {
      id: 'remembo',
      type: 'MOBILE / PRODUCTIVITY',
      title: 'Remembo',
      description:
        'A reminder app that behaves like an alarm: one-off, recurring, date-based and countdown reminders with your own sounds or voice notes.',
      technologies: ['Flutter', 'Notifications', 'Audio'],
      status: 'APK LINK TO ADD',
      linkLabel: 'DOWNLOAD APK',
      href: '',
      githubHref: '',
      imageUrl: '',
      screen: 'remembo',
    },
    {
      id: 'in-your-head',
      type: 'GAME / UNITY',
      title: 'In Your Head',
      description:
        'Explore a house filled with phobia-inspired hallucinations and solve puzzles to escape. There are no ghosts or entities—the horror comes from perception and fear.',
      technologies: ['Unity', 'C#', 'Puzzle design'],
      status: 'IN DEVELOPMENT',
      linkLabel: 'VIEW PROJECT',
      href: '',
      githubHref: '',
      imageUrl: '',
      screen: 'hush',
    },
  ],
  skillGroups: [
    { label: 'FRONTEND', skills: 'React · JavaScript' },
    { label: 'BACKEND', skills: 'MERN · Django · Python' },
    { label: 'MOBILE', skills: 'Flutter · Dart' },
    { label: 'GAME DEV', skills: 'Unity · C#' },
    { label: 'FOUNDATIONS', skills: 'C · C++ · Java' },
  ],
  interests: [
    {
      label: 'PSYCHOLOGY',
      title: 'Psychology & behaviour',
      description:
        'I’m fascinated by how people think, what shapes a decision, and why the same situation can lead to different reactions. I read psychology research and real experiments to explore topics like perception, motivation, memory, and social behaviour. I also refer to the DSM-5 to understand how diagnostic categories are described; this is personal study, not clinical training or a qualification.',
    },
    {
      label: 'PHILOSOPHY',
      title: 'Philosophy',
      description:
        'I enjoy exploring different answers to the question of how to live well. Ideas about meaning, responsibility, freedom, and contentment offer different ways to examine the choices people make and the values behind them. I like comparing those perspectives and considering what a more thoughtful, grounded life might look like in practice.',
    },
    {
      label: 'NEUROLOGY',
      title: 'Neurology',
      description:
        'I’m interested in how the brain and nervous system shape our experience of the world. Perception, memory, emotion, and attention are especially compelling because they connect the biology of the brain to the way thoughts and behaviour feel from the inside. This interest often overlaps with my curiosity about psychology and how people interpret what they experience.',
    },
    {
      label: 'HOBBIES',
      title: 'Chess & logic puzzles',
      description:
        'Learning is a hobby in itself, and I enjoy logic puzzles for the patient process of testing clues, spotting patterns, and finding a solution that holds together. Chess gives that process a moving target: read the position, anticipate possible responses, and adjust when the board changes. Both keep me curious and comfortable thinking a few steps ahead.',
    },
  ],
}
