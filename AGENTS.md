# EMDY site: rules for agents

- Plain HTML, CSS and a little vanilla JS. No frameworks, no build step, no npm.
- One page: index.html. Styles live in css/styles.css only (no inline styles).
- Two fonts only: Syne (wordmark, labels, buttons) and Instrument Serif (all other text). Both self-hosted in /fonts.
- Colours only from the CSS variables at the top of styles.css: --light, --dark, --red, --orange, --grey.
- Adjacent sections must have different background colours.
- Phone first. Check every change at 360px, 390px and 1440px wide. Nothing may overflow sideways.
- Every image gets real alt text, a width and height, and srcset sizes where it is a photo.
- Copy: no em dashes. Never change wording I've written unless I ask; list any text change you make.
- Keep .cpanel.yml in sync if you add new top-level folders (it lists what gets deployed).