const ONE_MINUTE_IN_SECONDS: number = 60;

export function minutesForDuration(seconds: number): number {
  if (seconds < 0) {
    throw new Error("Negative numbers are not valid");
  }
  if (!Number.isFinite(seconds)) {
    throw new Error("Not a number");
  }

  return Math.ceil(seconds / ONE_MINUTE_IN_SECONDS);
}

export type FinalizeSessionResult =
  | {
      result: "finalized";
      minutesCharged: number;
      tenantId: string;
    }
  | { result: "already_finalized" }
  | { result: "not_finalizable" };

export type FinalizeSessionInput = {
  sessionId: string;
  durationSeconds: number;
};
export async function finalizeSession(
  input: FinalizeSessionInput,
): Promise<FinalizeSessionResult> {
  throw new Error("TODO: implement");
}
