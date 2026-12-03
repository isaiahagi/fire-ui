---
name: fire-ui
description: Build or refine rounded, Apple-inspired interfaces with the Fire UI kit. Use for liquid glass, ember, water and aurora treatments, tactile controls, accessible UI motion, and web, desktop webview, or SwiftUI layouts.
---

# Fire UI

1. Inspect the project first. Identify its UI framework, existing tokens, component patterns, and preview command. Preserve working routes, labels, states and business logic.
2. Choose one material and one focal point per screen. Use Ember for warmth, Tide for cool depth, Aurora for a color transition, and Glass or Ash for calmer chrome.
3. Read [implementation recipes](references/recipes.md). Reuse Fire UI tokens and native controls before writing new variants. Do not import the global reset into an existing app without checking its impact; the tokens-only build is available.
4. Build actual functioning states. Use Lucide for web and SF Symbols for SwiftUI. Name icon-only controls, hide decorative icons from assistive technology, and show visible keyboard focus.
5. Place glass over an intentional background, not every layer. Keep text contrast independent of blur, make motion optional through the system preference, and keep mobile controls usable without hover.
6. Verify a narrow and wide layout, keyboard use, reduced motion, and error/empty states. Report which platforms you actually ran. Never treat a browser mockup as an iOS or desktop build.
