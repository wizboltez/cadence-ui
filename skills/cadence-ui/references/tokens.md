# Generate and verify tokens

## Generate JSON or CSS

Reuse project tokens when possible. For a new theme, inspect the eight directions with `list`. Use Node 22.18+ with native TypeScript stripping. Run these commands from the directory containing SKILL.md. Paths resolve from the current directory. Point `--out` at a new file in the target project. Existing files are protected.

```sh
node scripts/cadence.mts list
node scripts/cadence.mts make press --brand "#973821" --base 17 --out page.json
node scripts/cadence.mts check page.json
node scripts/cadence.mts css page.json --out page.css
node scripts/cadence.mts make console --format css
```

- Supply opaque six-digit sRGB hex and a 14–20 px body base. The range is a generator constraint. Omit flags to use the profile defaults. JSON sizes represent CSS px at a default 16 px root. The CSS emitter converts layout and type sizes to rem. Use the top display size as a starting point and test a fluid cap on narrow layouts.
- The CSS references font families and fallbacks. It provides no font files or icon package. Map variables into existing theme scopes to avoid a global collision.

## Choose a direction and palette

- Pick a direction by content and density. Use `ledger`, `studio`, `console`, `press`, `festival`, `pop`, `atelier` or `signal`. For custom art direction pick the nearest structure, then edit the generated JSON. Keep an established theme in control.
- Reserve `brand` for identity. The 11-step OKLCH ramp preserves the seed at 500 and reduces chroma to fit sRGB. Steps can repeat near black and white. Regenerate the ramp when the seed changes. Check the computed action, hover and foreground against the brand brief. Add a shape or underline change if hover is subtle.
- Map `text`, `muted`, `success` and `error` to normal text on `canvas` and `surface`. Pair `onAction` with `action` and `actionHover`, and `onAccent` with `accent`. Reserve `line` for decorative rules. Use `control` for required boundaries and an offset `focus` ring on the tested backgrounds. Action fills pass a non-text threshold against those backgrounds. **Check separately before using an action fill as link text.**

Without a compatible Node runtime, read the relevant catalogue entry and manually map its roles. Use an available contrast checker and report which pairs you actually checked.

## Validate tokens and contrast

From the skill directory, check the edited JSON before converting to CSS. Check individual colour pairs separately.

```sh
node scripts/cadence.mts check page.json
node scripts/cadence.mts contrast "#232323" "#fafafa"
```

- `check` validates the v1 keys, names, sizes, order, colours, seed and 19 declared pairs. Success exits 0 silently. Failure exits 2 and reports only errors on stderr. Append `--verbose` for a manual report of all passing pairs.
- `contrast` returns 0 for normal-text pass, 1 below 4.5 and 2 for bad input. It also reports the 3 threshold. The other commands return 2 for rejected input or output errors.
- Results cover opaque pairs only. Test the rendered compositions, especially overlays, focus against selected surfaces and states with opacity.
- Review [the palette implementation](../scripts/color.mts), [generator and pair definitions](../scripts/tokens.mts) or [CLI](../scripts/cadence.mts) only if a calculation or behaviour needs inspection.
