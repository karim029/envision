import { prisma } from "@/server/db/client";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { SessionStatus } from "@/generated/prisma/enums";
import { describe, expect, it } from "vitest";
import {
  createInterviewSession,
  finalizeSession,
  startCall,
} from "@/server/services/session-service";
import { MIN_JD_CHARS } from "@/server/services/jd-service";

/** The `ctx` a service receives: who is calling, as requireAuthContext() would resolve it. */
type TestCtx = { tenantId: string; userId: string };

const demoCallMs = 20 * 60_000;
const eightMinutesMs = 8 * 60_000;

/** A tenant with `startingBalance` minutes and one user in it. */
async function seedUser({
  tenantName = "test tenant",
  startingBalance = 30,
}: { tenantName?: string; startingBalance?: number } = {}): Promise<TestCtx> {
  const tenant = await prisma.tenant.create({
    data: {
      name: tenantName,
      minutesBalance: startingBalance,
    },
  });

  const user = await prisma.user.create({
    data: {
      id: randomUUID(),
      tenantId: tenant.id,
      email: `test.${randomUUID().slice(0, 8)}@acme.test`,
    },
  });

  return { tenantId: tenant.id, userId: user.id };
}

/** An existing session for this user, inserted directly (bypasses the service). */
async function seedExistingSession(
  ctx: TestCtx,
  status: SessionStatus,
  endsAt?: Date,
): Promise<string> {
  const session = await prisma.interviewSession.create({
    data: {
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      status,
      // Tests that seed sessions never read the documents; any text satisfies NOT NULL.
      cvText: "test cv",
      jdText: "test jd",
      endsAt,
    },
  });
  return session.id;
}

async function seedSession({
  tenantName,
  sessionStatus,
  startingBalance = 30,
}: {
  tenantName: string;
  sessionStatus: SessionStatus;
  startingBalance?: number;
}) {
  const ctx = await seedUser({ tenantName, startingBalance });
  const sessionId = await seedExistingSession(ctx, sessionStatus);
  return { tenantId: ctx.tenantId, sessionId };
}

/** Real PDF bytes from the 3a fixtures (regenerate with scripts/generate-cv-fixtures.ts). */
function readCvFixture(pdfName: string): Uint8Array {
  return new Uint8Array(readFileSync("tests/fixtures/cv/" + pdfName));
}

/** A JD that passes validateJd: 6 × 68 = 408 non-whitespace chars (min 300), 492 total (max 10,000). */
const VALID_JD =
  "We are hiring a backend engineer to build payment APIs in Node.js and PostgreSQL. ".repeat(
    6,
  );

async function readBalance(tenantId: string): Promise<number> {
  const { minutesBalance } = await prisma.tenant.findUniqueOrThrow({
    select: {
      minutesBalance: true,
    },
    where: {
      id: tenantId,
    },
  });
  return minutesBalance;
}

async function readStatus(sessionId: string): Promise<SessionStatus> {
  const { status } = await prisma.interviewSession.findUniqueOrThrow({
    select: { status: true },
    where: { id: sessionId },
  });
  return status;
}

async function countSessions(userId: string): Promise<number> {
  return prisma.interviewSession.count({
    where: {
      userId: userId,
    },
  });
}

