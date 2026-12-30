"use client";
import { forwardRef, useCallback, useId, useRef, useState, type ButtonHTMLAttributes, type ComponentPropsWithoutRef, type ElementType, type ForwardedRef, type MouseEvent, type ReactNode, type Ref, type RefAttributes } from "react";
import "../tokens.css";
import "./button.css";

type Look = {
  /** Visual style, by importance. Use one `primary` per view. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  /** 32, 36 or 44 high. */
  size?: "small" | "default" | "large";
  iconBefore?: ReactNode;
  iconAfter?: ReactNode;
  /** The built-in text, for other languages. */
  labels?: Partial<typeof ENGLISH>;
};
const ENGLISH = { loading: "Loading", success: "Done", error: "That didn’t work. Try again.", newTab: "opens in a new tab" };
/** With no words, it's an icon button. TypeScript asks for an `aria-label`, and it can't be full width. */
type Label =
  /** `fullWidth` fills the width of its container, for phones and narrow forms. */
  | { children: ReactNode; "aria-label"?: string; fullWidth?: boolean }
  | { children?: undefined; "aria-label": string; fullWidth?: undefined };

/** Does something. */
export type ButtonProps = Look & Label & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label"> & {
  /** Runs on press, and shows the loading, done and failed states. To fail, throw an error whose message says what to do next. */
  action?: () => unknown;
  /** Controlled loading state. */
  loading?: boolean;
  href?: undefined;
  linkAs?: undefined;
};
/** Goes somewhere. It looks the same and is a real link, so it has no `action`, `loading` or `disabled`.
    `linkAs` takes your router's link component. Its props are passed through: `<Button linkAs={RouterLink} to="/new">`. */
export type ButtonLinkProps<T extends ElementType = "a"> = Look & Label & {
  linkAs?: T;
  /** Opens a new tab and tells screen readers. Add an arrow with `iconAfter` to show it too. Use it only when leaving would lose someone's work. */
  newTab?: boolean;
  ref?: Ref<HTMLAnchorElement>;
  action?: undefined; loading?: undefined; disabled?: undefined;
} & Omit<ComponentPropsWithoutRef<T>, keyof Look | "children" | "aria-label" | "fullWidth" | "linkAs" | "newTab" | "target" | "action" | "loading" | "disabled">   // `newTab` instead of `target`, as on Link
  & (T extends "a" ? { href: string } : unknown);

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

type LooseLink = Look & { linkAs?: ElementType; newTab?: boolean; fullWidth?: boolean; children?: ReactNode; className?: string; rel?: string; "aria-label"?: string };

const LinkButton = forwardRef<HTMLAnchorElement, LooseLink>(function LinkButton(
  { linkAs: Tag = "a", variant = "secondary", size = "default", newTab, fullWidth, iconBefore, iconAfter, labels, children, className, rel, "aria-label": name, ...rest },
  ref,
) {
  const iconOnly = children === undefined || children === null, note = `(${labels?.newTab ?? ENGLISH.newTab})`;
  return (
    <Tag
      {...rest}
      ref={ref}
      className={className ? `crumb-button ${className}` : "crumb-button"}
      data-variant={variant}
      data-size={size}
      data-icon-only={iconOnly ? "" : undefined}
      data-full-width={fullWidth && !iconOnly ? "" : undefined}
      aria-label={name && newTab ? `${name} ${note}` : name}     // an aria-label replaces what's inside, so the note goes in it
      target={newTab ? "_blank" : undefined}
      rel={rel ?? (newTab ? "noreferrer" : undefined)}
    >
      <span className="crumb-button-label">{iconBefore}{children}{iconAfter}</span>
      {newTab && !name && <span className="crumb-button-note"> {note}</span>}
    </Tag>
  );
});

