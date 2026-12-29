---
name: review
description: Review a Pragmatic LeetCode Cheat-Sheet diff across two independent axes—spec compliance and project standards.
---

# Review Checklist

Review the diff in two separate passes so craft feedback does not obscure missing requirements.

## 1. Spec

- Does the change satisfy every explicit user requirement with observable behavior?
- Are edge cases handled (e.g. missing `solutions/` dir, unknown topic, empty search/filter state, `VITE_BASE_PATH` prefix for assets/links, etc...)?
- Are unrelated files, problem slugs, and existing content left untouched?

## 2. Standards

- **Content & Philosophy:** Solutions follow the standard optimal approach, stay consistent across languages, include brief *why*-focused inline comments, and document meaningful alternatives in `<template #alternatives>`.
- **Schema & Routing:** Problem folders follow `<NNNN>-<slug>/`, frontmatter matches what `sidebar-gen.ts`, `problem-rewrites.ts`, `solution-loader-plugin.ts`, and `problems.data.ts` expect, and `topics[0]` matches `.vitepress/topic-order.ts`.
- **Code & Build:** No unnecessary dependencies, and `pnpm lint` + `pnpm build` pass.
