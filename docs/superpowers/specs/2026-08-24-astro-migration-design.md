# Astro Migration + Redesign

Status: approved by user, pending spec review sign-off
Date: 2026-08-24

## Goal

Replace the current Jekyll site with an Astro site that (a) reproduces all
existing content (blog posts, project posts, about page, RSS feed, tag
pages) and (b) carries a visual redesign in a "technical/experimental"
direction, reflecting the site owner's physics + interactive-art
background. Framework migration and redesign happen together, in one
implementation pass, since the new templates are being built from scratch
anyway.

## Current state (Jekyll)

- `_config.yml`, `_layouts/{default,page,post,project,tag_index}.html`,
  `_includes/{head,header,footer}.html`, `_sass/*.scss`
- Two Jekyll "collections" simulated via directory-based category
  inference: `blog/_posts/*.markdown` (1 post) and
  `projects/_posts/*.markdown` (10 posts)
- Custom plugins: `_plugins/tag_gen.rb` / `category.rb` (duplicate
  implementations — both generate `/tags/<tag>/` pages; only one is
  effectively live) and `_plugins/jekyll-oembed-plugin.rb` (renders
  `{% oembed URL %}` shortcodes)
- `about.md`, `feed.xml`, static `index.html` (currently just lists all
  posts — a generic starter-template page, not an intentional homepage)
- `assets/css/{normalize.min,main,screen}.css`, `assets/js/{modernizr,
  plugins,main}.js` (jQuery loaded from `footer.html` via CDN,
  `main.js` is empty)
- Dead Universal Analytics snippet in `footer.html`

## Decisions locked in during brainstorming

1. **Redesign, not a faithful port** — visual direction: technical/
   experimental.
2. **Hosting**: stays on GitHub Pages, built via GitHub Actions (repo
   `okinp/nikolaspsaroudakis.com`, custom domain
   `nikolaspsaroudakis.com`; no `CNAME` file currently in the repo, so
   the domain is set via repo Settings today — add `public/CNAME` so it
   travels with the repo).
3. **URLs**: open to change. New scheme uses clean slugs (see Routing
   below) rather than Jekyll's date-prefixed permalinks. `/feed.xml` is
   the one exception — kept at its exact current path since feed
   readers depend on the literal URL.
4. **Styling**: Tailwind CSS via `@astrojs/tailwind`.
5. **Embeds**: the 10 project posts contain 31 `{% oembed %}` shortcodes
   (Vimeo, one YouTube, and Flickr photo URLs — see full inventory
   below). These become plain static HTML baked into the migrated
   markdown at migration time — no runtime plugin, no third-party
   embed script loaded on the page. Vimeo/YouTube IDs are extracted
   from the URL and turned into standard responsive `<iframe>` embeds.
   Flickr requires resolving each photo URL to its real image CDN URL
   (not derivable from the URL alone) — done once during migration via
   Flickr's oEmbed endpoint, baked into a static `<img>` linking back
   to the photo page.
6. **Analytics**: dropped entirely (no replacement).

## Target project structure

```
astro.config.mjs
tailwind.config.mjs
package.json
tsconfig.json
public/
  CNAME
  assets/NikolasPsaroudakisCV.pdf
src/
  content/
    config.ts                # zod schemas for `blog` and `projects`
    blog/lazy-buddhist.md
    projects/
      runiks-cubes.md
      people-watching-plus.md
      latent-light-life.md
      noviy-wall.md
      noviy-tables.md
      deformed.md
      un-sustainable.md
      avgo.md
      scad-table.md
      in-motion.md
  layouts/
    Layout.astro              # base shell: head, header, footer
    PostLayout.astro          # blog post detail chrome
    ProjectLayout.astro       # project post detail chrome
  components/
    Header.astro              # nav w/ vanilla-JS active-link highlight
    Footer.astro
    ProjectCard.astro
    PostListItem.astro
    TagList.astro
  pages/
    index.astro                # redesigned homepage
    about.astro
    projects/index.astro
    projects/[slug].astro
    blog/index.astro
    blog/[slug].astro
    blog/tags/[tag].astro
    rss.xml.js
  styles/global.css            # Tailwind directives + base type
.github/workflows/deploy.yml
```

