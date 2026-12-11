"use server";

import { requireAuthContext } from "@/server/auth/require-auth-context";
import {
  createInterviewSession,
  type CreateInterviewSessionResult,
} from "@/server/services/session-service";
import { redirect } from "next/navigation";

export type CreateInterviewState = Exclude<
  CreateInterviewSessionResult,
  { result: "created" }
> | null;

export async function createInterviewAction(
  prevState: CreateInterviewState,
  formData: FormData,
): Promise<CreateInterviewState> {
  const ctx = await requireAuthContext();
  const rawJd = formData.get("jd");
  const jd = typeof rawJd === "string" ? rawJd : "";
  const rawCv = formData.get("cv");
  const cv =
    rawCv instanceof File
      ? new Uint8Array(await rawCv.arrayBuffer())
      : new Uint8Array(0);
  const sessionResult = await createInterviewSession(ctx, {
    jdText: jd,
    cvBytes: cv,
  });
  if (sessionResult.result === "created") {
    redirect(`/interviews/${sessionResult.sessionId}`);
  }
  return sessionResult;
}