describe("finalizeSession", () => {
  it("completes the session and charges the minutes when it is in progress", async () => {
    const session = await seedSession({
      tenantName: "test",
      sessionStatus: SessionStatus.IN_PROGRESS,
    });
    await expect(
      finalizeSession({
        sessionId: session.sessionId,
        durationSeconds: 130,
      }),
    ).resolves.toEqual({
      result: "finalized",
      minutesCharged: 3,
      tenantId: session.tenantId,
    });

    await expect(
      prisma.interviewSession.findUnique({
        select: {
          status: true,
        },
        where: {
          id: session.sessionId,
        },
      }),
    ).resolves.toEqual({ status: SessionStatus.COMPLETED });
    await expect(readBalance(session.tenantId)).resolves.toBe(27);
  });

  it("never charges again when the session is already completed", async () => {
    const session = await seedSession({
      tenantName: "test 2",
      sessionStatus: SessionStatus.IN_PROGRESS,
    });

    await finalizeSession({
      sessionId: session.sessionId,
      durationSeconds: 130,
    });

    await expect(
      finalizeSession({
        sessionId: session.sessionId,
        durationSeconds: 130,
      }),
    ).resolves.toEqual({
      result: "already_finalized",
    });

    await expect(readBalance(session.tenantId)).resolves.toBe(27);
  });

  it("returns not_finalizable and changes nothing when the session does not exist", async () => {
    const session = await seedSession({
      tenantName: "missing session",
      sessionStatus: SessionStatus.IN_PROGRESS,
    });

    await expect(
      finalizeSession({ sessionId: randomUUID(), durationSeconds: 130 }),
    ).resolves.toEqual({ result: "not_finalizable" });

    expect(await readBalance(session.tenantId)).toBe(30);
    expect(await readStatus(session.sessionId)).toBe(SessionStatus.IN_PROGRESS);
  });

  it("returns not_finalizable and changes nothing when the session has not started", async () => {
    const session = await seedSession({
      tenantName: "pending session",
      sessionStatus: SessionStatus.PENDING,
    });

    await expect(
      finalizeSession({ sessionId: session.sessionId, durationSeconds: 130 }),
    ).resolves.toEqual({ result: "not_finalizable" });

    expect(await readBalance(session.tenantId)).toBe(30);
    expect(await readStatus(session.sessionId)).toBe(SessionStatus.PENDING);
  });

  it("charges the whole balance and ends at 0 when the balance exactly equals the cost", async () => {
    const session = await seedSession({
      tenantName: "exact balance",
      sessionStatus: SessionStatus.IN_PROGRESS,
      startingBalance: 3,
    });

    await expect(
      finalizeSession({ sessionId: session.sessionId, durationSeconds: 130 }),
    ).resolves.toEqual({
      result: "finalized",
      minutesCharged: 3,
      tenantId: session.tenantId,
    });

    expect(await readBalance(session.tenantId)).toBe(0);
  });

  it("charges only the minutes left and ends at 0 when the balance is less than the cost", async () => {
    const session = await seedSession({
      tenantName: "short balance",
      sessionStatus: SessionStatus.IN_PROGRESS,
      startingBalance: 8,
    });

    await expect(
      finalizeSession({ sessionId: session.sessionId, durationSeconds: 600 }),
    ).resolves.toEqual({
      result: "finalized",
      minutesCharged: 8,
      tenantId: session.tenantId,
    });

    expect(await readBalance(session.tenantId)).toBe(0);
    expect(await readStatus(session.sessionId)).toBe(SessionStatus.COMPLETED);
  });

  it("still completes the session when the tenant has no minutes left", async () => {
    const session = await seedSession({
      tenantName: "empty balance",
      sessionStatus: SessionStatus.IN_PROGRESS,
      startingBalance: 0,
    });

    await expect(
      finalizeSession({ sessionId: session.sessionId, durationSeconds: 130 }),
    ).resolves.toEqual({
      result: "finalized",
      minutesCharged: 0,
      tenantId: session.tenantId,
    });

    expect(await readBalance(session.tenantId)).toBe(0);
    expect(await readStatus(session.sessionId)).toBe(SessionStatus.COMPLETED);
  });

  it("never changes another tenant's balance", async () => {
    const charged = await seedSession({
      tenantName: "charged tenant",
      sessionStatus: SessionStatus.IN_PROGRESS,
    });
    const bystander = await seedSession({
      tenantName: "other tenant",
      sessionStatus: SessionStatus.IN_PROGRESS,
    });

    await finalizeSession({
      sessionId: charged.sessionId,
      durationSeconds: 130,
    });

    expect(await readBalance(charged.tenantId)).toBe(27);
    expect(await readBalance(bystander.tenantId)).toBe(30);
    expect(await readStatus(bystander.sessionId)).toBe(
      SessionStatus.IN_PROGRESS,
    );
  });

  it("charges minutes once when 10 finalize calls arrive at the same time", async () => {
    const session = await seedSession({
      tenantName: "10 parallel calls test",
      sessionStatus: SessionStatus.IN_PROGRESS,
    });
    const results = await Promise.all(
      Array.from({ length: 10 }, () =>
        finalizeSession({
          sessionId: session.sessionId,
          durationSeconds: 130,
        }),
      ),
    );
    const finalized = results.filter((r) => r.result === "finalized");
    const alreadyFinalized = results.filter(
      (r) => r.result === "already_finalized",
    );

    expect(finalized).toHaveLength(1);
    expect(alreadyFinalized).toHaveLength(9);

    await expect(readBalance(session.tenantId)).resolves.toBe(27);
    await expect(readStatus(session.sessionId)).resolves.toBe(
      SessionStatus.COMPLETED,
    );
  });
});

