# Implement a UI change

Trace a working sibling from route to component, action, data source and test. Reuse the project's primitives and styling conventions. Define what changes on activation, what survives Back or refresh, and what happens when a request fails.

Keep transient selection near the control. Put shareable filters in the URL when safe. Keep remote records in the existing data layer and derive counts from those records. Scope drafts by account and destination. Ignore stale responses after navigation.

Ship the smallest end-to-end path, then exercise the matching empty, pending, failure and success states. Use the repo's own build, lint, type and test commands when available. Check console errors and the rendered result. Identify which claims still need a real service or user session.

## Component composition in React

Separate ownership from presentation. Give a selection list one owner for the selected ID. Pass the selected row and a change handler to the detail pane. Prefer named variants or slots when a set of booleans would allow impossible combinations. Extract a shared component when two places need the same behaviour and changes should travel together.

Keep derived values out of effects. Use stable record keys. Reset state deliberately when an object's identity changes. For server-rendered React, keep noninteractive content on the server where the stack allows it and put client interaction at the smallest practical boundary. Check direct load, hydration, client navigation and Back.

## Performance on the critical path

Measure the slow action first. Distinguish time waiting on a request, JavaScript work, layout and image decoding. Start independent reads together when safe. Avoid blocking the main content on a secondary chart or widget. Preserve query context during refresh.

Reserve media dimensions and choose appropriate source sizes. Keep the main image discoverable early. Load offscreen images and nonessential modules later. Limit font weights and icon imports. Keep expensive work off pointer movement. Compare the same route and input before and after, including a slower device. Label lab measurements separately from field data.
