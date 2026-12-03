import { prisma } from "@/server/db/client";
import { describe, expect, it } from "vitest";

async function seedTenant(tenantName: string) {
  const tenant = await prisma.tenant.create({ data: { name: tenantName } });
  return tenant;
}

describe("minutesBalance", () => {
  it("refuses a write that would make the balance negative", async () => {
    const tenant = await seedTenant("test tenant");

    await expect(
      prisma.tenant.update({
        where: { id: tenant.id },
        data: { minutesBalance: { decrement: 31 } },
      }),
    ).rejects.toThrow(/Tenant_minutesBalance_check/);

    await expect(
      prisma.tenant.findUniqueOrThrow({
        where: {
          id: tenant.id,
        },
        select: {
          minutesBalance: true,
        },
      }),
    ).resolves.toEqual({ minutesBalance: 30 });
  });
});
