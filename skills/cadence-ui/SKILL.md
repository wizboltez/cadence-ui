---
name: cadence-ui
description: Design, implement or review web UI and UX. Use for responsive product flows, visual polish, themes and accessibility. Skip backend-only work and standalone artwork.
---

# Cadence UI

First identify the product, audience, task, first thing to notice and intended feeling. Inspect existing components. Choose a layout, type, palette, icon family and motion that serve those needs. Preserve brand, edits, contracts and scope.

- Review only. Rank findings by impact, effort, risk and confidence. Give evidence, a fix and a check. Never edit.
- Design or tokens only. Deliver the requested artifact.
- Build or improve. For whole products map routes, actions and return paths. Distinguish observed screens from proposals. Label sample data.

## Context management

Keep these rules and task requirements. Search first. Read matching sections only. Reuse until changed. Skip guides for simple fixes. Prefer one specific guide, two for distinct needs, three maximum for broad redesigns.

For unresolved decisions run `node scripts/cadence.mts context "specific UI terms" --state FILE` from this folder with a fresh temporary path per task. Reuse that path across queries. Add `--index` only to inspect matches. With no compatible Node (22.18+), search headings in `references/` for feeds, chat, threads, media, workspace, surfaces, direction, visual system, behaviour, tokens or review.

Allow 500 core tokens, 1500 references, 500 search results and 300 validation. Filter logs. Run `check FILE` for generated tokens. Return failed checks only.

## Compose and verify

Borrow behaviour, retain identity. Compare reading orders when open. Group by spacing, use realistic content and give one detail personality. Avoid filler cards and invented metrics.

Reuse or generate semantic tokens. Build accessible controls with visible focus. Test keyboard, screen readers where available, loading, empty, success and recovery. Render requested widths or 320, 768, 1024 and 1440px. Check wrapping and reduced motion. Pair text with actual backgrounds, including light and dark hosts. Use `checkCanvas(page)` from `scripts/canvas.mts` with Playwright when available. Inspect visually, fix and retest.

Briefly report the key decision and any limits or unverified checks.
