/** Tidies what someone types or pastes into an Indian mobile-number box.
    Accepts "+91 98765 43210", "919876543210", "09876543210" or plain
    "9876543210" and keeps just the 10-digit number, shown as "98765 43210".
    While a prefix is still being typed (11 or 12 digits) the digits are kept
    as they are, so "+91…" typed key by key isn't cut off at 10 digits. */
export function tidyMobileInput(raw: string): string {
  let d = raw.replace(/\D/g, "").slice(0, 12);
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d.length > 5 && d.length <= 10 ? `${d.slice(0, 5)} ${d.slice(5)}` : d;
}

/** Room for "+91 98765 43210" pasted with spaces. */
export const MOBILE_INPUT_MAX_LENGTH = 16;
