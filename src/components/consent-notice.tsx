import { useId } from "react";
import { cn } from "@/lib/utils";

/* Standalone consent notice for forms (DPDP Rules, 2025: a clear, separate
   notice of the specific purpose, plus how to withdraw consent, exercise
   rights and complain to the Data Protection Board). The box is never
   pre-ticked and the form can't be sent without it. */
export function ConsentCheck({
  checked,
  onChange,
  purpose,
  extra,
  error,
  className,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  /** What the details will be used for, completing "…to …". */
  purpose: string;
  /** Optional extra confirmation, e.g. about acting for a child. */
  extra?: string;
  error?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <div
      className={cn(
        "rounded-xl border bg-muted/30 px-4 py-3",
        error ? "border-destructive" : "border-border",
        className,
      )}
    >
      <label htmlFor={id} className="flex items-start gap-3 cursor-pointer">
        <input
          id={id}
          name="consent"
          type="checkbox"
          required
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error || undefined}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[color:var(--clinical,#1d4ed8)] cursor-pointer"
        />
        <span className="text-xs leading-relaxed text-foreground/80">
          I agree to Kinesphere using these details only to {purpose}.{extra ? ` ${extra}` : ""} I
          can withdraw consent, ask to see, correct or erase my data, or complain to the Data
          Protection Board of India at any time, as explained in the{" "}
          <a
            href="/privacy-policy"
            target="_blank"
            rel="noopener"
            className="underline underline-offset-2 hover:text-foreground"
            onClick={(e) => e.stopPropagation()}
          >
            Privacy Policy
          </a>
          .
        </span>
      </label>
      {error && (
        <p role="alert" className="mt-2 pl-7 text-xs text-destructive">
          Please tick the box so we can use your details.
        </p>
      )}
    </div>
  );
}
