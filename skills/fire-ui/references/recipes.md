# Fire UI implementation recipes

Source: https://github.com/isaiahagi/fire-ui

- **Tokens:** use `dist/fire.tokens.css` for an existing codebase, or `dist/fire.css` for a standalone page. Scope `data-fire-element="ember|tide|aurora|glass|ash"` and use `data-fire-scheme="light"` for light mode.
- **Glass:** start with `.fire-glass` and add at most one emphasis modifier such as `.fire-glass--tinted`. Use `.fire-card` for quieter surfaces. Put the background behind the material, not inside a text overlay.
- **Controls:** use `<button class="fire-btn fire-btn--primary" type="button">` for actions, not links. Use native `<input type="range">` for sliders and `<details class="fire-disclosure">` for collapsible content.
- **Card choices:** use `.fire-choice` with a fieldset legend and native radios. Give each group its own `name`; keep the browser’s arrow-key behavior. Include a descriptive caption only when it helps compare choices.
- **Chronology:** use an ordered `.fire-activity` list with native `<time datetime="…">` stamps. Set `aria-current="step"` only on the current step, and describe its state in visible text.
- **Feedback:** use `.fire-callout` for durable guidance; use `FireUI.toast({message, variant: "success"})` for a noncritical acknowledgement. Avoid announcing routine changes twice.
- **Motion:** keep feedback brief, allow `prefers-reduced-motion`, and disable persistent decorative motion when requested. Call `destroy()` when removing a dynamic canvas surface.
- **Desktop:** use a real navigation landmark and a scrolling content pane; include a narrow layout for smaller windows. The browser demo is a webview example, not a packaged binary.
- **iOS:** use `.ultraThinMaterial`, continuous corner radii, SF Symbols, Dynamic Type and system safe areas. Read the Reduce Motion and Reduce Transparency settings and test in Xcode.
