import { apiError, readBody } from "@/lib/api";
import { registrationSchema } from "@kenji/web/registration";
import { registerStaff } from "@kenji/web/registration-writes";

export async function POST(request: Request) {
  try {
    const input = await readBody(request, registrationSchema);//read
    const status = await registerStaff(input);
    return Response.json({ status }, { status: 201 });
  } catch (error) {
    return apiError(error, "Register");
  }
}