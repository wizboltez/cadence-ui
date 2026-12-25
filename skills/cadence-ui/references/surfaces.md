# Compose around the work

Choose the row that matches the current screen. A shop's order history behaves like a data tool. Its product detail behaves like a catalogue.

| Surface | Start with | Design for the second visit | Narrow layout |
| --- | --- | --- | --- |
| Dashboard or procurement | Decision, time range, units, comparable rows and the exception | Preserve filters, position, selection and sort. Show when data changed. | Retain identity, status, key number and action. Reveal optional fields inline. |
| Developer tool | Active environment, last operation, failing step and exact message | Preserve query and log context. Separate safe retries from destructive actions. | Wrap prose. Give code its own labelled scroll region and an accessible copy action. |
| Store or booking | Product in use, price, selected variant, availability and commitment | Retain variant and basket. State delivery, fees and cancellation before confirmation. | Keep total and selected option together. Ensure sticky actions never obscure choices. |
| Conference or launch | Name, concrete promise, when, where, access and one next step | Surface programme or updates without replaying an introduction. | Preserve date, timezone, place and status before large decorative artwork. |
| Portfolio or editorial | Lead with the work, author role and one sharp caption | Support jump links, sequential browsing and stable reading position. | Preserve the important crop. Give long titles room to reflow. |
| Camera, gallery or maker | Canvas, prompt and immediate action | Keep progress, last output and undo within reach. | Keep capture reachable. Offer a file alternative when camera access fails. |
| Form or settings | Group by a user's question. Show a sensible current value. | Make changed, saved, unsaved and failed states distinguishable. | Order label, input, hint and error together. Keep the focused field above the software keyboard. |

## Determine density from content

1. Lay out the smallest meaningful group with realistic text. For a quote, keep supplier, total and delivery together. Prioritise total cost over a large percentage discount.
2. Give items within a group less space than separate groups. Try a 4 or 5 px base. For example, use 4 px between caption and value, 12 px between fields and 24 px between sections. Align to shared text baselines. Adjust visually around round icons and tall letters.
3. Reach for a common edge, a change in space, then a rule. Add a surface when the group can move, be selected, be acted on as one object or needs separation from variable media.
4. Start a new column only when both sides hold their longest plausible contents. Set grid tracks with `minmax(0, 1fr)`, let children shrink, wrap controls and probe either side of the first collision. A full-width stack of desktop cards often hides useful comparisons.
5. Preserve source order for reading and keyboard use. If two-dimensional data requires scrolling, contain it, signal more content and keep headers associated with values. Never hide page overflow to conceal a layout bug.

## Example change

A dashboard starts with four equally large totals, then a table. The operator has to spot late shipments. Move the late count into the filter label, sort late shipments first if the product allows it, and lead each row with shipment ID and promised date. Keep other totals available at lower emphasis. Confirm that changing the filter retains the chosen date range and that a narrow screen still shows the reason a row needs attention.
