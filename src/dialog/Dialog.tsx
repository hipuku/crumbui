"use client";
import { cloneElement, useEffect, useId, useRef, type FormEvent, type HTMLAttributes, type ReactElement, type ReactNode } from "react";
import "../tokens.css";
import "../button/button.css";
import "./dialog.css";
import { modal } from "./modal.js";

/** Opens and closes a <dialog>. Dialog and Drawer both use it. */
export function useModal({ id, trigger, open, onOpenChange }: { id?: string; trigger?: ReactElement<{ id?: string }>; open?: boolean; onOpenChange?: (open: boolean) => void }) {
  const own = useId(), dialogId = id ?? own, buttonId = trigger ? trigger.props.id ?? `${dialogId}-button` : undefined;
  const dialog = useRef<HTMLDialogElement>(null), live = useRef<{ button: HTMLElement | null; it: ReturnType<typeof modal> } | null>(null);
  const latest = useRef({ open, onOpenChange }); latest.current = { open, onOpenChange };
  // Runs after every draw, in case the button was replaced
  useEffect(() => {
    const button = buttonId ? document.getElementById(buttonId) : null;
    if (buttonId && !button) console.error("Dialog can't find its button. `trigger` has to pass `id`, `aria-haspopup` and `aria-controls` on to the button.");
    if (!live.current || live.current.button !== button) {
      live.current?.it.stop();
      live.current = { button, it: modal(dialog.current!, { button, ask: next => { latest.current.onOpenChange?.(next); return latest.current.open === undefined; } }) };
    }
    if (open !== undefined) live.current.it.set(open);
  });
  useEffect(() => () => { live.current?.it.stop(); live.current = null; }, []);
  return { dialog, dialogId, button: trigger && cloneElement(trigger, { id: buttonId, "aria-haspopup": "dialog", "aria-controls": dialogId } as { id: string }) };
}

export type WindowProps = Omit<HTMLAttributes<HTMLDialogElement>, "title" | "children" | "onSubmit" | "onClick" | "role" | "tabIndex"> & {
  /** Button that opens it. Not needed when `open` is set. */
  trigger?: ReactElement<{ id?: string }>;
  /** Says what it's for, or asks the question. Also read by screen readers. */
  title: ReactNode;
  /** A sentence or two under the title. */
  description?: ReactNode;
  /** Fields, options, or anything else. It scrolls when it's long. */
  children?: ReactNode;
  /** Up to three Buttons at the bottom, with the main one last. Add `data-close` to a Button that should also close it. */
  actions?: ReactNode;
  /** Controlled value. Use with `onOpenChange`. */
  open?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Makes the inside a form, so Enter sends it. Use a Button with `type="submit"`. The page doesn't reload. */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  /** The built-in text, for other languages. */
  labels?: { close?: string };
  id?: string;
  className?: string;
};

/** What's inside a Dialog or a Drawer. */
export function WindowParts({ id, title, description, children, actions, onSubmit, cross, labels }: Pick<WindowProps, "title" | "description" | "children" | "actions" | "onSubmit" | "labels"> & { id: string; cross: boolean }) {
  const parts = (
    <>
      <div className="crumb-dialog-head">
        <h2 className="crumb-dialog-title" id={`${id}-title`}>{title}</h2>
        {description && <p className="crumb-dialog-text" id={`${id}-text`}>{description}</p>}
      </div>
      {children && <div className="crumb-dialog-content">{children}</div>}
      {actions && <div className="crumb-dialog-actions">{actions}</div>}
    </>
  );
  return (
    <>
      {onSubmit ? <form className="crumb-dialog-form" onSubmit={e => { e.preventDefault(); onSubmit(e); }}>{parts}</form> : <div className="crumb-dialog-form">{parts}</div>}
      {/* Last, so the first field gets the focus instead */}
      {cross && <button type="button" className="crumb-button crumb-dialog-close" data-variant="ghost" data-size="small" data-icon-only="" data-close="" aria-label={labels?.close ?? "Close"}><span className="crumb-button-label"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 4.5 7 7m0-7-7 7" /></svg></span></button>}
    </>
  );
}

export type DialogProps = WindowProps & {
  /** 384, 480 or 720 wide. Never wider than the screen. */
  size?: "small" | "default" | "large";
  /** `alertdialog` removes the close button, and pressing outside doesn't close it. Escape still cancels. */
  role?: "dialog" | "alertdialog";
};

export function Dialog({ trigger, title, description, children, actions, size = "default", role = "dialog", open, onOpenChange, onSubmit, labels, id, className, ...rest }: DialogProps) {
  const { dialog, dialogId, button } = useModal({ id, trigger, open, onOpenChange });
  return (
    <>
      {button}
      {/* Pressing something inside doesn't also press the row or card the dialog is in */}
      <dialog {...rest} ref={dialog} id={dialogId} className={className ? `crumb-dialog ${className}` : "crumb-dialog"} role={role === "alertdialog" ? role : undefined} tabIndex={-1} data-size={size} aria-labelledby={`${dialogId}-title`} aria-describedby={description ? `${dialogId}-text` : undefined} onClick={e => e.stopPropagation()}>
        <WindowParts id={dialogId} title={title} description={description} actions={actions} onSubmit={onSubmit} cross={role !== "alertdialog"} labels={labels}>{children}</WindowParts>
      </dialog>
    </>
  );
}
