// Trusted, repository-owned HTML. The preview and HTML tab use the same source.
export const recipes = [
  {
    id: "action-button", name: "Action button", category: "Controls", material: "ember",
    description: "A warm primary action with an optional success toast.",
    dependency: "CSS for the button. Load fire.js for the toast; replace the demo action with your own handler.",
    html: `<button class="fire-btn fire-btn--primary" type="button"
  data-fire-toast="Preferences saved" data-fire-toast-variant="success">
  Save preferences
</button>`,
    prompt: "Build a Fire UI primary Save preferences button using Ember. Use a native button and show a success toast only after the save succeeds. Keep the button keyboard accessible and expose a useful error state if saving fails.",
  },
  {
    id: "glass-panel", name: "Glass panel", category: "Surfaces", material: "tide",
    description: "A tinted Tide panel set into a blue atmosphere.",
    dependency: "CSS only. Keep the background wrapper so the material has something to blur.",
    html: `<section class="fire-surface fire-surface--water fire-card"
  data-fire-element="tide">
  <div class="fire-glass fire-glass--tinted fire-card fire-stack">
    <h3>Listening room</h3>
    <p>A quiet place for the tracks you want to keep.</p>
  </div>
</section>`,
    prompt: "Build an Apple-inspired Listening room panel using Fire UI Tide. Place one tinted glass layer over a deep water backdrop. Use a heading and concise description, preserve readable contrast without backdrop blur, and avoid nested glass.",
  },
  {
    id: "settings-switch", name: "Settings switch", category: "Controls", material: "aurora",
    description: "A tactile, native switch with an explicit visible label.",
    dependency: "CSS only. Add a change listener if the setting should update application state.",
    html: `<label class="fire-switch-row">
  <span class="fire-switch-row__text">
    <b>Weekly digest</b>
    <span>One summary every Friday</span>
  </span>
  <span class="fire-switch">
    <input type="checkbox" role="switch" checked>
    <span class="fire-switch__track" aria-hidden="true"></span>
    <span class="fire-switch__thumb" aria-hidden="true"></span>
  </span>
</label>`,
    prompt: "Create a Fire UI Weekly digest setting. Use a linked native checkbox with role=switch, accessible checked state and visible focus. Let Space toggle it, and keep the thumb transition quiet under reduced motion.",
  },
  {
    id: "native-disclosure", name: "Native disclosure", category: "Navigation", material: "glass",
    description: "Reveal details on demand without writing JavaScript.",
    dependency: "CSS only. The browser supplies expanded state and keyboard behavior.",
    html: `<details class="fire-disclosure">
  <summary>
    What is included?
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
  </summary>
  <div class="fire-disclosure__body">
    Theme tokens, components, and an installable agent skill.
  </div>
</details>`,
    prompt: "Build a Fire UI compatibility FAQ using native details and summary. Keep it operable with Enter and Space without JavaScript. Animate only the chevron, label the disclosure clearly, and respect reduced motion.",
  },
  {
    id: "material-callout", name: "Material callout", category: "Feedback", material: "ember",
    description: "Inline guidance that stays visible while the user works.",
    dependency: "CSS only. The leading icon is decorative; the text carries the meaning.",
    html: `<aside class="fire-callout">
  <span class="fire-callout__icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="2"><path d="M12 8v4m0 4h.01"/><circle cx="12" cy="12" r="9"/></svg>
  </span>
  <div>
    <strong>Your draft is private</strong>
    <p>Publish it when you’re ready to share it.</p>
  </div>
</aside>`,
    prompt: "Create a Fire UI callout that explains draft visibility. Use a quiet rounded fill, a short bold heading, and a supporting sentence. The icon is decorative. Don’t use an alert role for static help text.",
  },
  {
    id: "search-field", name: "Search field", category: "Controls", material: "tide",
    description: "A soft, native search control with a visible label.",
    dependency: "CSS only for the input. Connect the input event to your filtering logic.",
    html: `<label class="fire-field">
  <span class="fire-field__label">Find a layer</span>
  <span class="fire-search">
    <input type="search" placeholder="Search by name…" autocomplete="off">
  </span>
</label>`,
    prompt: "Build a Fire UI search field for a layer list. Use a visible label, native type=search input, keyboard-visible focus, and clear empty results. Keep focus in the field while filtering.",
  },
  {
    id: "progress-bar", name: "Progress bar", category: "Feedback", material: "aurora",
    description: "A readable upload indicator with a shimmer over its fill.",
    dependency: "CSS only. For live progress, update both --_val and aria-valuenow, plus the visible percentage.",
    html: `<div class="fire-stack">
  <div class="fire-row-between"><span>Uploading</span><span>68%</span></div>
  <div class="fire-progress" style="--_val:68%" role="progressbar"
    aria-label="Upload progress" aria-valuenow="68">
    <div class="fire-progress__fill"></div>
  </div>
</div>`,
    prompt: "Create a Fire UI upload progress bar with a numeric percentage and a Tide fill. Keep aria-valuenow synchronized with the actual progress. Explain errors separately and stop decorative shimmer with reduced motion.",
  },
  {
    id: "status-badges", name: "Status badges", category: "Feedback", material: "glass",
    description: "Compact status markers that don’t rely on color alone.",
    dependency: "CSS only. Use short visible text for each state.",
    html: `<div class="fire-row fire-wrap">
  <span class="fire-badge fire-badge--success">Published</span>
  <span class="fire-badge fire-badge--danger">Needs review</span>
  <span class="fire-badge">Draft</span>
</div>`,
    prompt: "Build a Fire UI status badge set for Published, Needs review, and Draft. Use text in every badge, reserve stronger colors for important states, and verify contrast against both dark and light surfaces.",
  },
  {
    id: "choice-cards", name: "Choice cards", category: "Controls", material: "tide",
    description: "Full-width radio options with room for a short explanation.",
    dependency: "CSS only. Give each group a unique radio name. Tab into the group and use the arrow keys to change the selection.",
    html: `<fieldset class="fire-choice">
  <legend>Playback quality</legend>
  <label class="fire-choice__item">
    <input class="fire-sr-only" type="radio" name="quality" value="auto" checked>
    <span class="fire-choice__body">
      <span><strong>Automatic</strong><span class="fire-choice__caption">Adjust to your connection</span></span>
      <span class="fire-choice__indicator" aria-hidden="true"></span>
    </span>
  </label>
  <label class="fire-choice__item">
    <input class="fire-sr-only" type="radio" name="quality" value="high">
    <span class="fire-choice__body">
      <span><strong>High quality</strong><span class="fire-choice__caption">Use more data for clearer sound</span></span>
      <span class="fire-choice__indicator" aria-hidden="true"></span>
    </span>
  </label>
</fieldset>`,
    prompt: "Build two Fire UI Tide choice cards for playback quality. Use radios with one shared group name, a fieldset legend, and a full-width label for each option. Preserve native keyboard navigation and show selection with shape as well as color.",
  },
  {
    id: "activity-timeline", name: "Activity timeline", category: "Feedback", material: "aurora",
    description: "A compact chronological list with a clearly marked current step.",
    dependency: "CSS only. Keep events in chronological order and use a machine-readable datetime on each timestamp.",
    html: `<ol class="fire-activity" role="list" aria-label="Export timeline">
  <li class="fire-activity__item">
    <span class="fire-activity__marker" aria-hidden="true"></span>
    <div><strong>Export requested</strong><p><time datetime="09:12">9:12 AM</time></p></div>
  </li>
  <li class="fire-activity__item">
    <span class="fire-activity__marker" aria-hidden="true"></span>
    <div><strong>Assets prepared</strong><p><time datetime="09:14">9:14 AM</time></p></div>
  </li>
  <li class="fire-activity__item" aria-current="step">
    <span class="fire-activity__marker" aria-hidden="true"></span>
    <div><strong>Packaging in progress</strong><p><time datetime="09:15">9:15 AM</time></p></div>
  </li>
</ol>`,
    prompt: "Build a Fire UI Aurora export timeline as a semantic ordered list. Give each event a timestamp using time and datetime. Mark only the active event with aria-current=step, and make its state clear in text, not just the marker color.",
  },
];

export function filterRecipes({ query = "", category = "All" } = {}) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return recipes.filter((recipe) => {
    const text = `${recipe.name} ${recipe.category} ${recipe.description} ${recipe.material}`.toLowerCase();
    return (category === "All" || recipe.category === category) && terms.every((term) => text.includes(term));
  });
}
