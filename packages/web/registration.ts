/* packages/web is already shared by both apps (that's where readBody and normalizePhone live)*/

import { z } from "zod";
import {normalizePhone} from "./identity";

export const pinSchema = z.string().regex(/^\d{4}$/, "Enter exactly four digits.");

const name = z.string().trim().min(2, "Enter at least two characters.")
  .max(120, "Use no more than 120 characters.")
  .regex(/^[^\u0000-\u001f\u007f]+$/, "Names cannot contain control characters.")
  .transform((value) => value.replace(/\s+/g, " "));
const optionalText = (schema: z.ZodString) =>
  z.preprocess((value) => typeof value === "string" && !value.trim() ? undefined : value, schema.optional());

export const registrationSchema = z.object({
  fullName: name,
  displayName: z.preprocess((value) => typeof value === "string" && !value.trim() ? undefined : value, name.optional()),
  pin: pinSchema,
  contactNumber: optionalText(z.string().trim().min(6).max(30).regex(/^[+\d\s().-]+$/, "Enter a valid contact number.")),
  email: optionalText(z.string().trim().toLowerCase().max(254).email("Enter a valid email address.")),
}).strict()
  .refine(value => value.email !== undefined || value.contactNumber!== undefined  , {
    message: "Enter a phone number or an email, so you can sign in to the staff portal.",
    path: ["contactNumber"],
  })
  .refine(value => value.contactNumber === undefined || normalizePhone(value.contactNumber) !== null , {
    message: "Enter a valid phone number, e.g. 0412 345 678.",
    path: ["contactNumber"],
  });

export const registrationResponseSchema = z.object({ status: z.enum(["PENDING", "ACTIVE"]) });
export type RegistrationInput = z.infer<typeof registrationSchema>;