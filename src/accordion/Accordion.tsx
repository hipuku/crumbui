"use client";
import { createContext, useContext, useId, useRef, type HTMLAttributes, type ReactNode } from "react";
import "../tokens.css";
import "./accordion.css";

const Group = createContext<{ name?: string; level: 2 | 3 | 4 }>({ level: 3 });

export type AccordionProps = HTMLAttributes<HTMLDivElement> & {
  /** How many items can be open at once. */
  type?: "single" | "multiple";
  /** Lines between the items. */
  dividers?: boolean;
  /** The titles' heading level on the page. */
  level?: 2 | 3 | 4;
  /** AccordionItems. */
  children: ReactNode;
};
export function Accordion({ type = "multiple", dividers, level = 3, className, children, ...rest }: AccordionProps) {
  const name = useId();
  return <Group.Provider value={{ name: type === "single" ? name : undefined, level }}><div {...rest} className={className ? `crumb-accordion ${className}` : "crumb-accordion"} data-dividers={dividers ? "" : undefined}>{children}</div></Group.Provider>;
}

export type AccordionItemProps = Omit<HTMLAttributes<HTMLDetailsElement>, "title" | "children"> & {
  /** What's inside, in a few words, or the question it answers. */
  title: ReactNode;
  /** Open at the start. */
  defaultOpen?: boolean;
  /** Runs after it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  id?: string;
  children: ReactNode;
};
export function AccordionItem({ title, defaultOpen, onOpenChange, disabled, id, className, onToggle, children, ...rest }: AccordionItemProps) {
  const { name, level } = useContext(Group), Title = `h${level}` as "h3", was = useRef(!!defaultOpen);   // the browser also says so when the page loads with it open
  return (
    <details {...rest} id={id} className={className ? `crumb-accordion-item ${className}` : "crumb-accordion-item"} name={name} open={defaultOpen} data-disabled={disabled ? "" : undefined} onToggle={e => { onToggle?.(e); const now = e.currentTarget.open; if (now !== was.current) { was.current = now; onOpenChange?.(now); } }}>
      <summary className="crumb-accordion-row" aria-disabled={disabled || undefined} tabIndex={disabled ? -1 : undefined} onClick={disabled ? e => e.preventDefault() : undefined}>
        <Title className="crumb-accordion-title">{title}</Title>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.500 6.500 3.500 3.500 3.500-3.500" /></svg>
      </summary>
      <div className="crumb-accordion-inside">{children}</div>
    </details>
  );
}
