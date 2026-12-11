import Link from "next/link";
import { AudioLinesIcon } from "lucide-react";
import type { ReactNode } from "react";

/**
 * The blue story panel on the auth pages (login, signup). DESIGN.md pick "Login layout (B)".
 * Laptop: logo at the top, the pitch centered below it. Phone: just the logo band.
 * `children` is the body under the headline (a sentence, a steps list…).
 */
export function AuthPanel({
  eyebrow,
  headline,
  children,
}: {
  eyebrow: string;
  headline: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label="About Envision"
      className="flex flex-col gap-6 bg-primary px-4 py-6 text-primary-foreground md:basis-5/12 md:px-12 md:py-10"
    >
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg font-semibold focus-visible:outline-primary-foreground"
      >
        <span className="grid size-7 place-items-center rounded-lg bg-primary-foreground text-primary">
          <AudioLinesIcon className="size-4" aria-hidden="true" />
        </span>
        Envision
      </Link>
      <div className="hidden flex-1 flex-col justify-center gap-6 md:flex">
        <p className="text-xs font-medium tracking-wide text-border uppercase">
          {eyebrow}
        </p>
        <p className="text-title font-semibold">{headline}</p>
        {children}
      </div>
    </section>
  );
}

/** One numbered step in the panel's list (white circle + text). */
export function AuthPanelStep({
  number,
  children,
}: {
  number: number;
  children: ReactNode;
}) {
  return (
    <li className="flex items-center gap-3">
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-foreground text-xs font-semibold text-primary">
        {number}
      </span>
      {children}
    </li>
  );
}
