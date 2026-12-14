// All site content lives here. Pages only lay it out.
// An entry with `todo` renders as a visible placeholder until it is filled in.
// An entry with no `href` renders as plain text.

export const site = {
  name: 'Chase Dovey',
  url: 'https://chasedovey.com',
  email: 'mail@chasedovey.com',
  description: 'Chase Dovey: builder, researcher and educator. Experience, writing and works.',

  headline: 'Builder | Researcher | Educator',

  headshot: '/chase-dovey.jpg',

  substack: 'https://cdovey.substack.com',
  subscribePitch: 'One email when I publish something new.',

  location: 'Houston, Texas',
  resume: '/resume/',
  resumePdf: '/chase-dovey-resume.pdf', // regenerate with `npm run resume` after changing the résumé
};

export const links = [
  { label: 'GitHub', href: 'https://github.com/chasedovey' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/chasedovey' },
  { label: 'Substack', href: 'https://cdovey.substack.com' },
  { label: 'Hugging Face', href: 'https://huggingface.co/chasedovey' },
  { label: 'X', href: 'https://x.com/chasedovey' },
  { label: 'YouTube', href: '', todo: 'confirm channel' },
  { label: 'Google Scholar', href: '', todo: 'add profile URL' },
];

// ABOUT: the résumé.
// Sources: the public résumé on cdovey.dev. Figures with no public source are left out.

// Format: title (bold), organization, one line. Wording agreed with Chase line by line.
export const experience = [
  { meta: '2026–', dates: '2026 \u2013 Present', name: 'Founder', text: 'HarnessGateway', detail: 'Build the gateway that runs any agent harness behind one API, sandboxed by default.', href: 'https://github.com/HarnessGateway' },
  { meta: '2025–', dates: 'Oct 2025 \u2013 Present', name: 'Forward Deployed AI Architect/Engineer', text: 'HiddenLayer', detail: 'Embed within enterprise customers to secure their agents from model supply chain to runtime.' },
  { meta: '2025–', dates: 'Jul 2025 \u2013 Present', name: 'Founder & Researcher', text: 'AverageJoesLab', detail: 'Research AI with a focus on cognitive architectures for agent harnesses.', href: 'https://averagejoeslab.com' },
  { meta: '2025–', dates: 'Jun 2025 \u2013 Present', name: 'Founder & Forward Deployed Engineer', text: 'O’Dovey', detail: 'Build and deploy agents for organizations, train their teams to run them, and develop in-house FDE talent.', href: 'https://odovey.com' },
  { meta: '2024–25', dates: 'Aug 2024 \u2013 Oct 2025', name: 'Senior Context Developer', text: 'Microsoft', detail: 'Built agentic authoring and evaluation systems for Microsoft Learn and Azure Copilot.' },
  { meta: '2021–24', dates: 'Sep 2021 \u2013 Jul 2024', name: 'Principal Cloud Architect', text: 'CBTS', detail: 'Built and led professional services delivering cloud and AI solutions to enterprise customers.' },
  { meta: '2019–24', dates: 'Jun 2019 \u2013 Aug 2024', name: 'Training Architect', text: 'Linux Academy, A Cloud Guru, Pluralsight', detail: 'Created the flagship Azure certification curriculum, spanning courses, hands-on labs, and exam preparation, across three platforms and two acquisitions.' },
  { meta: '2018–19', dates: 'Sep 2018 \u2013 Jun 2019', name: 'Jr. Systems Administrator', text: 'Endurance International Group', detail: 'Kept hosting infrastructure running around the clock.' },
];

// RÉSUMÉ: the parts that appear on /resume/ but not on the home page.
// Experience above and the featured works below are reused there, so they cannot drift apart.
export const resume = {
  // DRAFT summary.
  summary:
    'Builder, researcher and educator. Build and secure AI agents for enterprises, research cognitive architectures for agent harnesses, and teach through courses and writing. Founder of AverageJoesLab, O\u2019Dovey and HarnessGateway, and author of nine Azure certification courses.',
  // Source: previous résumé.
  certifications: [
    { issuer: 'Microsoft', items: ['Azure Solutions Architect Expert', 'Azure Administrator Associate', 'Azure Security Engineer Associate', 'Azure Network Engineer Associate', 'Azure AI Fundamentals', 'Azure Fundamentals', 'Microsoft Certified Trainer'] },
    { issuer: 'AWS', items: ['Solutions Architect Associate', 'Cloud Practitioner'] },
    { issuer: 'CompTIA', items: ['CySA+', 'Security+', 'Security Analytics Professional (CSAP)'] },
    { issuer: 'Other', items: ['PCEP \u2013 Certified Entry-Level Python Programmer', 'Linux Essentials (LPI)'] },
  ],
  skills: [
    { area: 'AI and agents', items: 'Agentic systems, agent orchestration, tool use, sandboxing, RAG, memory, evaluation, LLMs, foundation models' },
    { area: 'AI security', items: 'Prompt-injection defense, red teaming, guardrails, runtime protection, supply chain security, model gateways, threat modeling' },
    { area: 'Engineering', items: 'Python, TypeScript, Go, Next.js, React, Node.js, distributed systems' },
    { area: 'Cloud and DevOps', items: 'Azure, AWS, Kubernetes, Docker, Terraform, CI/CD, observability' },
    { area: 'Leadership', items: 'Technical strategy, architecture, mentoring, technical writing, executive communication' },
  ],
  volunteer: [
    { dates: 'Aug 2025 \u2013 Present', name: 'Robotics Mentor', text: 'The Awty International School', detail: 'Mentor students in programming and electrical engineering for the FIRST Robotics Competition.' },
  ],
};

// WORKS
// Six types in three media. Written: Paper, Book, Article. Spoken: Audio, Video. Built: Repo.
// See WORKS.md for where each type is published and how it reaches this page.

// Articles are the Markdown files in src/content/writing/ and are listed automatically.
// For the other types, this is where the site looks each time it builds. Leave a value empty to skip that source.
export const sources = {
  youtubeChannelId: '', // Video. PLACEHOLDER: the channel ID that starts with "UC".
  podcastFeed: '', // Audio. PLACEHOLDER: the show's RSS feed address.
  githubOwners: ['chasedovey', 'averagejoeslab', 'HarnessGateway'], // Repo
  githubShowTopic: 'showcase', // a repo with this topic is listed
  githubFeatureTopic: 'featured', // a repo with this topic is also featured
  huggingFaceAuthors: ['chasedovey'], // Repo: public models, datasets and spaces
};

// Links to feature at the top of Works, in this order. Works for anything, from any source.
// DRAFT picks: replace with your own.
export const featured: string[] = [
  'https://github.com/averagejoeslab/building-agents',
  'https://github.com/HarnessGateway/harnessgateway',
  'https://caige.org',
  '/writing/harness-engineering-building-the-body-of-an-ai-agent/',
  '/writing/anatomy-of-an-agent-loop/',
  'https://www.pluralsight.com/authors/chase-dovey',
];

// Links to leave off the page, for anything a feed brings in that should not show.
export const hidden: string[] = [];

// Works added by hand: papers, books, and anything hosted on someone else's platform.
// Anything a feed also returns is merged with its entry here, so nothing shows twice.
export const works = [
  // Placeholders for types with nothing published yet.
  { type: 'Paper', title: 'First preprint', todo: 'add the arXiv link when it is out' },
  { type: 'Book', title: 'First book', todo: 'add the open book and publisher edition' },
  { type: 'Audio', title: 'First episode', todo: 'add a podcast feed in `sources`, or guest episodes here' },
  { type: 'Video', title: 'YouTube channel', todo: 'add the channel ID in `sources`' },

  // Video
  { type: 'Video', title: 'Azure certification courses', text: 'Nine courses on Pluralsight', date: '2024', href: 'https://www.pluralsight.com/authors/chase-dovey' },

  // Repo. These can be dropped from here once the repos carry the `showcase` topic.
  { type: 'Repo', title: 'Building Agents', text: 'A hands-on course in harness engineering', href: 'https://github.com/averagejoeslab/building-agents' },
  { type: 'Repo', title: 'HarnessGateway', text: 'Run agent harnesses behind one API', href: 'https://github.com/HarnessGateway/harnessgateway' },
  { type: 'Repo', title: 'cAIge', text: 'Training and certification in AI guardrail engineering', href: 'https://caige.org' },
  { type: 'Repo', title: 'TinyClaw', text: 'An AI agent platform', href: 'https://github.com/chasedovey/tinyclaw' },
  { type: 'Repo', title: 'nanollama', text: 'An LLM inference engine, built to teach', href: 'https://github.com/chasedovey/nanollama' },
  { type: 'Repo', title: 'litellm-app', text: 'LiteLLM deployment with PII guardrails', href: 'https://github.com/chasedovey/litellm-app' },
  { type: 'Repo', title: 'claude-code.nvim', text: 'Neovim plugin for Claude Code', href: 'https://github.com/chasedovey/claude-code.nvim' },
  { type: 'Repo', title: 'exo-mac-cluster-bootstrap', text: 'Bootstrap a Mac mini cluster with Exo', href: 'https://github.com/averagejoeslab/exo-mac-cluster-bootstrap' },
  { type: 'Repo', title: 'perceptron', text: 'Rosenblatt’s 1958 perceptron, rebuilt', href: 'https://github.com/averagejoeslab/perceptron' },
  { type: 'Repo', title: 'digital-perceptron', text: 'The perceptron experiment in the browser', href: 'https://github.com/averagejoeslab/digital-perceptron' },

  // Article: published on sites that own the text, so they are linked, not hosted here.
  { type: 'Article', date: '2024-07-16', title: 'Public and private networking zones in Azure', href: 'https://www.pluralsight.com/resources/blog/cloud/private-public-networking-zones-azure' },
  { type: 'Article', date: '2024-04-10', title: 'Azure compute services: VM vs. App Service vs. Container Instance', href: 'https://www.pluralsight.com/resources/blog/cloud/azure-compute-services' },
  { type: 'Article', date: '2024-01-23', title: 'How to connect & secure hybrid cloud networks with Azure', href: 'https://www.pluralsight.com/resources/blog/cloud/connecting-securing-hybrid-cloud-networks-azure' },
  { type: 'Article', date: '2024-01-15', title: 'Studying for the AZ-500: What is Defense in Depth (DiD)?', href: 'https://www.pluralsight.com/resources/blog/cybersecurity/what-is-defense-in-depth-azure' },
  { type: 'Article', date: '2023-06-08', title: 'AZ-104 vs AZ-103: Microsoft Azure Administrator Associate Changes Explained', href: 'https://www.pluralsight.com/resources/blog/cloud/az-104-vs-az-103-microsoft-azure-administrator-associate-changes-explained' },
  { type: 'Article', date: '2023-06-08', title: 'Designing and implementing Microsoft Azure networking solutions (AZ-700)', href: 'https://www.pluralsight.com/resources/blog/cloud/how-to-create-a-site-to-site-vpn-gateway-in-azure' },
];

export const nav = [
  { label: 'About', href: '/#about' },
  { label: 'Works', href: '/#works' },
];
