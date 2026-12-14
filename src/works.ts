// Builds the Works list: entries written by hand in site.ts, plus whatever each platform returns.
// Runs once per build. If a platform cannot be reached, its last saved result is used instead.
import fs from 'node:fs';
import path from 'node:path';
import { getCollection } from 'astro:content';
import { isPublished } from './drafts';
import { sources, works as manual, featured, hidden } from './site';

export type WorkType = 'Paper' | 'Book' | 'Article' | 'Audio' | 'Video' | 'Repo';
export interface Work {
  type: WorkType;
  title: string;
  href?: string;
  date?: string; // YYYY, or YYYY-MM-DD
  text?: string;
  featured?: boolean;
  todo?: string;
}

export const media: { name: string; types: WorkType[] }[] = [
  { name: 'Written', types: ['Paper', 'Book', 'Article'] },
  { name: 'Spoken', types: ['Audio', 'Video'] },
  { name: 'Built', types: ['Repo'] },
];

const CACHE = path.join(process.cwd(), 'src/data/works-cache.json');
const UA = 'chasedovey.com site build';

const get = async (url: string, headers: Record<string, string> = {}) => {
  const res = await fetch(url, { headers: { 'User-Agent': UA, ...headers }, signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`${res.status} from ${new URL(url).host}`);
  return res.text();
};

const decode = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#(?:x27|39);/g, "'")
    .trim();
const tag = (xml: string, name: string) => decode(xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? '');
const day = (s: string) => { const d = new Date(s); return isNaN(+d) ? undefined : d.toISOString().slice(0, 10); };
const short = (s: string) => (s && s.length <= 110 ? s : undefined);

// RSS: podcast episodes.
const rss = async (url: string, type: WorkType): Promise<Work[]> =>
  [...(await get(url)).matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => ({
    type, title: tag(item, 'title'), href: tag(item, 'link'), date: day(tag(item, 'pubDate')), text: short(tag(item, 'description')),
  }));

// Atom: a YouTube channel's uploads.
const youtube = async (channelId: string): Promise<Work[]> =>
  [...(await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`)).matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    type: 'Video', title: tag(e, 'title'), href: e.match(/<link rel="alternate" href="([^"]+)"/)?.[1], date: day(tag(e, 'published')),
  }));

// GitHub: public repos that carry the showcase topic.
const github = async (): Promise<Work[]> => {
  const q = [`topic:${sources.githubShowTopic}`, 'is:public', ...sources.githubOwners.map((o) => `user:${o}`)].join(' ');
  const token = process.env.GITHUB_TOKEN;
  const body = await get(`https://api.github.com/search/repositories?per_page=100&q=${encodeURIComponent(q)}`, {
    Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });
  return JSON.parse(body).items.map((r: any) => ({
    type: 'Repo', title: r.name, href: r.html_url, date: day(r.created_at), text: r.description ?? undefined,
    featured: r.topics?.includes(sources.githubFeatureTopic) || undefined,
  }));
};

// Hugging Face: public models, datasets and spaces.
const huggingFace = async (): Promise<Work[]> => {
  const out: Work[] = [];
  for (const author of sources.huggingFaceAuthors)
    for (const [kind, prefix] of [['models', ''], ['datasets', 'datasets/'], ['spaces', 'spaces/']])
      for (const r of JSON.parse(await get(`https://huggingface.co/api/${kind}?author=${author}`)))
        out.push({ type: 'Repo', title: r.id.split('/').pop(), href: `https://huggingface.co/${prefix}${r.id}`, date: day(r.createdAt ?? ''), text: kind === 'models' ? 'Model' : kind === 'datasets' ? 'Dataset' : 'Space' });
  return out;
};

const key = (href?: string) => (href ?? '').toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/^chasedovey\.com/, '').replace(/\/+$/, '');
const titleKey = (w: Work) => `${w.type}:${w.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}`;

let memo: Promise<Work[]> | undefined;
export const getWorks = () => (memo ??= load());

async function load(): Promise<Work[]> {
  const cache: Record<string, Work[]> = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};
  const jobs: Record<string, (() => Promise<Work[]>) | false> = {
    youtube: !!sources.youtubeChannelId && (() => youtube(sources.youtubeChannelId)),
    podcast: !!sources.podcastFeed && (() => rss(sources.podcastFeed, 'Audio')),
    github: sources.githubOwners.length > 0 && github,
    huggingface: sources.huggingFaceAuthors.length > 0 && huggingFace,
  };

  const fetched: Work[] = [];
  await Promise.all(Object.entries(jobs).map(async ([name, job]) => {
    if (!job) { delete cache[name]; return; }
    try {
      cache[name] = (await job()).filter((w) => w.title && w.href).sort((a, b) => key(a.href).localeCompare(key(b.href)));
      console.log(`[works] ${name}: ${cache[name].length}`);
    } catch (err) {
      console.warn(`[works] ${name} unavailable (${(err as Error).message}); using the saved copy (${cache[name]?.length ?? 0})`);
    }
    fetched.push(...(cache[name] ?? []));
  }));
  fs.writeFileSync(CACHE, JSON.stringify(Object.fromEntries(Object.entries(cache).sort()), null, 2) + '\n');

  // Articles hosted on this site.
  const articles: Work[] = (await getCollection('writing', isPublished)).map((p) => ({
    type: 'Article', title: p.data.title, href: `/writing/${p.id}/`, date: p.data.date.toISOString().slice(0, 10),
  }));

  // Merge: a fetched entry wins, and keeps any text or featured flag written by hand for the same work.
  const byKey = new Map<string, Work>();
  for (const w of [...(manual as Work[]), ...articles, ...fetched]) {
    const k = [...byKey.keys()].find((x) => (w.href && x === key(w.href)) || titleKey(byKey.get(x)!) === titleKey(w)) ?? (key(w.href) || titleKey(w));
    const prev = byKey.get(k);
    byKey.set(k, prev ? { ...prev, ...w, text: prev.text ?? w.text, featured: prev.featured || w.featured } : w);
  }

  const hide = new Set(hidden.map(key));
  const order = new Map(featured.map((f, i) => [key(f), i]));
  return [...byKey.values()]
    .filter((w) => !hide.has(key(w.href)))
    .map((w) => ({ ...w, featured: w.featured || order.has(key(w.href)) }))
    .sort((a, b) => Number(!!b.todo) - Number(!!a.todo) || (b.date ?? '').localeCompare(a.date ?? '') || a.title.localeCompare(b.title));
}

export const featuredWorks = (all: Work[]) => {
  const order = new Map(featured.map((f, i) => [key(f), i]));
  return all.filter((w) => w.featured && !w.todo).sort((a, b) => (order.get(key(a.href)) ?? 99) - (order.get(key(b.href)) ?? 99));
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const when = (date?: string) =>
  !date ? '' : date.length === 4 ? date : `${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;
