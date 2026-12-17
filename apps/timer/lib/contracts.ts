import { z } from "zod";
import {pinSchema} from "@kenji/web/registration";

export const staffSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  currentShift: z.object({ id: z.string(), clockIn: z.iso.datetime() }).nullable(),
});
export const staffResponseSchema = z.object({
  staff: z.array(staffSchema),
  hasMore: z.boolean(),
});
export const punchSchema = z.object({
  userId: z.string().min(1).max(128),
  pin: pinSchema,
  action: z.enum(["CLOCK_IN", "CLOCK_OUT"]),
  expectedShiftId: z.string().min(1).max(128).nullable(),
  requestId: z.uuid(),
}).strict().refine(
  (value) => value.action === "CLOCK_IN" ? value.expectedShiftId === null : value.expectedShiftId !== null,
  "Clock-out needs the current shift; clock-in must not include one.",
);
export const punchResponseSchema = z.object({
  action: z.enum(["CLOCK_IN", "CLOCK_OUT"]),
  displayName: z.string(),
  occurredAt: z.iso.datetime(),
});

export const errorResponseSchema = z.object({ error: z.string() });
export type Staff = z.infer<typeof staffSchema>;
export type PunchInput = z.infer<typeof punchSchema>;
