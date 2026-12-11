import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireAuthContext } from "@/server/auth/require-auth-context";
import { Suspense } from "react";

export default function Page(props: PageProps<"/interviews/[id]">) {
  return (
    <main className="w-full mx-auto flex max-w-3xl flex-col gap-4 p-8">
      <Suspense fallback={<p>Loading...</p>}>
        <InterviewReady params={props.params}></InterviewReady>
      </Suspense>
    </main>
  );
}

async function InterviewReady({ params }: { params: Promise<{ id: string }> }) {
  await requireAuthContext();
  const { id } = await params;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Interview ready</CardTitle>
        <CardDescription>
          Interview {id} was created. The live call screen comes next.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
