---
name: add-problem
description: Add or update a LeetCode problem entry with frontmatter, writeup, alternatives table, and consistent multi-language solutions.
---

# Add Problem Checklist

1. Create `problems/<NNNN>-<slug>/` (4-digit zero-padded number, kebab-case slug).
2. Add `problems/<NNNN>-<slug>/index.md` with required frontmatter:
   - `number` (number), `title`, `slug`, `difficulty` (`Easy` | `Medium` | `Hard`)
   - `topics` (array; first entry must match a group in `.vitepress/topic-order.ts`)
   - `frequency` (1–5), `leetcode: { id, url }`
   - `examples` (list of `{ input, output }`)
   - `approach`, `time`, `space`
3. Wrap the concise problem statement in `<ProblemPage>...</ProblemPage>`, and include `<template #alternatives>` with a comparison table and bullet points explaining why the primary approach is preferred when notable alternatives exist.
4. Add solution files under `problems/<NNNN>-<slug>/solutions/` (e.g., `solution.ts`, `solution.py`). Supported extensions are defined in `LANG_MAP` inside `.vitepress/solution-loader-plugin.ts`.
   - Use the standard, optimal, interview-friendly approach.
   - Keep logic, variable names, and concise *why*-focused inline comments consistent across languages.
5. Run `pnpm build` (and `pnpm lint` if any `.ts`/`.vue` files changed) to confirm the sidebar, rewrites, and `virtual:solutions` build cleanly.
