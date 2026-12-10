import { apiError, readBody } from "@kenji/web/api"
import { requireAdminApi } from "@leave/lib/session"
import { leaveCancelSchema } from "@leave/lib/contracts"
import { adminCancelLeave } from "@leave/lib/leave-writes"

export async function POST(request: Request) {
    try {
        const admin = await requireAdminApi();
        const input = await readBody(request, leaveCancelSchema);
        await adminCancelLeave(admin.id, input);//envelope already holds 2 values does not need to be unfold
        return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) { return apiError(error, "Admin Cancel leave request"); }

}

