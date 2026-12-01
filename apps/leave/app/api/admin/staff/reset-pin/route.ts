import { apiError, readBody } from "@kenji/web/api";
import { requireAdminApi } from "@leave/lib/session";
import { resetPinSchema } from "@leave/lib/contracts";
import { resetStaffPin } from "@leave/lib/staff-writes";

export async function POST(request: Request) {
  try {
    await requireAdminApi();                                         // 401 unless signed in as an admin
    const { userId, pin } = await readBody(request, resetPinSchema); // 400 unless exactly 4 digits
    await resetStaffPin(userId, pin);
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiError(error, "Reset staff PIN");
  }
}