## Content model

`src/content/config.ts` defines:

- `blog` collection: `title: string`, `date: date`, `tags: string[]`
  (optional, defaults to `[]`)
- `projects` collection: `title: string`, `date: date`,
  `madeWith: string` (optional), `technology: string` (optional),
  `frontImageUrl: string` (url)

Both collections are plain Markdown (no MDX needed — embeds are baked
in as raw HTML, and standard Markdown passes inline HTML through).

## Routing / URL mapping

| Current (Jekyll)                      | New (Astro)                          |
|----------------------------------------|---------------------------------------|
| `/` (generic post list)                | `/` (redesigned: intro + featured projects + latest post) |
| `/projects/`                           | `/projects/`                          |
| `/blog/`                               | `/blog/`                              |
| `/about/`                              | `/about/`                             |
| `/feed.xml`                            | `/feed.xml` (unchanged)               |
| project post permalinks (date-based)   | `/projects/<slug>/`, e.g. `/projects/in-motion/` |
| blog post permalinks (date-based)      | `/blog/<slug>/`, e.g. `/blog/lazy-buddhist/` |
| `/tags/<tag>/`                         | `/blog/tags/<tag>/`, generated via `getStaticPaths` over collected tags — only tag in current content is `subnet` |

Slugs for all 10 project posts (derived from existing filenames, kept
readable): `runiks-cubes`, `people-watching-plus`, `latent-light-life`,
`noviy-wall`, `noviy-tables`, `deformed`, `un-sustainable`, `avgo`,
`scad-table`, `in-motion`.

## Design system

Light, neutral background (not dark — technical/experimental was
chosen over the dark-gallery option). Monospace type reserved for
metadata (dates, tags, "technology:" / "made with:" labels), a clean
sans/serif for body copy. Project index rendered as a structured grid
of spec-card-like entries rather than the current plain list. One
accent color; subtle grid/rule lines as a recurring motif tying back
to the lab-notebook/spec-sheet feel. Nav active-state highlighting
reimplemented in a few lines of vanilla JS (replacing the jQuery
version in the current `footer.html`).

## Migration mechanics

- Convert all 10 project posts' frontmatter to the new schema
  (`categories:` field dropped — category was only ever used for
  Jekyll's directory-based inference, replaced by the collection
  itself).
- Replace all 31 `{% oembed %}` shortcodes per the embeds decision
  above. This is done as a one-time content transformation while
  writing the migrated files — not a build-time plugin.
- Copy `about.md` body into `src/pages/about.astro` (small enough not
  to warrant its own collection).
- Move `assets/NikolasPsaroudakisCV.pdf` (and the unused duplicate
  `NPsaroudakisCV.pdf`, if actually unused — verify during
  implementation) to `public/assets/`.
- Drop: `assets/css/*`, `assets/js/*`, all Ruby plugins, `_sass/*`,
  `_layouts/*`, `_includes/*`, `_config.yml`, `feed.xml` (regenerated),
  `Gemfile`/Jekyll tooling if present.

## Deployment

`.github/workflows/deploy.yml`: on push to the default branch, install
deps, `astro build`, deploy `dist/` via `actions/upload-pages-artifact`
+ `actions/deploy-pages`. `public/CNAME` contains
`nikolaspsaroudakis.com`. Note for the user: confirm GitHub Pages
"Source" is switched to "GitHub Actions" in repo Settings after this
ships (currently it's presumably set to "Deploy from a branch" for
Jekyll).

## Out of scope

- No CMS or headless content editing — content stays as Markdown files
  in the repo, same authoring model as today.
- No analytics replacement (decided: drop entirely).
- No visual regression/design tooling beyond normal dev-server checks.
- No redirect rules from old Jekyll URLs to new ones (user confirmed
  URLs are open to change; not asked for redirects).
