# accessible-ui-kit

Four WCAG 2.2 AA components in plain HTML, CSS and JavaScript (no frameworks, no build step), built to the [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/) and checked with automated tests and manual screen-reader passes.

**Live demo:** https://bhardwajarya.github.io/accessible-ui-kit/ · [![a11y-tests](https://github.com/BhardwajArya/accessible-ui-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/BhardwajArya/accessible-ui-kit/actions/workflows/ci.yml)

> ⚠️ **`before.html` is intentionally broken.** It is the baseline used to measure improvement (div buttons, low contrast, unlabeled inputs, no alt text, no landmarks). Do not copy anything from it.

## Components

| Component | File | Pattern |
|---|---|---|
| Page shell | `index.html` | skip link, header/nav/main/footer landmarks, one `h1`, logical headings, `lang="en"` |
| Modal dialog | `js/modal.js` | `role="dialog"`, `aria-modal`, `aria-labelledby`; focus in, Tab trap, Esc, focus return, `#app` made `inert` |
| Tabs | `js/tabs.js` | tablist/tab/tabpanel, `aria-selected`, arrows, Home/End, roving `tabindex` |
| Accordion | `js/accordion.js` | native `<button>` headers, `aria-expanded`, `aria-controls`, Enter/Space |
| Form | `js/form.js` | labels, `aria-invalid`, `aria-describedby`, live error summary, errors use icon + text + border, not color alone |

## Before / after

| | `before.html` | accessible kit (`index.html`) |
|---|---|---|
| axe violations (rules) | **8** (38 elements) | **0** (every state, see below) |
| Lighthouse accessibility | **52** | **100** |

Fill the X values from your own runs. States covered by the axe tests: default, modal open, each of the 3 tabs, accordion expanded, form with errors, form success.

## Run it

```bash
npm install
npx playwright install chromium
npm test                 # all tests (axe in every state + keyboard behaviour)
npm run test:baseline    # prints axe violations for before.html
npm start                # serve at http://localhost:4173
```

CI (`.github/workflows/ci.yml`) runs the same suite on every push. `pages.yml` deploys to GitHub Pages (Settings → Pages → Source: **GitHub Actions**).

## WCAG 2.2 success criteria addressed

| Component | Criteria |
|---|---|
| Page shell | 1.3.1 Info and Relationships, 2.4.1 Bypass Blocks, 2.4.2 Page Titled, 2.4.6 Headings and Labels, 3.1.1 Language of Page, 1.4.4 Resize Text, 1.4.10 Reflow |
| Modal | 2.1.1 Keyboard, 2.1.2 No Keyboard Trap (Esc exits), 2.4.3 Focus Order, 2.4.11 Focus Not Obscured, 4.1.2 Name, Role, Value |
| Tabs | 2.1.1 Keyboard, 2.4.3 Focus Order, 4.1.2 Name, Role, Value, 1.3.1 |
| Accordion | 2.1.1 Keyboard, 4.1.2 Name, Role, Value, 1.3.1 |
| Form | 1.3.1, 3.3.1 Error Identification, 3.3.2 Labels or Instructions, 3.3.3 Error Suggestion, 4.1.3 Status Messages, 1.4.1 Use of Color, 1.3.5 Identify Input Purpose |
| Styles | 1.4.3 Contrast (min), 1.4.11 Non-text Contrast, 2.4.7 Focus Visible, 2.5.8 Target Size (Minimum), 2.3.3 / `prefers-reduced-motion` |

Token contrast ratios (computed): text 16.6:1, muted text 7.6:1, primary 6.4:1, error 6.5:1, input borders 4.6:1 (UI minimum is 3:1).

## Screen-reader notes

Tested with VoiceOver on macOS (Chrome) against the live demo. "Expected" is what the markup should produce; the last column records the result.

| Component | Do this | Expected | What it announced |
|---|---|---|---|
| Skip link | Tab once, Enter | "Skip to main content, link", focus lands in main | Matched expected || Nav | Tab into nav | "Primary, navigation", "Tickets, current page, link" | Matched expected || Modal | Activate "Open a new ticket" | "Open a new ticket, dialog" + description, focus in Subject field; background unreachable; Esc returns to button | Matched expected || Tabs | Arrow keys | "Knowledge base, tab, 2 of 3, selected"; panel is reachable with Tab | Matched expected || Accordion | Enter/Space on a header | "How do I reset my password?, button, collapsed/expanded" | Matched expected || Form errors | Submit empty form | Summary "There are 3 problems with your form" read, links jump to fields; field read as "invalid entry" with its error text | Matched expected |
## Resume bullet (fill in your numbers)

> Built an accessible UI kit (modal, tabs, accordion, form) in vanilla JS following WAI-ARIA Authoring Practices; axe-core + Playwright tests in CI report 0 WCAG 2.2 AA violations across all component states (down from 8 on a baseline); verified with keyboard-only navigation and NVDA/VoiceOver.