describe("createInterviewSession", () => {
  it("returns out_of_minutes when tenant balance is 0", async () => {
    const ctx = await seedUser({ startingBalance: 0 });
    await expect(
      createInterviewSession(ctx, {
        jdText: VALID_JD,
        cvBytes: readCvFixture("text-cv.pdf"),
      }),
    ).resolves.toEqual({ result: "out_of_minutes" });

    await expect(countSessions(ctx.userId)).resolves.toBe(0);
  });
  it("returns invalid_jd with reason too_short when the JD is too short", async () => {
    const ctx = await seedUser();
    await expect(
      createInterviewSession(ctx, {
        cvBytes: readCvFixture("text-cv.pdf"),
        jdText: "a".repeat(MIN_JD_CHARS - 1),
      }),
    ).resolves.toEqual({
      result: "invalid_jd",
      reason: { result: "too_short" },
    });
    await expect(countSessions(ctx.userId)).resolves.toBe(0);
  });
  it("returns invalid_cv with reason scanned_pdf when the cv is scanned", async () => {
    const ctx = await seedUser();
    await expect(
      createInterviewSession(ctx, {
        cvBytes: readCvFixture("scanned-cv.pdf"),
        jdText: VALID_JD,
      }),
    ).resolves.toEqual({
      result: "invalid_cv",
      reason: { result: "scanned_pdf" },
    });
    await expect(countSessions(ctx.userId)).resolves.toBe(0);
  });
  it("creates a PENDING session with the CV and JD for the caller", async () => {
    const ctx = await seedUser();
    const result = await createInterviewSession(ctx, {
      jdText: VALID_JD,
      cvBytes: readCvFixture("text-cv.pdf"),
    });
    expect(result).toEqual({
      result: "created",
      sessionId: expect.any(String),
    });
    if (result.result !== "created") {
      throw new Error("expected created");
    }
    const row = await prisma.interviewSession.findUniqueOrThrow({
      where: {
        id: result.sessionId,
      },
    });
    expect(row).toMatchObject({
      status: SessionStatus.PENDING,
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      cvText: expect.stringContaining("Jane Doe"),
      jdText: VALID_JD,
    });
  });
  it("replaces a stale Pending session with a new one", async () => {
    const ctx = await seedUser();
    const oldSessionId = await seedExistingSession(ctx, SessionStatus.PENDING);
    const result = await createInterviewSession(ctx, {
      jdText: VALID_JD,
      cvBytes: readCvFixture("text-cv.pdf"),
    });
    expect(result).toEqual({
      result: "created",
      sessionId: expect.any(String),
    });
    if (result.result !== "created") {
      throw new Error("expected created");
    }
    expect(result.sessionId).not.toBe(oldSessionId);

    await expect(
      prisma.interviewSession.findUnique({
        where: {
          id: oldSessionId,
        },
      }),
    ).resolves.toBeNull();
    await expect(countSessions(ctx.userId)).resolves.toBe(1);
  });
  it("refuses with active_session_exists and leaves a live call untouched", async () => {
    const ctx = await seedUser();
    const liveSessionId = await seedExistingSession(
      ctx,
      SessionStatus.IN_PROGRESS,
    );
    const result = await createInterviewSession(ctx, {
      jdText: VALID_JD,
      cvBytes: readCvFixture("text-cv.pdf"),
    });
    expect(result).toEqual({ result: "active_session_exists" });
    await expect(readStatus(liveSessionId)).resolves.toBe(
      SessionStatus.IN_PROGRESS,
    );
    await expect(countSessions(ctx.userId)).resolves.toBe(1);
  });
  it("creates a new session when the  user only has finished ones", async () => {
    const ctx = await seedUser();
    const finishedSessionId = await seedExistingSession(
      ctx,
      SessionStatus.COMPLETED,
    );
    const result = await createInterviewSession(ctx, {
      jdText: VALID_JD,
      cvBytes: readCvFixture("text-cv.pdf"),
    });
    expect(result).toEqual({
      result: "created",
      sessionId: expect.any(String),
    });
    if (result.result !== "created") {
      throw new Error("expected created");
    }
    expect(result.sessionId).not.toBe(finishedSessionId);

    await expect(countSessions(ctx.userId)).resolves.toBe(2);
  });

  it("keeps exactly one active session when five creates race", async () => {
    const ctx = await seedUser();

    // 5 clicks at once. Awaiting Promise.all also proves no call threw:
    // P2002 must come back as a result, never as a crash.
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        createInterviewSession(ctx, {
          jdText: VALID_JD,
          cvBytes: readCvFixture("text-cv.pdf"),
        }),
      ),
    );

    const created = results.filter((r) => r.result === "created");
    const refused = results.filter((r) => r.result === "active_session_exists");

    // Only these two outcomes are possible; anything else makes the sum < 5.
    expect(created.length + refused.length).toBe(5);
    // Not "exactly 1": a call that starts after another committed replaces
    // its PENDING row and also returns created. Timing decides how many.
    expect(created.length).toBeGreaterThanOrEqual(1);
    // The invariant, whatever the timing.
    await expect(countSessions(ctx.userId)).resolves.toBe(1);
  });
});
describe("startCall", () => {
  it("returns not_found when the id doesn't exist", async () => {
    const ctx = await seedUser();
    await expect(startCall(ctx, { sessionId: randomUUID() })).resolves.toEqual({
      result: "not_found",
    });
  });
  it("returns not found when using another company sessionId", async () => {
    const ctx_A = await seedUser();
    const sessionId = await seedExistingSession(ctx_A, SessionStatus.PENDING);
    const ctx_B = await seedUser();
    const wrongCompany = { tenantId: ctx_B.tenantId, userId: ctx_A.userId };
    await expect(
      startCall(wrongCompany, { sessionId: sessionId }),
    ).resolves.toEqual({ result: "not_found" });
    await expect(readStatus(sessionId)).resolves.toBe(SessionStatus.PENDING);
  });

  it("returns not found when a different user under the same company tries to start the call", async () => {
    const ctx_A = await seedUser();
    const sessionId = await seedExistingSession(ctx_A, SessionStatus.PENDING);
    const user = await prisma.user.create({
      data: {
        email: "collegue@test.com",
        tenantId: ctx_A.tenantId,
        id: randomUUID(),
      },
      select: {
        id: true,
      },
    });
    const wrongUser = { tenantId: ctx_A.tenantId, userId: user.id };
    await expect(
      startCall(wrongUser, { sessionId: sessionId }),
    ).resolves.toEqual({ result: "not_found" });
    await expect(readStatus(sessionId)).resolves.toBe(SessionStatus.PENDING);
  });

  it("returns out_of_minutes if the balance is 0 and the session is pending", async () => {
    const ctx = await seedUser({ startingBalance: 0 });
    const session = await seedExistingSession(ctx, SessionStatus.PENDING);

    await expect(startCall(ctx, { sessionId: session })).resolves.toEqual({
      result: "out_of_minutes",
    });
    await expect(readStatus(session)).resolves.toBe(SessionStatus.PENDING);
  });
  it("returns can_join when there is enough balance and saves the endsAt time", async () => {
    const ctx = await seedUser({ startingBalance: 90 });
    const session = await seedExistingSession(ctx, SessionStatus.PENDING);
    const before = Date.now();
    const callResult = await startCall(ctx, { sessionId: session });
    const after = Date.now();
    if (callResult.result !== "can_join") {
      throw new Error(`expected can_join, got ${callResult.result}`);
    }
    await expect(readStatus(session)).resolves.toBe(SessionStatus.IN_PROGRESS);
    expect(callResult.endsAt.getTime()).toBeGreaterThanOrEqual(
      before + demoCallMs,
    );
    expect(callResult.endsAt.getTime()).toBeLessThanOrEqual(after + demoCallMs);
    const saved = await prisma.interviewSession.findUniqueOrThrow({
      select: {
        endsAt: true,
      },
      where: {
        id: session,
        tenantId: ctx.tenantId,
        userId: ctx.userId,
      },
    });
    expect(saved.endsAt).toEqual(callResult.endsAt);
  });
  it("returns can_join and the minutes left if the balance is less than the plan maximum call limit", async () => {
    const ctx = await seedUser({ startingBalance: 8 });
    const session = await seedExistingSession(ctx, SessionStatus.PENDING);
    const before = Date.now();
    const callResult = await startCall(ctx, { sessionId: session });
    const after = Date.now();
    if (callResult.result !== "can_join") {
      throw new Error(`expected can_join, got ${callResult.result}`);
    }
    expect(callResult.endsAt.getTime()).toBeGreaterThanOrEqual(
      before + eightMinutesMs,
    );
    expect(callResult.endsAt.getTime()).toBeLessThanOrEqual(
      after + eightMinutesMs,
    );
  });
  it("returns can_join if the session is IN_PROGRESS and there are minutes left even if the balance is 0", async () => {
    const ctx = await seedUser({ startingBalance: 0 });
    const endsAt = new Date(Date.now() + 14 * 60_000);
    const session = await seedExistingSession(
      ctx,
      SessionStatus.IN_PROGRESS,
      endsAt,
    );
    await expect(startCall(ctx, { sessionId: session })).resolves.toEqual({
      result: "can_join",
      endsAt: endsAt,
    });
  });
  it("returns ended if the endsAt time expired", async () => {
    const ctx = await seedUser();
    const endsAt = new Date(Date.now() - 60_000);
    const session = await seedExistingSession(
      ctx,
      SessionStatus.IN_PROGRESS,
      endsAt,
    );
    await expect(startCall(ctx, { sessionId: session })).resolves.toEqual({
      result: "ended",
    });
  });
  it("returns ended if the session is already completed", async () => {
    const ctx = await seedUser();
    const endsAt = new Date(Date.now() + 14 * 60_000);
    const session = await seedExistingSession(
      ctx,
      SessionStatus.COMPLETED,
      endsAt,
    );
    await expect(startCall(ctx, { sessionId: session })).resolves.toEqual({
      result: "ended",
    });
  });
  it("returns can_join for 5 starts at the same moment", async () => {
    const ctx = await seedUser();
    const session = await seedExistingSession(ctx, SessionStatus.PENDING);
    const results = await Promise.all(
      Array.from({ length: 5 }, () => startCall(ctx, { sessionId: session })),
    );
    const saved = await prisma.interviewSession.findUniqueOrThrow({
      select: {
        endsAt: true,
      },
      where: {
        id: session,
      },
    });
    expect(saved.endsAt).not.toBeNull();
    for (const result of results) {
      expect(result).toEqual({ result: "can_join", endsAt: saved.endsAt });
    }
  });
});
