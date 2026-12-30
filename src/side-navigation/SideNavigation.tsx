"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ElementType, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";
import "../tokens.css";
import "../tooltip/tooltip.css";
import "./side-navigation.css";
import { names, place } from "./nav.js";

export type SideNavigationLink = {
  label: string;
  href: string;
  /** 16 by 16. Give all of them one, or none. Needed when it can be collapsed. */
  icon?: ReactNode;
  /** How many there are that need someone. */
  count?: number;
};
export type SideNavigationGroup = {
  /** Visible label. One or two words. Leave it out for the first group if it's clear. */
  label?: string;
  links: SideNavigationLink[];
};
export type SideNavigationProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** Label for screen readers. Not visible. What it's for, such as "Main". */
  "aria-label": string;
  groups: SideNavigationGroup[];
  /** The address of this page. */
  current?: string;
  /** Adds a Collapse button. Collapsed, only the icons show. */
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  /** Controlled value. Use with `onCollapsedChange`. */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Your router's link component. Receives the URL as `href`. */
  linkAs?: ElementType;
  /** Runs when a link is pressed, such as to close the Drawer it's in. */
  onNavigate?: (href: string) => void;
  /** The built-in text, for other languages. */
  labels?: { collapse?: string; expand?: string };
  className?: string;
};
const useMove = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function SideNavigation({ "aria-label": label, groups, current, collapsible, defaultCollapsed = false, collapsed, onCollapsedChange, linkAs: Link = "a", onNavigate, labels, className, ...rest }: SideNavigationProps) {
  const id = useId(), nav = useRef<HTMLElement>(null), [own, setOwn] = useState(defaultCollapsed), small = collapsed ?? own, first = useRef(true);
  const list = groups.map(g => g.links.map(l => l.href).join()).join("|");
  useMove(() => { void place(nav.current!, first.current); first.current = false; }, [current, list]);
  useEffect(() => small ? names(nav.current!) : undefined, [small, list]);
  return (
    <nav {...rest} ref={nav} className={className ? `crumb-nav ${className}` : "crumb-nav"} aria-label={label} data-collapsed={small ? "" : undefined}>
      <span className="crumb-nav-mark" aria-hidden="true" />
      {groups.map((g, i) => (
        <div key={i} className="crumb-nav-group">
          {g.label && <h2 className="crumb-nav-title" id={`${id}-${i}`}><span className="crumb-nav-words">{g.label}</span></h2>}
          <ul className="crumb-nav-list" aria-labelledby={g.label ? `${id}-${i}` : undefined}>
            {g.links.map(l => <li key={l.href}><Link className="crumb-nav-link" href={l.href} aria-current={l.href === current ? "page" : undefined} onClick={(e: MouseEvent) => { if (!(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) onNavigate?.(l.href); }}>{l.icon}<span className="crumb-nav-label">{l.label}</span>{l.count !== undefined && <span className="crumb-nav-count">{l.count}</span>}</Link></li>)}
          </ul>
        </div>
      ))}
      {collapsible && <button type="button" className="crumb-nav-link crumb-nav-toggle" aria-label={small ? labels?.expand ?? "Expand" : undefined} onClick={() => { if (collapsed === undefined) setOwn(!small); onCollapsedChange?.(!small); }}><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.500" y="3" width="11" height="10" rx="2" /><path d="M6.500 3v10" /></svg><span className="crumb-nav-label">{labels?.collapse ?? "Collapse"}</span></button>}
    </nav>
  );
}
