import { HONEYPOT_NAME } from "@/lib/enquiry";

/** Spam trap: an input people never see or reach with Tab, but form-filling
    bots usually complete. A filled trap makes the Sheet script quietly drop
    the submission. Place it inside the <form>. */
export function HoneypotField() {
  return (
    <div
      aria-hidden="true"
      style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}
    >
      <label>
        Leave this empty
        <input type="text" name={HONEYPOT_NAME} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
