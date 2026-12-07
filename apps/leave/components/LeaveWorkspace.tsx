import { allPendingCount, approvedCalendar, pendingCount, privateRequests } from "@leave/lib/leave-data";
import { monthWindow, reviewFilters, type LeaveFilter } from "@leave/lib/leave";
import Link from "next/link";
import { randomUUID } from "node:crypto";
import { prisma } from "@kenji/database";
import LeaveCalendar from "./LeaveCalendar";
import LeaveRequests from "./LeaveRequests";
import LeaveHeader from "./LeaveHeader";
import { LeaveActionsProvider } from "./LeaveActions";
import styles from "./leave.module.css";

export type LeaveSearch = { month?: string | string[]; status?: string | string[]; page?: string | string[]; open?: string | string[]};

export default async function LeaveWorkspace({ params, staffId }: { params: LeaveSearch; staffId?: string }) {
  const admin = !staffId;
  const month = monthWindow(typeof params.month === "string" ? params.month : undefined).month;
  const filters = ["PENDING", ...Object.keys(reviewFilters)] as LeaveFilter[];
  const filter = admin ? filters.find(value => value === params.status) ?? "PENDING" : undefined;
  const openOnLoad = params.open === "1";
  const requestedPage = typeof params.page === "string" && /^\d{1,6}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1;
  // Staff choices are only queried for the admin-created leave form.
  const [calendar, list, pending, staff] = await Promise.all([
    approvedCalendar(month),
    privateRequests({ staffId, filter, page: requestedPage }),
    staffId ? pendingCount(staffId) : allPendingCount(),
    admin ? prisma.user.findMany({
      where: { role: "STAFF", status: "ACTIVE" },
      select: { id: true, displayName: true },
      orderBy: [{ displayName: "asc" }, { id: "asc" }],
    }) : Promise.resolve([]),
  ]);
  
  const basePath = admin ? "/admin/leave" : "/";
  const link = (page: number, filter = params.status) => `${basePath}?${new URLSearchParams({
    month, ...(admin && typeof filter === "string" ? { status: filter } : {}), page: String(page),
  })}`;
  const popupLink = (page: number, filter: LeaveFilter) => `${link(page, filter)}&open=1`;


  // The filter bar (only on the Review view) and pagination are handed to the popup.
  const toolbar = admin && filter !== "PENDING" ? (
    <nav className={styles.filters} aria-label="Filter leave requests">
      {Object.entries(reviewFilters).map(([value, label]) => (
        <Link key={value} href={popupLink(1, value as LeaveFilter)} aria-current={filter === value ? "page" : undefined}>{label}</Link>
      ))}
    </nav>
  ) : null;

  const footer = (
    <nav className={styles.pagination} aria-label="Request pages">
      {list.page > 1 && <Link href={popupLink(list.page - 1, filter ?? "PENDING")}>Previous requests</Link>}
      <span>{list.count} request(s) - Page {list.page} of {list.pages}</span>
      {list.page < list.pages && <Link href={popupLink(list.page + 1, filter ?? "PENDING")}>More requests</Link>}
    </nav>
  );

  const content = (
    <div className={styles.page}>
      <LeaveHeader pendingCount={pending} admin={admin}
        pendingHref={popupLink(1, "PENDING")} reviewHref={popupLink(1, "APPROVED")} />
      <LeaveCalendar month={month} leaves={calendar} basePath={basePath} />
      <LeaveRequests requests={list.rows} staff={staff} admin={admin} submissionId={randomUUID()}
        toolbar={toolbar} footer={footer} openOnLoad={openOnLoad}
        title={admin? (filter === "PENDING" ? "Pending leave requests" : "Review leave requests") : undefined} />
    </div>
  );
  return <LeaveActionsProvider>{content}</LeaveActionsProvider>;
}
