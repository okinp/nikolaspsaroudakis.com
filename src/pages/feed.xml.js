import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const projectPosts = (await getCollection('projects')).map((project) => ({
    title: project.data.title,
    pubDate: project.data.date,
    description: project.data.technology
      ? `${project.data.title} — ${project.data.technology}`
      : project.data.title,
    link: `/projects/${project.id}/`,
  }));

  const experimentPosts = (await getCollection('experiments')).map((experiment) => ({
    title: experiment.data.title,
    pubDate: experiment.data.date,
    description: experiment.data.technology
      ? `${experiment.data.title} — ${experiment.data.technology}`
      : experiment.data.title,
    link: `/experiments/${experiment.id}/`,
  }));

  const items = [...projectPosts, ...experimentPosts].sort(
    (a, b) => b.pubDate.valueOf() - a.pubDate.valueOf()
  );

  return rss({
    title: 'Nikolas Psaroudakis',
    description: 'The portfolio of Nikolas Psaroudakis',
    site: context.site,
    items,
  });
}
