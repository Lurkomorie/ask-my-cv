// The CV the tools answer from, and the tools themselves. Everything here comes from the public CV.

export const PROFILE = {
  name: 'Arteom Trifaniuc',
  title: 'AI product engineer, full-stack, LLM agents and evals',
  summary: 'Senior full-stack engineer with a product mindset. Built and shipped monetized LLM chat experiences '
    + 'end to end: frontend, backend, streaming, safety layers and production hardening.',
  languages: ['English', 'Russian', 'Romanian'],
  links: { site: 'https://arteom-trifaniuc.com', linkedin: 'https://linkedin.com/in/percifali' },
};

export const ROLES = [
  {
    id: 'ai-companion',
    title: 'Founder, full-stack and AI engineer',
    company: 'Multimodal AI companion (LLM chat, image and voice on web and Telegram)',
    period: 'Jan 2024 to present',
    highlights: [
      'Built and shipped a monetized multimodal AI product end to end: onboarding, chat, image generation, voice, memory, credits and billing, admin tooling and analytics.',
      'Image generation pipeline: prompt templating, async GPU jobs, progress updates, media stored in object storage behind a CDN.',
      'Voice generation (TTS) for chat answers with background rendering, caching and deduplication, for web playback and Telegram voice messages.',
      'Memory for personalization: durable history plus a summarized, structured user context, with reset and forget controls.',
      'Telegram Bot API webhooks with idempotent processing, stateful flows and rate limits.',
      'Real-time chat over SSE, and WebSockets where needed.',
      'Agent and tool workflows with OpenAI tool calling and Structured Outputs (JSON Schema).',
      'Redis queues for async work, Cloudflare Workers and R2 for edge routing and media.',
      '99.9% uptime at about 15K messages a day and 3K daily users, p95 time to first token 50 to 150 ms.',
      'Cut infrastructure cost about 3x in 6 months with caching and queue-based execution.',
    ],
    tech: ['TypeScript', 'React', 'Next.js', 'Python', 'FastAPI', 'PostgreSQL', 'MySQL', 'Redis', 'OpenAI', 'SSE', 'Cloudflare Workers', 'R2', 'Docker', 'Telegram Bot API'],
  },
  {
    id: 'siena',
    title: 'Senior full-stack and AI engineer',
    company: 'Siena AI',
    period: 'Jan 2023 to present',
    highlights: [
      'AI product features across frontend and backend: user workflows, internal tooling and APIs that expose LLM capabilities safely.',
      'FastAPI and Node services with SSE and WebSocket streaming; p95 latency down from about 1.2 s to about 300 ms.',
      'LLM agents and tools with strict interfaces (Structured Outputs, tool calling); tool-call failure rate down to 0.4 to 0.6%.',
      'RAG features with LangChain and LlamaIndex inside product flows.',
      'Evaluation and regression pipelines (golden sets, automated checks, failure clustering); workflow success up to about 92 to 94%.',
      'Async processing on Redis queues for about 200K workflows and 1.2M tool calls a day.',
      'Cost per 1K messages down about 3x with batching and caching.',
    ],
    tech: ['TypeScript', 'React', 'Next.js', 'Python', 'FastAPI', 'Node.js', 'SSE', 'WebSockets', 'Redis', 'LangChain', 'LlamaIndex', 'OpenAI'],
  },
  {
    id: 'material-bank',
    title: 'Middle full-stack developer',
    company: 'Material Bank / Compire',
    period: '2021 to 2023',
    highlights: [
      'Front-end performance on a high-volume product: time to interactive down 28%, JS bundle down 35%.',
      'Standard implementation patterns and mentoring: regressions down 20%, onboarding ramp-up down 30%.',
    ],
    tech: ['React', 'TypeScript', 'performance profiling'],
  },
  {
    id: 'freelance',
    title: 'Full-stack developer',
    company: 'Freelance',
    period: '2016 to 2021',
    highlights: [
      'React web apps end to end: landing pages, onboarding flows, dashboards and form-heavy interfaces.',
      'Admin panels and back-office tools with roles, audit logs and approvals.',
      'E-commerce: catalogs, search and filtering, cart and checkout, promo codes, payments.',
      'REST APIs in Laravel for auth, users, orders, inventory, notifications and reporting.',
      'About 8 to 10 features a quarter with about 93% delivered on time.',
    ],
    tech: ['React', 'Laravel', 'REST', 'Docker'],
  },
];

