"use client";
import { forwardRef, type ComponentPropsWithoutRef, type ElementType, type ForwardedRef, type ReactNode, type Ref } from "react";
import "../tokens.css";
import "./link.css";

const ENGLISH = { newTab: "opens in a new tab" };

type Own = {
  /** Where it is: in a sentence, or on its own. */
  variant?: "inline" | "standalone";
  /** Grey instead of blue, for links that matter less, such as a footer or fine print. */
  muted?: boolean;
  /** An arrow after the words, for a `standalone` link. It points forward, or out with `newTab`. */
  arrow?: boolean;
  /** Opens a new tab and tells screen readers. Add `arrow` to show it too. Use it only when leaving would lose someone's work. */
  newTab?: boolean;
  /** The built-in text, for other languages. */
  labels?: Partial<typeof ENGLISH>;
  /** Names the destination: "Read the brand rules", not "Click here". */
  children: ReactNode;
};
/** `linkAs` takes your router's link component. Its props are passed through: `<Link linkAs={RouterLink} to="/feedback">`. */
export type LinkProps<T extends ElementType = "a"> = Own & { linkAs?: T; ref?: Ref<HTMLAnchorElement> }
  & Omit<ComponentPropsWithoutRef<T>, keyof Own | "linkAs" | "target">     // `newTab` instead of `target`, so the words for screen readers never get missed
  & (T extends "a" ? { href: string } : unknown);

type Loose = Own & { linkAs?: ElementType; className?: string; rel?: string; "aria-label"?: string };

export const Link = forwardRef(function Link({ linkAs: Tag = "a", variant = "inline", muted, arrow = false, newTab = false, labels, children, className, rel, "aria-label": name, ...rest }: Loose, ref: ForwardedRef<HTMLAnchorElement>) {
  const to = arrow && (newTab ? "out" : "forward"), note = `(${labels?.newTab ?? ENGLISH.newTab})`;
  return (
    <Tag
      {...rest}
      ref={ref}
      className={className ? `crumb-link ${className}` : "crumb-link"}
      data-variant={variant}
      data-muted={muted ? "" : undefined}
      aria-label={name && newTab ? `${name} ${note}` : name}     // an aria-label replaces what's inside, so the note goes in it
      target={newTab ? "_blank" : undefined}
      rel={rel ?? (newTab ? "noreferrer" : undefined)}
    >
      <span className="crumb-link-label">{children}</span>
      {to && <>{"\u2060"}<span className="crumb-link-arrow" data-to={to} aria-hidden="true" /></>}
      {newTab && !name && <span className="crumb-link-note"> {note}</span>}
    </Tag>
  );
}) as <T extends ElementType = "a">(props: LinkProps<T>) => ReactNode;
