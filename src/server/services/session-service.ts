import { SessionStatus } from "@/generated/prisma/enums";
import { prisma } from "@/server/db/client";
import { validateJd, type JdValidationResult } from "./jd-service";
import { parseCv, type ParseCvResult } from "./cv-parser-service";
import type { AuthContext } from "./auth-context-service";
import { Prisma } from "@/generated/prisma/client";
import { PLAN_CONFIG } from "./plan-config";

const ONE_MINUTE_IN_SECONDS = 60;
const ONE_MINUTE_IN_MILLISECONDS = 60_000;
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
  const cost = minutesForDuration(input.durationSeconds);

  const result = await prisma.$transaction(
    async (tx): Promise<FinalizeSessionResult> => {
      const completedRows = await tx.interviewSession.updateManyAndReturn({
        where: {
          id: input.sessionId,
          status: SessionStatus.IN_PROGRESS,
        },
        data: {
          status: SessionStatus.COMPLETED,
        },
        select: {
          tenantId: true,
        },
      });
      if (completedRows.length === 0) {
        const session = await tx.interviewSession.findUnique({
          where: {
            id: input.sessionId,
          },
          select: {
            status: true,
          },
        });
        if (!session || session.status === SessionStatus.PENDING) {
          return {
            result: "not_finalizable",
          };
        } else {
          return {
            result: "already_finalized",
          };
        }
      }
      const tenantId = completedRows[0].tenantId;
      const { count } = await tx.tenant.updateMany({
        where: {
          id: tenantId,
          minutesBalance: {
            gte: cost,
          },
        },
        data: {
          minutesBalance: {
            decrement: cost,
          },
        },
      });
      let minutesCharged = 0;

      if (count === 0) {
        const { minutesBalance } = await tx.tenant.findUniqueOrThrow({
          select: {
            minutesBalance: true,
          },
          where: {
            id: tenantId,
          },
        });
        minutesCharged = minutesBalance;
        await tx.tenant.update({
          where: {
            id: tenantId,
          },
          data: {
            minutesBalance: 0,
          },
        });
      } else {
        minutesCharged = cost;
      }
      return {
        result: "finalized",
        minutesCharged,
        tenantId,
      };
    },
  );
  return result;
}

export type CreateInterviewSessionInput = {
  cvBytes: Uint8Array;
  jdText: string;
};

export type CreateInterviewSessionResult =
  | { result: "out_of_minutes" }
  | {
      result: "invalid_jd";
      reason: Exclude<JdValidationResult, { result: "validated" }>;
    }
  | {
      result: "invalid_cv";
      reason: Exclude<ParseCvResult, { result: "parsed" }>;
    }
  | { result: "active_session_exists" }
  | { result: "created"; sessionId: string };

export async function createInterviewSession(
  ctx: Pick<AuthContext, "tenantId" | "userId">,
  input: CreateInterviewSessionInput,
): Promise<CreateInterviewSessionResult> {
  const { minutesBalance } = await prisma.tenant.findUniqueOrThrow({
    select: {
      minutesBalance: true,
    },
    where: {
      id: ctx.tenantId,
    },
  });
  if (minutesBalance <= 0) {
    return {
      result: "out_of_minutes",
    };
  }

  const jd = validateJd(input.jdText);
  if (jd.result !== "validated") {
    return { result: "invalid_jd", reason: jd };
  }
  const cv = await parseCv(input.cvBytes);
  if (cv.result !== "parsed") {
    return { result: "invalid_cv", reason: cv };
  }

  try {
    const [, session] = await prisma.$transaction([
      prisma.interviewSession.deleteMany({
        where: {
          userId: ctx.userId,
          tenantId: ctx.tenantId,
          status: SessionStatus.PENDING,
        },
      }),
      prisma.interviewSession.create({
        select: {
          id: true,
        },
        data: {
          tenantId: ctx.tenantId,
          userId: ctx.userId,
          status: SessionStatus.PENDING,
          cvText: cv.text,
          jdText: jd.text,
        },
      }),
    ]);
    return { result: "created", sessionId: session.id };
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { result: "active_session_exists" };
    }
    throw error;
  }
}

export type StartCallInput = {
  sessionId: string;
};
export type StartCallResult =
  | {
      result: "can_join";
      endsAt: Date;
    }
  | {
      result: "ended";
    }
  | {
      result: "out_of_minutes";
    }
  | {
      result: "not_found";
    };

export async function startCall(
  ctx: Pick<AuthContext, "tenantId" | "userId">,
  input: StartCallInput,
): Promise<StartCallResult> {
  const session = await prisma.interviewSession.findUnique({
    select: {
      status: true,
      id: true,
      endsAt: true,

      tenant: {
        select: {
          minutesBalance: true,
          planTier: true,
        },
      },
    },
    where: {
      id: input.sessionId,
      tenantId: ctx.tenantId,
      userId: ctx.userId,
    },
  });
  if (!session) {
    return { result: "not_found" };
  }
  if (
    session.tenant.minutesBalance === 0 &&
    session.status === SessionStatus.PENDING
  ) {
    return {
      result: "out_of_minutes",
    };
  }
  if (session.status === SessionStatus.PENDING) {
    const limit = PLAN_CONFIG[session.tenant.planTier];
    const callMinutes = Math.min(
      limit.maxMinutesPerInterview,
      session.tenant.minutesBalance,
    );
    const endsAt = new Date(
      Date.now() + ONE_MINUTE_IN_MILLISECONDS * callMinutes,
    );
    const row = await prisma.interviewSession.updateMany({
      where: {
        id: session.id,
        tenantId: ctx.tenantId,
        userId: ctx.userId,
        status: SessionStatus.PENDING,
      },
      data: {
        status: SessionStatus.IN_PROGRESS,
        endsAt: endsAt,
      },
    });
    if (row.count === 1) {
      return {
        result: "can_join",
        endsAt: endsAt,
      };
    }
    throw new Error("TODO: implement");
  }

  if (
    session.status === SessionStatus.IN_PROGRESS &&
    session.endsAt !== null &&
    session.endsAt > new Date(Date.now())
  ) {
    return {
      result: "can_join",
      endsAt: session.endsAt,
    };
  }
  return {
    result: "ended",
  };
}
