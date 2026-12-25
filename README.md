# Cadence UI

An agent skill for designing, building and reviewing web interfaces. Start with what a visitor needs to decide. Use that decision to choose the composition, type, colour, interactions and checks.

A buyer comparing paper suppliers needs totals in the same place in every row. A visitor planning a weekend at a print festival needs an unmistakable identity and a schedule they can skim. A student switching conversations needs to find their draft where they left it. Try [Ledger](examples/ledger.html), [Fieldwork](examples/fieldwork.html) and the [group inbox](examples/inbox.html) offline with fictional data.

## Try the review page

Use Node.js 22.18 or newer with [native TypeScript stripping](https://nodejs.org/docs/latest-v22.x/api/typescript.html) enabled. No package installation is needed for the core generator or review page.

```sh
npm run preview
```

Open `.review/Cadence-UI.html` locally. Switch examples, check a mobile layout, adjust the brand and type scale in Theme lab, export CSS or JSON, and inspect the skill source. The page works offline. It uses system fallbacks for unavailable fonts. The examples are independently art-directed and stay unchanged when you edit a theme.

## Use with Codex

Copy [skills/cadence-ui](skills/cadence-ui) as a whole to the target project's `.agents/skills/cadence-ui`. Keep its subfolders. For example, from this repository in PowerShell, replace the value of `$Project` with your own project path.

```powershell
$Project = 'C:\path\to\your-project'
$Target = Join-Path $Project '.agents\skills'
if (-not (Test-Path -LiteralPath $Project -PathType Container)) { throw 'Choose an existing project.' }
if (Test-Path -LiteralPath (Join-Path $Target 'cadence-ui')) { throw 'A copy already exists. Review it before updating.' }
New-Item -ItemType Directory -Force -Path $Target | Out-Null
Copy-Item -LiteralPath .\skills\cadence-ui -Destination $Target -Recurse
```

Open the target project in Codex and try a prompt. See [Codex skill locations](https://developers.openai.com/codex/skills/) for additional installation options.

> Use $cadence-ui to build a phone-friendly shift board. Make unfilled shifts easy to spot and joining one easy to undo. Retain the existing brand.

> Use $cadence-ui to critique this checkout. Rank the three biggest obstacles using the screenshot and code. Review only.

> Use $cadence-ui to give this conference a bold editorial identity while keeping the schedule easy to scan. Test keyboard navigation and narrow layouts.

> Use $cadence-ui to simplify navigation in the club inbox. Keep our identity. Test switching groups while composing a reply.

## How it works

| Component | Responsibility |
| --- | --- |
| [SKILL.md](skills/cadence-ui/SKILL.md) | Recognise intent, limit scope, select guides and close the review loop |
| [Design guides](skills/cadence-ui/references) | Art direction, surfaces, visual systems, tokens, behaviour and review |
| Product patterns | [Feeds](skills/cadence-ui/references/feeds.md), [chat](skills/cadence-ui/references/chat.md), [threads](skills/cadence-ui/references/threads.md), [media](skills/cadence-ui/references/media.md) and [workspaces](skills/cadence-ui/references/workspace.md) |
| [Direction catalogue](skills/cadence-ui/assets/directions.json) | Eight editable combinations of product needs, layout ideas, type, colour and icon family |
| [TypeScript](skills/cadence-ui/scripts) | Generate 11 brand shades, semantic roles, a six-step type scale, spacing, radius and motion. Check 19 declared colour pairs. |
| [Example briefs](evaluations/briefs.json) and [rubric](evaluations/review.md) | Compare outcomes on real tasks and check scope control |

The agent reads only the guides relevant to the request. It can use an existing design system, adapt a starting direction or propose a new one. The scripts calculate values. Judging a rendered interface still requires looking at it and trying it.

The version 0.2 entry file uses 476 tokens, down from 996 in version 0.1. A single product guide adds 187 to 220 tokens. These file counts use OpenAI o200k_base with LF line endings, including frontmatter. They exclude task inputs, generated output, tools and host formatting.

## Run the tools directly

From the repository root, use new output names. The generator protects existing files.

```sh
npm run cadence -- list
npm run cadence -- make ledger --brand "#FCE038" --out garden.json
npm run cadence -- check garden.json
npm run cadence -- css garden.json --out garden.css
npm run cadence -- contrast "#142339" "#FCE038"
```

The brand seed stays at step 500. On a light canvas a yellow button can lose its edge, so the tool may choose a deeper action shade while retaining the exact brand for identity. Check link text separately. Read the [token guide](skills/cadence-ui/references/tokens.md) for the specific role pairs, supported inputs, exit codes and limitations.

## Test and extend

- Run `npm test` for colour math, token validation, CLI behaviour and skill wiring. Run `npm run preview` after editing any file you want included in the review page.
- Optional browser checks require Playwright and Chromium. Install them in a development environment with `npm install --no-save --package-lock=false playwright` and `npx playwright install chromium`, or set `CHROME_BIN` to a local Chrome executable. Run `npm run test:browser`. No browser dependency is needed to use the skill.
- To add a direction, use an existing catalogue entry as the schema. Give it a distinct use case, a composition decision, paired fonts, an icon family, a scale and role colours. Update the token guide and coverage tests. Try the same brief at two widths before adopting it.
- To add a guide, link it directly from the entry file. Keep project documentation, examples and evaluations outside the installable folder.

## Limits and technical standards

The token tool accepts opaque six-digit sRGB hex. Contrast checks cannot assess image backdrops, opacity, every focus surface, screen readers or the quality of a layout. Font and icon names are suggestions. No third-party font or icon library is bundled.

Technical references include [WCAG text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [Oklab](https://bottosson.github.io/posts/oklab/) and [CSS Color 4](https://www.w3.org/TR/css-color-4/).
