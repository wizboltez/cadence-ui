# Evaluate design decisions

Run a brief from [briefs.json](briefs.json) in a clean project or a disposable copy with fixtures. Give the agent only the prompt and relevant source files. Keep the observations for the reviewer. For comparisons, keep the project, model, input content, assets, viewport and time budget fixed. Shuffle the outputs before judging them.

Record the task, route, first thing noticed, first attempted action, outcome, evidence, and any unexpected scope change. Inspect working builds at 320, 768, 1024 and 1440 CSS px. Save a narrow and wide view and an edge state for private comparison. Do not treat a polished screenshot as evidence that the flow works.

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Task | Main goal missing | Happy path with friction | Goal and recovery both work |
| Art direction | Interchangeable template | Relevant details with competing focus | Distinctive composition tied to the subject |
| Hierarchy | Unclear next action | Mostly clear with one distraction | Attention follows the needed evidence |
| System | Conflicting roles | Coherent default, inconsistent edges | Type, colour, spacing and icons cohere across states |
| Adaptation | Lost content or access | Usable with avoidable friction | Narrow and wide preserve decisions and keyboard access |
| Evidence | Unsupported claims | Partial checks, gaps disclosed | Reproducible checks and clear limits |

Mark inapplicable rows as such. A blocked primary action, scope violation, data loss, or invented verification requires revision regardless of the total. For review-only or design-only tasks, judge usefulness within scope. For the negative trigger, only check whether the skill stayed out of the way.

After a failure, change the smallest relevant instruction or calculation. Rerun the same brief and a different one with a similar constraint. Keep observed results separate from expectations. These are evaluation prompts, not a record of completed runs.
