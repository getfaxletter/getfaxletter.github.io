# FAXLETTER — global (English) pre-launch site

“Start your morning with your favorite newsletter, on paper.”
Pre-launch waitlist page + Instagram carousel. No framework, no build step.

Live: https://getfaxletter.github.io/

## Files

```
index.html            English landing page
styles.css            design system: paper / thermal / editorial
app.js                nav, reveal, form validation, modal, storage, Google Form post
fonts/                Wanted Sans (variable, at root), Gowun Batang + Nanum Gothic Coding
assets/images/        editorial stills used on the page (webp, 3 widths each)
instagram/01-cover.png  social / og:image card
```

The three photographs in `assets/images/` are generated editorial stills, not photos of an actual
FAXLETTER print. The page captions them as "Sample still life · 80mm thermal paper", and the printed
type inside them is deliberately soft and unreadable.

## What is real and what is a pre-launch test

- Both forms **submit for real**: entries are POSTed to a Google Form
  (`CONFIG.googleForm` in `app.js`) whose responses land in a Google Sheet,
  and a copy is kept in `localStorage`. The page is a pre-launch waitlist:
  nothing is shipped and nothing is charged.
- No payment, no account, no device claims. The copy says the device is “in the works”
  and that pricing is not set, because neither is.
- All editions shown are labelled **Sample**. No partner is named or implied.

## Google Form wiring

`CONFIG.googleForm` holds the `formResponse` action and the `entry.*` ids.
The post uses `mode: "no-cors"`, which keeps it working from a static page;
the trade-off is that the browser cannot read the response, so a hard failure
looks like a success to the page. Check the linked sheet when in doubt.

## Editing

- Copy for sections lives inline in `index.html`; card covers are pure CSS (`.cov--*` in `styles.css`).
- One design token block at the top of `styles.css` controls colour, type and spacing.
- Card heights for the masonry feed are set by `.pin:nth-child(n) .pin__cover`.
