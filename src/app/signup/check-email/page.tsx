import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CHECK_EMAIL_MESSAGE } from "../messages";

/**
 * Where signUpAction redirects after a successful signup.
 * Deliberately independent of the invite: by now it is already used, so re-checking it
 * here (like /signup's InviteGate does) would show "already used" instead of success.
 */
export default function CheckEmailPage() {
  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Check your email</CardTitle>
          <CardDescription>Your account is almost ready.</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertDescription>{CHECK_EMAIL_MESSAGE}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </main>
  );
}
