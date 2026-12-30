"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ElementType, type HTMLAttributes, type Key, type MouseEvent, type ReactNode } from "react";
import "../tokens.css";
import "./table.css";
import { Checkbox } from "../checkbox/Checkbox";
import { compare, glide } from "./glide.js";

export type TableSort = { column: string; direction?: "ascending" | "descending" };
export type TableColumn<Row> = {
  /** A name for this column in your code. Also where its value comes from, unless `value` says otherwise. */
  id: string;
  /** The heading. One or two words. */
  title: string;
  /** What to sort by, and what shows without `cell`. */
  value?: (row: Row) => string | number | Date | null | undefined;
  /** What to show, such as a Badge. */
  cell?: (row: Row) => ReactNode;
  /** Allows sorting by this column. */
  sortable?: boolean;
  /** `end` for numbers, so they line up. */
  align?: "start" | "end";
  /** Grey words, for less important columns. */
  muted?: boolean;
};
export type TableProps<Row> = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Label for screen readers. Not visible. What's in it, such as "Files". */
  "aria-label": string;
  /** The first column names the row. */
  columns: TableColumn<Row>[];
  rows: Row[];
  /** A value that never changes for each row, such as its id. */
  rowKey: (row: Row) => Key;
  /** 44 or 36 high rows. */
  size?: "default" | "small";
  /** The order at the start. */
  defaultSort?: TableSort;
  /** Controlled sort, for data sorted on the server. Use with `onSortChange`. */
  sort?: TableSort;
  onSortChange?: (sort: TableSort) => void;
  /** Makes each row open this address. */
  rowHref?: (row: Row) => string;
  /** Your router's link component. Receives the URL as `href`. */
  linkAs?: ElementType;
  /** Called when a row is pressed. */
  onRowClick?: (row: Row) => void;
  /** Keys of the selected rows. Adds a checkbox to each row. */
  selectedKeys?: Key[];
  onSelectionChange?: (selectedKeys: Key[]) => void;
  /** What to show when there are no rows: what would be here, and how to add one. */
  empty?: ReactNode;
  /** The rows are being replaced. They stay, faded. */
  loading?: boolean;
  /** The built-in text, for other languages. */
  labels?: { selectAll?: string; selectRow?: (name: string) => string };
  className?: string;
};

const useMove = typeof window === "undefined" ? useEffect : useLayoutEffect;
const Arrow = () => <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 10V2M2.500 5.500 6 2l3.500 3.500" /></svg>;

export function Table<Row>({ "aria-label": label, columns, rows, rowKey, size = "default", defaultSort, sort, onSortChange, rowHref, linkAs: Link = "a", onRowClick, selectedKeys, onSelectionChange, empty = "Nothing here yet", loading, labels, className, ...rest }: TableProps<Row>) {
  const [own, setOwn] = useState(defaultSort), now = sort ?? own, body = useRef<HTMLTableSectionElement>(null), box = useRef<HTMLDivElement>(null), move = useRef<(() => void) | null>(null), [wide, setWide] = useState(false);
  const value = useCallback((c: TableColumn<Row>, r: Row) => c.value ? c.value(r) : (r as Record<string, unknown>)[c.id], []);
  // Your server sorted them already if `sort` is set
  const shown = useMemo(() => { const c = !sort && now && columns.find(x => x.id === now.column); return c ? [...rows].sort((a, b) => compare(value(c, a), value(c, b), now.direction === "descending")) : rows; }, [rows, columns, now?.column, now?.direction, sort, value]);
  useMove(() => { move.current?.(); move.current = null; }, [shown]);
  // Wider than its space: it scrolls, so the keyboard has to be able to reach it
  useEffect(() => { const b = box.current!; if (typeof ResizeObserver === "undefined") return; const o = new ResizeObserver(() => setWide(b.scrollWidth > b.clientWidth + 1)); o.observe(b); if (b.firstElementChild) o.observe(b.firstElementChild); return () => o.disconnect(); }, []);

  const press = (id: string) => { const next = { column: id, direction: now?.column === id && now.direction !== "descending" ? "descending" : "ascending" } as const; if (body.current) move.current = glide(body.current); if (sort === undefined) setOwn(next); onSortChange?.(next); };
  const keys = rows.map(rowKey), on = new Set(selectedKeys), count = keys.filter(k => on.has(k)).length, opens = rowHref || onRowClick;
  const text = (v: unknown): ReactNode => v instanceof Date ? v.toLocaleDateString() : v as ReactNode;
  return (
    <div {...rest} ref={box} className={className ? `crumb-table-box ${className}` : "crumb-table-box"} {...(wide ? { tabIndex: 0, role: "region", "aria-label": label } : undefined)}>
      <table className="crumb-table" data-size={size} aria-busy={loading || undefined}>
        <caption>{label}</caption>
        <thead>
          <tr>
            {selectedKeys && <td className="crumb-table-tick"><Checkbox label={labels?.selectAll ?? "Select all"} hideLabel checked={!!count && count === keys.length} indeterminate={count > 0 && count < keys.length} disabled={!keys.length} onChange={e => onSelectionChange?.(e.target.checked ? [...new Set([...selectedKeys, ...keys])] : selectedKeys.filter(k => !keys.includes(k)))} /></td>}
            {columns.map(c => <th key={c.id} scope="col" data-align={c.align} aria-sort={now?.column === c.id ? now.direction ?? "ascending" : undefined}>{c.sortable ? <button type="button" className="crumb-table-sort" onClick={() => press(c.id)}>{c.title}<Arrow /></button> : c.title}</th>)}
          </tr>
        </thead>
        <tbody ref={body}>
          {shown.map(r => { const k = rowKey(r); return (
            <tr key={k} aria-selected={selectedKeys ? on.has(k) : undefined}>
              {selectedKeys && <td className="crumb-table-tick"><Checkbox label={(labels?.selectRow ?? (n => `Select ${n}`))(String(value(columns[0], r) ?? ""))} hideLabel checked={on.has(k)} onChange={e => onSelectionChange?.(e.target.checked ? [...selectedKeys, k] : selectedKeys.filter(x => x !== k))} /></td>}
              {columns.map((c, i) => { const inner = c.cell ? c.cell(r) : text(value(c, r)), Cell = i ? "td" : "th"; return (
                <Cell key={c.id} scope={i ? undefined : "row"} data-align={c.align} data-muted={c.muted ? "" : undefined}>
                  {!i && opens ? rowHref ? <Link className="crumb-table-link" href={rowHref(r)} onClick={(e: MouseEvent) => { if (!(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) onRowClick?.(r); }}>{inner}</Link> : <button type="button" className="crumb-table-link" onClick={() => onRowClick!(r)}>{inner}</button> : inner}
                </Cell>); })}
            </tr>); })}
          {!shown.length && <tr className="crumb-table-empty"><td colSpan={columns.length + (selectedKeys ? 1 : 0)}>{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
