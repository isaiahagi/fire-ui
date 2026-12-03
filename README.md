<img src="brand/fire-ui.svg" alt="Fire UI ember mark" width="88" height="88">

# Fire UI

Rounded controls, layered glass, and animated Ember, Tide, and Aurora surfaces. The web kit uses plain HTML, CSS and JavaScript, with optional TypeScript declarations.

**Start with:** [Use the kit](#use-the-kit) · [Install the agent skill](#install-the-agent-skill) · [Design research](docs/design-research.md) · [Roadmap](docs/roadmap.md)

**Static hosting:** `npm run build:site` exports the showcase and catalog. See [publishing instructions](docs/publishing.md).

```sh
npm ci
npm run build
npm run dev
```

Open <http://127.0.0.1:4173/>. The showcase includes a component gallery, live glass controls, a desktop webview example, and an iOS-style browser preview.

### Copy a component

Open the [local catalog](http://127.0.0.1:4173/demo/catalog.html) after starting the dev server. Filter by keyword or category, try the live examples, and copy either **HTML** or an **Agent prompt**. Select a component to update the URL with a shareable link. Each recipe lists what it needs from the kit.

## Use the kit

Copy `dist/fire.css` and `dist/fire.js` into your project, or use `dist/fire.tokens.css` if you already have base styles. The web runtime has no external dependencies.

```html
<link rel="stylesheet" href="./fire.css">
<section class="fire-glass fire-card" data-fire-element="tide">
  <button type="button" class="fire-btn fire-btn--primary" data-fire-toast="Changes saved">Save</button>
</section>
<script src="./fire.js" defer></script>
```

- **Components:** buttons, forms, switches, ranges, progress, glass cards, navigation, sheets, toasts, callouts, native disclosures, choice cards, and activity timelines.
- **TypeScript:** import `dist/fire.esm.js` with its adjacent declaration file. See [example](examples/typescript/theme.ts).
- **iOS:** add [FirePaletteView.swift](examples/swiftui/FirePaletteView.swift) to an iOS 17+ SwiftUI target and present `FirePaletteView()`. No Xcode project is bundled.

## Install the agent skill

Clone this repository, then copy the entire [`skills/fire-ui`](skills/fire-ui) directory (not just `SKILL.md`).

| Agent | Project install destination |
| --- | --- |
| Claude Code | `.claude/skills/fire-ui/` — invoke `/fire-ui` |
| Codex | `.agents/skills/fire-ui/` — select or mention `$fire-ui` |
| Other agents | Use the agent’s skill directory, or ask it to read `skills/fire-ui/SKILL.md` and follow its linked recipes |

For a personal install, use the equivalent directory under your home folder. Example prompt: “Use Fire UI to build a keyboard-friendly sidebar and a Tide glass settings panel.”

## Checks and credits

`npm run check` builds and type-checks; `npm test` runs the regression tests.
Demo icons are [Lucide](https://lucide.dev/), bundled locally at build time. See the [Lucide license](demo/LUCIDE-LICENSE.md). Fire UI is [MIT licensed](LICENSE).
