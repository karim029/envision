import Link from "next/link";
import { LoginForm } from "./login-form";
import { AudioLinesIcon } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="flex flex-col md:flex-row min-h-svh">
      <section className="md:basis-5/12 px-4 py-6 md:px-12 md:py-10 flex flex-col gap-6 text-primary-foreground bg-primary">
        <Link href="/" className="inline-flex items-center gap-2 font-semibold">
          <span className="grid size-7 place-items-center rounded-lg bg-primary-foreground text-primary">
            <AudioLinesIcon className="size-4" aria-hidden="true" />
          </span>
          Envision
        </Link>
        <div className="hidden md:flex flex-col gap-6 flex-1 justify-center">
          <p className="text-xs font-medium uppercase tracking-wide text-border">
            Interview practice for HR teams
          </p>
          <p className="text-title font-semibold">
            Practice the interview before the real one.
          </p>
          <p className="text-secondary">
            Interview an AI candidate built from a real CV, then see your
            interviewer level.
          </p>
          <ol className="flex flex-col gap-3">
            <li className="flex items-center gap-3">
              <span className="grid size-6 place-items-center rounded-full bg-primary-foreground text-xs font-semibold text-primary">
                1
              </span>
              Add the job description and a CV
            </li>
            <li className="flex items-center gap-3">
              <span className="grid size-6 place-items-center rounded-full bg-primary-foreground text-xs font-semibold text-primary">
                2
              </span>
              Interview the AI candidate by voice
            </li>
            <li className="flex items-center gap-3">
              <span className="grid size-6 place-items-center rounded-full bg-primary-foreground text-xs font-semibold text-primary">
                3
              </span>
              Get graded on your questioning
            </li>
          </ol>
        </div>
      </section>
      <main className="flex-1">
        <LoginForm />
      </main>
    </div>
  );
}
