import { type HTMLAttributes } from "react";
import "../tokens.css";
import "./divider.css";

export type DividerProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** Vertical goes between things in a row. */
  orientation?: "horizontal" | "vertical";
  /** Visible label. A word on the line, such as "or" or a date. Horizontal only. */
  label?: string;
  /** Where the word is. */
  labelPosition?: "center" | "start";
  /** Hides it from screen readers. Set to false if it separates two topics. */
  decorative?: boolean;
};

export function Divider({ orientation = "horizontal", label, labelPosition = "center", decorative = true, className, ...rest }: DividerProps) {
  const cls = className ? `crumb-divider ${className}` : "crumb-divider", side = orientation === "vertical";
  if (label && !side) return <div {...rest} className={cls} data-label={labelPosition} role={decorative ? undefined : "separator"} aria-label={decorative ? undefined : label}>{label}</div>;
  return <div {...rest} className={cls} data-orientation={side ? "vertical" : undefined} {...(decorative ? { "aria-hidden": true } : { role: "separator", "aria-orientation": orientation })} />;
}
