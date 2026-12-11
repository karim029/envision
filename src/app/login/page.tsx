import type { Metadata } from "next";
import Link from "next/link";
import { AuthPanel, AuthPanelStep } from "@/components/auth-panel";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="flex min-h-svh flex-col md:flex-row">
      <AuthPanel
        eyebrow="Interview practice for HR teams"
        headline="Practice the interview before the real one."
      >
        <p className="text-secondary">
          Interview an AI candidate built from a real CV, then see your
          interviewer level.
        </p>
        <ol className="flex flex-col gap-3">
          <AuthPanelStep number={1}>
            Add the job description and a CV
          </AuthPanelStep>
          <AuthPanelStep number={2}>
            Interview the AI candidate by voice
          </AuthPanelStep>
          <AuthPanelStep number={3}>
            Get graded on your questioning
          </AuthPanelStep>
        </ol>
      </AuthPanel>
      <main className="flex flex-1 items-center justify-center px-4 pt-8 pb-12 md:p-12">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="text-title font-semibold">Log in</h1>
            <p className="text-muted-foreground">
              Welcome back. Pick up where you left off.
            </p>
          </div>
          <LoginForm />
          <p className="text-small text-muted-foreground">
            New here?{" "}
            <Link
              href="/signup"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
