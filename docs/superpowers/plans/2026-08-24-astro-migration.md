# Astro Migration + Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Jekyll site at the repo root with an Astro site that reproduces every piece of existing content (1 blog post, 10 project posts, about page, RSS feed, tag page) under a redesigned "technical/experimental" visual system, and deploys to GitHub Pages via GitHub Actions.

**Architecture:** Astro static site using Content Collections for `blog` and `projects`, Tailwind CSS utility classes for styling (no custom theme config — built-in Tailwind palette + two Google Fonts loaded via `<link>`), server-rendered-at-build nav active-state (no client JS needed at all), and `@astrojs/rss` for the feed. All 31 Jekyll `{% oembed %}` shortcodes across the 10 project posts are pre-resolved to static `<iframe>` (Vimeo/YouTube) or `<img>` (Flickr, using real CDN URLs fetched from Flickr's oEmbed API during planning) baked directly into the migrated markdown — no runtime embed script.

**Tech Stack:** Astro (latest 5.x), Tailwind CSS (via `astro add tailwind`), TypeScript (strict), `@astrojs/rss`, GitHub Actions (`actions/deploy-pages`).

**Spec:** `docs/superpowers/specs/2026-08-24-astro-migration-design.md`

## Global Constraints

- Site URL: `https://nikolaspsaroudakis.com` (used in `astro.config.mjs` `site` and the RSS feed).
- `/feed.xml` is the one URL that must stay at its exact current path (feed readers depend on it). All other URLs may use clean slugs.
- No analytics of any kind (dead UA snippet is dropped, not replaced).
- No client-side JavaScript dependency for nav highlighting or embeds — compute nav active-state at build time; embeds are static HTML.
- Styling: Tailwind CSS utility classes only. No custom `tailwind.config` theme extension — use Tailwind's built-in `neutral` and `orange` palettes directly (avoids depending on version-specific theme-config syntax).
- Deploy target: GitHub Pages via GitHub Actions (`actions/deploy-pages`), on the repo's `master` branch. `public/CNAME` must contain `nikolaspsaroudakis.com`.
- If any Astro/Tailwind API in this plan's code samples doesn't match what actually gets installed (`npm install` resolves to a version newer than assumed here), trust the installed version's build error messages and its own docs/CLI over this plan's exact syntax — the content, structure, and design decisions in this plan are load-bearing; exact framework syntax is not, and may have moved on since this plan was written.

---

## Content reference: resolved embed data

This table is the source of truth for Tasks 7 (project content migration). Each Flickr entry's `url`/`width`/`height` was fetched live from `https://www.flickr.com/services/oembed/?url=<page_url>&format=json` while writing this plan — use these values verbatim, do not re-derive them.

**Vimeo IDs** (→ `https://player.vimeo.com/video/<id>`): Runik's Cubes `99401865`, People Watching + `11126782`, Latent Light Life `99254639`, de:formed `99348701`, (un)sustainable `23981589`, SCAD Table `36293923`, In Motion `73442099`.

**YouTube ID** (→ `https://www.youtube.com/embed/<id>`): NOVIY Tables `MjJYCFb3XcI`.

**Flickr photos** (page URL → CDN image URL, width×height):
- `https://www.flickr.com/photos/okinp/14326897499/` → `https://live.staticflickr.com/3879/14326897499_fd324cda7b_c.jpg`, 780×585, alt "P1040385"
- `https://www.flickr.com/photos/okinp/14513496335/` → `https://live.staticflickr.com/3844/14513496335_0f50e058e4_c.jpg`, 780×439, alt "P1040405"
- `https://www.flickr.com/photos/okinp/14326918798/` → `https://live.staticflickr.com/3872/14326918798_ddacfed1db_c.jpg`, 780×520, alt "IMG_2294"
- `https://www.flickr.com/photos/okinp/14533610033/` → `https://live.staticflickr.com/3873/14533610033_b2743a2b3a_c.jpg`, 780×439, alt "5888574035_217db37537_o"
- `https://www.flickr.com/photos/okinp/14326922018/` → `https://live.staticflickr.com/5568/14326922018_b9d43a064d_c.jpg`, 780×439, alt "5889142592_3623df5383_o"
- `https://www.flickr.com/photos/okinp/14533612513/` → `https://live.staticflickr.com/5582/14533612513_1392cc8928_c.jpg`, 780×439, alt "5889143382_30da4c4a72_o"
- `https://www.flickr.com/photos/okinp/14326840320/` → `https://live.staticflickr.com/3905/14326840320_631c21bac3_c.jpg`, 780×439, alt "5888581947_b807c85d5e_o"
- `https://www.flickr.com/photos/okinp/14533614543/` → `https://live.staticflickr.com/3894/14533614543_7e0630133e_c.jpg`, 780×439, alt "5888584011_dc631ed19a_o"
- `https://www.flickr.com/photos/okinp/14326929888/` → `https://live.staticflickr.com/2929/14326929888_d7b8edf02c_c.jpg`, 780×398, alt "03"
- `https://www.flickr.com/photos/okinp/14512408122/` → `https://live.staticflickr.com/3868/14512408122_1a19e17b1c_c.jpg`, 780×400, alt "08"
- `https://www.flickr.com/photos/okinp/14533626693/` → `https://live.staticflickr.com/2904/14533626693_30d9e0ced2_c.jpg`, 780×404, alt "07"
- `https://www.flickr.com/photos/okinp/14533629023/` → `https://live.staticflickr.com/2934/14533629023_1b74363a64_c.jpg`, 780×520, alt "(un)sustainable"
- `https://www.flickr.com/photos/okinp/14513519655/` → `https://live.staticflickr.com/2908/14513519655_bf0270c84d_c.jpg`, 780×640, alt "photo2"
- `https://www.flickr.com/photos/okinp/14326857390/` → `https://live.staticflickr.com/2940/14326857390_f1fddc3732_c.jpg`, 780×520, alt "IMG_1089"
- `https://www.flickr.com/photos/okinp/14512132874/` → `https://live.staticflickr.com/2908/14512132874_c1ce44847c_c.jpg`, 780×520, alt "IMG_1093"
- `https://www.flickr.com/photos/okinp/14513521645/` → `https://live.staticflickr.com/3855/14513521645_9f692fc747_c.jpg`, 780×520, alt "IMG_1122"
- `https://www.flickr.com/photos/okinp/14513522545/` → `https://live.staticflickr.com/3923/14513522545_0a419d1837_c.jpg`, 780×520, alt "IMG_1127"
- `https://www.flickr.com/photos/okinp/14513524575/` → `https://live.staticflickr.com/5556/14513524575_a412865eb5_c.jpg`, 780×520, alt "IMG_0552"
- `https://www.flickr.com/photos/okinp/14490421286/` → `https://live.staticflickr.com/3842/14490421286_d97250d91e_c.jpg`, 780×520, alt "IMG_0846"
- `https://www.flickr.com/photos/okinp/14326926369/` → `https://live.staticflickr.com/3896/14326926369_83d32937b2_c.jpg`, 780×520, alt "IMG_0080"
- `https://www.flickr.com/photos/okinp/14304396250/` → `https://live.staticflickr.com/5559/14304396250_a3c50a22c1_b.jpg`, 1024×683, alt "IMG_3668"
- `https://www.flickr.com/photos/okinp/14326948308/` → `https://live.staticflickr.com/2917/14326948308_69c3cfd401_c.jpg`, 780×520, alt "IMG_3718"
- `https://www.flickr.com/photos/okinp/14326947538/` → `https://live.staticflickr.com/2917/14326947538_8d8d361aea_c.jpg`, 780×520, alt "IMG_3707"

**Standard embed HTML** (use these two shapes everywhere, filling in the video ID/title or Flickr data):

Video (Vimeo or YouTube):
```html
<div class="my-8 aspect-video w-full border border-neutral-300">
  <iframe src="EMBED_URL" title="TITLE" class="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
</div>
```

One or more Flickr photos in a row (group consecutive `{% oembed %}` Flickr calls into one grid):
```html
<div class="my-8 grid gap-4 sm:grid-cols-2">
  <a href="PAGE_URL" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="CDN_URL" width="W" height="H" alt="ALT" loading="lazy" class="h-auto w-full" />
  </a>
  <!-- repeat <a> per photo in the group -->
</div>
```

---

### Task 1: Scaffold the Astro project

**Files:**
- Create: `package.json`
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `src/pages/index.astro` (temporary placeholder — replaced in Task 10)
- Test: manual build check (no test framework in this project; static-site "tests" throughout this plan are `astro build` succeeding plus grepping `dist/` for expected output)

**Interfaces:**
- Produces: a working `npm run build` / `npm run dev` / `npm run preview` toolchain that every later task depends on. Produces the path convention `src/pages/**` for routes and `astro.config.mjs`'s `site` value (`https://nikolaspsaroudakis.com`) that Task 11 (RSS) and `Layout.astro`'s canonical URL depend on.

- [ ] **Step 1: Write `package.json`**

```json
{
  "name": "nikolaspsaroudakis-com",
  "type": "module",
  "version": "0.1.0",
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview"
  },
  "dependencies": {
    "astro": "^5.0.0"
  }
}
```

- [ ] **Step 2: Install dependencies**

Run: `npm install`
Expected: installs `astro` (resolves to whatever the latest 5.x release is) and creates `package-lock.json`, `node_modules/`.

- [ ] **Step 3: Write `astro.config.mjs`**

```js
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://nikolaspsaroudakis.com',
});
```

- [ ] **Step 4: Write `tsconfig.json`**

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"]
}
```

- [ ] **Step 5: Write a temporary placeholder homepage**

Create `src/pages/index.astro`:

```astro
---
---
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Astro scaffold OK</title>
  </head>
  <body>
    <h1>Astro scaffold OK</h1>
  </body>
