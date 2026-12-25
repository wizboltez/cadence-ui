# Design the complete interaction

Trace one action from intent to result. Use components already present in the project. Keep data ownership close to the feature and avoid global state for transient visuals. Preserve APIs, routing, permission checks and existing keyboard behaviour.

## Map states to the user's next move

| Trigger | Show | Preserve or recover |
| --- | --- | --- |
| First visit, no content | What will live here and a first action | Provide a useful example when allowed |
| Filter matches nothing | The active query and a clear-filter action | Restore previous results and focus |
| Initial load | Stable dimensions, meaningful progress when possible | Avoid layout jumps or fake percentages |
| Refresh | Previous data marked as updating | Preserve selection, scroll and input |
| Invalid submission | Specific inline reason linked to the input | Keep values and move focus to the first problem when appropriate |
| Slow save | A local busy label and protection against duplicate requests | Keep unrelated controls usable |
| Failure, offline or denied permission | What failed, what was retained and a recovery action | Retry safely, undo optimistic changes or provide an alternative |
| Success | The changed value or new object in its destination | Restore focus, announce status, offer undo if supported |

Apply only states that can actually occur. Do not simulate a successful network request in production. Label demo-only data and local persistence. Cancel or ignore stale requests when a later query wins. Cover retries and rapid action sequences in tests.

## Controls and focus

- Use anchors for destinations, buttons for commands, associated labels and native selection controls for choices. Give each control one clear effect. Make button wording predict the result, such as “Save quote” or “Review order”.
- Prefer a native dialog or the project's accessible primitive. Name the dialog. Move focus into it, keep modal focus inside, support dismissal where safe and return focus to the opener. Keep errors in context. Avoid irreversible defaults.
- Announce short asynchronous outcomes through a status region. Reserve alerts for urgent failures. Keep important changes visible after transient feedback disappears.
- Preserve a non-drag alternative and avoid hover-only disclosure. Test touch, keyboard and pointer paths. Keep focus visible even when sticky components or a mobile keyboard are present.

In a quote comparison, update prices when the quantity changes, preserve the chosen supplier, show a tie fairly, and label a saved quote with its quantity. A saved quote is a different commitment from placing an order.

## Motion that explains a change

Decide by frequency and purpose. Let keyboard shortcuts, repeated selections and typing respond immediately. Use motion when it explains where something came from or where it went. For a saved item, update the count at once and briefly emphasize its destination.

Start near 120 ms for pressed feedback or 180 ms for a small menu. Tune the actual interaction. Ease a panel out of its trigger, align the transform origin to the edge that touches it, and let a closing action reverse from the current position. Prefer a CSS transition for a reversible change. Use a spring when a drag releases with velocity.

Try opening, closing and reopening mid-transition. Confirm the final focus, hit area and visibility agree. Avoid hover-only actions. With reduced motion, show the final state directly and retain meaningful feedback. Check that an animation never delays the next command.
