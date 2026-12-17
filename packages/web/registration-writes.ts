import bcrypt from "bcrypt";
import { Prisma } from "@prisma/client";
import { prisma } from "@kenji/database";
import { ApiError } from "./api";
import { normalizePhone } from "./identity";
import type { RegistrationInput } from "./registration";

export async function registerStaff(input: RegistrationInput) {
  // MOVE 1: the AUTO_APPROVE_STAFF check, which works out `status`
  const autoApprove = process.env.AUTO_APPROVE_STAFF;
  if (autoApprove !== undefined && autoApprove !== "true" && autoApprove !== "false") {
    throw new Error("AUTO_APPROVE_STAFF must be true or false");
  }
  const status = autoApprove === "true" ? "ACTIVE" : "PENDING";
  // MOVE 2: the line that creates `pinHash`
  const pinHash = await bcrypt.hash(input.pin, 10);
  try {
    // MOVE 3: the whole prisma.user.create({...})
    prisma.user.create({
      data: {
        legalName: input.fullName,
        displayName: input.displayName ?? input.fullName,
        pinHash,
        contactNumber: input.contactNumber,
        phone: input.contactNumber ? normalizePhone(input.contactNumber) : null,
        email: input.email,
        role: "STAFF",
        status,
      },
    }

    )
  } catch (error) {
    // MOVE 4: the P2002 check. Change it to THROW the ApiError
    //         instead of `return apiError(...)`
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")  
    throw error;
  }
  return status;
}