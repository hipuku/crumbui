"use client";
import { Children, createContext, forwardRef, Fragment, isValidElement, useContext, useEffect, useRef, useState, type HTMLAttributes, type ReactElement, type ReactNode } from "react";
import "../tokens.css";
import "./avatar.css";
import { initials } from "./initials.js";

type Size = "xsmall" | "small" | "default" | "large";
const GroupSize = createContext<Size | undefined>(undefined);
export type AvatarProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** The person's or client's full name. The initials come from it, and screen readers read it. */
  name: string;
  /** The address of the picture. Until it loads, or if it fails, the initials show. */
  src?: string;
  /** 24, 32, 36 or 44. Match the text or buttons beside it. */
  size?: Size;
  /** The name is already written beside it, so screen readers skip the avatar. */
  decorative?: boolean;
};

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar({ name, src, size: own = "default", decorative, className, ...rest }, ref) {
  const size = useContext(GroupSize) ?? own;
  const [ready, setReady] = useState<string>(), picture = useRef<HTMLImageElement>(null), letters = initials(name);
  // A picture the browser already had can finish loading before React is listening
  useEffect(() => { const i = picture.current; if (i?.complete && i.naturalWidth) setReady(src); }, [src]);
  return (
    <span {...rest} ref={ref} className={className ? `crumb-avatar ${className}` : "crumb-avatar"} data-size={size} {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": name })}>
      {letters ? <span className="crumb-avatar-letters" aria-hidden="true">{letters}</span> : <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="5.5" r="2.5" /><path d="M3 13.500c.6-2.400 2.600-3.500 5-3.500s4.400 1.100 5 3.500" /></svg>}
      {src && <img key={src} ref={picture} className="crumb-avatar-picture" src={src} alt="" data-ready={ready === src ? "" : undefined} onLoad={() => setReady(src)} />}
    </span>
  );
});

export type AvatarGroupProps = Omit<HTMLAttributes<HTMLUListElement>, "children"> & {
  /** Label for screen readers. Not visible. Who they are, such as "People on this project". */
  "aria-label": string;
  /** The most to show. The rest become a number. */
  max?: number;
  size?: Size;
  /** The number when some aren't shown, for other languages. */
  labels?: { more?: (count: number) => string };
  className?: string;
  /** Avatars. Each can have a Tooltip around it. */
  children: ReactNode;
};
// The Avatars, including any inside a fragment
const flat = (children: ReactNode): ReactElement[] => Children.toArray(children).flatMap(c => !isValidElement(c) ? [] : c.type === Fragment ? flat((c.props as { children?: ReactNode }).children).map((a, i) => ({ ...a, key: `${c.key}${a.key ?? i}` })) : [c]);
export function AvatarGroup({ "aria-label": label, max = 4, size = "default", labels, className, children, ...rest }: AvatarGroupProps) {
  const all = flat(children), some = all.length > max ? all.slice(0, max) : all, more = all.length - some.length;
  return (
    <ul {...rest} className={className ? `crumb-avatars ${className}` : "crumb-avatars"} aria-label={label} data-size={size}>
      <GroupSize.Provider value={size}>{some.map(a => <li key={a.key}>{a}</li>)}</GroupSize.Provider>
      {more > 0 && <li><span className="crumb-avatar" data-size={size} data-more="" role="img" aria-label={labels?.more?.(more) ?? `${more} more`}><span aria-hidden="true">+{more}</span></span></li>}
    </ul>
  );
}
