import { PlanTier } from "@/generated/prisma/enums";

type PlanLimits = {
  maxMinutesPerInterview: number;
};
export const PLAN_CONFIG: Record<PlanTier, PlanLimits> = {
  DEMO: { maxMinutesPerInterview: 20 },
  PRO: { maxMinutesPerInterview: 45 },
};
