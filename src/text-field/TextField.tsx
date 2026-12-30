"use client";
import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import "../tokens.css";
import "./text-field.css";
import { Spinner } from "../spinner/Spinner";

const WORDS = { optional: "Optional", clear: "Clear", show: "Show password", hide: "Hide password", loading: "Checking", success: "Looks good" };

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "prefix" | "children"> & {
  /** Visible label. The name of the field, such as "Client's email". Screen readers read it even with `hideLabel`. */
  label: string;
  /** Visually hides the label. Screen readers still read it. */
  hideLabel?: boolean;
  /** Information needed before typing, such as "At least 12 characters". */
  description?: ReactNode;
  /** Shows "Optional" beside the label. */
  optional?: boolean;
  /** Match the button beside it. On touch screens both sizes become 44. */
  size?: "small" | "default";
  /** Icon before the text. Search has its own. */
  icon?: ReactNode;
  /** Fixed text before or after the entry, such as "https://" or "px". */
  prefix?: string;
  suffix?: string;
  /** Returns an error message, or nothing if the entry is valid. The error shows on leaving the field and clears once it's fixed. */
  validate?: (value: string) => string | undefined | null | false;
  /** The same, for checks that need a server, such as whether a name is taken. Shows a spinner, then a tick. */
  validateAsync?: (value: string) => Promise<string | undefined | null | false>;
  /** Sets the error yourself. It shows in place of the description, and works without any description too. */
  error?: string;
  /** Sets the spinner or the tick yourself. */
  status?: "loading" | "success";
  /** The built-in text, for other languages. */
  labels?: Partial<typeof WORDS>;
};

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField({ label, hideLabel, description, optional, size = "default", icon, prefix, suffix, validate, validateAsync, error, status, labels, id, type = "text", placeholder, className, style, onChange, onBlur, onInvalid, onKeyDown, ...rest }, outer) {
  const own = useId(), inputId = id ?? own, say = { ...WORDS, ...labels };
  const input = useRef<HTMLInputElement>(null), turn = useRef(0), wasEmpty = useRef(false), asked = useRef<{ value?: string; bad?: string | null | false }>({});   // asked: the last thing the server was asked, and what it said
  useImperativeHandle(outer, () => input.current!, []);
  const [found, setFound] = useState(""), [server, setServer] = useState<"" | "loading" | "success">(""), [shown, setShown] = useState(false);
  const now = error || found, asking = status ?? server, busy = now && asking === "success" ? "" : asking;   // never a tick beside an error
  // The text stays until the transition ends
  const [last, setLast] = useState(now); if (now && now !== last) setLast(now);

  // Your own check first, then the browser's, which is already translated
  const wrong = () => { const i = input.current!; i.setCustomValidity((i.value && (validate?.(i.value) || (asked.current.value === i.value && asked.current.bad))) || ""); return i.validationMessage; };   // `error` only shows. It never stops the form, because the app that set it decides

  const check = useRef(wrong); check.current = wrong;
  // Your code may have changed the entry, or what counts as valid
  useEffect(() => { const w = wrong(); if (found && !w) setFound(""); });
  useEffect(() => { const f = input.current!.form, reset = () => setTimeout(() => { if (!input.current) return; turn.current++; setServer(""); setFound(""); check.current(); }); f?.addEventListener("reset", reset); return () => f?.removeEventListener("reset", reset); }, []);

  const put = (v: string) => { const i = input.current!; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(i, v); i.dispatchEvent(new Event("input", { bubbles: true })); };
  const isSearch = type === "search", isPassword = type === "password";

  return (
    <div className={className ? `crumb-field ${className}` : "crumb-field"} style={style} data-size={size} data-error={now ? "" : undefined}>
      <label className="crumb-field-label" htmlFor={inputId} data-hidden={hideLabel ? "" : undefined}>{label}{optional && <span className="crumb-field-optional">{say.optional}</span>}</label>
      <div className="crumb-field-box" onMouseDown={e => { const t = e.target as HTMLElement; if (t !== input.current && !t.closest("button")) { e.preventDefault(); input.current!.focus(); } }}>
        {icon ?? (isSearch && <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>)}
        {prefix && <span className="crumb-field-affix">{prefix}</span>}
        <input
          {...rest}
          ref={input}
          id={inputId}
          className="crumb-field-input"
          type={isPassword && shown ? "text" : type}
          placeholder={placeholder ?? " "}
          aria-invalid={now ? true : rest["aria-invalid"]}
          aria-describedby={[rest["aria-describedby"], now ? `${inputId}-error` : description && `${inputId}-description`].filter(Boolean).join(" ") || undefined}
          onChange={e => { turn.current++; setServer(""); const w = wrong(); if (found && (e.target.value || !w)) setFound(wasEmpty.current ? "" : w); wasEmpty.current = false; onChange?.(e); }}
          onBlur={async e => {
            onBlur?.(e); const v = e.target.value; if (!v) return;
            const w = wrong(); if (w) return setFound(w);
            if (!validateAsync || server || asked.current.value === v) return;
            const mine = ++turn.current; setServer("loading");
            let bad: string | undefined | null | false; try { bad = await validateAsync(v); } catch { if (mine === turn.current) setServer(""); return; }   // the check itself failed, such as offline: say nothing, and ask again next time
            if (mine !== turn.current) return;   // they've typed since
            asked.current = { value: v, bad };
            if (bad) { setServer(""); setFound(wrong()); } else setServer("success");
          }}
          // The form was sent: show our error instead of the browser's, and focus the first one
          onInvalid={e => { onInvalid?.(e); e.preventDefault(); const i = e.currentTarget; wasEmpty.current = !i.value; if (!error) setFound(i.validationMessage); if (i.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === i) i.focus(); }}
          onKeyDown={e => { onKeyDown?.(e); if (isSearch && e.key === "Escape" && e.currentTarget.value) { e.preventDefault(); e.stopPropagation(); put(""); } }}
        />
        {suffix && <span className="crumb-field-affix">{suffix}</span>}
        {busy && <Spinner label={say[busy]} hideLabel done={busy === "success"} />}
        {isSearch && <button type="button" className="crumb-field-button crumb-field-clear" aria-label={say.clear} onClick={() => { put(""); input.current!.focus(); }}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 4.5 7 7m0-7-7 7" /></svg></button>}
        {isPassword && <button type="button" className="crumb-field-button crumb-field-show" aria-label={shown ? say.hide : say.show} data-on={shown ? "" : undefined} disabled={rest.disabled} onClick={() => setShown(!shown)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" /><circle cx="8" cy="8" r="2" /><path className="crumb-field-slash" d="m3 3 10 10" pathLength="100" /></svg></button>}
      </div>
      {description && <div className="crumb-field-note" data-kind="description" id={`${inputId}-description`} data-show={now ? undefined : ""}><span><span>{description}</span></span></div>}
      <div className="crumb-field-note" data-kind="error" id={`${inputId}-error`} aria-live="polite" data-show={now ? "" : undefined} onTransitionEnd={() => { if (!now) setLast(""); }}>
        {last && <span><span>{last}</span></span>}
      </div>
    </div>
  );
});
