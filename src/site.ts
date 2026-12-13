// Everything that changes without touching page code lives here.
// Empty strings are placeholders: the site shows a marked placeholder until they are filled in.

export const site = {
  name: 'Chase Dovey',
  url: 'https://chasedovey.com',
  email: 'mail@chasedovey.com',

  // DRAFT copy: topic-neutral line first, current focus second.
  tagline: 'I work out how new technology actually works, build with it, and teach what I learn.',
  focus: 'Right now that means AI agents and the harnesses that run them.',
  description:
    'Chase Dovey: researcher, engineer and teacher. Writing, research, courses and projects.',

  // PLACEHOLDER: paste the Substack embed URL, e.g. https://chasedovey.substack.com/embed
  substackEmbedUrl: '',
  newsletterPitch: 'One email when I publish something new. No filler.',

  // PLACEHOLDER links: confirm each URL once the account is set up.
  social: [
    { label: 'GitHub', href: 'https://github.com/chasedovey' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/chasedovey' },
    { label: 'X', href: 'https://x.com/chasedovey' },
    { label: 'YouTube', href: 'https://www.youtube.com/@chasedovey' },
    { label: 'Substack', href: 'https://chasedovey.substack.com' },
  ],

  // What I run. Each stands on its own site; this is the index.
  orgs: [
    {
      name: 'AverageJoesLab',
      role: 'Research',
      blurb: 'An open research lab where anyone can contribute.',
      href: 'https://averagejoeslab.com',
    },
    {
      name: "O'Dovey",
      role: 'Services',
      blurb: 'Consulting, training and implementation for organizations.',
      href: 'https://odovey.com',
    },
  ],
};

export const nav = [
  { label: 'Writing', href: '/writing/' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
];
