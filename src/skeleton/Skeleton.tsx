import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import "../tokens.css";
import "./skeleton.css";

const size = (v?: number | string) => typeof v === "number" ? `${v}px` : v;

export type SkeletonProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** Pixels, or a value such as "60%". A circle's diameter. */
  width?: number | string;
} & (
  | { /** What it stands for: words, an Avatar, or a picture. */ shape?: "text"; /** Text only. The last line is 60% of the width of the others. */ lines?: number; height?: never }
  | { shape: "circle"; lines?: never; height?: never }
  | { shape: "rectangle"; /** Rectangle only. Pixels, or a value such as "50%". */ height?: number | string; lines?: never }
);
export function Skeleton({ shape = "text", width, height, lines: many = 1, className, style, ...rest }: SkeletonProps) {
  const lines = shape === "text" ? many : 1;
  const one = (i: number) => <span key={i} {...rest} aria-hidden="true" className={className ? `crumb-skeleton ${className}` : "crumb-skeleton"} data-shape={shape} style={{ ...style, "--w": lines > 1 && i === lines - 1 ? width === undefined ? "60%" : `calc(${size(width)} * .6)` : size(width), "--tall": size(height) } as CSSProperties} />;
  return lines > 1 ? <>{Array.from({ length: lines }, (_, i) => one(i))}</> : one(0);
}

export type SkeletonGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Label for screen readers. Not visible. Names what's loading: "Loading files". */
  label: string;
  /** Shows the fallback. Change it to false once the content is ready. */
  loading: boolean;
  /** Skeletons, shown while loading. */
  fallback: ReactNode;
  /** The content. */
  children?: ReactNode;
};
export function SkeletonGroup({ label, loading, fallback, children, ...rest }: SkeletonGroupProps) {
  return (
    <div {...rest}>
      {/* Outside the busy part. Screen readers can skip what's in there */}
      <span className="crumb-skeleton-label" role="status">{loading ? label : ""}</span>
      {loading ? <div key="shapes" aria-busy="true" className="crumb-skeleton-shapes">{fallback}</div> : <div key="content" className="crumb-skeleton-content">{children}</div>}
    </div>
  );
}
