"use client";

import { useEffect, useRef, useState } from "react";
import type { StaffProfile } from "@leave/lib/staff-data";
import { displayLeaveDate, leaveDates, leaveStatuses, leaveTypes } from "@leave/lib/leave";
import { formatHours, perthDisplay, perthWeekStart, toPerthLocal } from "@leave/lib/timesheets";
import styles from "@leave/app/admin/(portal)/staff/staff.module.css";

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();

const profileDate = (value: string) => perthDisplay(new Date(value), {
  weekday: "short", day: "numeric", month: "short", year: "numeric",
});
const profileTime = (value: string) => perthDisplay(new Date(value), {
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export function StaffProfileTimesheets({ shifts, displayName }: {
  shifts: StaffProfile["timesheets"];
  displayName: string;
}) {
  const completedMinutes = shifts.reduce((sum, shift) => sum + shift.minutes, 0);
  const open = shifts.filter(shift => shift.clockOut === null).length;
  const edited = shifts.filter(shift => shift.edited).length;
  const weeks = Array.from(shifts.reduce((grouped, shift) => {
    const week = toPerthLocal(perthWeekStart(new Date(shift.clockIn))).slice(0, 10);
    const entries = grouped.get(week) ?? [];
    entries.push(shift);
    grouped.set(week, entries);
    return grouped;
  }, new Map<string, StaffProfile["timesheets"]>())).sort(([left], [right]) => right.localeCompare(left));

  return (
    <section className={styles.timesheetSection} aria-labelledby="profile-timesheets-title">
      <header className={styles.timesheetSummary}>
        <div>
          <h3 id="profile-timesheets-title">Timesheet history</h3>
          <p>Grouped by Perth work week, Monday to Sunday.</p>
        </div>
        <dl>
          <div><dt>Completed hours</dt><dd>{formatHours(completedMinutes)}</dd></div>
          <div><dt>Open shifts</dt><dd>{open}</dd></div>
          <div><dt>Edited shifts</dt><dd>{edited}</dd></div>
        </dl>
      </header>

      {shifts.length === 0 ? (
        <div className={styles.profileEmpty}>
          <h3>No timesheet entries</h3>
          <p>This staff member has not clocked any shifts yet.</p>
        </div>
      ) : (
        <div className={styles.timesheetTableWrap} role="region" aria-label="Recent staff shifts" tabIndex={0}>
          <table className={styles.timesheetTable}>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Clock-in</th>
                <th scope="col">Clock-out</th>
                <th scope="col">Duration</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            {weeks.map(([week, weekShifts]) => {
              const timesheetUrl = `/admin/timesheets?${new URLSearchParams({ week, q: displayName })}`;
              const weekMinutes = weekShifts.reduce((sum, shift) => sum + shift.minutes, 0);
              return <tbody key={week}>
                <tr className={styles.timesheetWeek}>
                  <th colSpan={4} scope="rowgroup">
                    Week of {perthDisplay(new Date(`${week}T00:00:00+08:00`), {
                      day: "numeric", month: "short", year: "numeric",
                    })}
                    <span>{formatHours(weekMinutes)}</span>
                  </th>
                  <td><a className={styles.timesheetLink} href={timesheetUrl}>Open week</a></td>
                </tr>
                {weekShifts.map(shift => {
                const clockIn = new Date(shift.clockIn);
                const overnight = shift.clockOut
                  && toPerthLocal(new Date(shift.clockOut)).slice(0, 10) !== toPerthLocal(clockIn).slice(0, 10);
                return (
                  <tr key={shift.id}>
                    <th scope="row">{profileDate(shift.clockIn)}</th>
                    <td><time dateTime={shift.clockIn}>{profileTime(shift.clockIn)}</time></td>
                    <td>
                      {shift.clockOut
                        ? <><time dateTime={shift.clockOut}>{profileTime(shift.clockOut)}</time>{overnight && <span className={styles.overnight}>+1 day</span>}</>
                        : <span className={styles.openShift}>Not clocked out</span>}
                    </td>
                    <td>{shift.clockOut ? formatHours(shift.minutes) : "—"}</td>
                    <td>
                      <div className={styles.shiftBadges}>
                        <span className={`${styles.shiftStatus} ${shift.clockOut ? styles.completeShift : styles.openShiftBadge}`}>
                          {shift.clockOut ? "Complete" : "Open"}
                        </span>
                        {shift.edited && <span className={styles.editedBadge}>Edited</span>}
                      </div>
                    </td>
                  </tr>
                );
                })}
              </tbody>;
            })}
          </table>
        </div>
      )}
    </section>
  );
}

export function StaffProfileLeave({ requests }: { requests: StaffProfile["leave"] }) {
  return (
    <section className={styles.leaveSection} aria-labelledby="profile-leave-title">
      <header className={styles.leaveSummary}>
        <div><h3 id="profile-leave-title">Leave requests</h3><p>Showing the 25 most recent requests.</p></div>
        <span className={styles.badge}>{requests.filter(request => request.status === "PENDING").length} pending</span>
      </header>
      {requests.length === 0 ? (
        <div className={styles.profileEmpty}><h3>No leave requests</h3><p>This staff member has not submitted any leave requests.</p></div>
      ) : (
        <div className={styles.leaveList}>
          {requests.map(request => {
            const dates = leaveDates(request);
            return (
              <article className={styles.leaveItem} key={request.id}>
                <header>
                  <div><h4>{leaveTypes[request.type]}</h4><p>Submitted {request.submittedAt}</p></div>
                  <span className={`${styles.badge} ${styles[request.status.toLowerCase()]}`}>{leaveStatuses[request.status]}</span>
                </header>
                <p className={styles.leaveDates}>
                  {displayLeaveDate(dates.startDate)}{dates.startTime && `, ${dates.startTime}`}
                  {" - "}
                  {displayLeaveDate(dates.endDate)}{dates.endTime && `, ${dates.endTime}`}
                  {request.allDay && " (whole days)"}
                </p>
                <p>Back to work: {displayLeaveDate(request.returnDate)}{request.returnTime && `, ${request.returnTime}`}</p>
                <p className={styles.leaveReason}>{request.reason}</p>
                {request.reviewer && <p className={styles.leaveMeta}>Reviewed by {request.reviewer}</p>}
                {request.decisionNote && <p className={styles.leaveNote}><strong>Decision note:</strong> {request.decisionNote}</p>}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function StaffProfileDialog({ person, onClose }: {
  person: StaffProfile;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState("overview");
  useEffect(() => { dialog.current?.showModal(); }, []);

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="staff-profile-heading"
      onClose={onClose}>
      <header className={styles.dialogHeader}>
        <div className={styles.profileIdentity}>
          <span className={styles.profileAvatar} aria-hidden="true">{initials(person.displayName)}</span>
          <div>
            <p className={styles.eyebrow}>Staff profile</p>
            <h2 id="staff-profile-heading">{person.displayName}</h2>
            <p className={styles.legalName}>{person.legalName}</p>
          </div>
        </div>
        <button type="button" className={styles.closeButton} onClick={() => dialog.current?.close()}>Close</button>
      </header>

      <nav className={styles.profileTabs} aria-label="Profile sections">
        <button type="button" aria-current={tab === "overview" ? "page" : undefined} onClick={() => setTab("overview")}>Overview</button>
        <button type="button" aria-current={tab === "timesheets" ? "page" : undefined} onClick={() => setTab("timesheets")}>Timesheets</button>
        <button type="button" aria-current={tab === "leave" ? "page" : undefined} onClick={() => setTab("leave")}>Leave</button>
        {/* <button type="button" aria-current={tab === "activity" ? "page" : undefined} onClick={() => setTab("activity")}>Activity</button> */}
      </nav>

      {tab === "overview" && (
        <dl className={styles.profileDetails}>
          <div><dt>Status</dt><dd><span className={`${styles.badge} ${styles[person.status.toLowerCase()]}`}>{person.status.toLowerCase()}</span></dd></div>
          <div><dt>Phone</dt><dd>{person.phone ?? "Not provided"}</dd></div>
          <div><dt>Email</dt><dd>{person.email ?? "Not provided"}</dd></div>
          <div><dt>Registered</dt><dd>{person.registeredAt}</dd></div>
        </dl>
      )}
      {tab === "timesheets" && <StaffProfileTimesheets shifts={person.timesheets} displayName={person.displayName} />}
      {tab === "leave" && <StaffProfileLeave requests={person.leave} />}
      {/* {tab === "activity" && <div className={styles.profileEmpty}><h3>Activity</h3><p>Profile activity will be added with the staff audit workflow.</p></div>} */}
    </dialog>
  );
}
