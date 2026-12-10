<p align="center">
  <img src="public/aihub-sw-logo.svg" alt="AI Hub South West" width="420">
</p>

<h1 align="center">AI Hub South West</h1>

<p align="center">
  A platform connecting businesses, AI providers, educators, students and the wider
  community across the South West of England, so that AI knowledge, expertise and
  opportunity are easier to find for people who would not call themselves technical.
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-light.png" alt="The account dashboard, with the match box at the centre" width="900">
</p>

The account dashboard. The box in the centre is the whole point of the platform:
say what you need in your own words and be shown who can help, with a plain-English
reason next to each name. Everything else sits under it or alongside it.

## The account journey

From nothing to a working account, in four steps that each say what they want and
what is wrong if it is wrong: create an account, confirm the email address, choose
which of the four groups you belong to, and land on the dashboard written for that
choice.

| Sign in | Choose your path |
| --- | --- |
| ![The sign-in screen](docs/screenshots/sign-in.png) | ![Choosing between the four audiences](docs/screenshots/choose-path.png) |
| Every account screen sits in the same narrow column, because the journey is designed for a phone first. | Four audiences, each with its own dashboard and its own content behind it. A provider is checked by the Hub before their listing goes live. |

## Inside the account

| Editing the picture | Writing a message |
| --- | --- |
| ![The picture editor as a modal over a blurred page](docs/screenshots/picture-editor.png) | ![The messages page with two files attached](docs/screenshots/messages.png) |
| The picture is cropped through a circle the size of the avatar, with the edge drawn so it is obvious what is being cut. Drag it, zoom it, turn it to an exact typed angle, flip it either way, then choose from seven colour treatments and adjust brightness and contrast. | Conversations go through the Hub, so no address is handed over until both sides want it. Attachments are limited to an allow-list of file types that are safe to accept, and every refusal says why. |

| What the Hub asks a new member | The dashboard in dark |
| --- | --- |
| ![The sign-up form asking a business for its legal entity, its people and its offer](docs/screenshots/intake-form.png) | ![The same dashboard in the graphite theme](docs/screenshots/dashboard-dark.png) |
| A different form for each kind of member. Every question shows what it is for and what would make it pass on its own, and the panel beside it says whether the answers are enough to publish. | The graphite theme, for anyone who prefers one. One switch at the foot of the rail, the choice remembered, applied before the first paint so there is no white flash. |

## What is built so far

- **The account journey** — create an account, confirm the email, choose a path, sign in.
- **The dashboard** — the match box at the centre, the sections and reading beneath it, and a navigation rail that collapses to icons and never moves the page underneath it.
- **Your profile** — details, and a picture editor with crop, rotation, flip, colour treatments, brightness and contrast.
- **Messages** — a compose step with an attachment allow-list.
- **Your details** — the intake form each kind of member fills in, with its outcome.
- **A dark theme** — graphite and slate grey, on the same palette as the light one.

Three things are deliberately not connected yet, and the screens say so rather than
pretending otherwise:

- **Accounts and passwords.** The forms validate properly, but there is no account
  store behind them, so nothing is saved and no sign-in is checked. This arrives with
  the back end.
- **Google and LinkedIn sign-in.** Both need an application registered with the
  provider, under the Hub's own accounts. The buttons explain that when pressed
  instead of failing silently.
- **Messages and attachments.** The compose step is real, and the file checks are
  real, but there is no message store, so nothing is actually sent.

Browsing and starting a match are designed to need no account at all, so the sign-in
sits at the point where somebody wants to save something or get in touch, not at the
door.

The Hub is not a party to any match it makes: it introduces people and then stays out
of it, and whatever is agreed afterwards is between the two of them. That is said on
the page where somebody describes what they need, which is where it matters.

## Technologies

- TypeScript, React and Next.js — the site, built and deployed as one application
- Tailwind CSS — the design tokens, so a colour changes once rather than everywhere
- DM Sans — the Hub's typeface

Planned for the back end, once the client's hosting and budget decisions are made:
Python with FastAPI, and PostgreSQL for accounts, listings and briefs.

## Running the app

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build, the same one the host runs
```

The live site follows the `prod` branch. Work goes to `dev` first so it can be seen
on a preview address before it reaches the live one.

## Where things live

```
app/                 one folder per page; the account steps are signup, verify, choose
  dashboard/         the overview, plus profile, messages, intake and the sections
components/          the shared pieces: the rail, the page frame, fields, cards
  ui/                the pieces with no product meaning of their own
lib/                 the brand palette, the form rules, the intake questions, state
public/              images served as-is, including the Hub's mark and wordmark
docs/screenshots/    the images in this readme
```

## Accessibility

The pages aim at WCAG 2.2 AA. Every colour pairing used was measured: ink on each
brand colour, and white on the button plum, all clear the 4.5:1 needed for body text.
Form fields carry their own label, errors are announced rather than only coloured,
and the colour combinations never carry meaning on their own.

Anything that moves respects `prefers-reduced-motion` — the rail still opens and
closes, it just arrives instantly rather than sliding — and the dark theme follows
the reader's own system setting until they choose otherwise.

## Licence

Built by Team 15 for AI Hub South West CIC as part of COMP2003, University of
Plymouth.
