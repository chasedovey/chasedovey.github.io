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
    'I work on AI agents: how they are built, how they fail, and how to make them safe to run. Based in Houston, Texas.',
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
  { label: 'Hugging Face', href: 'https://huggingface.co/chasedovey' },
  { label: 'X', href: 'https://x.com/chasedovey' },
  { label: 'YouTube', href: '', todo: 'confirm channel' },
  { label: 'Google Scholar', href: '', todo: 'add profile URL' },
];

// ABOUT: the résumé.
// Sources: the public résumé on cdovey.dev. Figures with no public source are left out.

// Format: title (bold), organization, one line. Wording agreed with Chase line by line.
export const experience = [
  { meta: '2026–', name: 'Founder', text: 'HarnessGateway', detail: 'Build the gateway that runs any agent harness behind one API, sandboxed by default.', href: 'https://github.com/HarnessGateway' },
  { meta: '2025–', name: 'Forward Deployed AI Architect/Engineer', text: 'HiddenLayer', detail: 'Embed within enterprise customers to secure their agents from model supply chain to runtime.' },
  { meta: '2025–', name: 'Founder & Researcher', text: 'AverageJoesLab', detail: 'Research AI with a focus on cognitive architectures for agent harnesses.', href: 'https://averagejoeslab.com' },
  { meta: '2025–', name: 'Founder & Forward Deployed Engineer', text: 'O’Dovey', detail: 'Build and deploy agents for organizations, train their teams to run them, and develop in-house FDE talent.', href: 'https://odovey.com' },
  { meta: '2024–25', name: 'Senior Context Developer', text: 'Microsoft', detail: 'Built agentic authoring and evaluation systems for Microsoft Learn and Azure Copilot.' },
  { meta: '2021–24', name: 'Principal Cloud Architect', text: 'CBTS', detail: 'Built and led professional services delivering cloud and AI solutions to enterprise customers.' },
  { meta: '2019–24', name: 'Training Architect', text: 'Linux Academy, A Cloud Guru, Pluralsight', detail: 'Created the flagship Azure certification curriculum, spanning courses, hands-on labs, and exam preparation, across three platforms and two acquisitions.' },
  { meta: '2018–19', name: 'Jr. Systems Administrator', text: 'Endurance International Group', detail: 'Kept hosting infrastructure running around the clock.' },
];

// WORKS
// Six types in three media. Written: Paper, Book, Article. Spoken: Audio, Video. Built: Repo.
// See WORKS.md for where each type is published and how it reaches this page.

// Where the site looks for works each time it builds. Leave a value empty to skip that source.
export const sources = {
  substackFeed: 'https://cdovey.substack.com/feed', // Article. Substack refuses GitHub's build servers, so add articles to `works` by hand.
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
  'https://cdovey.dev/blog/anatomy-of-an-agent-loop/',
  'https://cdovey.dev/blog/evaluation-harnesses-for-agent-behavior/',
  'https://www.pluralsight.com/authors/chase-dovey',
];

// Links to leave off the page, for anything a feed brings in that should not show.
export const hidden: string[] = [];

