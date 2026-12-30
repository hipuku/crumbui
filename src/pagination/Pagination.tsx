"use client";
import { useEffect, useRef, useState, type CSSProperties, type ElementType, type HTMLAttributes, type MouseEvent } from "react";
import "../tokens.css";
import "../button/button.css";
import "./pagination.css";
import { places, width } from "./page-list.js";

/** A press that opens it here, not in a new tab */
const here = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

export type PaginationProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** Total number of pages. */
  pageCount: number;
  /** Controlled page, starting from 1. Use with `onPageChange`. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Makes each one a link, so it can be shared and opened in a new tab. */
  pageHref?: (page: number) => string;
  /** Your router's link component. Receives the URL as `href`. */
  linkAs?: ElementType;
  /** Hides the page buttons and shows "Page 3 of 12". In a narrow space it does this by itself. */
  hidePages?: boolean;
  align?: "center" | "start" | "end";
  /** The built-in text, for other languages. */
  labels?: { label?: string; previous?: string; next?: string; page?: (n: number) => string; of?: (n: number, all: number) => string };
  className?: string;
};

export function Pagination({ pageCount, page, defaultPage = 1, onPageChange, pageHref, linkAs: Link = "a", hidePages, align = "center", labels, className, style, ...rest }: PaginationProps) {
  const [own, setOwn] = useState(defaultPage), now = Math.min(Math.max(1, page ?? own), Math.max(1, pageCount)), all = places(now, pageCount), list = useRef<HTMLUListElement>(null), number = useRef(false), was = useRef(now), [said, say] = useState("");
  const name = labels?.page ?? (n => `Page ${n}`), of = (labels?.of ?? ((n, a) => `Page ${n} of ${a}`))(now, pageCount);
  useEffect(() => { if (was.current === now) return; was.current = now; say(of); if (number.current) list.current?.querySelector<HTMLElement>("[aria-current]")?.focus(); number.current = false; }, [now, of]);
  const go = (n: number, fromNumber = false) => { if (n < 1 || n > pageCount || n === now) return; number.current = fromNumber; if (page === undefined) setOwn(n); onPageChange?.(n); };
  const end = (n: number, label: string, d: string) => {
    const off = n < 1 || n > pageCount, inside = <span className="crumb-button-label"><svg viewBox="0 0 16 16" aria-hidden="true"><path d={d} /></svg></span>, look = { className: "crumb-button", "data-variant": "ghost", "data-icon-only": "", "aria-label": label, "aria-disabled": off || undefined };
    return pageHref ? <Link {...look} role={off ? "link" : undefined} href={off ? undefined : pageHref(n)} onClick={(e: MouseEvent) => { if (here(e)) go(n); }}>{inside}</Link> : <button type="button" {...look} onClick={() => go(n)}>{inside}</button>;
  };
  return (
    <nav {...rest} className={className ? `crumb-pages ${className}` : "crumb-pages"} aria-label={labels?.label ?? rest["aria-label"] ?? "Pages"} data-hide-pages={hidePages ? "" : undefined} data-align={align} style={{ "--slot": width(pageCount), ...style } as CSSProperties}>
      <div className="crumb-pages-row">
        {end(now - 1, labels?.previous ?? "Previous page", "m9.500 4.500-3.500 3.500 3.500 3.500")}
        <div className="crumb-pages-middle">
        <ul ref={list} className="crumb-pages-numbers" style={{ "--count": all.length } as CSSProperties}>
          <li className="crumb-pages-mark" aria-hidden="true" style={{ "--i": all.indexOf(now) } as CSSProperties} />
          {all.map((n, i) => {
            if (n === null) return <li key={i}><span className="crumb-page" data-gap="" aria-hidden="true">…</span></li>;
            const look = { className: "crumb-page", "aria-label": name(n), "aria-current": n === now ? "page" as const : undefined };
            return <li key={i}>{pageHref ? <Link {...look} href={pageHref(n)} onClick={(e: MouseEvent) => { if (here(e)) go(n, true); }}>{n}</Link> : <button type="button" {...look} onClick={() => go(n, true)}>{n}</button>}</li>;
          })}
        </ul>
        <span className="crumb-pages-words" aria-hidden="true"><span>{of}</span></span>
        </div>
        {end(now + 1, labels?.next ?? "Next page", "m6.500 4.500 3.500 3.500-3.500 3.500")}
      </div>
      <span className="crumb-pages-say" role="status">{said}</span>
    </nav>
  );
}
