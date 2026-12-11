import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlertCircleIcon } from "lucide-react";
import { AuthPanel } from "@/components/auth-panel";
import { checkInvite } from "@/server/services/invite-service";
import { INVITE_PROBLEM_MESSAGES, MISSING_INVITE_MESSAGE } from "./messages";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create account" };

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <div className="flex min-h-svh flex-col md:flex-row">
      <AuthPanel
        eyebrow="Interview practice for HR teams"
        headline="Hire better by interviewing better."
      >
        <p className="text-secondary">
          Rehearse with an AI candidate built from a real CV, then get scored on
          depth, bias and follow-up questions.
        </p>
      </AuthPanel>
      <main className="flex flex-1 items-center justify-center px-4 pt-8 pb-12 md:p-12">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="text-title font-semibold">Create your account</h1>
            <p className="text-muted-foreground">
              Get your team practicing in minutes.
            </p>
          </div>
          <Suspense fallback={<FormSkeleton />}>
            <InviteGate searchParams={searchParams} />
          </Suspense>
          <p className="text-small text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

/**
 * fail fast: check the invite when the page loads; show the form only if usable.
 * 1. Get `invite` out of searchParams.
 * 2. Missing, empty, or not a string → <InviteProblem message={MISSING_INVITE_MESSAGE} />
 *    (no DB call — nothing to check).
 * 3. checkInvite(invite) → not usable → <InviteProblem message={INVITE_PROBLEM_MESSAGES[…]} />
 * 4. Usable → <SignupForm inviteToken={invite} />
 */
async function InviteGate({
  searchParams,
}: Pick<PageProps<"/signup">, "searchParams">) {
  const { invite } = await searchParams;
  if (typeof invite !== "string" || invite === "") {
    return <InviteProblem message={MISSING_INVITE_MESSAGE}></InviteProblem>;
  }
  const inviteStatus = await checkInvite(invite);
  if (inviteStatus.usable === false) {
    return (
      <InviteProblem
        message={INVITE_PROBLEM_MESSAGES[inviteStatus.reason]}
      ></InviteProblem>
    );
  }
  return <SignupForm inviteToken={invite}></SignupForm>;
}

/** Shown instead of the form when the invite can't be used: one red line, no box. */
function InviteProblem({ message }: { message: string }) {
  return (
    <p role="alert" className="flex gap-2 text-destructive">
      <AlertCircleIcon className="size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

/** Loading shape while the invite is checked: three label + input pairs and a button. */
function FormSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <span className="sr-only">Checking your invite…</span>
      {[1, 2, 3].map((field) => (
        <div key={field} className="flex flex-col gap-2">
          <div className="h-4 w-24 animate-pulse rounded-md bg-muted" />
          <div className="h-11 animate-pulse rounded-lg bg-muted" />
        </div>
      ))}
      <div className="h-11 animate-pulse rounded-lg bg-muted" />
    </div>
  );
}