// Works added by hand: papers, books, and anything published on someone else's platform.
// Anything a feed also returns is merged with its entry here, so nothing shows twice.
const essay = (date: string, title: string, slug: string) => ({ type: 'Article', title, date, href: `https://cdovey.dev/blog/${slug}/` });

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

  // Article: essays still on cdovey.dev. Import them into Substack, then point these links at the new posts.
  essay('2026-06-07', 'Evaluation Harnesses for Agent Behavior', 'evaluation-harnesses-for-agent-behavior'),
  essay('2026-06-06', 'Building a Red-Team Agent', 'building-a-red-team-agent'),
  essay('2026-06-05', 'Agent Memory Architectures', 'agent-memory-architectures'),
  essay('2026-06-05', 'Building Effective Agents in Practice', 'building-effective-agents-in-practice'),
  essay('2026-06-05', 'Detecting Prompt Injection', 'detecting-prompt-injection'),
  essay('2026-06-05', 'LLM Inference Gateways', 'llm-inference-gateways'),
  essay('2026-06-05', 'Sandboxing Agent Tool Execution', 'sandboxing-agent-tool-execution'),
  essay('2026-03-15', 'Anatomy of an Agent Loop', 'anatomy-of-an-agent-loop'),
  essay('2026-03-14', 'What Is Model Context Protocol (MCP)', 'what-is-model-context-protocol'),
  essay('2026-03-13', 'Prompt Injection: Direct vs. Indirect', 'prompt-injection-direct-vs-indirect'),
  essay('2026-03-12', 'Building an AI Agent Platform', 'building-an-ai-agent-platform-from-scratch'),
  essay('2026-03-11', 'How Foundation Models Are Built', 'how-foundation-models-are-built'),
  essay('2026-03-10', 'Life of a Token Inside an LLM', 'life-of-a-token-inside-an-llm'),
  essay('2026-03-09', 'How LLM Inference Engines Work', 'how-llm-inference-engines-work'),
  essay('2026-03-08', 'The Transformer: Architecture of Modern AI', 'the-transformer-architecture-of-modern-ai'),
  essay('2026-03-07', 'Attention: The Mechanism That Changed Everything', 'attention-the-mechanism-that-changed-everything'),
  essay('2026-03-06', 'Deep Networks and the Learning Problem', 'deep-networks-and-the-learning-problem'),
  essay('2026-03-05', 'The Perceptron: Rise, Fall, and Resurrection', 'the-perceptron-rise-fall-and-resurrection'),
  essay('2026-03-04', 'The Biological Neuron and Its Mathematical Model', 'the-biological-neuron-and-its-mathematical-model'),

  // Article: published on other sites.
  { type: 'Article', date: '2026-10-14', title: 'Harness Engineering: Building the Body of an AI Agent', href: 'https://odovey.com/blog/harness-engineering-building-the-body-of-an-ai-agent/' },
  { type: 'Article', date: '2025-02-04', title: 'Introducing DeepSeekR1', href: 'https://medium.com/@mrcloudchase/introducing-deepseekr1-ed2558ba5895' },
  { type: 'Article', date: '2024-07-16', title: 'Public and private networking zones in Azure', href: 'https://www.pluralsight.com/resources/blog/cloud/private-public-networking-zones-azure' },
  { type: 'Article', date: '2024-04-10', title: 'Azure compute services: VM vs. App Service vs. Container Instance', href: 'https://www.pluralsight.com/resources/blog/cloud/azure-compute-services' },
  { type: 'Article', date: '2024-02-29', title: 'Deploying Azure Container Registry (ACR) Using PowerShell (Mostly)', href: 'https://medium.com/@mrcloudchase/deploying-azure-container-registry-acr-using-powershell-mostly-9599e0ee5139' },
  { type: 'Article', date: '2024-02-28', title: 'Deploying an AKS Cluster Using Terraform', href: 'https://medium.com/@mrcloudchase/deploying-an-aks-cluster-using-terraform-20da8a8d8d23' },
  { type: 'Article', date: '2024-01-23', title: 'How to connect & secure hybrid cloud networks with Azure', href: 'https://www.pluralsight.com/resources/blog/cloud/connecting-securing-hybrid-cloud-networks-azure' },
  { type: 'Article', date: '2024-01-15', title: 'Studying for the AZ-500: What is Defense in Depth (DiD)?', href: 'https://www.pluralsight.com/resources/blog/cybersecurity/what-is-defense-in-depth-azure' },
  { type: 'Article', date: '2023-06-08', title: 'AZ-104 vs AZ-103: Microsoft Azure Administrator Associate Changes Explained', href: 'https://www.pluralsight.com/resources/blog/cloud/az-104-vs-az-103-microsoft-azure-administrator-associate-changes-explained' },
  { type: 'Article', date: '2023-06-08', title: 'Designing and implementing Microsoft Azure networking solutions (AZ-700)', href: 'https://www.pluralsight.com/resources/blog/cloud/how-to-create-a-site-to-site-vpn-gateway-in-azure' },
];

export const nav = [
  { label: 'About', href: '/#about' },
  { label: 'Works', href: '/#works' },
];
