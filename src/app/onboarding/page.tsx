import type { Metadata } from "next";
import { UserRoundCogIcon } from "lucide-react";
import { LogOutButton } from "@/components/log-out-button";
import { AuthLayout } from "@/components/auth-panel";
import { logOutAction } from "@/app/auth/actions";

export const metadata: Metadata = { title: "Account not set up" };

// Where requireAuthContext() sends someone with a Supabase account but no User row.
// Deliberately a locked door, not a form: during the invite-only beta the only way in is
// /signup with an invite link. A tester stuck here (signup failed after the account was
// created) is fixed by hand: delete their auth user in Supabase, they sign up again with
// the same link (the invite claim rolled back with the failed transaction).
// Static: shows no data, so it needs no guard.
export default function OnboardingPage() {
  return (
    <AuthLayout>
      <div className="flex flex-col gap-4">
        <span className="grid size-11 place-items-center rounded-full bg-secondary text-primary">
          <UserRoundCogIcon className="size-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="text-title font-semibold text-balance">
            Your account isn&apos;t set up yet
          </h1>
          <p className="text-muted-foreground">
            We couldn&apos;t finish creating your workspace. Get in touch with
            us and we&apos;ll set it up for you.
          </p>
        </div>
      </div>
      <form action={logOutAction}>
        <LogOutButton className="w-full" />
      </form>
    </AuthLayout>
  );
}
