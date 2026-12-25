---
name: cadence-ui
description: Design, implement, redesign or critique web UI and UX. Use for distinctive responsive pages and components, visual direction from a brief or screenshots, typography, palette and icon choices, semantic design tokens, interaction states, accessibility reviews and rendered frontend polish. Applies to dashboards, developer tools, stores, events, portfolios and creative apps. Skip backend-only changes, standalone artwork and unrelated writing.
---

# Cadence UI

Start with the decision a person needs to make. Give the part that helps them make it the most visual weight.

## Set the scope

- **Review or plan only** → inspect available evidence, rank findings and stop before edits. For each finding give the observed problem and location, impact, smallest useful change and a way to verify it. State effort, risk and confidence when ranking trade-offs. Separate hypotheses from observed failures.
- **Design or tokens only** → give a direction, meaningful sample content and requested specifications or artifacts. Skip app changes.
- **Build or improve** → inspect the current route, adjacent components, theme, content and tools. Record the existing behaviour before changing it. Implement and verify the smallest complete path. Preserve existing contracts and user edits.
- **Narrow request** → keep everything outside that request stable. For a font-only change keep colours, content, layout and behaviour intact, checking for new wrapping.

Resolve intent from the prompt and project. Ask only when an unresolved choice changes the outcome materially. Keep an ordinary design pass short. Avoid making the user approve routine steps.

## Select the minimum useful reading

Read a single relevant guide first. Add another only for a separate problem. Use at most three per pass. Reuse the rules here for routine verification.

| Need | Read | Decision to take away |
| --- | --- | --- |
| Vague brief, inspiration images, generic results | [Direction](references/direction.md) | Choose the focal object and visual idea |
| Product flow, layout, density or breakpoints | [Surfaces](references/surfaces.md) | Decide what stays together and what moves |
| Type, palette, icon family or imagery | [Visual system](references/visual-system.md) | Assign roles and resolve visual conflicts |
| A new theme or machine-readable tokens | [Tokens](references/tokens.md) | Generate, customise and check actual pairs |
| Forms, async content, motion or implementation | [Behaviour](references/behaviour.md) | Connect states and handle recovery |
| Audit, accessibility, regression or final polish | [Review](references/review.md) | Test, fix and retest the riskiest decisions |

For example, a pricing comparison usually needs Surfaces and Behaviour. A reference-led storefront might need Direction, Visual system and Surfaces. A typography audit needs Visual system and Review. Load the [direction catalogue](assets/directions.json) only for a new visual language, or query it with `node scripts/cadence.mts list` from this directory.

## Compose the screen

1. Identify the audience, moment, first question, primary action and visible result. Decide what someone should see first, second and third. For a reading experience, the content itself can be the destination.
2. Preserve the project's visual language, supplied references and brand constraints. Distinguish non-negotiable elements from flexible choices. When the direction is open, consider two different compositions and choose the one that makes the task easier. Give a short rationale when it helps.
3. Use meaningful content at real lengths. Pick a distinctive detail grounded in the product, such as a proof sheet for a print order or a time rail for a conference. Echo it once where it helps orientation. Keep competing decoration quiet.
4. Establish hierarchy through position, scale, space and contrast. Make the strongest relationship visible before adding boxes. Give each colour, icon, type style and motion a role. Omit generic introductions, repeated filler cards and made-up testimonials or metrics.
5. Design the narrow layout alongside the wide one. Preserve the action and the information needed to trust it. Use real controls, semantic structure, keyboard access and visible feedback. Follow the existing stack. Fit new tokens to the project instead of replacing its theme.

## Close the loop

For implementation work, run the project's checks. Render the changed surface if possible. Exercise the main action, a failure or edge case, keyboard navigation and relevant empty/loading/success states. Inspect narrow and wide layouts, including 320, 768, 1024 and 1440 CSS px for full pages. Check contrast, focus, long content and reduced motion. Inspect the rendered result visually, fix concrete problems and rerun affected checks.

Hand back what changed, the most important design decision, evidence from actual checks, and meaningful gaps. Label prototypes and sample content. Never imply that token tests proved the whole interface accessible or that a screenshot verified interaction.
