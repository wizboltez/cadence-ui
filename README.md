# Cadence UI

An agent skill for designing, building and reviewing web interfaces.

Cadence reads your existing components and styles, then loads only the guidance it needs for the task. It works across whole user flows, from the first click to the return visit.

## Install

```bash
npx skills add wizboltez/cadence-ui
```

Or copy [skills/cadence-ui](skills/cadence-ui) into your agent’s skills folder.

## Use

Mention `$cadence-ui` and describe what you want to change.

- **Review** ranks usability issues and explains how to verify each fix.
- **Plan** maps the screens, interactions and states a change affects.
- **Build** implements the changes and checks the result across screen sizes.

The optional local tools require Node.js 22.18 or later.
