# Design research

These references inform the workflow, not the visual identity. Fire UI uses original layouts and its own component markup.

| Reference | What to borrow | Fire UI decision |
| --- | --- | --- |
| [shadcn/ui](https://ui.shadcn.com/docs) | Open code and components you can own | Show runnable markup next to the preview. Make the copied snippet readable, with no registry or framework required. |
| [Radix Primitives accessibility](https://www.radix-ui.com/primitives/docs/overview/accessibility) | Treat keyboard navigation, semantics, and focus management as part of each primitive | Use native buttons, form controls, and disclosure where possible. Document any JS dependency and test behavior rather than just screenshots. |
| [Apple HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials) | Treat materials as a hierarchy, not decoration on every layer | Use glass for a focal surface and quiet fills for content. Keep text legible independent of blur. Don’t describe CSS backdrop blur as native Liquid Glass. |
| [Agent Skills specification](https://agentskills.io/specification) | Progressive disclosure with a small `SKILL.md` and optional references | Keep stable design guidance in the skill. Put component-specific prompts and examples in the catalog. |

## Catalog acceptance checklist

1. An example renders using the shipped CSS and runtime.
2. A visitor can copy HTML or a component-specific agent prompt.
3. Dependency notes say what to install and identify placeholders.
4. Interactive previews have accessible names, work without hover, and retain a useful reduced-motion state.
5. A shared link restores the chosen component on a fresh page load.
