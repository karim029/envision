import type { Metadata } from "next";
import Link from "next/link";
import { MailIcon } from "lucide-react";
import { CHECK_EMAIL_MESSAGE } from "../messages";
import { AuthLayout } from "@/components/auth-panel";

export const metadata: Metadata = { title: "Check your email" };

/**
 * Where signUpAction redirects after a successful signup.
 * Deliberately independent of the invite: by now it is already used, so re-checking it
 * here (like /signup's InviteGate does) would show "already used" instead of success.
 */
export default function CheckEmailPage() {
  return (
    <AuthLayout>
      <div className="flex flex-col gap-4">
        <span className="grid size-11 place-items-center rounded-full bg-secondary text-primary">
          <MailIcon className="size-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="text-title font-semibold">Check your email</h1>
          <p className="text-muted-foreground">{CHECK_EMAIL_MESSAGE}</p>
        </div>
      </div>
      <p className="text-small text-muted-foreground">
        Can&apos;t find it? Check your spam folder. Back to{" "}
        <Link
          href="/login"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          log in
        </Link>
      </p>
    </AuthLayout>
  );
}
