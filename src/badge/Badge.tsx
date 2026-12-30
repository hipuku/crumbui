"use client";
import { forwardRef, useRef, type HTMLAttributes, type ReactNode } from "react";
import "../tokens.css";
import "./badge.css";

export type BadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** One or two words, such as "In review", or a number. */
  children: string | number;
  /** Status, shown by colour. The words have to say it too. */
  variant?: "neutral" | "info" | "success" | "warning" | "error";
  /** An icon before the text, 12 by 12. */
  icon?: ReactNode;
  /** The highest number shown. Above it, a plus: 99+. */
  max?: number;
  /** Label for screen readers. Not visible. Says what the number counts: "new comments". */
  label?: string;
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge({ variant = "neutral", icon, children, max = 99, label, className, ...rest }, ref) {
  const count = typeof children === "number" ? children : undefined, now = count ?? children, last = useRef(now), turn = useRef<{ n: number; way?: "up" | "down" }>({ n: 0 });
  // The words changed: the new ones rise in. A smaller number comes from above
  if (now !== last.current) { turn.current = { n: turn.current.n + 1, way: typeof now === "number" && typeof last.current === "number" && now < last.current ? "down" : "up" }; last.current = now; }
  return (
    <span {...rest} ref={ref} className={className ? `crumb-badge ${className}` : "crumb-badge"} data-variant={variant} data-count={count === undefined ? undefined : ""}>
      {icon}
      <span key={turn.current.n} className="crumb-badge-text" data-new={turn.current.way}>{count === undefined ? children : count > max ? `${max}+` : count}</span>
      {label && <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" }}> {label}</span>}
    </span>
  );
});
