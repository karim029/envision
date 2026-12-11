# Envision design system

The single source of truth for every screen. It holds two kinds of content:

- **Foundations:** fixed and rarely changed: tokens, typography, spacing, accessibility minimums, screen behaviour.
- **Picks:** visual choices Karim made from options shown by `/design`, with the alternatives he rejected. Claude reuses a pick on every screen for consistency; Karim can reopen any pick with `/design`. Picks are Karim's preferences, not Claude's rules: **never add a pick Karim didn't choose.**

Anything visual that neither section covers is an **open question**: run `/design` and show options instead of improvising.

# Foundations

## Tokens

Copy into `:root` in `src/app/globals.css`. Components use only the Tailwind names (`bg-primary`, `text-muted-foreground`), never the values.

| Variable                                             | Value                                             | Role                                                                   |
| ---------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------- |
| `--background`                                       | `#F5F8FF`                                         | Page                                                                   |
| `--foreground`                                       | `#1B2140`                                         | Text, including status labels                                          |
| `--card` · `--popover`                               | `#FFFFFF`                                         | Floating layers only: dialogs, popovers, menus, toasts                 |
| `--card-foreground` · `--popover-foreground`         | `#1B2140`                                         | Text on them                                                           |
| `--primary`                                          | `#4D5A8F`                                         | Buttons, links, active nav. The **only** palette blue allowed for text |
| `--primary-foreground`                               | `#FFFFFF`                                         | Text on primary                                                        |
| `--secondary` · `--muted` · `--accent`               | `#E3EAFA`                                         | Secondary buttons · skeletons · hover and selected states              |
| `--secondary-foreground` · `--accent-foreground`     | `#1B2140`                                         | Text on them                                                           |
| `--muted-foreground`                                 | `#545B77`                                         | Secondary text (helper text, meta, timestamps)                         |
| `--border`                                           | `#CED8F2`                                         | Dividers and section lines (decorative, exempt from 3:1)               |
| `--input`                                            | `#7786B8`                                         | Input borders (3.36:1 on the page)                                     |
| `--ring`                                             | `#6D7CB0`                                         | Focus ring, at full strength                                           |
| `--destructive`                                      | `#A94B55`                                         | Ending/deleting buttons, field errors, failed status dot               |
| `--success`                                          | `#3A7556`                                         | Success status dot (e.g. graded)                                       |
| `--warning`                                          | `#8A6420`                                         | Warning status dot (e.g. low minutes)                                  |
| `--chart-1` … `--chart-5`                            | `#4D5A8F` `#6D7CB0` `#8F9DCC` `#B3C0E6` `#CED8F2` | Charts, darkest first                                                  |
| `--sidebar` · `--sidebar-foreground`                 | `#F5F8FF` · `#1B2140`                             | Sidebar surface (same as the page) and text                            |
| `--sidebar-primary` · `--sidebar-primary-foreground` | `#4D5A8F` · `#FFFFFF`                             | Active nav item                                                        |
| `--sidebar-accent` · `--sidebar-accent-foreground`   | `#E3EAFA` · `#1B2140`                             | Nav hover                                                              |
| `--sidebar-border` · `--sidebar-ring`                | `#CED8F2` · `#6D7CB0`                             | Sidebar edge (if any), focus                                           |
| `--radius`                                           | `0.875rem`                                        | Corner radius (shadcn derives `rounded-sm` … `rounded-4xl` from it)    |

- **One token per status:** `--success`, `--warning`, `--destructive`. No `-subtle` / `-strong` variants, no pale status backgrounds. Add `--color-success: var(--success);` and `--color-warning: var(--warning);` to `@theme inline` (`--color-destructive` is already there).
- **Focus ring at full strength:** in `@layer base`, change `outline-ring/50` to `outline-ring`; in `src/components/ui/button.tsx`, `input.tsx` and `textarea.tsx`, change `focus-visible:ring-ring/50` to `focus-visible:ring-ring`. Check any primitive added later for the same `/50`.
- **`.dark { … }`:** not designed, backlog. Nothing adds the `dark` class, so leave the block as it is.

## Typography

Font family is a pick (Inter): load it with `next/font/google`, `variable: "--font-sans"`, in `src/app/layout.tsx`. Docs: `node_modules/next/dist/docs/01-app/01-getting-started/13-fonts.md`.

| Role          | Size / weight | Tailwind                                                              |
| ------------- | ------------- | --------------------------------------------------------------------- |
| Page title    | 28px / 600    | `text-title font-semibold` (add `--text-title: 1.75rem;` to `@theme`) |
| Section title | 18px / 600    | `text-lg font-semibold`                                               |
| Body          | 14px / 400    | `text-sm`                                                             |
| Small         | 13px / 400    | `text-small` (add `--text-small: 0.8125rem;` to `@theme`)             |
| Label         | 12px / 500    | `text-xs font-medium`                                                 |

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
- Measured: status colors are ≥ 5.0:1 on white and on the page. On `#E3EAFA`, `--warning` is 4.44:1, so warning-colored **text** never sits on a hover/selected fill.
- **If an option Karim likes breaks a minimum, Claude says so and offers the closest passing version.**

