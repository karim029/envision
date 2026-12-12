"use client";

import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFormStatus } from "react-dom";

/**
 * Submit button for <form action={logOutAction}>. Must be rendered INSIDE that form:
 * it reads the form's pending state, so it can't be the form itself.
 * Pending: disabled (no double submit) + spinner, like the login button.
 */
export function LogOutButton({ className }: { className?: string }) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant="outline"
      disabled={pending}
      className={className}
    >
      {pending ? (
        <>
          <Loader2Icon className="animate-spin" aria-hidden="true" /> Logging
          out…
        </>
      ) : (
        "Log out"
      )}
    </Button>
  );
}
