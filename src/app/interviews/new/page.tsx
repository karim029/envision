import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAuthContext } from "@/server/auth/require-auth-context";
import { Suspense } from "react";
import { InterviewForm } from "./interview-form";

export default function NewInterviewPage() {
  return (
    <main className="w-full mx-auto flex max-w-3xl flex-col gap-4 p-8">
      <Suspense fallback={<p>Loading...</p>}>
        <NewInterviewCard />
      </Suspense>
    </main>
  );
}
async function NewInterviewCard() {
  await requireAuthContext();
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">New interview</CardTitle>
        <CardDescription>
          Paste the job description and upload the candidate&apos;s CV. The AI
          will play this candidate in a live voice interview.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <InterviewForm />
      </CardContent>
    </Card>
  );
}
