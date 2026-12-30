import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import "../tokens.css";
import "../button/button.css";
import "./callout.css";
import { ICONS } from "./icons.js";

export type CalloutProps = Omit<HTMLAttributes<HTMLDivElement>, "title" | "role"> & {
  /** Heading. */
  title?: ReactNode;
  /** Body text. A sentence or two. */
  children?: ReactNode;
  /** Status, shown by colour and icon: new, worked, needs someone, wrong. */
  variant?: "neutral" | "info" | "success" | "warning" | "error";
  /** Each variant has its own. Pass another to replace it, or false for none. */
  icon?: ReactNode;
  /** A small Button. */
  action?: ReactNode;
  /** For one that appears after the page has loaded. Screen readers read it out, and it makes room for itself. Use alert for errors. */
  role?: "status" | "alert";
};
export const Callout = forwardRef<HTMLDivElement, CalloutProps>(function Callout({ title, children, variant = "neutral", icon = true, action, className, ...rest }, ref) {
  return (
    <div {...rest} ref={ref} className={className ? `crumb-callout ${className}` : "crumb-callout"} data-variant={variant}>
      <div className="crumb-callout-row">
        {icon === true ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d={ICONS[variant]} /></svg> : icon}
        <div className="crumb-callout-words">
          {title && <p className="crumb-callout-title">{title}</p>}
          {children && <div className="crumb-callout-text">{children}</div>}
        </div>
        {action && <div className="crumb-callout-end">{action}</div>}
      </div>
    </div>
  );
});
