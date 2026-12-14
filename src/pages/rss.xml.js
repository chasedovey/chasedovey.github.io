import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { isPublished } from '../drafts';
import { site } from '../site';

export async function GET(context) {
  const posts = (await getCollection('writing', isPublished)).sort((a, b) => b.data.date - a.data.date);
  return rss({
    title: site.name,
    description: site.description,
    site: context.site,
    items: posts.map((p) => ({ title: p.data.title, description: p.data.description, pubDate: p.data.date, link: `/writing/${p.id}/` })),
  });
}
