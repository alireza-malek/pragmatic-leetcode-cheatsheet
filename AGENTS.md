# AGENTS.md

**Pragmatic LeetCode Cheat-Sheet** is a static site (VitePress + Vue 3 + TypeScript + pnpm) curating high-yield LeetCode problems grouped by pattern, with multi-language solutions, complexity breakdowns, and alternative approach comparisons.

## Commands

```bash
# Start local dev server (http://localhost:5173)
pnpm dev

# Production build (also validates VitePress markdown, rewrites, sidebar, and virtual:solutions)
pnpm build

# Lint and auto-fix
pnpm lint
pnpm lint:fix

# Preview production build locally
pnpm preview
```

## Architecture & Priorities

- **Problem database (`problems/`):** Each problem lives in `problems/<NNNN>-<slug>/` with an `index.md` (frontmatter + writeup inside `<ProblemPage>`) and a `solutions/` directory containing language files (`solution.ts`, `solution.py`, `solution.java`, `solution.go`, `solution.cpp`, `solution.rs`, `solution.rb`, `solution.cs`, `solution.php`).
- **Auto-generated site structure:**
  - `.vitepress/sidebar-gen.ts` groups problems by `topics[0]` following `TOPIC_ORDER` in `.vitepress/topic-order.ts`.
  - `.vitepress/problem-rewrites.ts` maps `problems/<dir>/index.md` to `/problems/<slug>/index.md`.
  - `.vitepress/solution-loader-plugin.ts` bundles all `solutions/*` files into the `virtual:solutions` module keyed by problem `number` and language.
  - `.vitepress/data/problems.data.ts` exposes frontmatter metadata to Vue components (`useProblems`, `useFilters`).
- **Solution philosophy:** Prioritize the standard, interview-friendly optimal solution over clever one-liners. Keep core logic, variable naming, and brief inline comments (explaining *why*, not *what*) consistent across languages. Include an `alternatives` slot table when important trade-offs exist.
- **Deployment:** Pushes to `main` auto-build and deploy to GitHub Pages via `.github/workflows/deploy.yml` with `VITE_BASE_PATH=/pragmatic-leetcode-cheatsheet/`.

## Rules

**Always**

- Run `pnpm lint` or/and `pnpm build` after code or content changes that affect components, plugins, or problem pages.
- Use `topics` values from `.vitepress/topic-order.ts` so problems appear in the intended sidebar group (`topics[0]` is the primary group).
- Keep `base` / `VITE_BASE_PATH` in mind for public asset links.

**Ask first**

- Before adding new npm dependencies or changing important ESLint/TypeScript/VitePress/deployment configuration.

**Never**

- Change existing problem `slug` values silently, since they define public URLs.

## Skills

- `.agents/skills/add-problem/SKILL.md` — Checklist for adding or updating a problem and its multi-language solutions.
- `.agents/skills/review/SKILL.md` — Two-axis review checklist (Spec + Standards) for non-trivial diffs.
