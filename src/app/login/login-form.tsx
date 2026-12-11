"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useActionState } from "react";
import { logInAction, type LogInState } from "./actions";
import { LOG_IN_ERROR_MESSAGES } from "./messages";
import { AlertCircleIcon, Loader2Icon } from "lucide-react";

interface LoginFormState {
  result: LogInState;
  email: string;
}

const initialState: LoginFormState = { result: null, email: "" };
/**
 * Login form (client component).
 * - useActionState runs `submit`, a browser-side wrapper around logInAction that also
 *   remembers the typed email, so it is given back as defaultValue after an error.
 *   Never the password.
 * - The button is disabled while pending; on failure, LOG_IN_ERROR_MESSAGES shows as one line
 *   above the button, inside an always-present aria-live region (so screen readers announce it).
 */
export function LoginForm() {
  const [state, formAction, pending] = useActionState(submit, initialState);
  const errorMessage = state.result
    ? LOG_IN_ERROR_MESSAGES[state.result.status]
    : null;
  const badCredentials = state.result?.status === "invalid_credentials";
  return (
    <form action={formAction} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="email">Work email</Label>
        <Input
          aria-invalid={badCredentials}
          aria-describedby={badCredentials ? "login-error" : undefined}
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          aria-invalid={badCredentials}
          aria-describedby={badCredentials ? "login-error" : undefined}
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      <div aria-live="polite">
        {errorMessage && (
          <p
            id="login-error"
            className="flex gap-2 text-small text-destructive"
          >
            <AlertCircleIcon className="size-4 shrink-0" aria-hidden="true" />
            {errorMessage}
          </p>
        )}
      </div>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? (
          <>
            <Loader2Icon className="animate-spin" aria-hidden="true" /> Logging
            in…
          </>
        ) : (
          "Log in"
        )}
      </Button>
    </form>
  );
}

async function submit(
  prev: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const outcome = await logInAction(prev.result, formData);

  return {
    result: outcome,
    email: String(formData.get("email") ?? ""),
  };
}
