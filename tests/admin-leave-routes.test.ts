import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@kenji/web/api";

const mocks = vi.hoisted(() => ({
  requireAdminApi: vi.fn(),
  adminCreateLeave: vi.fn(),
  adminEditLeave: vi.fn(),
  adminCancelLeave: vi.fn(),
  reviewLeave: vi.fn(),
}));

vi.mock("@leave/lib/session", () => ({
  requireAdminApi: mocks.requireAdminApi,
}));

vi.mock("@leave/lib/leave-writes", () => ({
  adminCreateLeave: mocks.adminCreateLeave,
  adminEditLeave: mocks.adminEditLeave,
  adminCancelLeave: mocks.adminCancelLeave,
  reviewLeave: mocks.reviewLeave,
}));

import { POST as create } from "@leave/app/api/admin/leave/create/route";
import { POST as edit } from "@leave/app/api/admin/leave/edit/route";
import { POST as cancel } from "@leave/app/api/admin/leave/cancel/route";
import { POST as review } from "@leave/app/api/admin/leave/review/route";

function post(path: string, body: unknown) {
  return new Request(`http://localhost${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "http://localhost" },
    body: JSON.stringify(body),
  });
}

const adminId = "admin-id";
const leaveId = "leave-id";
const requestId = "4457ae76-b1d5-4eb6-84cd-9bb7ad158385";
const leaveDetails = {
  type: "ANNUAL",
  allDay: true,
  startDate: "2026-12-10",
  endDate: "2026-12-11",
  startTime: "",
  endTime: "",
  returnDate: "2026-12-14",
  returnTime: "",
  reason: "Family trip",
};
const createInput = { ...leaveDetails, userId: "staff-id", requestId };
const editInput = { ...leaveDetails, leaveId, expectedVersion: 2 };
const cancelInput = { leaveId, expectedVersion: 2 };
const reviewInput = { leaveId, expectedVersion: 2, decision: "APPROVED", note: "Approved" };

const routes = [
  {
    name: "create",
    path: "/api/admin/leave/create",
    handler: create,
    input: createInput,
    write: mocks.adminCreateLeave,
  },
  {
    name: "edit",
    path: "/api/admin/leave/edit",
    handler: edit,
    input: editInput,
    write: mocks.adminEditLeave,
  },
  {
    name: "cancel",
    path: "/api/admin/leave/cancel",
    handler: cancel,
    input: cancelInput,
    write: mocks.adminCancelLeave,
  },
  {
    name: "review",
    path: "/api/admin/leave/review",
    handler: review,
    input: reviewInput,
    write: mocks.reviewLeave,
  },
];


{ 
  name:"review"
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.requireAdminApi.mockResolvedValue({ id: adminId });
});

describe("admin leave routes", () => {
  it.each(routes)("forwards a valid $name request to its write function", async route => {
    const response = await route.handler(post(route.path, route.input));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(mocks.requireAdminApi).toHaveBeenCalledOnce();
    expect(route.write).toHaveBeenCalledOnce();
    expect(route.write).toHaveBeenCalledWith(adminId, route.input);
  });

  it.each(routes)("rejects invalid $name input before writing", async route => {
    const response = await route.handler(post(route.path, { ...route.input, unexpected: true }));

    expect(response.status).toBe(400);
    expect(route.write).not.toHaveBeenCalled();
  });

  it.each(routes)("requires an admin session for $name", async route => {
    mocks.requireAdminApi.mockRejectedValue(new ApiError(401, "Please sign in as an admin."));

    const response = await route.handler(post(route.path, route.input));

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Please sign in as an admin." });
    expect(route.write).not.toHaveBeenCalled();
  });

  it("returns expected write conflicts without hiding the error", async () => {
    mocks.adminCreateLeave.mockRejectedValue(
      new ApiError(409, "These dates overlap an existing pending or approved request. Review or cancel that request first."),
    );

    const response = await create(post("/api/admin/leave/create", createInput));

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      error: "These dates overlap an existing pending or approved request. Review or cancel that request first.",
    });
  });
});

