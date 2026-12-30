"use client";
import { cloneElement, useEffect, useId, useRef, type FormEvent, type HTMLAttributes, type ReactElement, type ReactNode } from "react";
import "../tokens.css";
import "../button/button.css";
import "./popover.css";
import { popover } from "./popover-panel.js";

export type PopoverProps = Omit<HTMLAttributes<HTMLDivElement>, "title" | "children" | "onSubmit" | "onClick" | "role" | "tabIndex"> & {
  /** The Button that opens it. */
  trigger: ReactElement<{ id?: string }>;
  /** Says what it's for. Also read by screen readers. */
  title?: ReactNode;
  /** A sentence or two under the title. */
  description?: ReactNode;
  /** Fields, options, or anything else. */
  children?: ReactNode;
  /** Up to three Buttons at the bottom. Add `data-close` to a Button that should also close it. */
  actions?: ReactNode;
  /** Where it opens. If there's no room there, it opens on the opposite side. */
  side?: "bottom" | "top" | "left" | "right";
  /** Which part of the button it lines up with. Use `end` for a button at the end of a row. */
  align?: "start" | "center" | "end";
  /** Makes the inside a form, so Return sends it. Use a Button with `type="submit"`. The page doesn't reload. */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  /** Controlled value. Use with `onOpenChange`. */
  open?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Label for screen readers. Not visible. Used when there's no title. Without either, they read the button's words. */
  "aria-label"?: string;
  id?: string;
  className?: string;
};

export function Popover({ trigger, title, description, children, actions, side = "bottom", align = "start", onSubmit, open, onOpenChange, "aria-label": label, id, className, ...rest }: PopoverProps) {
  const own = useId(), panelId = id ?? own, buttonId = trigger.props.id ?? `${panelId}-button`;
  const panel = useRef<HTMLDivElement>(null), live = useRef<{ button: HTMLElement; it: ReturnType<typeof popover> } | null>(null);
  const latest = useRef({ open, onOpenChange }); latest.current = { open, onOpenChange };
  // Runs after every draw, in case the button was replaced
  useEffect(() => {
    const button = document.getElementById(buttonId);
    if (!button) console.error("Popover can't find its button. `trigger` has to pass `id`, `aria-haspopup` and `aria-controls` on to the button.");
    if (live.current?.button !== button) {
      live.current?.it.stop();
      live.current = button && { button, it: popover(button, panel.current!, { ask: next => { latest.current.onOpenChange?.(next); return latest.current.open === undefined; } }) };
    }
    if (open !== undefined) live.current?.it.set(open);
  });
  useEffect(() => () => { live.current?.it.stop(); live.current = null; }, []);
  const parts = (
    <>
      {title && <h2 className="crumb-popover-title" id={`${panelId}-title`}>{title}</h2>}
      {description && <p className="crumb-popover-text" id={`${panelId}-text`}>{description}</p>}
      {children && <div className="crumb-popover-content">{children}</div>}
      {actions && <div className="crumb-popover-actions">{actions}</div>}
    </>
  );
  return (
    <>
      {cloneElement(trigger, { id: buttonId, "aria-haspopup": "dialog", "aria-controls": panelId } as { id: string })}
      {/* Pressing something inside doesn't also press the row or card the popover is in */}
      <div {...rest} ref={panel} id={panelId} className={className ? `crumb-popover ${className}` : "crumb-popover"} popover="manual" role="dialog" tabIndex={-1} data-side={side} data-align={align} aria-label={title ? undefined : label} aria-labelledby={title ? `${panelId}-title` : label ? undefined : buttonId} aria-describedby={description ? `${panelId}-text` : undefined} onClick={e => e.stopPropagation()}>
        {onSubmit ? <form className="crumb-popover-form" onSubmit={e => { e.preventDefault(); onSubmit(e); }}>{parts}</form> : parts}
      </div>
    </>
  );
}
