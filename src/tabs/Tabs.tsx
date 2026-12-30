"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import "../tokens.css";
import "./tabs.css";
import { follow, next, underline } from "./tab-row.js";

export type TabsItem = {
  /** Unique value. */
  value: string;
  /** Visible label. One or two words. */
  label: string;
  /** What's behind it. */
  content?: ReactNode;
  /** An icon before the words. */
  icon?: ReactNode;
  /** How many things are behind it. */
  count?: number;
  disabled?: boolean;
  /** Makes it a link to its own page. Give all of them one, or none. */
  href?: string;
};
export type TabsProps = Omit<HTMLAttributes<HTMLElement>, "children" | "defaultValue"> & {
  /** Label for screen readers. Not visible. What they're for, such as "Project". */
  "aria-label": string;
  tabs: TabsItem[];
  /** The one that's open at the start. The first one if left out. */
  defaultValue?: string;
  /** Controlled value. Use with `onValueChange`. */
  value?: string;
  onValueChange?: (value: string) => void;
  /** Shares the whole width between them. */
  fullWidth?: boolean;
  /** Your router's link component. Receives the URL as `href`. */
  linkAs?: ElementType;
  className?: string;
};
const useMove = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Tabs({ "aria-label": label, tabs, defaultValue, value, onValueChange, fullWidth, linkAs: Link = "a", className, ...rest }: TabsProps) {
  const id = useId(), row = useRef<HTMLDivElement>(null), [own, setOwn] = useState(defaultValue ?? tabs.find(t => !t.disabled)?.value), now = value ?? own, links = tabs.some(t => t.href !== undefined);
  // The content is made the first time it's opened, and kept, so what someone typed is still there when they come back
  const [seen, setSeen] = useState<ReadonlySet<string | undefined>>(() => new Set([now])), first = useRef(true); if (!seen.has(now)) setSeen(new Set([...seen, now]));
  const count = tabs.length;
  useMove(() => { if (row.current && !first.current) underline(row.current); first.current = false; }, [now]);
  useEffect(() => follow(row.current!), [count]);
  const choose = (v: string) => { if (v === now) return; if (value === undefined) setOwn(v); onValueChange?.(v); };
  const inside = (t: TabsItem) => <>{t.icon}{t.label}{t.count !== undefined && <span className="crumb-tab-count">{t.count}</span>}</>, line = <span className="crumb-tabs-line" aria-hidden="true" />;
  const box = { ...rest, className: className ? `crumb-tabs ${className}` : "crumb-tabs", "data-full-width": fullWidth ? "" : undefined };
  if (links) return <nav {...box} aria-label={label}><div ref={row} className="crumb-tabs-row">{tabs.map(t => <Link key={t.value} className="crumb-tab" href={t.href} aria-current={t.value === now ? "page" : undefined}>{inside(t)}</Link>)}{line}</div></nav>;
  return (
    <div {...box}>
      <div ref={row} className="crumb-tabs-row" role="tablist" aria-label={label} onKeyDown={e => { const t = next(e.nativeEvent, row.current!); if (t) { t.focus({ preventScroll: true }); choose(t.dataset.value!); } }}>
        {tabs.map((t, i) => <button key={t.value} type="button" role="tab" id={`${id}-${i}`} className="crumb-tab" data-value={t.value} disabled={t.disabled} aria-selected={t.value === now} aria-controls={`${id}-${i}-panel`} tabIndex={t.value === now ? 0 : -1} onClick={() => choose(t.value)}>{inside(t)}</button>)}
        {line}
      </div>
      {tabs.map((t, i) => <div key={t.value} role="tabpanel" id={`${id}-${i}-panel`} className="crumb-tab-panel" aria-labelledby={`${id}-${i}`} tabIndex={0} hidden={t.value !== now} data-new={first.current ? undefined : ""}>{seen.has(t.value) && t.content}</div>)}
    </div>
  );
}
