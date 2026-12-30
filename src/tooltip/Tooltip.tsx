"use client";
import { cloneElement, useEffect, useId, useRef, useSyncExternalStore, type AriaAttributes, type ReactElement } from "react";
import "../tokens.css";
import "./tooltip.css";
import { shortcutKeys } from "../select/select-list.js";
import { tooltip } from "./tip.js";

const never = () => () => {};

export type TooltipProps = AriaAttributes & {
  /** A few words, such as "Copy link". For an icon button, use the same words as its `aria-label`. */
  content: string;
  /** Shows the keys that do the same. Write them in words, such as "Mod+C": it shows ⌘C on a Mac, and Ctrl+C elsewhere. Your own code has to listen for them. */
  shortcut?: string;
  /** Where it shows. If there's no room there, it shows on the opposite side. */
  side?: "top" | "bottom" | "left" | "right";
  /** Which part of the button it lines up with. */
  align?: "start" | "center" | "end";
  /** One Button or Link. */
  children: ReactElement<{ id?: string }>;
  /** The button's id. A Menu, Popover or Dialog sets it when the Tooltip is its trigger. */
  id?: string;
  className?: string;
};

export function Tooltip({ content, shortcut, side = "top", align = "center", children, id, className, ...rest }: TooltipProps) {
  const own = useId(), tipId = `${own}-tip`, buttonId = id ?? children.props.id ?? `${own}-button`;
  // The server doesn't know which computer it's for, so the right keys come in once it's in the browser
  const keys = useSyncExternalStore(never, () => shortcut && shortcutKeys(shortcut), () => shortcut && shortcutKeys(shortcut, false));
  const tip = useRef<HTMLDivElement>(null), live = useRef<{ button: HTMLElement; stop: () => void } | null>(null);
  // Runs after every draw, in case the button was replaced
  useEffect(() => {
    const button = document.getElementById(buttonId); if (button && live.current?.button === button) return;
    if (!button) console.error("Tooltip can't find its button. Its child has to pass `id` on to the button."); else if (button.matches("[popover], dialog")) console.error("Put the Tooltip inside `trigger`, around the Button: <Menu trigger={<Tooltip content=\"…\"><Button /></Tooltip>}>.");
    live.current?.stop(); live.current = button && { button, stop: tooltip(button, tip.current!).stop };
  });
  useEffect(() => () => { live.current?.stop(); live.current = null; }, []);
  return (
    <>
      {cloneElement(children, { ...rest, id: buttonId })}
      <div ref={tip} id={tipId} className={className ? `crumb-tooltip ${className}` : "crumb-tooltip"} popover="manual" role="tooltip" data-side={side} data-align={align}>
        <span className="crumb-tooltip-text">{content}</span>
        {keys && <span className="crumb-tooltip-keys" aria-hidden="true">{keys}</span>}
      </div>
    </>
  );
}
