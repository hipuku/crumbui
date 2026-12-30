"use client";
import { useEffect } from "react";
import "../tokens.css";
import "../button/button.css";
import "../dialog/dialog.css";
import "./drawer.css";
import { useModal, WindowParts, type WindowProps } from "../dialog/Dialog";
import { drag } from "./drag.js";

export type DrawerProps = WindowProps & {
  /** The side of the screen it comes from. From the bottom, it can be dragged away. */
  side?: "right" | "left" | "bottom";
  /** 384 or 576 wide. From the bottom it's always 576. Never wider than the screen. */
  size?: "default" | "large";
};

export function Drawer({ trigger, title, description, children, actions, side = "right", size = "default", open, onOpenChange, onSubmit, labels, id, className, ...rest }: DrawerProps) {
  const { dialog, dialogId, button } = useModal({ id, trigger, open, onOpenChange });
  useEffect(() => { const d = dialog.current!; return drag(d, () => d.querySelector<HTMLElement>(":scope > .crumb-dialog-close")?.click()); }, [dialog]);
  return (
    <>
      {button}
      {/* Pressing something inside doesn't also press the row or card the drawer is in */}
      <dialog {...rest} ref={dialog} id={dialogId} className={className ? `crumb-dialog crumb-drawer ${className}` : "crumb-dialog crumb-drawer"} tabIndex={-1} data-side={side} data-size={size} aria-labelledby={`${dialogId}-title`} aria-describedby={description ? `${dialogId}-text` : undefined} onClick={e => e.stopPropagation()}>
        <WindowParts id={dialogId} title={title} description={description} actions={actions} onSubmit={onSubmit} cross labels={labels}>{children}</WindowParts>
        <span className="crumb-drawer-handle" aria-hidden="true" />
      </dialog>
    </>
  );
}