</html>
```

- [ ] **Step 6: Verify the build works**

Run: `npm run build`
Expected: exits 0, creates `dist/index.html`. Run `grep -q "Astro scaffold OK" dist/index.html && echo PASS` — expect `PASS`.

- [ ] **Step 7: Add Tailwind via the official Astro CLI**

Run: `npx astro add tailwind -y`
Expected: this installs the Tailwind integration matching whatever Astro/Tailwind versions actually got installed in Step 2, and wires it into `astro.config.mjs` and a generated CSS file automatically. **Inspect what it changed** (`git diff`) — note the path of the CSS file it created or modified (commonly `src/styles/global.css`). If it used a different path, either accept that path and use it consistently in Task 4, or move its Tailwind import line into `src/styles/global.css` and use that path going forward — later tasks assume `src/styles/global.css` exists and contains the Tailwind import.

- [ ] **Step 8: Re-verify the build**

Run: `npm run build`
Expected: exits 0 again.

- [ ] **Step 9: Commit**

```bash
git add package.json package-lock.json astro.config.mjs tsconfig.json src/pages/index.astro src/styles/
git commit -m "Scaffold Astro project with Tailwind"
```

---

### Task 2: Content collections schema

**Files:**
- Create: `src/content/config.ts`
- Test: temporary fixture files under `src/content/blog/` (deleted at the end of this task)

**Interfaces:**
- Consumes: nothing new.
- Produces: two collections, `blog` and `projects`, importable elsewhere via `getCollection('blog')` / `getCollection('projects')` and `render(entry)` from `astro:content`. Schema fields — `blog`: `title: string`, `date: Date`, `tags: string[]` (defaults to `[]`). `projects`: `title: string`, `date: Date`, `madeWith?: string`, `technology?: string`, `frontImageUrl: string` (URL, required). Entry `.id` is the filename (without extension) relative to the collection's directory — this is what later tasks use as the URL slug.

- [ ] **Step 1: Write the collections config**

Create `src/content/config.ts`:

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    madeWith: z.string().optional(),
    technology: z.string().optional(),
    frontImageUrl: z.string().url(),
  }),
});

export const collections = { blog, projects };
```

If `npx astro --version` reports a major version other than 5, and `npm run build` in Step 3 below fails with an error about `defineCollection`, `glob`, or `astro/loaders` not existing, check that version's content collections documentation for the current loader/schema API and adjust this file accordingly — the two collection names (`blog`, `projects`) and their field lists above must stay the same either way, since later tasks depend on those exact names and fields.

- [ ] **Step 2: Write a failing fixture (red)**

Create `src/content/blog/_schema-test.md`:

```markdown
---
date: 2020-01-01
---

Missing the required title field.
```

- [ ] **Step 3: Verify the build fails on the bad fixture**

Run: `npm run build`
Expected: fails, with an error referencing the missing/invalid `title` field in `_schema-test.md`.

- [ ] **Step 4: Fix the fixture (green)**

Edit `src/content/blog/_schema-test.md`:

```markdown
---
title: "Schema test"
date: 2020-01-01
tags: ["test"]
---

Valid now.
```

- [ ] **Step 5: Verify the build passes**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 6: Delete the fixture**

Run: `rm src/content/blog/_schema-test.md`
Verify: `npm run build` still exits 0 (empty `blog` collection is valid — no entries yet).

- [ ] **Step 7: Commit**

```bash
git add src/content/config.ts
git commit -m "Add blog and projects content collection schemas"
```

---

### Task 3: Design tokens (fonts + shared typography)