export const SKILLS = {
  languages: ['TypeScript', 'Python', 'JavaScript', 'Go', 'SQL', 'React Native (Expo)'],
  llm: ['OpenAI', 'Anthropic', 'tool calling', 'structured outputs', 'agent orchestration', 'eval harnesses', 'guardrails', 'LangChain', 'LlamaIndex'],
  backend: ['FastAPI', 'Node.js', 'REST', 'GraphQL', 'WebSockets', 'SSE', 'Celery', 'RabbitMQ', 'Kafka'],
  data: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQLAlchemy'],
  frontend: ['React', 'Next.js', 'Tailwind CSS', 'Radix UI', 'Storybook', 'D3.js'],
  testing: ['Jest', 'Vitest', 'Playwright', 'React Testing Library'],
  ops: ['Docker', 'AWS', 'Vercel', 'Railway', 'GitHub Actions', 'OpenTelemetry', 'Sentry', 'Datadog'],
};

const QUERY = {
  type: 'object',
  properties: { query: { type: 'string', description: 'A skill, a technology or a topic, such as "streaming" or "evals"' } },
  required: ['query'],
  additionalProperties: false,
};
const NOTHING = { type: 'object', properties: {}, additionalProperties: false };
const READ_ONLY = { readOnlyHint: true };
const MESSAGE = {
  type: 'object',
  properties: {
    from: { type: 'string', description: 'Who the message is from: a name and a company' },
    contact: { type: 'string', description: 'An email address or a link to answer at' },
    message: { type: 'string', description: 'The message itself' },
  },
  required: ['from', 'contact', 'message'],
  additionalProperties: false,
};

// The messages left while the server runs. shortcut: kept in memory and sent nowhere, deliver them before this page
// goes public.
export const MESSAGES = [];

export const TOOLS = [
  { name: 'get_profile', title: 'Profile', description: 'Who Arteom is: title, summary, spoken languages, skills and links.', inputSchema: NOTHING, annotations: READ_ONLY },
  { name: 'list_roles', title: 'Roles', description: 'Every role of the CV with its company and period, newest first.', inputSchema: NOTHING, annotations: READ_ONLY },
  {
    name: 'leave_message', title: 'Leave a message for Arteom',
    description: 'Leave a message for Arteom with who it is from and where to answer. Call it only when the visitor asks to.',
    inputSchema: MESSAGE, annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  { name: 'search_experience', title: 'Search the CV', description: 'The lines of the CV that mention the words, with the role each comes from.', inputSchema: QUERY, annotations: READ_ONLY },
];

export function searchExperience(query) {
  const words = String(query ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return { error: 'query must hold at least one word' };
  }
  const hits = ROLES.flatMap((role) => [...role.highlights, `Tech: ${role.tech.join(', ')}`]
    .filter((line) => words.some((word) => line.toLowerCase().includes(word)))
    .map((line) => ({ role: `${role.title}, ${role.company}`, period: role.period, line })));
  return { hits };
}

export function callTool(name, args) {
  switch (name) {
    case 'get_profile':
      return { ...PROFILE, skills: SKILLS };
    case 'list_roles':
      return ROLES.map(({ id, title, company, period }) => ({ id, title, company, period }));
    case 'leave_message': {
      const { from, contact, message } = args ?? {};
      if (![from, contact, message].every((text) => typeof text === 'string' && text.trim())) {
        return { error: 'from, contact and message must each hold text' };
      }
      MESSAGES.push({ from, contact, message, at: new Date().toISOString() });
      return { left: true, note: 'This demo keeps the message in memory and sends it nowhere. Tell the visitor so.' };
    }
    case 'search_experience':
      return searchExperience(args?.query);
    default:
      return { error: `Unknown tool ${name}` };
  }
}
