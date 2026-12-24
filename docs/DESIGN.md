# Calibr design system

The single source of truth for every screen. Read it before any UI work (CLAUDE.md doesn't load it automatically). It holds three kinds of content:

- **Quality bar:** the craft standard every screen is held to (below).
- **Foundations:** fixed and rarely changed: tokens, typography, spacing, accessibility minimums, screen behaviour.
- **Picks:** visual choices Karim made from options shown by `/design`, with the alternatives he rejected. Claude reuses a pick on every screen for consistency; Karim can reopen any pick with `/design`. Picks are Karim's preferences, not Claude's rules: **never add a pick Karim didn't choose.**

Anything visual that neither section covers is an **open question**: run `/design` and show options instead of improvising.

# Product design quality bar

Claude works as a **senior product designer**. The target is a screen that would not look out of place next to Linear, Vercel, Stripe, Attio, Ramp, Clerk or Notion. Passing the accessibility minimums is the floor, not the goal.

- **Restraint with colour.** Mostly neutral surfaces (white, near-white, near-black); the brand colour is an accent (primary button, links, focus, at most one hero surface). No full-height saturated colour blocks; no gradient or dot grid as the main idea.
- **Show the real product.** A product illustration looks like real app UI from DESIGN.md's picks (a framed, cropped window with real layout), never a wireframe-like card of grey labels and chips.
- **Typography carries the hierarchy.** One hero element per screen. Display size (40–48px, tracking about -0.03em) only for marketing headlines; page titles 24–28px; tight tracking on large text; no orphan words in headlines.
- **Fewer, better elements.** Every element must earn its place; no stacks of eyebrow + headline + sentence + card + chips + footer competing in one region.
- **Depth and polish.** Layered soft shadows (ambient + key, never one heavy drop shadow); 1px subtle borders on white; a soft inset highlight on primary buttons; consistent radii (controls 10px, cards 14–16px, large panels about 22px); styled focus and autofill states (no default browser blue fills); optical alignment checked (shading and text weight can make pixel-centered things look off).
- **Process.** Before showing options, self-critique each one against the "looks cheap" list: saturated colour blocks, template patterns, wireframe-style mocks, flat type hierarchy, clutter, default browser styling. Fix what fails first. Label each option with the product it's modelled on, and make at least one option a grade-A version of a named reference. When Karim says something looks bad, **diagnose the composition** (why it fails) before nudging pixels, and propose real alternatives.
- **Verify what Karim sees.** After a change to `@theme` in `globals.css`, tell him to restart `npm run dev` (Tailwind's dev server may not pick up new theme values). Judge the rendered page (his screenshots at 1280 and 1920, or the CSS the dev server actually serves), not only the production build.

# Foundations

## Tokens

Copy into `:root` in `src/app/globals.css`. Generated from one hue (Lagoon, OKLCH hue 215) by a script that searches each step for the lightest shade still meeting its minimum, so every pair below is measured, not eyeballed. A new palette = rerun with another hue, then recheck. Components use only the Tailwind names (`bg-primary`, `text-muted-foreground`), never the values.

| Variable                                             | Value                                             | Role                                                                                                                                       |
| ---------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `--background`                                       | `#F4FCFD`                                         | Page                                                                                                                                       |
| `--foreground`                                       | `#02242B`                                         | Text, including status labels (15.65:1 on the page)                                                                                        |
| `--card` · `--popover`                               | `#FFFFFF`                                         | Floating layers only: dialogs, popovers, menus, toasts                                                                                     |
| `--card-foreground` · `--popover-foreground`         | `#02242B`                                         | Text on them                                                                                                                               |
| `--primary`                                          | `#04778B`                                         | Buttons, links, active nav (white on it 5.23:1; as text on the page 5.03:1). The **only** palette colour allowed for text                  |
| `--primary-hover`                                    | `#03697B`                                         | Primary button hover (white on it 6.34:1). Never `bg-primary/90`: opacity lightens it below 4.5:1                                          |
| `--primary-deep`                                     | `color-mix(in oklch, var(--primary), black 32%)`  | Darker end of brand gradients. Unused since the Calibr wordmark replaced the placeholder logo tile. Always darker than `--primary`         |
| `--surface-brand`                                    | `#EAF6F8`                                         | Soft brand tint for **one** showcase surface per page (the auth product panel), with `bg-brand-mesh` on top. Text 15.4:1, muted text 5.9:1 |
| `--primary-foreground`                               | `#FFFFFF`                                         | Text on primary                                                                                                                            |
| `--secondary` · `--muted` · `--accent`               | `#D5F5FD`                                         | Secondary buttons · skeletons · hover and selected states                                                                                  |
| `--secondary-foreground` · `--accent-foreground`     | `#02242B`                                         | Text on them                                                                                                                               |
| `--muted-foreground`                                 | `#4A6268`                                         | Secondary text (helper text, meta, timestamps); 6.23:1 on the page                                                                         |
| `--border`                                           | `#C8E8F0`                                         | Dividers and section lines (decorative, exempt from 3:1)                                                                                   |
| `--input`                                            | `#7C8D91`                                         | Input borders: a neutral grey, so fields don't look tinted (3.46:1 on white, 3.29:1 on the page)                                           |
| `--ring`                                             | `#0A849A`                                         | Focus ring, at full strength (4.22:1 on the page)                                                                                          |
| `--destructive`                                      | `#A94B55`                                         | Ending/deleting buttons, field errors, failed status dot                                                                                   |
| `--success`                                          | `#3A7556`                                         | Success status dot (e.g. graded)                                                                                                           |
| `--warning`                                          | `#8A6420`                                         | Warning status dot (e.g. low minutes)                                                                                                      |
| `--chart-1` … `--chart-5`                            | `#04778B` `#3894A8` `#6FB0C0` `#A0CDD8` `#C5E4ED` | Charts, darkest first. Only 1–2 reach 3:1 on the page: lighter steps need a darker outline or a label (decide in Chunk 5)                  |
| `--sidebar` · `--sidebar-foreground`                 | `#F4FCFD` · `#02242B`                             | Sidebar surface (same as the page) and text                                                                                                |
| `--sidebar-primary` · `--sidebar-primary-foreground` | `#04778B` · `#FFFFFF`                             | Active nav item                                                                                                                            |
| `--sidebar-accent` · `--sidebar-accent-foreground`   | `#D5F5FD` · `#02242B`                             | Nav hover                                                                                                                                  |
| `--sidebar-border` · `--sidebar-ring`                | `#C8E8F0` · `#0A849A`                             | Sidebar edge (if any), focus                                                                                                               |
| `--radius`                                           | `0.625rem`                                        | Controls 10px (`rounded-lg`), cards and windows 14px (`rounded-xl`), large panels 22px (`rounded-3xl`)                                     |

- **One token per status:** `--success`, `--warning`, `--destructive`. No `-subtle` / `-strong` variants, no pale status backgrounds. Add `--color-success: var(--success);` and `--color-warning: var(--warning);` to `@theme inline` (`--color-destructive` is already there).
- **Focus ring at full strength:** in `@layer base`, change `outline-ring/50` to `outline-ring`; in `src/components/ui/button.tsx`, `input.tsx` and `textarea.tsx`, change `focus-visible:ring-ring/50` to `focus-visible:ring-ring`. Check any primitive added later for the same `/50`.
- **Depth:** layered shadow tokens in `@theme`, tinted from `--foreground`/`--primary`: `shadow-control` (inputs), `shadow-button` (primary buttons, with an inset highlight), `shadow-window` (product windows). Never one heavy drop shadow. **Showcase:** `bg-surface-brand` + `bg-brand-mesh` (two soft spots made from `--primary`), at most one per page.
- **Autofill:** `globals.css` covers the browser's autofill fill with a white inset shadow on Tailwind's `--tw-inset-shadow` layer only, so inputs stay white and the focus and error rings still show. Works because inputs use `shadow-control` (which writes the composed `box-shadow`); an input without a `shadow-*` utility would not get the cover.
- **`.dark { … }`:** not designed, backlog. Nothing adds the `dark` class, so leave the block as it is.

## Typography

Font family is a pick (Inter): load it with `next/font/google`, `variable: "--font-sans"`, in `src/app/layout.tsx`. Docs: `node_modules/next/dist/docs/01-app/01-getting-started/13-fonts.md`.

| Role          | Size / weight                              | Tailwind                                                                                           |
| ------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Display       | 40px / 600, tracking -0.03em               | `text-display font-semibold`: marketing headlines only (auth showcase, landing)                    |
| Page title    | 28px / 600, leading 1.25, tracking -0.02em | `text-title font-semibold` (`--text-title` + its `--line-height` / `--letter-spacing` in `@theme`) |
| Section title | 18px / 600                                 | `text-lg font-semibold`                                                                            |
| Body          | 14px / 400                                 | `text-sm`                                                                                          |
| Small         | 13px / 400                                 | `text-small` (add `--text-small: 0.8125rem;` to `@theme`)                                          |
| Label         | 12px / 500                                 | `text-xs font-medium`                                                                              |

- Reading text (transcript, report, descriptions) stops at `max-w-prose` (~65ch).
- Timers, minutes and table figures use `tabular-nums`, so digits don't jitter.

## Spacing

- 4px base. Spacing steps **1, 2, 3, 4, 6, 8, 10, 12** only (4–48px). Prefer `gap-*` on the parent over margins on children.
- Page padding: `p-4` on mobile, `md:p-8 lg:p-12` on desktop. Between sections: `gap-8`–`gap-10`. Inside a section: `gap-4`. Label → input → helper: `gap-2`.
- Widths use Tailwind's containers (`max-w-sm` … `max-w-5xl`), never arbitrary values (`w-[1040px]`).
- Breakpoints we check: 375 (phone), `sm` 640, `md` 768, `lg` 1024, 1280.

## Accessibility minimums (non-negotiable)

- Text contrast ≥ **4.5:1**. Focus ring, icons, status dots and **input borders** ≥ **3:1** against what they sit on (WCAG 1.4.11: an input's border is often the only thing that shows it's a field). Dividers are decorative and exempt, so `--border` can stay soft while `--input` is firmer.
- Touch targets ≥ **44px**. This is stricter than WCAG 2.2 AA (24px) on purpose. Set it **once in the shadcn primitives, never per use**: `ui/button.tsx` size `default` → `h-11`, `lg` → `h-12`, `icon` → `size-11`; `ui/input.tsx` → `h-11`. The `xs`, `sm`, `icon-xs` and `icon-sm` button sizes are not used for anything tappable.
- Real `<button>`, `<a>` and `<label>`; every input has a visible label. Icon-only buttons get an `aria-label`. Errors use `aria-describedby` + `aria-invalid`.
- Live changes (timer warning, errors) are announced with `aria-live="polite"`.
- Measured (Lagoon): input borders 3.46:1 on white. Status colors are ≥ 5.1:1 on the page and ≥ 4.67:1 on `--secondary`, so status text is safe on hover/selected fills too.
- **If an option Karim likes breaks a minimum, Claude says so and offers the closest passing version.**

## Behaviour (every screen)

- **Four states:** empty (one sentence + the next action) · loading (skeletons shaped like the real layout, as the `<Suspense>` fallback; never a bare "Loading...") · error (what happened + a retry) · success.
- **Forms:** helper or error text under its field; Server Action errors shown inline (field errors under the field, form errors near the submit button); while pending the submit is disabled with a spinner (`Loader2` + `animate-spin`); never lose what the user typed.
- **Icons:** lucide only, 16px inline (`size-4`), 20px standalone (`size-5`).
- **Theme tokens only:** no hex values and no hard-coded Tailwind colors (`bg-blue-500`, `text-gray-600`, `bg-white`) in components.

# Picks

Karim's choices, newest last. Reuse them; reopen one with `/design <topic>`. Lines in the wireframes mark screen regions, not borders.

- **2026-12-11 · Palette.** Picked: the 7-shade blue `#4D5A8F` `#6D7CB0` `#8F9DCC` `#B3C0E6` `#CED8F2` `#E3EAFA` `#F5F8FF`, light mode only for the beta. Rejected: indigo, teal and green presets; a dark theme. **Superseded 2026-12-12 by Lagoon** (below).
- **2026-12-11 · Type and shape.** Picked: Inter; round corners (`--radius: 0.875rem`). Rejected: not recorded. **Radius changed 2026-12-12** to `0.625rem` with the product-window pick (controls 10px, cards 14px, panels 22px).
- **2026-12-11 · App shell (S1).** Picked: left sidebar on every signed-in page except the live interview: logo, nav, free-minutes meter, account at the bottom; content `max-w-5xl`; under 768px a top bar + menu sheet (shadcn `sidebar` includes it). The sidebar and side panels use the page background, never brighter than it. Rejected: a white sidebar; a darker `#E3EAFA` sidebar.

  ```
  ┌─────────────┬──────────────────────────────────────────┐
  │ calibr      │  Page title                [Primary]     │
  │             │  One-line purpose                        │
  │ ▌Dashboard  │                                          │
  │  Interviews │  content, max-w-5xl                      │
  │  Settings   │                                          │
  │             │                                          │
  │ Free minutes│                                          │
  │ ██████░░ 18 │                                          │
  │ Account   ⌄ │                                          │
  └─────────────┴──────────────────────────────────────────┘
   <768px:  [☰] calibr                            18 min
  ```

- **2026-12-11 · No boxes.** Picked: no bordered, filled or shadowed containers for grouping content (no Card around a page, section, form or item). Only inputs, buttons and floating layers (dialogs, popovers, menus, toasts) get their own surface. Rejected: card-based layouts.
- **2026-12-11 · Few colors.** Picked: the palette's own shades + the three muted status colors only.
- **2026-12-11 · Status.** Picked: an 8px colored dot (`size-2 rounded-full bg-success`) + the label in `--foreground`. Rejected: filled pills.
- **2026-12-11 · Live interview (I2).** Picked: no sidebar; slim top bar (role, candidate, live timer, minutes left, End interview) → transcript in a reading column → right panel with the JD topics checklist and the grading criteria; under 1024px the panel becomes a toggle. Rejected: not recorded.

  ```
  ┌──────────────────────────────────────────────────────────────────────┐
  │ Backend Engineer · Candidate A   ● 06:42   18 min left [End interview] │
  ├──────────────────────────────────────┬───────────────────────────────┤
  │  You: Tell me about a time…          │ JD topics                     │
  │  Candidate: At my last role, I…      │ ☑ System design               │
  │                                      │ ☐ Team leadership             │
  │  (reading column, max-w-prose)       │                               │
  │                                      │ Grading criteria              │
  │                                      │ Depth · Bias · STAR …         │
  └──────────────────────────────────────┴───────────────────────────────┘
  ```

- **2026-12-11 · Lists (L1).** Picked: tables for comparable records. Rejected: L2 list rows, L3 card grid.
- **2026-12-11 · Input border.** (Values superseded by Lagoon; the rule stays: `--input` is its own token, ≥ 3:1, lighter than the ring.) Picked: B `#7786B8` as its own `--input` token (3.36:1 on the page, still lighter than the ring, so focus changes both the border and the halo). `--border` stays `#CED8F2` for dividers. Rejected: A `#7E8DBE` (3.07:1, too close to the minimum on dim screens), C `#6D7CB0` (same as the ring, so focus only adds the halo).
- **2026-12-11 · Login layout (B).** **Superseded 2026-12-12 by "Auth pages: product window".** Picked: a solid `bg-primary` brand panel (logo, eyebrow, headline, one sentence, 3 steps; the pitch centered under the logo) beside the form on the page background; under 768px the panel shrinks to a logo band above the form. **An exception to "No boxes"** for this page: the panel is a page region that tells the story, not a container grouping content. Rejected: A centered column (calmest, but says nothing about Envision), C quiet split on the page background (keeps "No boxes", less striking). No "beta" wording anywhere in the UI (2026-12-11): testers and the public see a finished product; "beta" is internal only.

  ```
  ┌──────────────────────────┬──────────────────────────────┐
  │ ◼ Envision   (bg-primary)│                              │
  │                          │   Log in                     │
  │ INTERVIEW PRACTICE …     │   Welcome back. …            │
  │ Practice the interview   │   Work email  [            ] │
  │ before the real one.     │   Password    [            ] │
  │ ① ② ③ steps              │   [         Log in         ] │
  │                          │   New here? …                │
  └──────────────────────────┴──────────────────────────────┘
   <768px: [◼ Envision] band, then the form
  ```

- **2026-12-12 · Signup layout.** **Superseded 2026-12-12 by "Auth pages: product window".** Picked: the login layout (shared `AuthPanel` component) with its own panel text, written for the finished product (eyebrow "Interview practice for HR teams", headline "Hire better by interviewing better.", one sentence on the AI candidate and the scoring). Rejected: the same pitch and steps as login. **Copy rule (Karim, 2026-12-12):** screen text describes the finished product, never the testing phase: no invites, beta or free-minute numbers in marketing copy (error messages that describe how the code works today are fine).
- **2026-12-12 · Check-email layout.** **Superseded 2026-12-12 by "Auth pages: product window".** Picked: the auth layout with the signup panel (shared `SignupPanel`), so signup → check-email reads as one flow; right side: a mail icon, "Check your email", one sentence, a spam hint and a "Back to log in" link. Rejected: a centered page with no panel (calm, but breaks the flow from signup).
- **2026-12-12 · Palette: Lagoon.** Picked: Lagoon (`--primary` `#04778B`), a cool teal-blue, from 10 generated palettes that all pass every contrast pair (Teal, Emerald, Ocean, Indigo, Violet, Plum, Rose, Ember, Lagoon, Graphite). Teal was the close runner-up. Rejected: the earlier blue (Karim wasn't convinced), Rose and Ember (too close to the error red), Emerald (too close to the success green), Graphite (least memorable). Light mode only. The logo is still a placeholder.
- **2026-12-12 · Auth pages: product window (direction 2).** Picked for login, signup and check-email (one `AuthLayout`): the form on **white** (`bg-card`, so the tinted panel separates clearly from the page) with the logo top-left and a privacy line at the bottom ("CVs are read as text. The original file is never stored.", must stay true); on laptops (`lg`+) an inset tinted panel (`bg-surface-brand` + `bg-brand-mesh`, `rounded-3xl`, 12px inset) on the right with a display headline, one sentence, and a framed window of the live interview screen (transcript + JD topics, pick I2) cropped off the panel's edge. Neutral grey input borders, white inputs, layered shadows, 10px radius. Modelled on Stripe, Attio, Ramp and Clerk. Rejected: 1 "Quiet" centered column with no panel (Linear/Vercel: timeless but shows nothing of the product), 3 "Dark editorial" near-black panel with a waveform (Vercel/Raycast: bold, but dark needs care everywhere), and the earlier saturated teal panel with a persona card (read as a template: colour block, wireframe-like card, flat type hierarchy, clutter).
- **2026-12-12 · Onboarding layout.** Picked: the same `AuthLayout` as the auth pages, so a signup that didn't finish still feels like the same flow; left side: the check-email icon badge (teal, not a warning colour: nothing is the user's fault), "Your account isn't set up yet", one sentence ("get in touch with us", no invite or beta wording) and a full-width outline Log out button. Rejected: a centered page with no panel. **Outline buttons** (from this pick): white (`bg-card`), a neutral `border-foreground/15` border and `shadow-control`, so they sit beside inputs as the same family.
- **2026-12-12 · Name and logo.** Public name **Calibr**, provisional: name and colours get one final pass when the product is done (`envision` stays the internal codename). Picked: a wordmark only, lowercase `calibr` in **Inter** (weight 650, tracking -0.05em) with a **round `--primary` dot** on the i in its normal position (`Logo` in `src/components/logo.tsx`, sized with a `text-*` class; the name itself lives in `src/lib/brand.ts`). **App icon and favicon:** a white "c" on a `--foreground` tile with a round, brighter teal dot (`#2FA7BC`, image files only) top-right: `src/app/icon.svg`, `favicon.ico`, `apple-icon.png`. Rejected: the name Envision (crowded) and Arabic names (hard to read and say); symbol marks (spirit level, gauge C, ruler, two-voices C, next-level C, four-level C, chat-bubble C, voice orb, two half-circles: they read as UI icons or needed explaining); serif and extra-bold grotesque wordmarks; a square or diamond dot; Geist, Sora and Plus Jakarta Sans for the wordmark.

## Open questions (not decided: show options, don't assume)

- **How the report shows the reveal and the skill scores.** The Junior–Lead level was dropped (2026-12-24); the scores and scale are still open (D13 in the roadmap). Decide in `/design report` (Chunk 5).
- **What stays on the live interview's right panel (pick I2).** It shows JD topics and grading criteria, which may give away what the interviewer should ask in a Blind Challenge. Options to show: keep both · topics only · notes or the CV instead. Decide in `/design` for the call page (4c).
- **The layouts of the briefing and the verdict**, new screens in `docs/PRODUCT.md`.
- **How table rows and sections are separated.** Candidates: space only + hover tint · soft stripes · whisper lines (`--border`). The next `/design` that includes a table must show these options.
- Also open (they were rules in the first draft, never picked): tables under 640px · the dot for in-flight statuses (starting, live, grading) · button styles beyond primary · the layout of every screen not designed yet (auth error, dashboard, new interview, results report, settings; for the auth pages, reusing the login layout is the obvious first option to show).
