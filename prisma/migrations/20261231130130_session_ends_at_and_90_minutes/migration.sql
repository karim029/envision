-- AlterTable
ALTER TABLE "InterviewSession" ADD COLUMN     "endsAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Tenant" ALTER COLUMN "minutesBalance" SET DEFAULT 90;
