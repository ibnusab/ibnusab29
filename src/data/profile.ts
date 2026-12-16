export interface SocialLink {
  id: 'email' | 'github' | 'instagram' | 'linkedin';
  label: string;
  handle: string;
  href: string;
  external: boolean;
}

export const PROFILE = {
  brand: 'Ibnu Sabrian',
  kicker: 'myportfolio',
  name: 'Ibnu Sabrian',
  headlinePrefix: "Hello, I'm",
  subtitle: 'Information Systems Student & Beginner Developer',
  availability: 'Open to Learning & Simple Web/Mobile Projects',
  heroIntro:
    'An Information Systems student learning to build simple, neat, and functional web, mobile, and desktop applications.',
  aboutTitle: 'Learning to build practical software step by step.',
  aboutLead:
    'I am Ibnu Sabrian, an Information Systems student and beginner programmer practicing website, Flutter mobile app, and desktop application development.',
  aboutParagraphs: [
    'I grow my programming skills by building real study projects, including small business ordering websites, a mobile restaurant app, and simple academic or sales desktop tools.',
    'I enjoy creating clean layouts, organizing MySQL and cloud databases clearly, and making apps that are easy for people to use.',
  ],
  location: 'Indonesia',
  contactHeadline: "LET'S CREATE SOMETHING EXTRAORDINARY.",
  contactSubcopy:
    'Have a project idea, study collaboration, or just want to connect about web and app development? Reach me through the links below.',
  email: 'ibnusab452@gmail.com',
  socials: [
    {
      id: 'email',
      label: 'Email',
      handle: 'ibnusab452@gmail.com',
      href: 'mailto:ibnusab452@gmail.com',
      external: false,
    },
    {
      id: 'github',
      label: 'GitHub',
      handle: 'github.com/ibnusab',
      href: 'https://github.com/ibnusab',
      external: true,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      handle: '@isabriian',
      href: 'https://www.instagram.com/isabriian/',
      external: true,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'in/ibnu-sabrian',
      href: 'https://www.linkedin.com/in/ibnu-sabrian/',
      external: true,
    },
  ] satisfies SocialLink[],
  footerTagline: 'design with patience',
  copyright: '@IbnuSigma',
} as const;
