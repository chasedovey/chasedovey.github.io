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

export const certifications = [
  { issuer: 'Microsoft', items: ['Azure Solutions Architect Expert', 'Azure Administrator', 'Azure Security Engineer', 'Azure Network Engineer', 'Azure AI Fundamentals', 'Azure Fundamentals', 'Certified Trainer'] },
  { issuer: 'AWS', items: ['Solutions Architect Associate', 'Cloud Practitioner'] },
  { issuer: 'CompTIA', items: ['CySA+', 'Security+', 'Security Analytics Professional'] },
];

export const volunteer = [
  { meta: '2025–', name: 'Robotics Mentor', text: 'The Awty International School', detail: 'Mentor students in programming and electrical engineering for the FIRST Robotics Competition.' },
];

// WORKS: everything written, spoken and built.
// `meta` is the type tag shown in the left column.

const essay = (name: string, slug: string) => ({ meta: 'Essay', name, href: `https://cdovey.dev/blog/${slug}/` });

export const written = [
  { meta: 'Paper', name: 'First preprint', todo: 'add title, PDF and code links when it is out' },
  { meta: 'Book', name: 'First book', todo: 'add the open book and publisher edition' },
  { meta: 'Course', name: 'Building Agents', text: 'Harness engineering, hands-on', href: 'https://github.com/averagejoeslab/building-agents' },
  { meta: 'Course', name: 'cAIge', text: 'AI guardrail engineering', href: 'https://caige.org' },
  // Essays currently live on cdovey.dev. When one is moved here, replace its link with /writing/<slug>/.
  essay('Evaluation Harnesses for Agent Behavior', 'evaluation-harnesses-for-agent-behavior'),
  essay('Building a Red-Team Agent', 'building-a-red-team-agent'),
  essay('Agent Memory Architectures', 'agent-memory-architectures'),
  essay('Building Effective Agents in Practice', 'building-effective-agents-in-practice'),
  essay('Detecting Prompt Injection', 'detecting-prompt-injection'),
  essay('LLM Inference Gateways', 'llm-inference-gateways'),
  essay('Sandboxing Agent Tool Execution', 'sandboxing-agent-tool-execution'),
  essay('Anatomy of an Agent Loop', 'anatomy-of-an-agent-loop'),
  essay('What Is Model Context Protocol (MCP)', 'what-is-model-context-protocol'),
  essay('Prompt Injection: Direct vs. Indirect', 'prompt-injection-direct-vs-indirect'),
  essay('Building an AI Agent Platform', 'building-an-ai-agent-platform-from-scratch'),
  essay('How Foundation Models Are Built', 'how-foundation-models-are-built'),
  essay('Life of a Token Inside an LLM', 'life-of-a-token-inside-an-llm'),
  essay('How LLM Inference Engines Work', 'how-llm-inference-engines-work'),
  essay('The Transformer: Architecture of Modern AI', 'the-transformer-architecture-of-modern-ai'),
  essay('Attention: The Mechanism That Changed Everything', 'attention-the-mechanism-that-changed-everything'),
  essay('Deep Networks and the Learning Problem', 'deep-networks-and-the-learning-problem'),
  essay('The Perceptron: Rise, Fall, and Resurrection', 'the-perceptron-rise-fall-and-resurrection'),
  essay('The Biological Neuron and Its Mathematical Model', 'the-biological-neuron-and-its-mathematical-model'),
];

export const spoken = [
  { meta: 'Course', name: 'Azure certification courses', text: 'Nine courses on Pluralsight', href: 'https://www.pluralsight.com/authors/chase-dovey' },
  { meta: 'Talk', name: 'First talk', todo: 'add venue, year and video link' },
  { meta: 'Video', name: 'YouTube', todo: 'add the channel and first videos' },
];

// HarnessGateway, TinyClaw and nanollama plus the projects featured on cdovey.dev. Confirm the list.
export const built = [
  { meta: 'Product', name: 'HarnessGateway', text: 'Run agent harnesses behind one API', href: 'https://github.com/HarnessGateway/harnessgateway' },
  { meta: 'Tool', name: 'TinyClaw', text: 'An AI agent platform', href: 'https://github.com/chasedovey/tinyclaw' },
  { meta: 'Tool', name: 'nanollama', text: 'An LLM inference engine, built to teach', href: 'https://github.com/chasedovey/nanollama' },
  { meta: 'Tool', name: 'litellm-app', text: 'LiteLLM deployment with PII guardrails', href: 'https://github.com/chasedovey/litellm-app' },
  { meta: 'Tool', name: 'claude-code.nvim', text: 'Neovim plugin for Claude Code', href: 'https://github.com/chasedovey/claude-code.nvim' },
  { meta: 'Tool', name: 'exo-mac-cluster-bootstrap', text: 'Bootstrap a Mac mini cluster with Exo', href: 'https://github.com/averagejoeslab/exo-mac-cluster-bootstrap' },
  { meta: 'Experiment', name: 'perceptron', text: 'Rosenblatt’s 1958 perceptron, rebuilt', href: 'https://github.com/averagejoeslab/perceptron' },
  { meta: 'Experiment', name: 'digital-perceptron', text: 'The perceptron experiment in the browser', href: 'https://github.com/averagejoeslab/digital-perceptron' },
];

export const nav = [
  { label: 'About', href: '/#about' },
  { label: 'Works', href: '/#works' },
];
