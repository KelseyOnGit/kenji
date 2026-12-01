import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StaffProfileLeave, StaffProfileTimesheets } from "@leave/components/StaffProfileDialog";
import type { StaffProfile } from "@leave/lib/staff-data";

describe("staff profile leave tab", () => {
  it("renders leave request details when profile data is present", () => {
    const person: StaffProfile = {
      id: "staff-id",
      displayName: "Kelsey",
      legalName: "Kelsey Wang",
      status: "ACTIVE",
      email: "kelsey@example.com",
      phone: "0412 345 678",
      registeredAt: "20 Nov 2026, 09:00",
      updatedAt: "2026-11-24T00:00:00.000Z",
      employmentType: "FULL_TIME",
      leave: [{
        id: "leave-id",
        type: "ANNUAL",
        status: "PENDING",
        startsAt: "2026-11-23T16:00:00.000Z",
        endsAt: "2026-11-24T16:00:00.000Z",
        allDay: true,
        returnDate: "2026-11-25",
        returnTime: null,
        reason: "Family trip",
        decisionNote: null,
        reviewer: null,
        submittedAt: "23 Nov 2026, 09:00",
      }],
    };
    const html = renderToStaticMarkup(createElement(StaffProfileLeave, { requests: person.leave }));
    expect(html).toContain("Annual leave");
    expect(html).toContain("Family trip");
    expect(html).toContain("Showing the 25 most recent requests");
    expect(html).not.toContain("Leave history will be added next");
  });
});

describe("staff profile timesheet tab", () => {
  it("renders recent shifts, totals and links to the editable weekly timesheet", () => {
    const shifts: StaffProfile["timesheets"] = [
      {
        id: "complete-shift",
        clockIn: "2026-11-23T14:00:00.000Z",
        clockOut: "2026-11-23T22:30:00.000Z",
        minutes: 510,
        edited: true,
        updatedAt: "2026-11-23T00:31:00.000Z",
      },
      {
        id: "open-shift",
        clockIn: "2026-11-23T16:00:00.000Z",
        clockOut: null,
        minutes: 0,
        edited: false,
        updatedAt: "2026-11-23T16:00:00.000Z",
      },
    ];
    const html = renderToStaticMarkup(createElement(StaffProfileTimesheets, {
      shifts, displayName: "Kelsey",
    }));

    expect(html).toContain("Grouped by Perth work week, Monday to Sunday.");
    expect(html).toContain("Week of 23 Nov 2026");
    expect(html).toContain("8h 30m");
    expect(html).toContain("Complete");
    expect(html).toContain("Open");
    expect(html).toContain("Edited");
    expect(html).toContain("+1 day");
    expect(html).toContain("Not clocked out");
    expect(html).toContain("/admin/timesheets?week=");
    expect(html).not.toContain("Timesheet history will be added next");
    expect(html).not.toContain("Use “Open week” to review edit history or correct a shift.");
  });

  it("shows an empty state when there are no shifts", () => {
    const html = renderToStaticMarkup(createElement(StaffProfileTimesheets, {
      shifts: [], displayName: "Kelsey",
    }));

    expect(html).toContain("No timesheet entries");
    expect(html).toContain("0h 0m");
  });
});
