# Compose a distinctive public site

Choose the one thing a visitor should remember. Build the opening frame around a real demonstration, product image or original piece of artwork. Set the headline, action and focal point together at both extreme widths. Keep the message and action usable before animation or media load.

Carry that idea through the page. Show the promise, a working example, evidence, then the next decision. A conference poster's timeline can become the actual schedule. Remove a decorative section if it contributes no new information. Avoid invented endorsements, awards and metrics.

Use owned or licensed media with deliberate crops, alt text and a fallback. Start from a complete static frame. Introduce 3D or scroll effects only if they explain something. Keep native navigation and scrolling usable, pause offscreen work, clean up on route changes and show a poster if rendering fails. Test keyboard, touch, reduced motion and a failed asset.

## Cinematic scrolling and spatial tours

Choose a story when the visitor needs to see a transformation. For a physical place, choose a walk-through when moving between locations explains the experience. Ordinary navigation should still reach the destination.

1. Sketch three stops. For a ceramics studio, start at the storefront, reveal the turning wheel, then arrive at the workshop table with booking dates. Give each stop a focal subject, a short caption and a reason to continue. Keep a skip link and a direct booking path available.
2. Build a readable vertical page first. Use a real poster while media loads. If footage is missing, keep honest stills or text and specify the shots needed. Check rights and crop each stop for phones.
3. Derive media time, caption visibility and active controls from one reversible progress value. Ignore late frame requests, limit decoded frames and pause hidden work. Only active controls should receive focus. Preserve native scroll and keyboard navigation.
4. Scrub slowly, quickly and backwards. Inspect every stop and the crossing between stops at both widths. Test reloading midway, failed media and reduced motion. With motion disabled, show the static sequence with all content and actions intact.

## Public search and sharing

Apply only to pages meant for public discovery. Leave private workspaces, staging and deliberate indexing restrictions alone. Identify the searcher's question. Answer it visibly and align the title, primary heading, description, link labels and share preview with the same promise.

Check the intended URL, real link destinations, initial HTML and rendered content. Verify canonical and indexing settings against the deployment plan. Confirm image alternatives and preview crops. Include structured data only for supported facts visible on the page. Compare a direct visit with client navigation.

For an indexable route, call `checkPublicPage(page)` from `scripts/public.mts` with a settled Playwright page. Investigate returned failures. Inspect status, headers, robots rules, social previews and structured data validity separately. Report deployment checks as unverified when only local HTML is available. Never infer traffic or ranking changes from markup.
