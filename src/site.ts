// All site content lives here. Pages only lay it out.
// An entry with `todo` renders as a visible placeholder until it is filled in.
// An entry with no `href` renders as plain text.

export const site = {
  name: 'Chase Dovey',
  url: 'https://chasedovey.com',
  email: 'mail@chasedovey.com',
  location: 'Houston, Texas',
  description: 'Chase Dovey researches, builds and teaches. Research, writing, courses, software and ventures.',

  // DRAFT: one topic-neutral line.
  intro: 'I take new technology apart, build with it, and teach what I learn.',

  // Only claims a visitor can check. Course count is on the Pluralsight author page.
  proof: [
    'Nine Azure certification courses on Pluralsight',
    'Founder of AverageJoesLab, O’Dovey and HarnessGateway',
    'Forward deployed AI architect at HiddenLayer',
  ],

  // PLACEHOLDER: headshot at public/chase-dovey.jpg, then set this to '/chase-dovey.jpg'.
  headshot: '',

  // PLACEHOLDER: e.g. https://chasedovey.substack.com/embed
  substackEmbedUrl: '',
  subscribePitch: 'One email when I publish something new.',

  // PLACEHOLDER: path to the résumé PDF in public/, e.g. '/chase-dovey-resume.pdf'
  resume: '',
};

export const links = [
  { label: 'GitHub', href: 'https://github.com/chasedovey' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/chasedovey' },
  { label: 'X', href: '', todo: 'confirm handle' },
  { label: 'YouTube', href: '', todo: 'confirm channel' },
  { label: 'Substack', href: '', todo: 'confirm URL' },
  { label: 'Hugging Face', href: '', todo: 'add profile URL' },
  { label: 'Google Scholar', href: '', todo: 'add profile URL' },
];

export const currently = [
  {
    name: 'Harness engineering',
    text: 'A framework for the functional primitives every agent is built from.',
  },
  {
    name: 'HarnessGateway',
    text: 'Run any CLI agent harness through one API, with every run sandboxed.',
    href: 'https://github.com/HarnessGateway/harnessgateway',
  },
  {
    name: 'cAIge',
    text: 'A free, vendor-agnostic certification for AI guardrail engineers.',
    href: 'https://caige.org',
  },
  {
    name: 'HiddenLayer',
    text: 'Forward deployed AI architect.',
  },
];

export const research = [
  { meta: 'Soon', name: 'First preprint', todo: 'add title, PDF and code links when it is out' },
];

export const teaching = [
  {
    meta: '2026',
    name: 'Building Agents',
    text: 'An open, hands-on course in harness engineering.',
    href: 'https://github.com/averagejoeslab/building-agents',
  },
  {
    meta: '2026',
    name: 'cAIge training',
    text: 'Seven domains and seven labs on keeping AI systems safe in production.',
    href: 'https://caige.org',
  },
  {
    meta: '2023',
    name: 'Chasing Cloud Careers',
    text: 'Free self-taught learning paths, from fundamentals to production infrastructure.',
    href: 'https://chasingcloudcareers.com',
  },
  {
    meta: '2019–24',
    name: 'Azure certification courses',
    text: 'Nine courses for Linux Academy, A Cloud Guru and Pluralsight.',
    href: 'https://www.pluralsight.com/authors/chase-dovey',
  },
  { meta: 'Soon', name: 'Book', todo: 'add the open book and publisher edition' },
  { meta: 'Soon', name: 'Talks', todo: 'add venue, year and video link' },
];

// DRAFT selection: confirm which projects earn a place.
export const software = [
  {
    meta: '2026',
    name: 'HarnessGateway',
    text: 'Open-source gateway for running agent harnesses behind one API.',
    href: 'https://github.com/HarnessGateway/harnessgateway',
  },
  {
    meta: '2026',
    name: 'TinyClaw',
    text: 'An AI agent platform in TypeScript.',
    href: 'https://github.com/chasedovey/tinyclaw',
  },
  {
    meta: '2026',
    name: 'nanollama',
    text: 'An LLM inference engine in Python, built to teach.',
    href: 'https://github.com/chasedovey/nanollama',
  },
];

export const organizations = [
  {
    meta: 'Research',
    name: 'AverageJoesLab',
    text: 'An open lab where anyone can contribute to research.',
    href: 'https://averagejoeslab.com',
  },
  {
    meta: 'Services',
    name: 'O’Dovey',
    text: 'Consulting, training and implementation for organizations.',
    href: 'https://odovey.com',
  },
  {
    meta: 'Venture',
    name: 'HarnessGateway',
    text: 'Infrastructure for running agent harnesses in production.',
    href: 'https://github.com/HarnessGateway',
  },
];

// Employer, title and years only. Source: public résumé.
// Microsoft has no title until it is confirmed (the résumé says "Senior Context Developer").
export const timeline = [
  { meta: '2025–', name: 'HiddenLayer', text: 'Forward deployed AI architect.' },
  { meta: '2025–', name: 'AverageJoesLab and O’Dovey', text: 'Founder.' },
  { meta: '2024–25', name: 'Microsoft' },
  { meta: '2021–24', name: 'CBTS', text: 'Principal cloud architect.' },
  { meta: '2019–24', name: 'Linux Academy, A Cloud Guru, Pluralsight', text: 'Training architect. Wrote nine Azure courses.' },
  { meta: '2018–19', name: 'Endurance International Group', text: 'Systems administrator.' },
];

// DRAFT: third person, for publishers, organisers and press.
export const bio = {
  short:
    'Chase Dovey is a researcher, engineer and teacher based in Houston, Texas. He founded AverageJoesLab, an open research lab, and O’Dovey, a professional services firm, and is a forward deployed AI architect at HiddenLayer.',
  long: [
    'Chase Dovey is a researcher, engineer and teacher based in Houston, Texas. He takes new technology apart, builds with it, and teaches what he learns in the open.',
    'He is the founder of AverageJoesLab, an open research lab, and O’Dovey, a professional services firm. He created cAIge, a free certification for AI guardrail engineers, and HarnessGateway, infrastructure for running AI agents. He is a forward deployed AI architect at HiddenLayer.',
    'Before that he worked in cloud architecture and education, including roles at Microsoft and CBTS, and wrote nine Azure certification courses for Linux Academy, A Cloud Guru and Pluralsight.',
  ],
};

export const nav = [
  { label: 'Work', href: '/#work' },
  { label: 'Writing', href: '/writing/' },
  { label: 'About', href: '/#background' },
  { label: 'Subscribe', href: '/#subscribe' },
];
