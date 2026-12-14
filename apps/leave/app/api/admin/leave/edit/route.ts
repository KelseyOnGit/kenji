import { apiError, readBody } from "@kenji/web/api";
import { requireAdminApi } from "@leave/lib/session";
import { leaveEditSchema } from "@leave/lib/contracts";
import { adminEditLeave } from "@leave/lib/leave-writes";

export async function POST(request: Request) {
  try {
    const admin = await requireAdminApi();
    const input = await readBody(request, leaveEditSchema);
    await adminEditLeave(admin.id, input);
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return apiError(error, "Edit leave request"); }
}
