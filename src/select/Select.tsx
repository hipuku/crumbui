"use client";
import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type ReactNode, type SelectHTMLAttributes } from "react";
import "../tokens.css";
import "../text-field/text-field.css";
import "./select.css";
import { selectList } from "./select-list.js";

const WORDS = { optional: "Optional", empty: "Nothing chosen yet" };

export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "size" | "multiple"> & {
  /** Visible label. The name of the field, such as "Role". Screen readers read it even with `hideLabel`. */
  label: string;
  /** Visually hides the label. Screen readers still read it. */
  hideLabel?: boolean;
  /** Shown while nothing is chosen, such as "Choose a role". */
  placeholder?: string;
  /** Text under the control. */
  description?: ReactNode;
  /** Shows "Optional" beside the label. */
  optional?: boolean;
  /** Match the fields and buttons beside it. On touch screens both sizes become 44. */
  size?: "small" | "default";
  /** Error message. Shows until the prop is cleared, and doesn't stop the form. */
  error?: string;
  /** The built-in text, for other languages. */
  labels?: Partial<typeof WORDS>;
  /** <option> and <optgroup>, the same as in HTML. */
  children: ReactNode;
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ label, hideLabel, placeholder, description, optional, size = "default", error, labels, id, className, style, children, onChange, onBlur, onInvalid, ...rest }, outer) {
  const own = useId(), selectId = id ?? own, say = { ...WORDS, ...labels };
  const select = useRef<HTMLSelectElement>(null), list = useRef<HTMLDivElement>(null);
  useImperativeHandle(outer, () => select.current!, []);
  const [found, setFound] = useState(""), now = error || found;
  // The text stays until the transition ends
  const [last, setLast] = useState(now); if (now && now !== last) setLast(now);

  useEffect(() => selectList(select.current!, list.current!), []);
  useEffect(() => { if (found && select.current!.validity.valid) setFound(""); });   // your code may have chosen something
  useEffect(() => {
    const form = select.current!.form, clear = () => setFound(""); form?.addEventListener("reset", clear); return () => form?.removeEventListener("reset", clear);
  }, []);

  return (
    <div className={className ? `crumb-field crumb-select ${className}` : "crumb-field crumb-select"} style={style} data-size={size} data-error={now ? "" : undefined}>
      <label className="crumb-field-label" id={`${selectId}-label`} htmlFor={selectId} data-hidden={hideLabel ? "" : undefined}>{label}{optional && <span className="crumb-field-optional">{say.optional}</span>}</label>
      <div className="crumb-field-box">
        <select
          {...rest}
          ref={select}
          id={selectId}
          className="crumb-field-input"
          aria-invalid={now ? true : rest["aria-invalid"]}
          aria-describedby={[rest["aria-describedby"], now ? `${selectId}-error` : description && `${selectId}-description`].filter(Boolean).join(" ") || undefined}
          onBlur={e => { if (!list.current!.contains(e.relatedTarget)) onBlur?.(e); }}   // in the open list, it hasn't been left yet
          onChange={e => { if (e.currentTarget.validity.valid) setFound(""); onChange?.(e); }}
          // The form was sent: show our error instead of the browser's, and focus the first one
          onInvalid={e => { onInvalid?.(e); e.preventDefault(); const s = e.currentTarget; if (!error) setFound(s.value ? s.validationMessage : say.empty); if (s.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === s) s.focus(); }}
        >
          {placeholder && <option value="" hidden>{placeholder}</option>}
          {children}
        </select>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5" /></svg>
      </div>
      {description && <div className="crumb-field-note" data-kind="description" id={`${selectId}-description`} data-show={now ? undefined : ""}><span><span>{description}</span></span></div>}
      <div className="crumb-field-note" data-kind="error" id={`${selectId}-error`} aria-live="polite" data-show={now ? "" : undefined} onTransitionEnd={() => { if (!now) setLast(""); }}>
        {last && <span><span>{last}</span></span>}
      </div>
      <div ref={list} className="crumb-list" popover="manual" role="listbox" tabIndex={-1} onBlur={e => { if (e.relatedTarget !== select.current && document.hasFocus()) select.current!.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: e.relatedTarget })); }} />
    </div>
  );
});
