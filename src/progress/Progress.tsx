import { forwardRef, useId, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import "../tokens.css";
import "./progress.css";

export type ProgressProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Visible label: "Uploading 8 files". */
  label: string;
  /** Visually hides the label. Screen readers still read it. */
  hideLabel?: boolean;
  /** How much is done. Without it, the bar is indeterminate. */
  value?: number;
  /** What `value` counts up to. */
  max?: number;
  /** Visually hides the value. Screen readers still read it. */
  hideValue?: boolean;
  /** 8 or 4 high. */
  size?: "default" | "small";
  /** Error message. Stops the bar and turns it red. */
  error?: ReactNode;
} & (
  | {
      /** How the amount is written: 40%, 3 or 3 of 8. A function gets `value` and `max`, and returns all the words. */
      format?: "percent" | ((value: number, max: number) => string);
      suffix?: never;
    }
  | {
      format: "value" | "fraction";
      /** Text after the amount, such as "files". For `value` and `fraction`. The space is added. */
      suffix?: string;
    }
);
/** The words at the end: 40%, 3 files, or 3 of 8 files. Never 100% before it's done. */
const amount = (value: number, max: number, at: number, format: ProgressProps["format"] = "percent", suffix?: string) =>
  typeof format === "function" ? format(value, max)
  : format === "percent" ? `${at < 1 ? Math.min(99, Math.round(at * 100)) : 100}%`
  : (format === "fraction" ? `${value} of ${max}` : `${value}`) + (suffix ? ` ${suffix}` : "");

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress({ label, hideLabel, value, max = 100, format, suffix, hideValue, size = "default", error, className, style, ...rest }, ref) {
  const id = useId(), known = value !== undefined, at = known ? Math.min(1, Math.max(0, max > 0 ? value / max : 0)) : 0;
  const words = known ? amount(value, max, at, format, suffix) : null;
  return (
    <div {...rest} ref={ref} className={className ? `crumb-progress ${className}` : "crumb-progress"} data-size={size} data-unknown={known || error ? undefined : ""} data-failed={error ? "" : undefined} style={{ ...style, "--at": at } as CSSProperties}>
      <div className="crumb-progress-head">
        <span className="crumb-progress-label" id={id} data-hidden={hideLabel ? "" : undefined}>{label}</span>
        {words && !hideValue && <span className="crumb-progress-value" aria-hidden="true">{words}</span>}
      </div>
      <div className="crumb-progress-track" role="progressbar" aria-labelledby={id} aria-valuemin={0} aria-valuemax={max} aria-valuenow={known ? Math.min(max, Math.max(0, value)) : undefined} aria-valuetext={words ?? undefined} aria-describedby={error ? `${id}-error` : undefined} />
      {error && <p className="crumb-progress-note" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
});
