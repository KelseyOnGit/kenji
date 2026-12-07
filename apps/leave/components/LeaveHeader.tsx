"use client";

import Link from "next/link";
import { useLeaveActions } from "./LeaveActions";
import styles from "./leave.module.css";

export default function LeaveHeader({ pendingCount, admin = false, pendingHref = "", reviewHref = "" }: {
  pendingCount: number; admin?: boolean; pendingHref?: string; reviewHref?: string;
}) {
  const actions = useLeaveActions();                                   // ← restored
  const listIcon = (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" />
    </svg>
  );
  const badge = pendingCount > 0 && <>
    <span className={styles.badge} aria-hidden="true">{pendingCount}</span>
    <span className={styles.srOnly}>, {pendingCount} pending</span>
  </>;

  return (
    <header className={styles.hero}>
      <div>
        <p className={styles.eyebrow}>{admin ? "Admin / Leave" : "Staff portal"}</p>
        <h1>{admin ? "Leave requests" : "Leave calendar & requests"}</h1>
        <p className={styles.subtitle}>{admin ? "Review and manage leave requests from all staff." : "See who's away, track your requests, or ask for time off."}</p>
      </div>
      <div className={styles.heroActions}>
        {admin ? (
          <>
            <Link href={pendingHref} onClick={() => actions?.showRequests()} className={`${styles.headerButton} ${styles.secondaryButton}`}>
              {listIcon} Pending leave requests {badge}
            </Link>
            <Link href={reviewHref} onClick={() => actions?.showRequests()} className={`${styles.headerButton} ${styles.secondaryButton}`}>
              {listIcon} Review leave requests
            </Link>
          </>
        ) : (
          <button type="button" onClick={() => actions?.showRequests()} className={`${styles.headerButton} ${styles.secondaryButton}`}>
            {listIcon} My leave requests {badge}
          </button>
        )}
        <button type="button" onClick={() => actions?.requestNew()} className={`${styles.headerButton} ${styles.primaryButton}`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          {admin ? "Add approved leave" : "Request leave"}
        </button>
      </div>
    </header>
  );
}