**Files:**
- Modify: `src/styles/global.css` (created by `astro add tailwind` in Task 1 — if that step produced a different filename, use that file instead, but keep referring to it as `src/styles/global.css` in Task 4's import; rename/move it now if needed)

**Interfaces:**
- Produces: a `.content` CSS class (base typography for rendered markdown bodies — used by `PostLayout.astro`, `ProjectLayout.astro`, and `about.astro` in later tasks) and global `body`/`.font-mono` font-family rules. Produces the two Google Fonts loaded globally: Inter (body) and IBM Plex Mono (metadata/nav — referenced via Tailwind's `font-mono` utility, which this task overrides to point at IBM Plex Mono instead of Tailwind's default monospace stack).

- [ ] **Step 1: Append typography rules to the global stylesheet**

Open `src/styles/global.css` (keep whatever Tailwind import line `astro add tailwind` put at the top — do not remove it) and append:

```css
body {
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
}

.font-mono {
  font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
}

.content p {
  margin-bottom: 1.25em;
  line-height: 1.7;
}

.content :is(h2, h3, h4) {
  font-weight: 600;
  margin-top: 2em;
  margin-bottom: 0.5em;
}

.content a {
  text-decoration: underline;
  text-underline-offset: 2px;
}

.content a:hover {
  color: #ea580c;
}

.content ul,
.content ol {
  margin-bottom: 1.25em;
  padding-left: 1.5em;
}

.content ul {
  list-style: disc;
}

.content ol {
  list-style: decimal;
}
```

- [ ] **Step 2: Verify the build still passes**

Run: `npm run build`
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add src/styles/global.css
git commit -m "Add base typography styles and font stack"
```

---

### Task 4: Base Layout, Header, Footer

**Files:**
- Create: `src/layouts/Layout.astro`
- Create: `src/components/Header.astro`
- Create: `src/components/Footer.astro`
- Modify: `src/pages/index.astro` (swap the Task 1 placeholder for a minimal page using the new `Layout`, so this task is independently verifiable)

**Interfaces:**
- Consumes: `src/styles/global.css` (Task 3).
- Produces: `Layout.astro` accepting `Props = { title?: string; description?: string }`, rendering `<Header />`, a `<main>` with a `<slot />`, and `<Footer />`. Every later page imports this as `../layouts/Layout.astro` (or `../../layouts/Layout.astro` for nested routes) and `PostLayout`/`ProjectLayout` (Tasks 5 and 8) wrap it.

- [ ] **Step 1: Write `Header.astro`**

Create `src/components/Header.astro`:

```astro
---
const nav = [
  { href: '/projects/', label: 'projects' },
  { href: '/blog/', label: 'blog' },
  { href: '/about/', label: 'about' },
];
const currentPath = Astro.url.pathname;
---
<header class="border-b border-neutral-300">
  <div class="mx-auto flex max-w-4xl flex-wrap items-baseline justify-between gap-4 px-4 py-6">
    <a href="/" class="text-lg font-semibold tracking-tight">Nikolas Psaroudakis</a>
    <nav>
      <ul class="flex gap-6 font-mono text-sm uppercase tracking-wide">
        {nav.map((item) => (
          <li>
            <a
              href={item.href}
              class={`hover:text-orange-600 ${currentPath.startsWith(item.href) ? 'text-orange-600' : 'text-neutral-700'}`}
              aria-current={currentPath.startsWith(item.href) ? 'page' : undefined}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  </div>
</header>
```

Note: active-state is computed here at build time from `Astro.url.pathname` (known per static page at build time) — this replaces the old jQuery runtime nav-highlighter with zero client-side JavaScript.

- [ ] **Step 2: Write `Footer.astro`**

Create `src/components/Footer.astro`:

```astro
---
const year = new Date().getFullYear();
---
<footer class="mx-auto max-w-4xl px-4 py-10 font-mono text-xs text-neutral-500">
  <p>&copy; {year} Nikolas Psaroudakis · <a href="/feed.xml" class="hover:text-orange-600">RSS</a></p>
</footer>
```

- [ ] **Step 3: Write `Layout.astro`**

Create `src/layouts/Layout.astro`:

```astro
---
import Header from '../components/Header.astro';
import Footer from '../components/Footer.astro';
import '../styles/global.css';

interface Props {
  title?: string;
  description?: string;
}

const { title, description = 'The portfolio of Nikolas Psaroudakis' } = Astro.props;
const pageTitle = title ? `${title} — Nikolas Psaroudakis` : 'Nikolas Psaroudakis';
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{pageTitle}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={new URL(Astro.url.pathname, Astro.site)} />
    <link rel="alternate" type="application/rss+xml" title="Nikolas Psaroudakis" href="/feed.xml" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="min-h-screen bg-white text-neutral-900 antialiased">
    <Header />
    <main class="mx-auto max-w-4xl px-4 py-10">
      <slot />
    </main>
    <Footer />
  </body>
</html>
```

- [ ] **Step 4: Replace the placeholder homepage to prove the layout renders**

Replace the contents of `src/pages/index.astro`:

```astro
---
import Layout from '../layouts/Layout.astro';
---
<Layout>
  <h1 class="text-3xl font-semibold">Layout scaffold OK</h1>
</Layout>
```

- [ ] **Step 5: Verify**

Run: `npm run build`
Expected: exits 0. Run `grep -q "Layout scaffold OK" dist/index.html && grep -q "projects" dist/index.html && echo PASS` — expect `PASS` (second grep confirms the nav rendered).

- [ ] **Step 6: Commit**

```bash
git add src/layouts/Layout.astro src/components/Header.astro src/components/Footer.astro src/pages/index.astro
git commit -m "Add base Layout, Header, and Footer components"
```

---

### Task 5: Blog section (content + layout + index + detail page)

**Files:**
- Create: `src/content/blog/lazy-buddhist.md`
- Create: `src/layouts/PostLayout.astro`
- Create: `src/components/PostListItem.astro`
- Create: `src/pages/blog/index.astro`
- Create: `src/pages/blog/[slug].astro`

**Interfaces:**
- Consumes: `blog` collection (Task 2), `Layout.astro` (Task 4).
- Produces: `PostListItem.astro` accepting `Props = { post: CollectionEntry<'blog'> }` — reused by Task 6 (tag pages). Route `/blog/lazy-buddhist/`.

- [ ] **Step 1: Migrate the one blog post**

Create `src/content/blog/lazy-buddhist.md` (fixes a broken reference-style link for "Schmiede" in the original — `[Schmiede][http://www.schmiede.ca\n]` was invalid Markdown and rendered as a dead link):

```markdown
---
title: "Lazy Bhuddist"
date: 2015-01-19
tags: ["subnet"]
---

Lazy Bhuddist is a project that combines electronics, code and hardware.

It is supported by [Subnet](http://www.subnet.at) and [Schmiede](http://www.schmiede.ca).
```

- [ ] **Step 2: Write `PostLayout.astro`**

Create `src/layouts/PostLayout.astro`:

```astro
---
import Layout from './Layout.astro';

interface Props {
  title: string;
  date: Date;
  tags: string[];
}

const { title, date, tags } = Astro.props;
const formattedDate = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
---
<Layout title={title}>
  <article>
    <header class="mb-8 border-b border-neutral-300 pb-6">
      <h1 class="text-2xl font-semibold tracking-tight">{title}</h1>
      <p class="mt-2 font-mono text-xs uppercase tracking-wide text-neutral-500">
        {formattedDate}
        {tags.length > 0 && (
          <>
            {' · '}
            {tags.map((tag, i) => (
              <>
                <a href={`/blog/tags/${tag}/`} class="hover:text-orange-600">{tag}</a>{i < tags.length - 1 ? ', ' : ''}
              </>
            ))}
          </>
        )}
      </p>
    </header>
    <div class="content">
      <slot />
    </div>
  </article>
</Layout>
```

- [ ] **Step 3: Write `PostListItem.astro`**

Create `src/components/PostListItem.astro`:

```astro
---
import type { CollectionEntry } from 'astro:content';

interface Props {
  post: CollectionEntry<'blog'>;
}

const { post } = Astro.props;
const formattedDate = post.data.date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
---
<li class="border-b border-neutral-200 pb-8">
  <p class="font-mono text-xs uppercase tracking-wide text-neutral-500">{formattedDate}</p>
  <h2 class="mt-1 text-lg font-semibold">
    <a href={`/blog/${post.id}/`} class="hover:text-orange-600">{post.data.title}</a>
  </h2>
  {post.data.tags.length > 0 && (
    <p class="mt-2 font-mono text-xs text-neutral-500">
      {post.data.tags.map((tag, i) => (
        <>
          <a href={`/blog/tags/${tag}/`} class="hover:text-orange-600">{tag}</a>{i < post.data.tags.length - 1 ? ', ' : ''}
        </>
      ))}
    </p>
  )}
</li>
```

- [ ] **Step 4: Write the blog index page**

Create `src/pages/blog/index.astro`:

```astro
---
import Layout from '../../layouts/Layout.astro';
import PostListItem from '../../components/PostListItem.astro';
import { getCollection } from 'astro:content';

const posts = (await getCollection('blog')).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
---
<Layout title="Blog">
  <h1 class="mb-8 font-mono text-xs uppercase tracking-widest text-neutral-500">Blog</h1>
  <ul class="space-y-8">
    {posts.map((post) => <PostListItem post={post} />)}
  </ul>
  <p class="mt-10 font-mono text-xs text-neutral-500">
    <a href="/feed.xml" class="hover:text-orange-600">Subscribe via RSS</a>
  </p>
</Layout>
```

- [ ] **Step 5: Write the blog detail page**

Create `src/pages/blog/[slug].astro`:

```astro
---
import { getCollection, render } from 'astro:content';
import PostLayout from '../../layouts/PostLayout.astro';

export async function getStaticPaths() {
  const posts = await getCollection('blog');
  return posts.map((post) => ({
    params: { slug: post.id },
    props: { post },
  }));
}

const { post } = Astro.props;
const { Content } = await render(post);
---
<PostLayout title={post.data.title} date={post.data.date} tags={post.data.tags}>
  <Content />
</PostLayout>
```

- [ ] **Step 6: Verify**

Run: `npm run build`
Expected: exits 0, creates `dist/blog/index.html` and `dist/blog/lazy-buddhist/index.html`.
Run: `grep -q "Lazy Bhuddist" dist/blog/index.html && grep -q "combines electronics" dist/blog/lazy-buddhist/index.html && echo PASS` — expect `PASS`.

- [ ] **Step 7: Commit**

```bash
git add src/content/blog/lazy-buddhist.md src/layouts/PostLayout.astro src/components/PostListItem.astro src/pages/blog/index.astro "src/pages/blog/[slug].astro"
git commit -m "Add blog section: content, layout, index, and detail page"
```

---

### Task 6: Blog tag pages

**Files:**
- Create: `src/pages/blog/tags/[tag].astro`

**Interfaces:**
- Consumes: `blog` collection, `PostListItem.astro` (Task 5).
- Produces: route `/blog/tags/<tag>/` for every tag found across all blog posts (currently just `subnet`).

- [ ] **Step 1: Write the tag page route**

Create `src/pages/blog/tags/[tag].astro`:

```astro
---
import { getCollection } from 'astro:content';
import Layout from '../../../layouts/Layout.astro';
import PostListItem from '../../../components/PostListItem.astro';

export async function getStaticPaths() {
  const posts = await getCollection('blog');
  const tags = [...new Set(posts.flatMap((post) => post.data.tags))];
  return tags.map((tag) => {
    const filtered = posts
      .filter((post) => post.data.tags.includes(tag))
      .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
    return {
      params: { tag },
      props: { tag, posts: filtered },
    };
  });
}

const { tag, posts } = Astro.props;
---
<Layout title={`Tag: ${tag}`}>
  <h1 class="mb-8 font-mono text-xs uppercase tracking-widest text-neutral-500">
    Posts tagged &ldquo;{tag}&rdquo;
  </h1>
  <ul class="space-y-8">
    {posts.map((post) => <PostListItem post={post} />)}
  </ul>
</Layout>
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: creates `dist/blog/tags/subnet/index.html`.
Run: `grep -q "Lazy Bhuddist" dist/blog/tags/subnet/index.html && echo PASS` — expect `PASS`.

- [ ] **Step 3: Commit**

```bash
git add "src/pages/blog/tags/[tag].astro"
git commit -m "Add blog tag pages"
```

---

### Task 7: Migrate project content (all 10 posts)

**Files:**
- Create: `src/content/projects/runiks-cubes.md`
- Create: `src/content/projects/people-watching-plus.md`
- Create: `src/content/projects/latent-light-life.md`
- Create: `src/content/projects/noviy-wall.md`
- Create: `src/content/projects/noviy-tables.md`
- Create: `src/content/projects/deformed.md`
- Create: `src/content/projects/un-sustainable.md`
- Create: `src/content/projects/avgo.md`
- Create: `src/content/projects/scad-table.md`
- Create: `src/content/projects/in-motion.md`

**Interfaces:**
- Consumes: `projects` collection schema (Task 2), embed HTML shapes from the "Content reference" section above.
- Produces: 10 valid `projects` collection entries. No pages consume them yet (that's Task 8) — this task's test is schema validation via `npm run build`, which validates every collection entry regardless of whether a page renders it.

- [ ] **Step 1: Create `src/content/projects/runiks-cubes.md`**

```markdown
---
title: "Runik's Cubes"
date: 2009-12-24
madeWith: "Rune Madsen"
technology: "Arduino, Sensors, XBee, Processing"
frontImageUrl: "https://farm3.staticflickr.com/2924/14321057770_ddd48f542a_o.png"
---

<div class="my-8 aspect-video w-full border border-neutral-300">
  <iframe src="https://player.vimeo.com/video/99401865" title="Runik's Cubes" class="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
</div>

*Runik's Cubes* is a set of cubes that can be used to wirelessly control music and video through midi.

Each cube has a 3-axis gyroscope, a 3-axis accelerometer, plus wireless communication and built-in battery. This allows the user to turn and rotate the cubes without any wires attached. In one setup the user can change musical instruments by turning the left cube. By turning the right cube, the user can select between several parameters in the selected instrument. By rotating the left cube, the user can manipulate these parameters, e.g. turning down the volume, applying distortion or adding delay to the instrument.

The cubes were created as a final project for the Introduction to Physical Computing [class](http://itp.nyu.edu/physcomp/) at ITP taught by [Tom Igoe](http://tigoe.net/).

Runik's Cubes have appeared with their old name ( Super Duper Cubes ) in:

- [Engadget](http://www.engadget.com/2009/12/23/highlights-from-nyus-itp-winter-show-2009/)
- [Adafruit](http://www.adafruit.com/blog/2009/12/22/itp-winter-show-2009-our-favorites/)
- [ITP Winter Show '09](http://itp.nyu.edu/shows/winter2009/super-duper-cubes/)

Runik's Cubes is a project created with [Rune Madsen](http://runemadsen.com/).

<div class="my-8 grid gap-4 sm:grid-cols-2">
  <a href="https://www.flickr.com/photos/okinp/14326897499/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/3879/14326897499_fd324cda7b_c.jpg" width="780" height="585" alt="P1040385" loading="lazy" class="h-auto w-full" />
  </a>
  <a href="https://www.flickr.com/photos/okinp/14513496335/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/3844/14513496335_0f50e058e4_c.jpg" width="780" height="439" alt="P1040405" loading="lazy" class="h-auto w-full" />
  </a>
</div>
```

- [ ] **Step 2: Create `src/content/projects/people-watching-plus.md`**

```markdown
---
title: "People Watching +"
date: 2010-05-01
madeWith: "Rune Madsen, Scott Wayne Indiana, Nien Lam"
frontImageUrl: "https://farm8.staticflickr.com/7519/16314167836_a0952e0799_o.jpg"
---

<div class="my-8 aspect-video w-full border border-neutral-300">
  <iframe src="https://player.vimeo.com/video/11126782" title="People Watching +" class="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
</div>

A common phrase in any metropolis is the term *people watching*. This game takes the restful past-time and adds an interactive element.

In collaboration with [Rune Madsen](http://www.runemadsen.com), [Scott Wayne Indiana](http://www.39forks.com) & [Nien Lam](http://www.nienlam.com/).

The game debuted in [Come Out & Play 2010, NY](http://www.comeoutandplay.org/2010_peoplewatchingplus.php) and the video is featured in Banksy's documentary [The Antics Roadshow](http://www.imdb.com/title/tt2054815/).
```

- [ ] **Step 3: Create `src/content/projects/latent-light-life.md`**

```markdown
---
title: "Latent Light Life"
date: 2010-05-08
madeWith: "Michael Doherty"
technology: "OpenFrameworks"
frontImageUrl: "https://farm6.staticflickr.com/5521/14504321601_1aa4f870e2_o.png"
---

<div class="my-8 aspect-video w-full border border-neutral-300">
  <iframe src="https://player.vimeo.com/video/99254639" title="Latent Light Life" class="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
</div>

*Latent Light Life* is an interactive video installation, where participants use their voice to scare light creatures out of hiding.

As cars are cleared-off of streets and the sun sets, life forms made out of light begin to emerge from street objects such as fire hydrants and newspaper stands. When participants yell, speak, or sing at these street objects, the light creatures are encouraged to come out of hiding.

Latent Light Life has been displayed in the ITP Spring '10 Show and the 2010 Vimeo Festival & Awards [Vimeo World](http://www.artslant.com/ny/events/show/130230-vimeo-festival-awards-presents-vimeo-world/) pop-up gallery in NYC.

Latent Light Life was created with [Michael Doherty](http://neufuture.com/) in OpenFrameworks.

<div class="my-8 grid gap-4 sm:grid-cols-2">
  <a href="https://www.flickr.com/photos/okinp/14326918798/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/3872/14326918798_ddacfed1db_c.jpg" width="780" height="520" alt="IMG_2294" loading="lazy" class="h-auto w-full" />
  </a>
</div>
```

- [ ] **Step 4: Create `src/content/projects/noviy-wall.md`**

```markdown
---
title: "Franco-Russian Poster Wall"
date: 2010-08-30
madeWith: "Potion"
technology: "C++, OpenGL, PoCode"
frontImageUrl: "https://farm6.staticflickr.com/5528/14507713505_a5364ee96a_o.png"
---

<div class="my-8 grid gap-4 sm:grid-cols-2">
  <a href="https://www.flickr.com/photos/okinp/14533610033/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/3873/14533610033_b2743a2b3a_c.jpg" width="780" height="439" alt="5888574035_217db37537_o" loading="lazy" class="h-auto w-full" />
  </a>
</div>

The *Franco-Russian Poster Wall* is one of the interactive projects [Potion](http://www.potiondesign.com) created for the Moscow based Noviy Restaurant & Bar.

I worked on the wall project - while a developer intern at Potion - during the summer of 2010, making the posters tearable. The project was created in a precursor of Potion's open source - C++ based framework, [PoCode](http://www.pocode.org/).

The NOVIY project has received several awards, including:

- The I.D. magazine's [Annual Design Review award](http://annualdesignreview.id-mag.com/2011-category-winners/interactive/) (Interactive, 2011).
- The [CommArts award](http://www.commarts.com/interactive/cai12/noviytables.html) (Interactives, 2012).

More info about the project can be found in Potion's [website](http://www.potiondesign.com/project/noviytables/).

*Credits*

- Caroline Oh, Sooyun Yun, *graphic designers*
- Jared Schiffman, Phillip Tiongson, *principals*
- Andrea Bradshaw, Josh Fisher, Thomas Gerhardt, Nikolas Psaroudakis, *developers*
- Potion (New York, NY), *project design and development*
- NOVIY, *client*

<div class="my-8 grid gap-4 sm:grid-cols-2">
  <a href="https://www.flickr.com/photos/okinp/14326922018/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/5568/14326922018_b9d43a064d_c.jpg" width="780" height="439" alt="5889142592_3623df5383_o" loading="lazy" class="h-auto w-full" />
  </a>
  <a href="https://www.flickr.com/photos/okinp/14533612513/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/5582/14533612513_1392cc8928_c.jpg" width="780" height="439" alt="5889143382_30da4c4a72_o" loading="lazy" class="h-auto w-full" />
  </a>
</div>
```

- [ ] **Step 5: Create `src/content/projects/noviy-tables.md`**

```markdown
---
title: "NOVIY Tables"
date: 2010-08-31
madeWith: "Potion"
technology: "C++, OpenGL, PoCode"
frontImageUrl: "https://farm6.staticflickr.com/5571/14506361334_38b5e43cd5_o.png"
---

<div class="my-8 aspect-video w-full border border-neutral-300">
  <iframe src="https://www.youtube.com/embed/MjJYCFb3XcI" title="NOVIY Tables" class="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
</div>

The *NOVIY Tables* is one of the interactive projects [Potion](http://www.potiondesign.com) created for the Moscow based Noviy Restaurant & Bar.

I worked on the tables project - while a developer intern at Potion - during the summer of 2010, creating interactive graphics for it. The project was created in a precursor of Potion's open source - C++ based framework, [PoCode](http://www.pocode.org/).

The NOVIY project has received several awards, including:

- The I.D. magazine's [Annual Design Review award](http://annualdesignreview.id-mag.com/2011-category-winners/interactive/) (Interactive, 2011).
- The [CommArts award](http://www.commarts.com/interactive/cai12/noviytables.html) (Interactives, 2012).

More info about the project can be found in Potion's [website](http://www.potiondesign.com/project/noviytables/).

*Credits*

- Caroline Oh, Sooyun Yun, *graphic designers*
- Jared Schiffman, Phillip Tiongson, *principals*
- Andrea Bradshaw, Josh Fisher, Thomas Gerhardt, Nikolas Psaroudakis, *developers*
- Potion (New York, NY), *project design and development*
- NOVIY, *client*

<div class="my-8 grid gap-4 sm:grid-cols-2">
  <a href="https://www.flickr.com/photos/okinp/14326840320/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/3905/14326840320_631c21bac3_c.jpg" width="780" height="439" alt="5888581947_b807c85d5e_o" loading="lazy" class="h-auto w-full" />
  </a>
  <a href="https://www.flickr.com/photos/okinp/14533614543/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/3894/14533614543_7e0630133e_c.jpg" width="780" height="439" alt="5888584011_dc631ed19a_o" loading="lazy" class="h-auto w-full" />
  </a>
</div>
```

- [ ] **Step 6: Create `src/content/projects/deformed.md`**

```markdown
---
title: "de:formed"
date: 2010-11-14
madeWith: "Tamar Ziv"
technology: "OpenFrameworks"
frontImageUrl: "https://farm4.staticflickr.com/3904/14503819321_d26a661d93_o_d.png"
---

<div class="my-8 aspect-video w-full border border-neutral-300">
  <iframe src="https://player.vimeo.com/video/99348701" title="de:formed" class="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
</div>

**de:formed** is a project created for the 120ft (36.6m) long video wall at the [IAC](http://iac.com/) headquarters in NYC. It was coded in OpenFrameworks and employed a multiprojector / multicomputer setup.

Inspired by the work of Ryoji Ikeda, sine waves were used as graphic generators to create the desired digital aesthetic.

de:formed is a collaborative project with [Tamar Ziv](http://www.tamarziv.com/).

<div class="my-8 grid gap-4 sm:grid-cols-2">
  <a href="https://www.flickr.com/photos/okinp/14326929888/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/2929/14326929888_d7b8edf02c_c.jpg" width="780" height="398" alt="03" loading="lazy" class="h-auto w-full" />
  </a>
  <a href="https://www.flickr.com/photos/okinp/14512408122/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/3868/14512408122_1a19e17b1c_c.jpg" width="780" height="400" alt="08" loading="lazy" class="h-auto w-full" />
  </a>
  <a href="https://www.flickr.com/photos/okinp/14533626693/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/2904/14533626693_30d9e0ced2_c.jpg" width="780" height="404" alt="07" loading="lazy" class="h-auto w-full" />
  </a>
</div>
```

- [ ] **Step 7: Create `src/content/projects/un-sustainable.md`**

```markdown
---
title: "(un)sustainable"
date: 2011-05-31
technology: "Arduino, Laser Cutting"
frontImageUrl: "https://farm6.staticflickr.com/5490/14525647443_3c7b93742e_o.png"
---

<div class="my-8 aspect-video w-full border border-neutral-300">
  <iframe src="https://player.vimeo.com/video/23981589" title="(un)sustainable" class="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
</div>

**Using sustainable energy to harm the environment**

*(un)sustainable* is a project that consists of a lighting device that uses sustainable energy in an unconventional way. It is a reaction to the sustainable everything trend in design, advertising and consuming.

The project aims to highlight the paradoxical behavior of environmentally conscious uber-cosumers by creating and highlighting another paradox. It uses a sustainable form of energy to produce the opposite effect of the expected one and harm the environment.

The device is connected to the electrical grid and draws power from it, but uses wind power to sense the intensity at which it needs to operate. The operation of the device ensures that non-green energy is consumed when least needed, while wasting natural resources.

This project wouldn't be possible without the very kind donation of anemometer rotors by [Inspeed](http://inspeed.com/).

<div class="my-8 grid gap-4 sm:grid-cols-2">
  <a href="https://www.flickr.com/photos/okinp/14533629023/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/2934/14533629023_1b74363a64_c.jpg" width="780" height="520" alt="(un)sustainable" loading="lazy" class="h-auto w-full" />
  </a>
  <a href="https://www.flickr.com/photos/okinp/14513519655/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/2908/14513519655_bf0270c84d_c.jpg" width="780" height="640" alt="photo2" loading="lazy" class="h-auto w-full" />
  </a>
</div>
```

- [ ] **Step 8: Create `src/content/projects/avgo.md`**

```markdown
---
title: "Avgo"
date: 2011-06-19
madeWith: "Michael Doherty"
technology: "Vectorworks, CNC Milling"
frontImageUrl: "https://farm3.staticflickr.com/2897/14317492280_442fcb43b6_o.png"
---

<div class="my-8 grid gap-4 sm:grid-cols-2">
  <a href="https://www.flickr.com/photos/okinp/14326857390/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/2940/14326857390_f1fddc3732_c.jpg" width="780" height="520" alt="IMG_1089" loading="lazy" class="h-auto w-full" />
  </a>
</div>

*Avgo* is a chair that was inspired by Henrik Thor-Larsen's *Ovalia* egg shaped chair. It was designed in Vectorworks and fabricated using a CNC mill. No glue or screws were used in the assembly of the chair, since the slices were press-fitted together.

Avgo was featured in [Core77](http://www.core77.com/gallery/itp-spring-show-2011/70.asp) and exhibited in [3rd Ward](http://en.wikipedia.org/wiki/3rd_Ward_Brooklyn) and the ITP Spring Show in 2011.

Avgo was designed and fabricated with [Michael Doherty](http://neufuture.com/).

<div class="my-8 grid gap-4 sm:grid-cols-2">
  <a href="https://www.flickr.com/photos/okinp/14512132874/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/2908/14512132874_c1ce44847c_c.jpg" width="780" height="520" alt="IMG_1093" loading="lazy" class="h-auto w-full" />
  </a>
  <a href="https://www.flickr.com/photos/okinp/14513521645/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/3855/14513521645_9f692fc747_c.jpg" width="780" height="520" alt="IMG_1122" loading="lazy" class="h-auto w-full" />
  </a>
  <a href="https://www.flickr.com/photos/okinp/14513522545/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/3923/14513522545_0a419d1837_c.jpg" width="780" height="520" alt="IMG_1127" loading="lazy" class="h-auto w-full" />
  </a>
</div>
```

- [ ] **Step 9: Create `src/content/projects/scad-table.md`**

```markdown
---
title: "SCAD Museum of Art: Table"
date: 2012-02-09
madeWith: "Pentagram"
technology: "C++, OpenGL, Cinder"
frontImageUrl: "https://farm4.staticflickr.com/3916/14489867282_ce93833abc_o.png"
---

<div class="my-8 aspect-video w-full border border-neutral-300">
  <iframe src="https://player.vimeo.com/video/36293923" title="SCAD Museum of Art: Table" class="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
</div>

The SCAD Museum of Art table was designed & made by [Pentagram](http://www.pentagram.com/) and is an interactive table commissioned by [SCAD](http://www.scad.edu/) for the entrance hall of the museum.

The software was entirely written in C++ / OpenGL using [Cinder](http://libcinder.org).

*Project Team*

- [Eddie Opara](http://www.pentagram.com/partners/#/417/), partner-in-charge and designer
- Frank LaRocca, Ken Deegan and Kate Pincott, designers
- Nien Lam, Nikolas Psaroudakis and Ekene Ijeoma, developers
- Erin Wahed, project manager
- Industrial design by Robert Langhorn.

Detailed information can be found in the original project [page](http://new.pentagram.com/2012/02/new-work-scad-museum-of-art/).

<div class="my-8 grid gap-4 sm:grid-cols-2">
  <a href="https://www.flickr.com/photos/okinp/14513524575/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/5556/14513524575_a412865eb5_c.jpg" width="780" height="520" alt="IMG_0552" loading="lazy" class="h-auto w-full" />
  </a>
  <a href="https://www.flickr.com/photos/okinp/14490421286/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/3842/14490421286_d97250d91e_c.jpg" width="780" height="520" alt="IMG_0846" loading="lazy" class="h-auto w-full" />
  </a>
  <a href="https://www.flickr.com/photos/okinp/14326926369/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/3896/14326926369_83d32937b2_c.jpg" width="780" height="520" alt="IMG_0080" loading="lazy" class="h-auto w-full" />
  </a>
</div>
```

- [ ] **Step 10: Create `src/content/projects/in-motion.md`**

Note: fixes a broken `http://http://...` doubled-protocol link (a pre-existing typo in the original) to `http://www.orffinstitut.at/`.

```markdown
---
title: "In Motion"
date: 2013-04-27
madeWith: "FH Salzburg"
technology: "C++, OpenGL, Cinder, Thermal Imaging"
frontImageUrl: "https://farm3.staticflickr.com/2930/14490091692_d6efb725ba_o.jpg"
---

<div class="my-8 aspect-video w-full border border-neutral-300">
  <iframe src="https://player.vimeo.com/video/73442099" title="In Motion" class="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>
</div>

*In Motion* is an improvisational dance performance with interactive sound and visuals and is the result of a collaboration with 8th Semester students of the [Orff Institute](http://www.orffinstitut.at/) in Salzburg.

The project was done with: Thomas Wagner & Gerlinde Emsenhuber, while at the MMT department of [FH Salzburg](http://www.fh-salzburg.ac.at/).

Some more information can be found in the [project](http://www.pels.at/in-motion/) page.

<div class="my-8 grid gap-4 sm:grid-cols-2">
  <a href="https://www.flickr.com/photos/okinp/14304396250/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/5559/14304396250_a3c50a22c1_b.jpg" width="1024" height="683" alt="IMG_3668" loading="lazy" class="h-auto w-full" />
  </a>
  <a href="https://www.flickr.com/photos/okinp/14326948308/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/2917/14326948308_69c3cfd401_c.jpg" width="780" height="520" alt="IMG_3718" loading="lazy" class="h-auto w-full" />
  </a>
  <a href="https://www.flickr.com/photos/okinp/14326947538/" target="_blank" rel="noopener noreferrer" class="block border border-neutral-300">
    <img src="https://live.staticflickr.com/2917/14326947538_8d8d361aea_c.jpg" width="780" height="520" alt="IMG_3707" loading="lazy" class="h-auto w-full" />
  </a>
</div>
```

- [ ] **Step 11: Verify all 10 files pass schema validation**

Run: `npm run build`
Expected: exits 0 (validates all 10 entries against the `projects` schema even though no page renders them yet).

- [ ] **Step 12: Commit**

```bash
git add src/content/projects/
git commit -m "Migrate all 10 project posts with resolved embed HTML"
```

---

### Task 8: Projects section (layout + card + index + detail page)

**Files:**
- Create: `src/layouts/ProjectLayout.astro`
- Create: `src/components/ProjectCard.astro`
- Create: `src/pages/projects/index.astro`
- Create: `src/pages/projects/[slug].astro`

**Interfaces:**
- Consumes: `projects` collection (Tasks 2, 7), `Layout.astro` (Task 4).
- Produces: `ProjectCard.astro` accepting `Props = { project: CollectionEntry<'projects'> }` — reused by Task 10 (homepage). Routes `/projects/` and `/projects/<slug>/` for all 10 posts.

- [ ] **Step 1: Write `ProjectLayout.astro`**

Create `src/layouts/ProjectLayout.astro`:

```astro
---
import Layout from './Layout.astro';

interface Props {
  title: string;
  date: Date;
  madeWith?: string;
  technology?: string;
}

const { title, date, madeWith, technology } = Astro.props;
const year = date.getFullYear();
---
<Layout title={title}>
  <article>
    <header class="mb-8 flex items-baseline justify-between border-b border-neutral-300 pb-6">
      <h1 class="text-2xl font-semibold tracking-tight">{title}</h1>
      <span class="font-mono text-sm text-neutral-500">{year}</span>
    </header>
    {(madeWith || technology) && (
      <aside class="mb-8 grid gap-2 border border-neutral-300 p-4 font-mono text-xs uppercase tracking-wide text-neutral-600 sm:grid-cols-2">
        {madeWith && (
          <p><span class="text-neutral-400">Made with:</span> {madeWith}</p>
        )}
        {technology && (
          <p><span class="text-neutral-400">Technology:</span> {technology}</p>
        )}
      </aside>
    )}
    <div class="content">
      <slot />
    </div>
  </article>
</Layout>
```

- [ ] **Step 2: Write `ProjectCard.astro`**

Create `src/components/ProjectCard.astro`:

```astro
---
import type { CollectionEntry } from 'astro:content';

interface Props {
  project: CollectionEntry<'projects'>;
}

const { project } = Astro.props;
const year = project.data.date.getFullYear();
---
<a href={`/projects/${project.id}/`} class="group block border border-neutral-300">
  <div class="aspect-[4/3] overflow-hidden bg-neutral-100">
    <img
      src={project.data.frontImageUrl}
      alt={project.data.title}
      loading="lazy"
      class="h-full w-full object-cover transition group-hover:scale-105"
    />
  </div>
  <div class="flex items-baseline justify-between p-3">
    <span class="font-medium group-hover:text-orange-600">{project.data.title}</span>
    <span class="font-mono text-xs text-neutral-500">{year}</span>
  </div>
</a>
```

- [ ] **Step 3: Write the projects index page**

Create `src/pages/projects/index.astro`:

```astro
---
import Layout from '../../layouts/Layout.astro';
import ProjectCard from '../../components/ProjectCard.astro';
import { getCollection } from 'astro:content';

const projects = (await getCollection('projects')).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
---
<Layout title="Projects">
  <h1 class="mb-8 font-mono text-xs uppercase tracking-widest text-neutral-500">Projects</h1>
  <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
    {projects.map((project) => <ProjectCard project={project} />)}
  </div>
</Layout>
```

- [ ] **Step 4: Write the project detail page**

Create `src/pages/projects/[slug].astro`:

```astro
---
import { getCollection, render } from 'astro:content';
import ProjectLayout from '../../layouts/ProjectLayout.astro';

export async function getStaticPaths() {
  const projects = await getCollection('projects');
  return projects.map((project) => ({
    params: { slug: project.id },
    props: { project },
  }));
}

const { project } = Astro.props;
const { Content } = await render(project);
---
<ProjectLayout
  title={project.data.title}
  date={project.data.date}
  madeWith={project.data.madeWith}
  technology={project.data.technology}
>
  <Content />
</ProjectLayout>
```

- [ ] **Step 5: Verify**

Run: `npm run build`
Expected: exits 0, creates `dist/projects/index.html` and `dist/projects/<slug>/index.html` for all 10 slugs (`runiks-cubes`, `people-watching-plus`, `latent-light-life`, `noviy-wall`, `noviy-tables`, `deformed`, `un-sustainable`, `avgo`, `scad-table`, `in-motion`).
Run:
```bash
for slug in runiks-cubes people-watching-plus latent-light-life noviy-wall noviy-tables deformed un-sustainable avgo scad-table in-motion; do
  test -f "dist/projects/$slug/index.html" && echo "OK $slug" || echo "MISSING $slug"
done
```
Expected: `OK` for all 10.
Run: `grep -q 'player.vimeo.com/video/99401865' dist/projects/runiks-cubes/index.html && grep -q 'youtube.com/embed/MjJYCFb3XcI' dist/projects/noviy-tables/index.html && echo PASS` — expect `PASS` (confirms embeds rendered correctly).

- [ ] **Step 6: Commit**

```bash
git add src/layouts/ProjectLayout.astro src/components/ProjectCard.astro src/pages/projects/
git commit -m "Add projects section: layout, card, index, and detail page"
```

---

### Task 9: About page

**Files:**
- Create: `src/pages/about.astro`

**Interfaces:**
- Consumes: `Layout.astro` (Task 4), `.content` CSS class (Task 3).
- Produces: route `/about/`.

- [ ] **Step 1: Write the about page**

Create `src/pages/about.astro`:

```astro
---
import Layout from '../layouts/Layout.astro';
---
<Layout
  title="About"
  description="Nikolas Psaroudakis (Paris, 1977) is an Athens based maker, developer and artist."
>
  <article class="content max-w-2xl">
    <h1 class="mb-8 font-mono text-xs uppercase tracking-widest text-neutral-500">About</h1>
    <p>Nikolas Psaroudakis (Paris, 1977) is an Athens based maker, developer and artist.</p>
    <p>
      Nikolas holds a BSc in Physics from the <a href="http://www.kent.ac.uk">University of Kent</a> (UK), an
      MSc by research in Physics from the same university and is an alumnus of the
      <a href="http://itp.nyu.edu">Interactive Telecommunications Program</a> (ITP), Tisch / NYU.
    </p>
    <p>
      His Physics MSc had nothing to do with Physics but was within the area of Image Processing &amp; Computer
      Vision. His thesis was entitled &ldquo;Human Face Detection in Color Images Using Gaussian Scale-Space
      Theory and Hidden Markov Models&rdquo; and is by far the most difficult challenge he has tackled so far.
    </p>
    <p>
      While at ITP he explored the intersection of art &amp; technology by creating physical devices with custom
      electronics and sensors and by developing interactive installations using code &amp; cameras.
    </p>
    <p>His interests include code-based design, interactive installations, tangible interfaces, digital fabrication and physical computing.</p>
    <p>
      His CV can be downloaded from <a href="/assets/NikolasPsaroudakisCV.pdf">here</a> and you can contact him at
      <em>psaroudakis@gmail.com</em>.
    </p>
  </article>
</Layout>
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: creates `dist/about/index.html`.
Run: `grep -q "Athens based maker" dist/about/index.html && echo PASS` — expect `PASS`.

- [ ] **Step 3: Commit**

```bash
git add src/pages/about.astro
git commit -m "Add about page"
```

---

### Task 10: Homepage

**Files:**
- Modify: `src/pages/index.astro` (replace the Task 4 placeholder with the real homepage)

**Interfaces:**
- Consumes: `blog` and `projects` collections, `ProjectCard.astro` (Task 8).
- Produces: final `/` route — intro/hero, 3 most recent projects, latest blog post link.

- [ ] **Step 1: Replace the homepage**

Replace the contents of `src/pages/index.astro`:

```astro
---
import Layout from '../layouts/Layout.astro';
import ProjectCard from '../components/ProjectCard.astro';
import { getCollection } from 'astro:content';

const projects = (await getCollection('projects'))
  .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
  .slice(0, 3);

const [latestPost] = (await getCollection('blog')).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
---
<Layout>
  <section class="mb-16 border-b border-neutral-300 pb-12">
    <p class="font-mono text-xs uppercase tracking-widest text-orange-600">Athens, Greece</p>
    <h1 class="mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
      Maker, developer, and artist working across code, electronics, and physical fabrication.
    </h1>
    <p class="mt-4 max-w-xl text-neutral-600">
      <a href="/about/" class="underline hover:text-orange-600">More about Nikolas &rarr;</a>
    </p>
  </section>

  <section class="mb-16">
    <div class="mb-6 flex items-baseline justify-between">
      <h2 class="font-mono text-xs uppercase tracking-widest text-neutral-500">Selected Projects</h2>
      <a href="/projects/" class="font-mono text-xs uppercase tracking-wide text-neutral-500 hover:text-orange-600">
        All projects &rarr;
      </a>
    </div>
    <div class="grid gap-8 sm:grid-cols-3">
      {projects.map((project) => <ProjectCard project={project} />)}
    </div>
  </section>

  {latestPost && (
    <section>
      <h2 class="mb-6 font-mono text-xs uppercase tracking-widest text-neutral-500">Latest from the Blog</h2>
      <p>
        <a href={`/blog/${latestPost.id}/`} class="text-lg font-semibold hover:text-orange-600">
          {latestPost.data.title}
        </a>
      </p>
    </section>
  )}
</Layout>
```

- [ ] **Step 2: Verify**

Run: `npm run build`
Expected: creates `dist/index.html`.
Run: `grep -q "Selected Projects" dist/index.html && grep -q "In Motion" dist/index.html && grep -q "Lazy Bhuddist" dist/index.html && echo PASS` — expect `PASS` (confirms it's pulling the most recent project and the one blog post).

- [ ] **Step 3: Commit**

```bash
git add src/pages/index.astro
git commit -m "Add redesigned homepage"
```

---

### Task 11: RSS feed

**Files:**
- Modify: `package.json` (add `@astrojs/rss` dependency)
- Create: `src/pages/rss.xml.js`

**Interfaces:**
- Consumes: `blog` collection, `astro.config.mjs`'s `site` value (Task 1).
- Produces: `/feed.xml` (kept at this exact path per the Global Constraints).

- [ ] **Step 1: Install the RSS package**

Run: `npm install @astrojs/rss`

- [ ] **Step 2: Write the feed endpoint**

Astro serves a page endpoint at a path matching its filename, so this file must be named `feed.xml.js` (not `rss.xml.js`) to produce the route `/feed.xml`, per the Global Constraints.

Create `src/pages/feed.xml.js`:

```js
import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const posts = await getCollection('blog');
  return rss({
    title: 'Nikolas Psaroudakis',
    description: 'The portfolio of Nikolas Psaroudakis',
    site: context.site,
    items: posts
      .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
      .map((post) => ({
        title: post.data.title,
        pubDate: post.data.date,
        link: `/blog/${post.id}/`,
      })),
  });
}
```

- [ ] **Step 3: Verify**

Run: `npm run build`
Expected: creates `dist/feed.xml` (not `dist/rss.xml`).
Run: `grep -q "Lazy Bhuddist" dist/feed.xml && echo PASS` — expect `PASS`.

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json src/pages/feed.xml.js
git commit -m "Add RSS feed at /feed.xml"
```

---

### Task 12: Static assets, CNAME, and deployment workflow

**Files:**
- Create: `public/CNAME`
- Create: `public/assets/NikolasPsaroudakisCV.pdf` (copied from `assets/NikolasPsaroudakisCV.pdf`)
- Create: `.github/workflows/deploy.yml`

**Interfaces:**
- Consumes: `npm run build` (Task 1) producing `dist/`.
- Produces: a working GitHub Actions deploy pipeline; `/assets/NikolasPsaroudakisCV.pdf` served as a static file (referenced by `about.astro`, Task 9).

- [ ] **Step 1: Copy the CV into `public/`**

Run: `mkdir -p public/assets && cp assets/NikolasPsaroudakisCV.pdf public/assets/NikolasPsaroudakisCV.pdf`

Check whether `assets/NPsaroudakisCV.pdf` (the other, similarly-named PDF at the repo root's `assets/`) is referenced anywhere: run `grep -rn "NPsaroudakisCV" src/ blog/ projects/ about.md 2>/dev/null`. If nothing references it (expected — only `NikolasPsaroudakisCV.pdf` is linked from `about.md`), leave it out of `public/`; it gets removed along with the rest of the old `assets/` directory in Task 13.

- [ ] **Step 2: Add the CNAME file**

Create `public/CNAME`:

```
nikolaspsaroudakis.com
```

- [ ] **Step 3: Write the GitHub Actions workflow**

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [master]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

- [ ] **Step 4: Verify**

Run: `npm run build`
Expected: `dist/CNAME` and `dist/assets/NikolasPsaroudakisCV.pdf` both exist (Astro copies everything under `public/` verbatim into `dist/`).
Run: `test -f dist/CNAME && test -f dist/assets/NikolasPsaroudakisCV.pdf && echo PASS` — expect `PASS`.

- [ ] **Step 5: Commit**

```bash
git add public/CNAME public/assets/NikolasPsaroudakisCV.pdf .github/workflows/deploy.yml
git commit -m "Add GitHub Pages deployment workflow, CNAME, and CV asset"
```

- [ ] **Step 6: Note for the user (not an automated step)**

After this ships, go to the repo's Settings → Pages and change "Source" from "Deploy from a branch" to "GitHub Actions" — otherwise the old Jekyll build path may still be active alongside the new workflow.

---

### Task 13: Remove Jekyll legacy files

**Files:**
- Delete: `_config.yml`, `_layouts/`, `_includes/`, `_sass/`, `_plugins/`, `about.md`, `feed.xml`, `index.html` (repo-root Jekyll one — already superseded by `src/pages/index.astro`), `blog/` (Jekyll's `blog/_posts/` and `blog/index.html` — already migrated), `projects/` (Jekyll's `projects/_posts/` and `projects/index.html` — already migrated), `assets/` (already copied into `public/assets/` in Task 12)

**Interfaces:**
- Consumes: confirmation that Tasks 1–12 have fully replaced every piece of content these files held.
- Produces: a repo with no leftover Jekyll files.

- [ ] **Step 1: Confirm nothing still references the old paths**

Run: `grep -rn "_includes\|_layouts\|_sass\|_plugins" src/ public/ astro.config.mjs 2>/dev/null`
Expected: no output (nothing in the new Astro source references Jekyll internals).

- [ ] **Step 2: Delete the Jekyll files and directories**

```bash
git rm -r _config.yml _layouts _includes _sass _plugins about.md feed.xml index.html blog projects assets .gitignore
```

(`.gitignore` is removed here because its only entries — `_site` and `.sass-cache` — are Jekyll build artifacts; Task 14 or a follow-up commit should add a fresh Astro-appropriate `.gitignore`.)

- [ ] **Step 3: Add an Astro-appropriate `.gitignore`**

Create `.gitignore`:

```
node_modules/
dist/
.astro/
```

- [ ] **Step 4: Verify the build still works with the old files gone**

Run: `npm run build`
Expected: exits 0, `dist/` contains all the same routes as before (spot check with the Task 14 checklist next).

- [ ] **Step 5: Commit**

```bash
git add .gitignore
git commit -m "Remove Jekyll site files, add Astro .gitignore"
```

---

### Task 14: Final full-site verification

**Files:**
- None (verification only).

**Interfaces:**
- Consumes: the complete site from Tasks 1–13.

- [ ] **Step 1: Full production build**

Run: `rm -rf dist && npm run build`
Expected: exits 0.

- [ ] **Step 2: Verify every route exists**

```bash
routes=(
  "index.html"
  "about/index.html"
  "blog/index.html"
  "blog/lazy-buddhist/index.html"
  "blog/tags/subnet/index.html"
  "projects/index.html"
  "projects/runiks-cubes/index.html"
  "projects/people-watching-plus/index.html"
  "projects/latent-light-life/index.html"
  "projects/noviy-wall/index.html"
  "projects/noviy-tables/index.html"
  "projects/deformed/index.html"
  "projects/un-sustainable/index.html"
  "projects/avgo/index.html"
  "projects/scad-table/index.html"
  "projects/in-motion/index.html"
  "feed.xml"
  "CNAME"
)
missing=0
for r in "${routes[@]}"; do
  test -f "dist/$r" || { echo "MISSING dist/$r"; missing=1; }
done
test "$missing" -eq 0 && echo "ALL ROUTES PRESENT"
```
Expected: `ALL ROUTES PRESENT`.

- [ ] **Step 3: Spot-check embed rendering across all 10 project pages**

```bash
for slug in runiks-cubes people-watching-plus latent-light-life noviy-wall noviy-tables deformed un-sustainable avgo scad-table in-motion; do
  count=$(grep -c '<iframe\|<img' "dist/projects/$slug/index.html")
  echo "$slug: $count embed elements"
done
```
Expected: every project shows at least 1 (matches the oEmbed count from the original post — e.g. `runiks-cubes` should show 3, `people-watching-plus` should show 1, `avgo` should show 4).

- [ ] **Step 4: Start the dev server and manually check in a browser**

Run: `npm run dev` (leave running)

In a browser, visit `http://localhost:4321/` and check:
- Homepage renders hero text, 3 project cards with images, and the latest blog post link.
- Nav links (`projects`, `blog`, `about`) work and the current section is highlighted in orange on each page.
- `/projects/` shows all 10 projects in a grid with images.
- Click into 2–3 individual project pages (e.g. `in-motion`, `avgo`, `noviy-tables`) — confirm the Vimeo/YouTube iframe and Flickr images actually load (not just that the HTML exists).
- `/blog/` shows the one post; clicking it shows the full post; the `subnet` tag link goes to `/blog/tags/subnet/`.
- `/about/` renders the full bio text and the CV link downloads/opens the PDF.
- `/feed.xml` is valid-looking RSS XML with the one post.

Stop the dev server when done (`Ctrl+C`).

- [ ] **Step 5: Report results**

If every check in Steps 2–4 passes, the migration is complete. If anything fails, fix it in the relevant earlier task's files (not as a new ad-hoc patch) and re-run this task's verification from Step 1.
