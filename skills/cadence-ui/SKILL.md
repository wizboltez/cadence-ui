---
name: cadence-ui
description: Review, plan, design or build web interfaces. Use for product flows, landing pages, brand systems, motion, accessibility and on-page SEO. Skip backend-only tasks and standalone artwork.
---
# Cadence UI

## Choose the job

- **Review or plan** — leave source untouched. Rank verified issues by impact, effort, risk and confidence. Separate defects from taste. Give evidence, the smallest fix and an acceptance check.
- **Design or tokens** — deliver only the requested artifact.
- **Build or improve** — implement and verify. Preserve brand, user edits, contracts and scope. For whole products map routes, actions, states and return paths.

## Decide before building

Identify the audience, task, focal point and intended feeling. Inspect existing components. Choose type, colour, spacing, icons and a distinctive detail that helps the task.

For landing page designs, use `references/public.md`. Search Awwwards for comparable products, inspect live sites and adapt the strongest idea to this brief. Respect browsing limits and disclose gaps.

For social products, retrieve the relevant platform flow. Preserve position, drafts and context through actions, failure and return.

## Select guidance

Keep these rules and task requirements. Search first. Read matching sections only. Reuse until changed. Skip guides for simple fixes. Prefer one section, two for distinct needs, three maximum.

From here with Node 22.18+, run `node scripts/cadence.mts context "specific UI terms" --state FILE`. Reuse one fresh temporary path per task. Add `--index` for matches. Without Node, search headings in `references/`.

Budget 500 tokens for core, 1500 references, 500 search results and 300 validation. Filter logs. Return failed checks only.

## Build and verify

Use semantic controls and tokens, realistic content and visible focus. Label samples and proposals. Keep frequent actions immediate. Limit SEO to discoverable public pages.

Run project checks. Render requested widths or 320, 768, 1024 and 1440px. Test keyboard, available screen readers, reduced motion, loading, empty, success and recovery. Inspect contrast on actual backgrounds, including dark and light hosts. With Playwright use `checkCanvas(page)` from `scripts/canvas.mts`. Fix and retest within scope.

Report the key decision, evidence and remaining limits.
