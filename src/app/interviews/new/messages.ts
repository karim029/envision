// What the HR user reads for each failed "Start interview". Field problems (JD, CV) show under
// their input; formErrorMessage covers the ones that belong above the whole form.
import type { ParseCvResult } from "@/server/services/cv-parser-service";
import {
  MAX_JD_CHARS,
  MIN_JD_CHARS,
  type JdValidationResult,
} from "@/server/services/jd-service";
import type { CreateInterviewState } from "./actions";

type JdProblem = Exclude<JdValidationResult, { result: "validated" }>["result"];
type CvProblem = Exclude<ParseCvResult, { result: "parsed" }>["result"];

export const JD_MESSAGES: Record<JdProblem, string> = {
  too_short: `The job description is too short. Paste the full posting (at least ${MIN_JD_CHARS} characters).`,
  too_long: `The job description is too long. Keep it under ${MAX_JD_CHARS.toLocaleString("en-US")} characters.`,
};

export const CV_MESSAGES: Record<CvProblem, string> = {
  too_large: "This file is over 2 MB. Upload a smaller PDF.",
  not_pdf: "This file isn't a PDF. Upload the CV as a PDF.",
  corrupted:
    "We couldn't read this PDF. It may be damaged, so try exporting it again.",
  password_protected:
    "This PDF is password-protected. Upload a version without a password.",
  scanned_pdf:
    "This PDF looks like a scanned image, so we can't read its text. Upload a PDF exported from Word or Google Docs.",
};

/** The error to show above the form, or null when the problem belongs under a field. */
export function formErrorMessage(
  state: NonNullable<CreateInterviewState>,
): string | null {
  switch (state.result) {
    case "out_of_minutes":
      return "You've used all your interview minutes.";
    case "active_session_exists":
      return "You already have an interview starting or running. Finish it, or wait a minute and try again.";
    case "invalid_jd":
    case "invalid_cv":
      return null;
  }
}
