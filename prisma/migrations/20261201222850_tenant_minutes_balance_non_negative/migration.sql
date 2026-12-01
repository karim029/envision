
    ALTER TABLE "Tenant" ADD CONSTRAINT "Tenant_minutesBalance_check" CHECK ("minutesBalance" >= 0); 