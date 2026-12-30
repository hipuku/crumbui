"use client";
import { cloneElement, forwardRef, useEffect, useId, useRef, useSyncExternalStore, type ComponentPropsWithoutRef, type ElementType, type ForwardedRef, type HTMLAttributes, type MouseEvent, type ReactElement, type ReactNode, type Ref } from "react";
import "../tokens.css";
import "../button/button.css";
import "../select/select.css";
import "./menu.css";
import { shortcutKeys } from "../select/select-list.js";
import { menu } from "./menu-list.js";

const never = () => () => {};

const Mark = () => <span className="crumb-list-mark" aria-hidden="true" />;

export type MenuProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "onClick" | "role" | "tabIndex"> & {
  /** The Button that opens it. */
  trigger: ReactElement<{ id?: string }>;
  /** MenuItem and MenuGroup. */
  children: ReactNode;
  /** Where it opens. If there's no room there, it opens on the opposite side. */
  side?: "bottom" | "top" | "left" | "right";
  /** Which part of the button it lines up with. Use `end` for a button at the end of a row. */
  align?: "start" | "center" | "end";
  /** Match the button. On touch screens both sizes become 44. */
  size?: "small" | "default";
  /** Controlled value. Use with `onOpenChange`. */
  open?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Label for screen readers. Not visible. Without it, they read the button's words. */
  "aria-label"?: string;
  id?: string;
  className?: string;
};

export function Menu({ trigger, children, side = "bottom", align = "start", size = "default", open, onOpenChange, "aria-label": label, id, className, ...rest }: MenuProps) {
  const own = useId(), menuId = id ?? own, buttonId = trigger.props.id ?? `${menuId}-button`;
  const list = useRef<HTMLDivElement>(null), live = useRef<{ button: HTMLElement; it: ReturnType<typeof menu> } | null>(null);
  const latest = useRef({ open, onOpenChange }); latest.current = { open, onOpenChange };
  // Runs after every draw, in case the button was replaced
  useEffect(() => {
    const button = document.getElementById(buttonId);
    if (!button) console.error("Menu can't find its button. `trigger` has to pass `id`, `aria-haspopup` and `aria-controls` on to the button.");
    if (live.current?.button !== button) {
      live.current?.it.stop();
      live.current = button && { button, it: menu(button, list.current!, { ask: next => { latest.current.onOpenChange?.(next); return latest.current.open === undefined; } }) };
    }
    if (open !== undefined) live.current?.it.set(open);
  });
  useEffect(() => () => { live.current?.it.stop(); live.current = null; }, []);
  return (
    <>
      {cloneElement(trigger, { id: buttonId, "aria-haspopup": "menu", "aria-controls": menuId } as { id: string })}
      {/* Choosing something doesn't also press the row or card the menu is in */}
      <div {...rest} ref={list} id={menuId} className={className ? `crumb-list crumb-menu ${className}` : "crumb-list crumb-menu"} popover="manual" role="menu" tabIndex={-1} data-side={side} data-align={align} data-size={size} aria-label={label} aria-labelledby={label ? undefined : buttonId} onClick={e => e.stopPropagation()}>
        <Mark />
        {children}
      </div>
    </>
  );
}

type Own = {
  /** Start with a verb, such as "Rename". Add … when it asks for more first. */
  children: string;
  /** An icon before the words, 16 by 16. */
  icon?: ReactNode;
  /** Shows the keys. Write them in words, such as "Mod+D": it shows ⌘D on a Mac, and Ctrl+D elsewhere. Your own code has to listen for them. */
  shortcut?: string;
  /** Red, for actions that delete something. */
  danger?: boolean;
  disabled?: boolean;
};
/** `href` makes it a link. `linkAs` takes your router's link component. */
export type MenuItemProps<T extends ElementType = "button"> = Own & { linkAs?: T; href?: string; ref?: Ref<HTMLElement> } & Omit<ComponentPropsWithoutRef<T>, keyof Own | "linkAs" | "href" | "role">;
type Loose = Own & { linkAs?: ElementType; href?: string; className?: string; onClick?: (e: MouseEvent) => void };

export const MenuItem = forwardRef(function MenuItem({ linkAs, children, icon, shortcut, danger, disabled, href, className, onClick, ...rest }: Loose, ref: ForwardedRef<HTMLElement>) {
  // The server doesn't know which computer it's for, so the right keys come in once it's in the browser
  const keys = useSyncExternalStore(never, () => shortcut && shortcutKeys(shortcut), () => shortcut && shortcutKeys(shortcut, false));
  const Tag = linkAs ?? (href === undefined ? "button" : "a");
  return (
    <Tag {...rest} {...(Tag === "button" ? { type: "button" } : undefined)} ref={ref} href={href} role="menuitem" tabIndex={-1} className={className ? `crumb-menu-item ${className}` : "crumb-menu-item"} data-danger={danger ? "" : undefined} aria-disabled={disabled || undefined} onClick={onClick}>
      {icon}
      <span className="crumb-menu-label">{children}</span>
      {keys && <span className="crumb-menu-keys" aria-hidden="true">{keys}</span>}
    </Tag>
  );
}) as <T extends ElementType = "button">(props: MenuItemProps<T>) => ReactNode;

/** Actions that belong together. A line separates it from what's above, or its name does. */
export function MenuGroup({ label, className, children, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, "role"> & { label?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div {...rest} role="group" className={className ? `crumb-menu-group ${className}` : "crumb-menu-group"} aria-labelledby={label ? id : undefined}>
      <Mark />
      {label && <div className="crumb-list-group" id={id}>{label}</div>}
      {children}
    </div>
  );
}

/** The arrow for a button that opens a menu. It flips when the menu opens. */
export const MenuArrow = () => <svg className="crumb-menu-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5" /></svg>;
