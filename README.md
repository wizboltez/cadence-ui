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

The section selector, token tools and review page run offline. Landing page research needs web access. The [public site guide](skills/cadence-ui/references/public.md) asks the agent to research sites by product category and visitor goal, then inspect two contrasting live sites. Keep confidential details out of searches. If browsing is unavailable or disallowed, work from supplied evidence and say which comparisons were unavailable.

## Context budget

Try the offline **Context** tab. Enter `dashboard typography` or `embedded contrast` and adjust the reference limit. The preview uses the same section ranking as the command line. Each preview query starts fresh.

| Content | Budget | Enforcement |
| --- | ---: | --- |
| Core instructions | 500 | Count the complete entry file including frontmatter at build time. Reject oversize edits. Keep mandatory instructions and the user's constraints outside retrieval. |
| Reference sections | 1,500 | Select whole sections. Prefer one, use two for distinct decisions and cap broad work at three across a task. |
| Search results | 500 | Only the optional `--index` list uses this allowance. Suppress repeated matches. |
| Validation output | 300 | Default checks stay silent on success. Deduplicate and bound each failure report. Reserve the same total for the final tool summary. |

Run from `skills/cadence-ui` with Node 22.18+. Reuse a fresh temporary path outside the project for one task. Omit `--state` for a single independent query.

```powershell
$state = Join-Path $env:TEMP ("cadence-" + [guid]::NewGuid() + ".json")
node scripts/cadence.mts context "dashboard typography" --index --state $state
node scripts/cadence.mts context "dashboard typography" --state $state
node scripts/cadence.mts context "embedded contrast" --limit 180 --state $state
```

The index maps topic words to Markdown headings. Search opens only matching guides in the local script. Rank sections by weighted matching terms per token, giving uncommon terms more weight. Skip repeated concepts, near duplicates and sections that exceed the allowance. An empty response means nothing new matched within budget. State records section identifiers, content fingerprints and usage. Keep a separate state for each task. It stores no prompts or source excerpts. An edited section is eligible again and consumes remaining budget. A renamed heading needs reindexing.

Version 0.4.0 uses 489 core tokens. With a fresh task state, `dashboard typography` selects “Dashboard or procurement” and “Choose type by what it must do”. These two sections use 618 tokens, bringing the total to **1,107 tokens**. Counts use o200k_base with LF line endings and exclude the optional index, prompts, tool wrappers, implementation files and generated output. The selector runs offline without an embedding model. Actual model usage also depends on the host and its caching.

## Review the rendered page

Import `checkCanvas` from [canvas.mts](skills/cadence-ui/scripts/canvas.mts) in a Node test and call `assert.equal(await checkCanvas(page), '')` after the visible content settles. Repeat for relevant frames. The check combines computed sRGB layers, considers font size and weight, and tests transparent backgrounds on white and dark hosts. Review imagery and effects manually. Check overlapping layers, SVG, pseudo-elements, form fields and focus rings visually. See [browser tests](tests/browser.mjs) for an example of dark text disappearing in an embedded viewer.

For a page intended to appear in search, import `checkPublicPage` from [public.mts](skills/cadence-ui/scripts/public.mts) and run `assert.equal(await checkPublicPage(page), '')` after rendering. It checks the title, description, visible level-one heading, missing image alt attributes and robots meta directives that block indexing. If present, it checks canonical links for duplicates and invalid URLs and parses JSON-LD for syntax errors. [Offline tests](tests/public.mjs) verify these checks without changing the page or making requests.

Apply this check only to routes intended for indexing. Inspect the quality of image descriptions, canonical destinations, structured data semantics and share previews separately. A local render cannot verify HTTP status, response headers, robots.txt, crawler access, indexing or rankings.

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
- For a new guide, add its heading topics to [the index builder](tools/index-context.mjs). After editing the core or references, run `node tools/index-context.mjs PATH_TO_O200K_BASE.tiktoken` against a local copy of the standard o200k_base ranks. The builder verifies its checksum. Only the measured lengths and digests ship with the index. Changed passages use a conservative UTF-8 byte bound until reindexed. Run the tests and regenerate the review page.

## Limits and technical standards

The token tool accepts opaque six-digit sRGB hex. Its declared colour pairs cover solid backgrounds. Inspect imagery, focus surfaces and layout in the browser and test screen readers separately. Font and icon names are suggestions. No third-party font or icon library is bundled.

Technical references include [WCAG text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [Oklab](https://bottosson.github.io/posts/oklab/) and [CSS Color 4](https://www.w3.org/TR/css-color-4/).