const ActionButton = forwardRef<HTMLButtonElement, ButtonProps>(function ActionButton(props, ref) {
  const { variant = "secondary", size = "default", action, loading = false, fullWidth, iconBefore, iconAfter, labels, children, onClick, type = "button", className, "aria-describedby": describedBy, ...rest } = props;
  const say = { ...ENGLISH, ...labels }, failedText = say.error;
  const [phase, setPhase] = useState<"loading" | "done">();
  const [running, setRunning] = useState(false);
  const [failed, setFailed] = useState({ show: false, text: "" });
  const busy = useRef(false);                                  // stops a second press before React has drawn the first
  const messageId = useId();
  const state = loading ? "loading" : phase;

  // Same timings as button-html.js: nothing shows for quick actions, and the ring never flickers
  const run = useCallback(async (button: HTMLButtonElement) => {
    if (!action) return;
    const slow = parseFloat(getComputedStyle(button).getPropertyValue("--crumb-slow")) || 1;
    busy.current = true; setRunning(true); setFailed((f) => ({ ...f, show: false }));
    let shownAt = 0;
    const timer = setTimeout(() => { shownAt = performance.now(); setPhase("loading"); }, 150);
    const settle = async () => { clearTimeout(timer); if (shownAt) await wait(500 * slow - (performance.now() - shownAt)); };
    try {
      await action();
      await settle(); setPhase("done"); await wait(1200 * slow);
    } catch (error) {
      await settle();
      // A fault in the code isn't for the people using it. It goes to the console, and they get the built-in words
      const fault = error instanceof Error && /^(Type|Reference|Range|Syntax)Error$/.test(error.name); if (fault) console.error(error);
      setFailed({ show: true, text: (!fault && error instanceof Error && error.message) || failedText });
    } finally {
      busy.current = false; setPhase(undefined); setRunning(false);
    }
  }, [action, failedText]);

  const press = (event: MouseEvent<HTMLButtonElement>) => {
    if (busy.current || loading) { event.preventDefault(); return; }
    onClick?.(event); const button = event.currentTarget, form = button.form;
    if (event.defaultPrevented || (type === "submit" && form && !form.noValidate && form.querySelector(":invalid"))) return;   // the form shows what's missing instead
    void run(button);
  };

  const iconOnly = children === undefined || children === null;
  const button = (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={className ? `crumb-button ${className}` : "crumb-button"}
      data-variant={variant}
      data-size={size}
      data-icon-only={iconOnly ? "" : undefined}
      data-full-width={fullWidth && !iconOnly ? "" : undefined}
      data-state={state}
      aria-disabled={running || loading || rest["aria-disabled"] || undefined}   // not `disabled`: that would lose keyboard focus
      aria-describedby={[describedBy, failed.show && messageId].filter(Boolean).join(" ") || undefined}
      onClick={press}
    >
      <span className="crumb-button-label">{iconBefore}{children}{iconAfter}</span>
      <span className="crumb-button-status" aria-hidden="true">
        <svg viewBox="0 0 16 16"><circle className="crumb-button-ring" cx="8" cy="8" r="6" pathLength={100} /><circle className="crumb-button-close" cx="8" cy="8" r="6" pathLength={100} /><path className="crumb-button-tick" d="M3.5 8.5 6.5 11.5 12.5 5" pathLength={100} /></svg>
      </span>
    </button>
  );
  if (!action && !("loading" in props)) return button;   // nothing to tell screen readers
  return (
    <span className="crumb-button-field">
      {button}
      <span className="crumb-button-message" id={messageId} role="alert" data-show={failed.show ? "" : undefined}>
        {failed.text}
      </span>
      <span className="crumb-button-note" role="status">{state === "loading" ? say.loading : state === "done" ? say.success : ""}</span>
    </span>
  );
});

/** With `href` or `linkAs` it's a link. Without them, it's a button. */
export const Button = forwardRef(function Button(props: ButtonProps & LooseLink, ref: ForwardedRef<never>) {
  return props.href !== undefined || props.linkAs ? <LinkButton {...(props as LooseLink)} ref={ref} /> : <ActionButton {...(props as ButtonProps)} ref={ref} />;
}) as unknown as {
  <T extends ElementType = "a">(props: ButtonLinkProps<T>): ReactNode;
  (props: ButtonProps & RefAttributes<HTMLButtonElement>): ReactNode;
};
