import { prisma } from "@/server/db/client";
import { randomUUID } from "node:crypto";
import { SessionStatus } from "@/generated/prisma/enums";
import { describe, expect, it } from "vitest";
import { finalizeSession } from "@/server/services/session-service";

async function seedSession({
  tenantName,
  sessionStatus,
  startingBalance = 30,
}: {
  tenantName: string;
  sessionStatus: SessionStatus;
  startingBalance?: number;
}) {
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

  const session = await prisma.interviewSession.create({
    data: {
      tenantId: tenant.id,
      userId: user.id,
      status: sessionStatus,
      // finalizeSession never reads the documents; any text satisfies NOT NULL.
      cvText: "test cv",
      jdText: "test jd",
    },
  });

  return {
    tenantId: tenant.id,
    sessionId: session.id,
  };
}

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
