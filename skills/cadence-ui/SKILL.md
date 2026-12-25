---
name: cadence-ui
description: Review, plan, design or build web interfaces. Use for product flows, landing pages, brand systems, motion, accessibility and on-page SEO. Skip backend-only tasks and standalone artwork.
---
# Cadence UI

## Choose the job

- **Review or plan** — leave source untouched. Verify findings, rank by impact, effort, risk and confidence. Separate defects from preferences. Give evidence, the smallest fix and an acceptance check.
- **Design or tokens** — deliver only the requested artifact.
- **Build or improve** — implement and verify. Preserve brand, user edits, contracts and scope. For whole products map routes, actions, states and return paths.

## Decide before building

Identify the audience, task, first thing to notice and intended feeling. Inspect existing components and constraints. Compare reading orders if open. Choose type, colour, spacing, icons and one distinctive detail that helps the task. Borrow behaviour while retaining identity.

## Select guidance

Keep these rules and task requirements. Search first. Read only relevant sections. Reuse until changed. Skip guides for simple fixes. Prefer one specific section, two for distinct decisions, three maximum for broad work.

From this folder with Node 22.18+, run `node scripts/cadence.mts context "specific UI terms" --state FILE`. Reuse one fresh temporary path per task. Add `--index` to inspect matches. Without Node, search headings in `references/` by task, product or technique. Try plan, workspace, brand, typography, components, motion, showcase, cinematic, SEO, tokens or review.

Budget 500 tokens for core, 1500 for references, 500 for search results and 300 for validation. Filter logs and return failed checks only.

## Build and verify

Use semantic controls and tokens, realistic content and visible focus. Label samples and proposals. Keep frequent actions immediate. Apply SEO only to public pages intended for discovery.

Run project checks. Render requested widths or 320, 768, 1024 and 1440px. Test keyboard, available screen readers, reduced motion, loading, empty, success and recovery. Inspect contrast on actual backgrounds, including dark and light hosts. Use `checkCanvas(page)` from `scripts/canvas.mts` with Playwright when available. Fix and retest within scope.

Report the key decision, evidence and remaining limits.
