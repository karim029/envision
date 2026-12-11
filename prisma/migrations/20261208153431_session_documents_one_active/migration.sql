/*
  Warnings:

  - A unique constraint covering the columns `[userId]` on the table `InterviewSession` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `cvText` to the `InterviewSession` table without a default value. This is not possible if the table is not empty.
  - Added the required column `jdText` to the `InterviewSession` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "InterviewSession_userId_status_idx";

-- AlterTable
ALTER TABLE "InterviewSession" ADD COLUMN     "cvText" TEXT NOT NULL,
ADD COLUMN     "jdText" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "InterviewSession_one_active_per_user" ON "InterviewSession"("userId") WHERE (status IN ('PENDING', 'IN_PROGRESS'));
