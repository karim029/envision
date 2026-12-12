import Link from "next/link";
import type { ReactNode } from "react";
import { AudioLinesIcon, CheckIcon, LockIcon } from "lucide-react";

/**
 * Page frame for login, signup and check-email. DESIGN.md pick "Auth pages: product window".
 * Left: logo, the page's content (children) centered, a privacy line at the bottom.
 * Right (laptop+): an inset tinted panel with a display headline and a framed, cropped
 * window showing the live interview screen (pick I2). Phones and tablets get the left side only.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh bg-card">
      <div className="flex flex-1 flex-col px-4 py-6 md:px-12 lg:py-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg font-semibold tracking-tight"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-linear-to-b from-primary to-primary-deep text-primary-foreground shadow-button">
            <AudioLinesIcon className="size-4" aria-hidden="true" />
          </span>
          Envision
        </Link>
        <main className="flex flex-1 items-center justify-center py-12">
          <div className="flex w-full max-w-sm flex-col gap-8">{children}</div>
        </main>
        {/* Must stay true: since 4a only the extracted CV text is saved, never the file. */}
        <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <LockIcon className="size-4 shrink-0" aria-hidden="true" />
          CVs are read as text. The original file is never stored.
        </p>
      </div>
      <ProductShowcase />
    </div>
  );
}

/** Right-hand panel: headline + a cropped window of the live interview screen. Made-up data. */
function ProductShowcase() {
  return (
    <section
      aria-label="About Envision"
      className="relative m-3 hidden overflow-hidden rounded-3xl bg-surface-brand lg:flex lg:basis-1/2 xl:basis-5/12"
    >
      <div className="bg-brand-mesh absolute inset-0" aria-hidden="true" />
      <div className="relative flex flex-1 flex-col px-12 pt-12">
        <p className="max-w-sm text-display font-semibold text-balance">
          Hire better by interviewing better.
        </p>
        <p className="mt-4 max-w-sm text-base text-muted-foreground">
          Practice with an AI candidate built from a real CV, in a live voice
          interview.
        </p>
        <LiveInterviewWindow />
      </div>
    </section>
  );
}

/**
 * A picture of the product, so it's hidden from screen readers (the headline says it).
 * It fills the panel and runs 48px past its bottom edge (cropped), like a real app continuing.
 */
function LiveInterviewWindow() {
  return (
    <div
      aria-hidden="true"
      className="mt-10 -mb-12 flex min-h-136 w-3xl flex-1 shrink-0 flex-col overflow-hidden rounded-xl border border-foreground/10 bg-card shadow-window"
    >
      <div className="flex h-10 items-center gap-2 border-b border-border bg-background px-4">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="ml-3 text-xs text-muted-foreground">
          Live interview · Senior Backend Engineer
        </span>
      </div>
      {/* Call header as in pick I2: candidate, live timer, minutes left, End interview. */}
      <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 text-small">
        <span>
          <span className="font-semibold">Sam Rivera</span>{" "}
          <span className="text-muted-foreground">· AI candidate</span>
        </span>
        <span className="flex items-center gap-4">
          <span className="inline-flex items-center gap-2 font-medium tabular-nums">
            <span className="size-2 rounded-full bg-destructive ring-3 ring-destructive/20" />
            06:42
          </span>
          <span className="text-muted-foreground tabular-nums">
            18 min left
          </span>
          <span className="rounded-lg bg-destructive px-3 py-1 text-xs font-medium text-primary-foreground">
            End interview
          </span>
        </span>
      </div>
      <div className="flex flex-1">
        <div className="flex flex-1 flex-col gap-4 p-4 text-small">
          <Turn who="You" mine>
            Tell me about a time you pushed back on a deadline.
          </Turn>
          <Turn who="Sam">
            At my last company I led a payments migration. Two sprints in, I
            flagged that the date put data integrity at risk, and proposed a
            phased rollout.
          </Turn>
          <Turn who="You" mine>
            What did you do when your manager disagreed?
          </Turn>
          <Turn who="Sam">
            I set up a short review with her and the payments lead, walked
            through the failure cases, and we agreed to ship in two phases.
          </Turn>
          <Turn who="You" mine>
            And what was the result?
          </Turn>
          <SpeakingIndicator />
        </div>
        <div className="flex w-56 flex-col gap-3 border-l border-border bg-background p-4 text-small">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            JD topics
          </p>
          <Topic done>System design</Topic>
          <Topic done>Stakeholders</Topic>
          <Topic done>Payments</Topic>
          <Topic>Mentoring</Topic>
          <Topic>PostgreSQL</Topic>
          <p className="mt-3 border-t border-border pt-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Grading criteria
          </p>
          <ul className="flex flex-col gap-2 text-muted-foreground">
            <li>Depth of questions</li>
            <li>Bias avoidance</li>
            <li>STAR follow-ups</li>
            <li>JD alignment</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

/** "Sam is speaking…" with a small voice wave; the dot pulses (stops if motion is reduced). */
function SpeakingIndicator() {
  return (
    <div className="flex items-center gap-3 text-muted-foreground">
      <span className="size-2 animate-pulse rounded-full bg-primary motion-reduce:animate-none" />
      Sam is speaking
      <span className="flex h-5 items-center gap-1">
        {["h-2", "h-4", "h-5", "h-3", "h-5", "h-4", "h-2", "h-3"].map(
          (height, i) => (
            <span key={i} className={`w-1 rounded-full bg-primary ${height}`} />
          ),
        )}
      </span>
    </div>
  );
}

function Turn({
  who,
  mine = false,
  children,
}: {
  who: string;
  mine?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={
        mine
          ? "flex max-w-xs flex-col items-end gap-1 self-end"
          : "flex max-w-sm flex-col gap-1"
      }
    >
      <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {who}
      </span>
      <p
        className={
          mine
            ? "rounded-xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground"
            : "rounded-xl rounded-bl-sm bg-background px-3 py-2"
        }
      >
        {children}
      </p>
    </div>
  );
}

function Topic({
  done = false,
  children,
}: {
  done?: boolean;
  children: ReactNode;
}) {
  return (
    <span className="flex items-center gap-2">
      {done ? (
        <span className="grid size-4 place-items-center rounded-sm bg-primary text-primary-foreground">
          <CheckIcon className="size-3" />
        </span>
      ) : (
        <span className="size-4 rounded-sm border border-input" />
      )}
      {children}
    </span>
  );
}