## Behaviour (every screen)

- **Four states:** empty (one sentence + the next action) · loading (skeletons shaped like the real layout, as the `<Suspense>` fallback; never a bare "Loading...") · error (what happened + a retry) · success.
- **Forms:** helper or error text under its field; Server Action errors shown inline (field errors under the field, form errors near the submit button); while pending the submit is disabled with a spinner (`Loader2` + `animate-spin`); never lose what the user typed.
- **Icons:** lucide only, 16px inline (`size-4`), 20px standalone (`size-5`).
- **Theme tokens only:** no hex values and no hard-coded Tailwind colors (`bg-blue-500`, `text-gray-600`, `bg-white`) in components.

# Picks

Karim's choices, newest last. Reuse them; reopen one with `/design <topic>`. Lines in the wireframes mark screen regions, not borders.

- **2026-12-11 · Palette.** Picked: the 7-shade blue `#4D5A8F` `#6D7CB0` `#8F9DCC` `#B3C0E6` `#CED8F2` `#E3EAFA` `#F5F8FF`, light mode only for the beta. Rejected: indigo, teal and green presets; a dark theme. **Provisional:** Karim isn't fully convinced by the tones (2026-12-11); it's the working palette until the revisit in the roadmap backlog.
- **2026-12-11 · Type and shape.** Picked: Inter; round corners (`--radius: 0.875rem`). Rejected: not recorded.
- **2026-12-11 · App shell (S1).** Picked: left sidebar on every signed-in page except the live interview: logo, nav, free-minutes meter, account at the bottom; content `max-w-5xl`; under 768px a top bar + menu sheet (shadcn `sidebar` includes it). The sidebar and side panels use the page background, never brighter than it. Rejected: a white sidebar; a darker `#E3EAFA` sidebar.

  ```
  ┌─────────────┬──────────────────────────────────────────┐
  │ Envision    │  Page title                [Primary]     │
  │             │  One-line purpose                        │
  │ ▌Dashboard  │                                          │
  │  Interviews │  content, max-w-5xl                      │
  │  Settings   │                                          │
  │             │                                          │
  │ Free minutes│                                          │
  │ ██████░░ 18 │                                          │
  │ Account   ⌄ │                                          │
  └─────────────┴──────────────────────────────────────────┘
   <768px:  [☰] Envision                          18 min
  ```

- **2026-12-11 · No boxes.** Picked: no bordered, filled or shadowed containers for grouping content (no Card around a page, section, form or item). Only inputs, buttons and floating layers (dialogs, popovers, menus, toasts) get their own surface. Rejected: card-based layouts.
- **2026-12-11 · Few colors.** Picked: the palette blues + the three muted status colors only.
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
- **2026-12-11 · Input border.** Picked: B `#7786B8` as its own `--input` token (3.36:1 on the page, still lighter than the ring, so focus changes both the border and the halo). `--border` stays `#CED8F2` for dividers. Rejected: A `#7E8DBE` (3.07:1, too close to the minimum on dim screens), C `#6D7CB0` (same as the ring, so focus only adds the halo).
- **2026-12-11 · Login layout (B).** Picked: a solid `bg-primary` brand panel (logo, eyebrow, headline, one sentence, 3 steps; the pitch centered under the logo) beside the form on the page background; under 768px the panel shrinks to a logo band above the form. **An exception to "No boxes"** for this page: the panel is a page region that tells the story, not a container grouping content. Rejected: A centered column (calmest, but says nothing about Envision), C quiet split on the page background (keeps "No boxes", less striking). No "beta" wording anywhere in the UI (2026-12-11): testers and the public see a finished product; "beta" is internal only.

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

- **2026-12-12 · Signup layout.** Picked: the login layout (shared `AuthPanel` component) with its own panel text, written for the finished product (eyebrow "Interview practice for HR teams", headline "Hire better by interviewing better.", one sentence on the AI candidate and the scoring). Rejected: the same pitch and steps as login. **Copy rule (Karim, 2026-12-12):** screen text describes the finished product, never the testing phase: no invites, beta or free-minute numbers in marketing copy (error messages that describe how the code works today are fine).
- **2026-12-12 · Check-email layout.** Picked: the auth layout with the signup panel (shared `SignupPanel`), so signup → check-email reads as one flow; right side: a mail icon, "Check your email", one sentence, a spam hint and a "Back to log in" link. Rejected: a centered page with no panel (calm, but breaks the flow from signup).

## Open questions (not decided: show options, don't assume)

- **How table rows and sections are separated.** Candidates: space only + hover tint · soft stripes · whisper lines (`#E3EAFA`). The next `/design` that includes a table must show these options.
- Also open (they were rules in the first draft, never picked): tables under 640px · the dot for in-flight statuses (starting, live, grading) · button styles beyond primary · the layout of every screen not designed yet (auth error, onboarding, dashboard, new interview, results report, settings; for the auth pages, reusing the login layout is the obvious first option to show).
