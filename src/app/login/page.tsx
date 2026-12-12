import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/auth-panel";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthLayout>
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
    </AuthLayout>
  );
}
