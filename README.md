# Caleb Cha · Portfolio

My personal site: who I am, where I've worked, and things I've built.

**Live:** [junoocha.github.io](https://junoocha.github.io) · [caleb-cha-portfolio.vercel.app](https://caleb-cha-portfolio.vercel.app)

![Caleb Cha's portfolio: name, intro and a pixel-art cat](src/app/opengraph-image.png)

## Built with

- **Next.js 16** (static export) + **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **anime.js v4** for all the motion: split-text and scramble-text headings, scroll-driven reveals, a self-drawing underline, draggable tech chips, layout transitions when a project card expands, and a clickable pixel cat running on the browser's compositor (WAAPI)

The site respects `prefers-reduced-motion`, and project GIFs only load when you hover them.

## Run it

Needs Node 20.19+ (22 or newer recommended).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
npm start        # serve out/ locally
```

## Editing content

Everything on the page (bio, jobs, projects, toolkit) lives in [`src/app/data.ts`](src/app/data.ts). Add a job or project by adding an entry; images go in `public/projects/`.

## Deploying

Every push to `main` deploys to both:

- **GitHub Pages** through [`.github/workflows/pages.yml`](.github/workflows/pages.yml)
- **Vercel** through its GitHub integration
