"use client";
import type { ElementType, HTMLAttributes } from "react";
import "../tokens.css";
import "./breadcrumbs.css";
import { Button } from "../button/Button";
import { Menu, MenuItem } from "../menu/Menu";

export type BreadcrumbItem = { label: string; href?: string };
export type BreadcrumbsProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** From the top page to this one. The last one is this page, and needs no `href`. */
  items: BreadcrumbItem[];
  /** The most to show. The middle ones go into a menu. */
  max?: number;
  /** Your router's link component. Receives the URL as `href`. */
  linkAs?: ElementType;
  /** The built-in text, for other languages. */
  labels?: { label?: string; more?: string };
  className?: string;
};
const DOTS = <svg viewBox="0 0 16 16" aria-hidden="true"><g fill="currentColor" stroke="none"><circle cx="3.500" cy="8" r="1.250" /><circle cx="8" cy="8" r="1.250" /><circle cx="12.500" cy="8" r="1.250" /></g></svg>;
const Arrow = ({ back }: { back?: boolean }) => <svg className={back ? "crumb-breadcrumb-back" : undefined} viewBox="0 0 16 16" aria-hidden="true"><path d={back ? "M13 8H3M7 4 3 8l4 4" : "m6.500 4.500 3.500 3.500-3.500 3.500"} /></svg>;

export function Breadcrumbs({ items, max = 4, linkAs: Link = "a", labels, className, ...rest }: BreadcrumbsProps) {
  const last = items.length - 1, keep = Math.max(3, max), away = items.length > keep ? items.slice(1, items.length - (keep - 2)) : [];
  const more = (
    <li key="more" className="crumb-breadcrumb">
      <Menu trigger={<Button size="small" variant="ghost" aria-label={labels?.more ?? "Pages in between"} iconBefore={DOTS} />}>
        {away.map((a, n) => <MenuItem key={n} linkAs={Link} href={a.href}>{a.label}</MenuItem>)}
      </Menu>
      <Arrow />
    </li>);
  return (
    <nav {...rest} className={className ? `crumb-breadcrumbs ${className}` : "crumb-breadcrumbs"} aria-label={labels?.label ?? rest["aria-label"] ?? "Breadcrumbs"}>
      <ol className="crumb-breadcrumbs-list">
        {items.flatMap((p, i) => {
          const parent = i === last - 1, put = away.includes(p), list = p === away[0] ? [more] : [];
          // The page above this one is still drawn when it's in the menu, because on a phone it's the only one that shows
          if (!put || parent) list.push(
            <li key={i} className="crumb-breadcrumb" data-parent={parent ? "" : undefined} data-away={put ? "" : undefined}>
              {parent && <Arrow back />}
              {i === last ? <span className="crumb-breadcrumb-here" aria-current="page">{p.label}</span> : <><Link className="crumb-breadcrumb-link" href={p.href}>{p.label}</Link><Arrow /></>}
            </li>);
          return list;
        })}
      </ol>
    </nav>
  );
}
