# Inspect the result

Work from reproducible evidence. Separate direct observations, likely consequences and unverified assumptions. Test with safe fixture data.

## Pass 1 — hierarchy and legibility

Inspect the first viewport and the full scroll. Identify the most salient object, the next question and the visible action. Does their order match the brief? Check the rhythm at section changes, cropped subjects, repeated alignment and icon weight. Zoom out once and check which shapes dominate. Then zoom in to inspect baselines, clipping and font fallback. Remove repeated visual treatments that compete with the main task.

## Pass 2 — use and recovery

- Use the real primary path with the keyboard. Check logical tab order, visible focus, Enter or Space where appropriate, Escape, return focus and absence of traps. Try a slow response, error and recovery where relevant.
- Inspect names, roles, state, headings and landmarks. Test with an actual screen reader when available. An accessibility tree helps inspect semantics but cannot prove the spoken experience.
- Check 320, 768, 1024 and 1440 CSS px and near the first layout break. Check portrait and landscape where useful. Try 200% text and 400% browser zoom from a 1280 px wide viewport. Test long names, translated copy, empty data, large numbers, missing images and forced colours where supported.
- Test reduced motion. Check sticky actions against the on-screen keyboard and focused fields. Simulated viewports cannot establish behaviour on physical devices.
- At small widths, allow local scrolling for necessary two-dimensional content. Investigate page-wide overflow at its source. Never clip essential content to pass an overflow check.

## Embedded pages and text contrast

Give the document and workspace an explicit canvas colour paired with their text. A transparent page can look correct in a white browser and lose its title when embedded in a dark viewer. For intentionally transparent components, test the host colours they actually support.

In a Node 22.18+ browser test, import `checkCanvas` from `scripts/canvas.mts` in this skill. Run `const problems = await checkCanvas(page)` after fonts and content settle. Pass each relevant Playwright frame separately. Treat returned diagnostics as checks to investigate. Inspect text over media, gradients and layering visually. Compare the final exported page inside light and dark frames.

## Pass 3 — measure and report

Use [WCAG 2.2 text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) for ordinary text (4.5∶1) and qualifying large text (3∶1, generally 18 pt regular or 14 pt bold). Use unrounded ratios. Check [essential non-text cues](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) against adjacent colours at 3∶1 where applicable. Verify [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [pointer targets](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) at 24 by 24 CSS px or an applicable exception. Aim nearer 44 px for important touch actions. Keep a text or shape cue alongside colour.

For a code change, run relevant tests and inspect before and after at matching dimensions. Fix the highest impact observed issue, rerender and repeat until the task works or a specific limitation remains. For review-only work, report findings without modifying code.

Lead with blockers and data loss, then task friction, legibility and visual consistency. Prefer a few precise findings over a generic checklist.

> At 320 px, the delivery date falls outside the quote row. A buyer cannot compare arrival times without sideways scrolling. Put the date under the supplier and preserve the total at the right edge. Retest the longest name and the largest amount at 320 and 768 px. High impact, small effort, low risk, high confidence from the rendered example.

If rendering is unavailable, give code-based evidence with a reproducible verification step and flag visual or interaction claims as unverified.
