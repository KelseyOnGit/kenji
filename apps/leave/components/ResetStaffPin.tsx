"use client";

import { useRef, useState, type FormEvent } from "react";
import { requestJson } from "@kenji/web/client-api";
import { resetPinSchema, successSchema } from "@leave/lib/contracts";
import type { StaffProfile } from "@leave/lib/staff-data";
import styles from "@leave/app/admin/(portal)/staff/profile.module.css";

const digitsOnly = (value: string) => value.replace(/\D/g, "").slice(0, 4);

export default function ResetStaffPin({ profile }: { profile: StaffProfile }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function open() {
    setPin("");
    setConfirmPin("");
    setError("");
    setDone(false);
    dialog.current?.showModal();
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (pin !== confirmPin) { setError("The two PINs don't match. Type the same four digits in both boxes."); return; }
    const parsed = resetPinSchema.safeParse({ userId: profile.id, pin });
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }

    setPending(true);
    setError("");
    try {
      await requestJson("/api/admin/staff/reset-pin", successSchema, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data),
      });
      setDone(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : "The PIN could not be reset. Please try again.");
    } finally {
      setPin("");          // never keep a PIN in the page longer than needed
      setConfirmPin("");
      setPending(false);
    }
  }

  return (
    <>
      <button type="button" onClick={open}>Reset PIN</button>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby={`reset-pin-${profile.id}`}
        onCancel={event => { if (pending) event.preventDefault(); }}>
        <h2 id={`reset-pin-${profile.id}`}>Reset PIN for {profile.displayName}</h2>
        {done ? (
          <>
            <p className={styles.success} role="status">
              PIN changed. Tell {profile.displayName} their new PIN in person. Their old PIN no longer works,
              and they have been signed out of the staff portal.
            </p>
            <div className={styles.dialogActions}>
              <button type="button" onClick={() => dialog.current?.close()}>Done</button>
            </div>
          </>
        ) : (
          <form onSubmit={save} className={styles.form} aria-busy={pending}>
            {error && <p className={styles.error} role="alert">{error}</p>}
            <fieldset disabled={pending}>
              <p className={styles.hint}>
                Use this when someone forgets their PIN. The old PIN stops working straight away for clocking in
                and the staff portal.
              </p>
              <label>New 4-digit PIN
                <input type="password" inputMode="numeric" autoComplete="new-password" pattern="\d{4}" required
                  value={pin} onChange={event => setPin(digitsOnly(event.target.value))} />
              </label>
              <label>Type it again
                <input type="password" inputMode="numeric" autoComplete="new-password" pattern="\d{4}" required
                  value={confirmPin} onChange={event => setConfirmPin(digitsOnly(event.target.value))} />
              </label>
              <div className={styles.dialogActions}>
                <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
                <button type="submit" className={styles.primary}>{pending ? "Saving..." : "Set new PIN"}</button>
              </div>
            </fieldset>
          </form>
        )}
      </dialog>
    </>
  );
}