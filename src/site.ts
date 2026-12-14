// All site content lives here. Pages only lay it out.
// An entry with `todo` renders as a visible placeholder until it is filled in.
// An entry with no `href` renders as plain text.

export const site = {
  name: 'Chase Dovey',
  url: 'https://chasedovey.com',
  email: 'mail@chasedovey.com',
  description: 'Chase Dovey: researcher, engineer and teacher. His work, written, spoken and built.',

  // DRAFT label and bio. Only claims a visitor can check.
  label: 'Researcher, engineer, teacher',
  bio: [
    'I take new technology apart, build with it, and teach what I learn.',
    'I run an open research lab and a professional services firm, and I have written nine Azure certification courses. I live in Houston, Texas.',
  ],

  // PLACEHOLDER: headshot at public/chase-dovey.jpg, then set this to '/chase-dovey.jpg'.
  headshot: '',

  substack: 'https://cdovey.substack.com',
  subscribePitch: 'One email when I publish something new.',

  // PLACEHOLDER: path to the résumé PDF in public/, e.g. '/chase-dovey-resume.pdf'
  resume: '',
};

export const links = [
  { label: 'GitHub', href: 'https://github.com/chasedovey' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/chasedovey' },
  { label: 'Substack', href: 'https://cdovey.substack.com' },
  { label: 'X', href: '', todo: 'confirm handle' },
  { label: 'YouTube', href: '', todo: 'confirm channel' },
  { label: 'Hugging Face', href: '', todo: 'add profile URL' },
  { label: 'Google Scholar', href: '', todo: 'add profile URL' },
];

// ABOUT

export const runs = [
  { meta: 'Research', name: 'AverageJoesLab', href: 'https://averagejoeslab.com' },
  { meta: 'Services', name: 'O’Dovey', href: 'https://odovey.com' },
  { meta: 'Venture', name: 'HarnessGateway', href: 'https://github.com/HarnessGateway' },
];

// Years, employer and title only. Source: public résumé.
// Microsoft has no title until it is confirmed (the résumé says "Senior Context Developer").
export const career = [
  { meta: '2025–', name: 'HiddenLayer', text: 'Forward deployed AI architect' },
  { meta: '2024–25', name: 'Microsoft' },
  { meta: '2021–24', name: 'CBTS', text: 'Principal cloud architect' },
  { meta: '2019–24', name: 'Linux Academy, A Cloud Guru, Pluralsight', text: 'Training architect' },
  { meta: '2018–19', name: 'Endurance International Group', text: 'Systems administrator' },
];

// WORKS
// `meta` is the type tag shown in the left column. Essays are added to Written automatically.

export const written = [
  { meta: 'Paper', name: 'First preprint', todo: 'add title, PDF and code links when it is out' },
  { meta: 'Book', name: 'First book', todo: 'add the open book and publisher edition' },
  { meta: 'Course', name: 'Building Agents', text: 'Harness engineering, hands-on', href: 'https://github.com/averagejoeslab/building-agents' },
  { meta: 'Course', name: 'cAIge', text: 'AI guardrail engineering', href: 'https://caige.org' },
];

export const spoken = [
  { meta: 'Course', name: 'Azure certification courses', text: 'Nine courses on Pluralsight', href: 'https://www.pluralsight.com/authors/chase-dovey' },
  { meta: 'Talk', name: 'First talk', todo: 'add venue, year and video link' },
  { meta: 'Video', name: 'YouTube', todo: 'add the channel and first videos' },
];

// DRAFT selection: confirm which projects earn a place.
export const built = [
  { meta: 'Product', name: 'HarnessGateway', text: 'Run agent harnesses behind one API', href: 'https://github.com/HarnessGateway/harnessgateway' },
  { meta: 'Tool', name: 'TinyClaw', text: 'An AI agent platform', href: 'https://github.com/chasedovey/tinyclaw' },
  { meta: 'Tool', name: 'nanollama', text: 'An LLM inference engine, built to teach', href: 'https://github.com/chasedovey/nanollama' },
];

export const nav = [
  { label: 'About', href: '/#about' },
  { label: 'Works', href: '/#works' },
];
