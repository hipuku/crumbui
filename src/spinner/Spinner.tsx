"use client";
import { forwardRef, type HTMLAttributes } from "react";
import "../tokens.css";
import "./spinner.css";

export type SpinnerProps = Omit<HTMLAttributes<HTMLSpanElement>, "children" | "role"> & {
  /** Visible label. What's loading: "Loading feedback". Beside the ring at `default`, underneath at `large`. */
  label: string;
  /** `default` is 16, for in a line. `large` is 24, for in an empty space such as the middle of a card. */
  size?: "default" | "large";
  /** Visually hides the label. Screen readers still read it. */
  hideLabel?: boolean;
  /** Optional. Closes the ring and draws a tick when something finishes in place, such as saving. Change the `label` too, so it's read out: "Saved". */
  done?: boolean;
};
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner({ label, size = "default", hideLabel = false, done = false, className, ...rest }, ref) {
  return (
    <span
      {...rest}
      ref={ref}
      role="status"
      className={className ? `crumb-spinner ${className}` : "crumb-spinner"}
      data-size={size}
      data-hide-label={hideLabel ? "" : undefined}
      data-state={done ? "done" : undefined}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <circle className="crumb-spinner-ring" cx="8" cy="8" r="6" pathLength={100} />
        <circle className="crumb-spinner-close" cx="8" cy="8" r="6" pathLength={100} />
        <path className="crumb-spinner-tick" d="M3.5 8.5 6.5 11.5 12.5 5" pathLength={100} />
      </svg>
      <span className="crumb-spinner-label">{label}</span>
    </span>
  );
});
