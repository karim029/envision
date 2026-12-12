/**
 * The public brand: the one place screens, page titles and metadata read the product name from.
 *
 * "Calibr" is what users see; `envision` stays the internal codename (repo, package,
 * databases). The name and colours are provisional until the product is done (2026-12-12).
 * Renaming later = change `name` here, redraw the wordmark in `src/components/logo.tsx`,
 * and replace the icon files in `src/app/` (favicon.ico, icon.svg, apple-icon.png).
 */
export const brand = {
  name: "Calibr",
  description:
    "Practice interviews with an AI candidate and get graded on your questioning.",
} as const;
