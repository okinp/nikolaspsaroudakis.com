import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const blogPosts = (await getCollection('blog')).map((post) => ({
    title: post.data.title,
    pubDate: post.data.date,
    description: post.body?.slice(0, 500) ?? post.data.title,
    link: `/blog/${post.id}/`,
  }));

  const projectPosts = (await getCollection('projects')).map((project) => ({
    title: project.data.title,
    pubDate: project.data.date,
    description: project.data.technology
      ? `${project.data.title} — ${project.data.technology}`
      : project.data.title,
    link: `/projects/${project.id}/`,
  }));

  const items = [...blogPosts, ...projectPosts].sort(
    (a, b) => b.pubDate.valueOf() - a.pubDate.valueOf()
  );

  return rss({
    title: 'Nikolas Psaroudakis',
    description: 'The portfolio of Nikolas Psaroudakis',
    site: context.site,
    items,
  });
}
