"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MAX_JD_CHARS } from "@/server/services/jd-service";
import { useActionState } from "react";
import { createInterviewAction, type CreateInterviewState } from "./actions";
import { CV_MESSAGES, formErrorMessage, JD_MESSAGES } from "./messages";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircleIcon } from "lucide-react";

interface FormState {
  outcome: CreateInterviewState;
  values: {
    jd: string;
  };
}
const initialState: FormState = {
  outcome: null,
  values: {
    jd: "",
  },
};

async function submit(prev: FormState, formData: FormData): Promise<FormState> {
  const outcome = await createInterviewAction(prev.outcome, formData);
  const rawJd = formData.get("jd");
  const jd = typeof rawJd === "string" ? rawJd : "";
  return {
    outcome: outcome,
    values: {
      jd: jd,
    },
  };
}

export function InterviewForm() {
  const [state, formAction, pending] = useActionState(submit, initialState);
  const { outcome, values } = state;
  const formError = outcome ? formErrorMessage(outcome) : null;
  const jdError =
    outcome?.result === "invalid_jd"
      ? JD_MESSAGES[outcome.reason.result]
      : undefined;
  const cvError =
    outcome?.result === "invalid_cv"
      ? CV_MESSAGES[outcome.reason.result]
      : undefined;

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {formError && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor="jd">Job description</Label>
        <Textarea
          defaultValue={values.jd}
          aria-invalid={jdError ? true : undefined}
          aria-describedby={jdError ? "jd-error" : undefined}
          id="jd"
          name="jd"
          rows={10}
          required
          maxLength={MAX_JD_CHARS}
        ></Textarea>
        {jdError && (
          <p id="jd-error" className="text-sm text-destructive">
            {jdError}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="cv">Candidate CV (PDF, max 2 MB)</Label>
        <Input
          aria-invalid={cvError ? true : undefined}
          aria-describedby={cvError ? "cv-error" : undefined}
          id="cv"
          name="cv"
          type="file"
          accept="application/pdf"
          required
        ></Input>
        {cvError && (
          <p id="cv-error" className="text-sm text-destructive">
            {cvError}
          </p>
        )}
      </div>
      <Button disabled={pending} type="submit">
        {pending ? "Starting..." : "Start interview"}
      </Button>
    </form>
  );
}
