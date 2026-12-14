# Sporebound UI preferences

The player wants a simple game interface with a clear focal point. They dislike repeated rounded cards, boxed counters, generic dashboard styling and decorative fonts.

- Give the wave bar priority in combat. Keep it wide and top center, with a visible halfway mark, a moving progress indicator and the early-start action directly below. Pair each enemy head with its count.
- Group controls with alignment, spacing and scale. Leave health, currency, shortcuts, map and tower portraits on the playfield. Reserve solid panels for content that needs a reading surface, such as the shop and live upgrade details.
- Use a legible system font, short labels and consistent numbers. Let the Blender art and a few functional forest details carry the theme. Avoid extra badges, filler headings, nested cards and identical visual weight for every action.
- Never use centered dots or bullet characters as UI separators. Use spacing and alignment. Give numeric stats distinct values beside short labels, and keep button labels to the action and price.
- Keep the sky and ground clear of dark fades. Outline text locally over the world. Check readability over sunlit grass, sky and shadow. Test a crowded wave with all three enemy types at phone and desktop widths. Keep keyboard focus visible.
- Keep upgrade choices concise. Show each model with its name and a short effect label. Use dark text on light buttons and make the price and icon inherit the label color. Check both affordable and disabled states.
- Avoid beige menu backgrounds. Use deep forest green for the difficulty list. Keep upgrade arrows in a dedicated column and preserve the shop grid and its scroll position when the selection changes.

These are project preferences. Visual style alone cannot establish who made an interface.

## Design references

- [Innovatemap on recurring AI interface patterns](https://innovatemap.com/resource/signs-of-ai-generated-ui)
- [Nielsen Norman Group on scale, hierarchy and contrast](https://www.nngroup.com/articles/principles-visual-design/)
- [Game Accessibility Guidelines on readable HUDs over changing scenery](https://gameaccessibilityguidelines.com/provide-high-contrast-between-text-ui-and-background/)

# Commits and pushes

The owner does not handle git. Agents do, without asking.

- When a piece of work is finished and `npm test` passes, commit it and push to `main`.
- Before committing, check whether another thread is still editing. Do not commit its half-finished work.
- Keep the repository's configured no-reply email. Never commit secrets, and never force-push or rewrite pushed commits.
- Ask before changing who can see the repository or publishing it anywhere new.
