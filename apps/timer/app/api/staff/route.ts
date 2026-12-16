import { prisma } from "@/lib/prisma";
import { ApiError, apiError } from "@/lib/api";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  try {
    if (query.length > 120) throw new ApiError(400, "Search using no more than 120 characters.");
    if (!query) {
      return Response.json({ staff: [], hasMore: false }, { headers: { "Cache-Control": "no-store" } });
    }
    const namePrefix = query.toLowerCase();
    const phonePrefix = /^[+\d\s().-]+$/.test(query) ? query.replace(/\D/g, "") : "";
    const users = await prisma.user.findMany({
      where: { role: "STAFF", status: "ACTIVE" },
      select: {
        id: true,
        displayName: true,
        legalName: true,
        contactNumber: true,
        phone: true,
        shifts: {
          where: { clockOut: null },
          select: { id: true, clockIn: true },
          take: 1,
        },
      },
      orderBy: [{ displayName: "asc" }, { id: "asc" }],
    });
    const matches = users.filter(user =>
      user.displayName.toLowerCase().startsWith(namePrefix)
      || user.legalName.toLowerCase().startsWith(namePrefix)
      || (phonePrefix !== "" && [user.phone, user.contactNumber].some(value =>
        value?.replace(/\D/g, "").startsWith(phonePrefix)))
    );
    return Response.json({
      staff: matches.slice(0, 20).map((user) => ({
        id: user.id,
        displayName: user.displayName,
        currentShift: user.shifts[0] ? {
          id: user.shifts[0].id,
          clockIn: user.shifts[0].clockIn,
        } : null,
      })),
      hasMore: matches.length > 20,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiError(error, "Staff search");
  }
}
