import { apiError, readBody } from "@kenji/web/api";
import { requireAdminApi } from "@leave/lib/session";
import { adminLeaveCreateSchema } from "@leave/lib/contracts";
import { adminCreateLeave } from "@leave/lib/leave-writes";

export async function POST(request: Request) {
  try {
    const admin = await requireAdminApi();
    await adminCreateLeave(admin.id, await readBody(request, adminLeaveCreateSchema));
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiError(error, "Add approved leave");
  }
}
