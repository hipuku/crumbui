"use client";
import { Children, forwardRef, isValidElement, useEffect, useId, useImperativeHandle, useRef, useState, type InputHTMLAttributes, type ReactElement, type ReactNode } from "react";
import "../tokens.css";
import "../text-field/text-field.css";
import "../select/select.css";
import "./combobox.css";
import type { SelectProps } from "../select/Select";
import { comboList } from "./combo-list.js";

const WORDS = { optional: "Optional", empty: "Nothing chosen yet", missing: "Not in the list", none: "No matches", count: (n: number) => (n === 1 ? "1 match" : `${n} matches`) };

/** The same as Select, so one can replace the other. The value, `name` and `onChange` belong to a hidden <select>. */
type Typed = "onFocus" | "onBlur" | "onKeyDown" | "onKeyUp" | "onPaste" | "onClick";
export type ComboboxProps = Omit<SelectProps, "labels" | Typed> & Pick<InputHTMLAttributes<HTMLInputElement>, Typed> & {
  /** The built-in text, for other languages. */
  labels?: Partial<typeof WORDS>;
};

// What the hidden <select> needs. Everything else goes to the field people type in
const HELD = ["name", "value", "defaultValue", "form", "onChange", "onInput"];
const split = (all: Record<string, unknown>) => { const held: Record<string, unknown> = {}, typed: Record<string, unknown> = {}; for (const k in all) (HELD.includes(k) ? held : typed)[k] = all[k]; return [held, typed]; };

const words_ = (n: ReactNode): string => Children.toArray(n).filter(c => typeof c === "string" || typeof c === "number").join("");
// The name of the chosen option, so it's already there before the script runs
const nameOf = (nodes: ReactNode, value: string): string | undefined => {
  for (const n of Children.toArray(nodes)) {
    if (!isValidElement(n)) continue; const p = (n as ReactElement<{ value?: unknown; label?: string; children?: ReactNode }>).props;
    if (n.type === "option") { if (String(p.value ?? words_(p.children)) === value) return p.label ?? words_(p.children); }
    else { const found = nameOf(p.children, value); if (found !== undefined) return found; }
  }
};

export const Combobox = forwardRef<HTMLSelectElement, ComboboxProps>(function Combobox({ label, hideLabel, placeholder, description, optional, size = "default", error, labels, id, className, style, children, required, disabled, autoFocus, tabIndex, onInvalid, ...rest }, outer) {
  const [held, typed] = split(rest);
  const own = useId(), inputId = id ?? own, say = { ...WORDS, ...labels };
  const select = useRef<HTMLSelectElement>(null), input = useRef<HTMLInputElement>(null), list = useRef<HTMLDivElement>(null), status = useRef<HTMLSpanElement>(null), combo = useRef<ReturnType<typeof comboList>>(null);
  useImperativeHandle(outer, () => select.current!, []);
  const [found, setFound] = useState(""), now = error || found;
  // The text stays until the transition ends
  const [last, setLast] = useState(now); if (now && now !== last) setLast(now);
  const latest = useRef({ say }); latest.current = { say };
  const [first] = useState(() => { const v = rest.value ?? rest.defaultValue; return v === undefined || v === "" ? "" : nameOf(children, String(v)) ?? ""; });

  useEffect(() => {
    const it = combo.current = comboList(select.current!, input.current!, list.current!, { status: status.current, labels: { missing: latest.current.say.missing, none: latest.current.say.none, count: n => latest.current.say.count(n) }, onType: () => setFound(""), onSettle: setFound });
    const form = input.current!.form, clear = () => setTimeout(() => setFound("")); form?.addEventListener("reset", clear);
    return () => { it.remove(); form?.removeEventListener("reset", clear); };
  }, []);
  // A new value or new options from your code
  useEffect(() => { combo.current?.sync(false); if (found && input.current!.validity.valid) setFound(""); }, [rest.value, children]);

  return (
    <div className={className ? `crumb-field crumb-select crumb-combobox ${className}` : "crumb-field crumb-select crumb-combobox"} style={style} data-size={size} data-error={now ? "" : undefined}>
      <label className="crumb-field-label" id={`${inputId}-label`} htmlFor={inputId} data-hidden={hideLabel ? "" : undefined}>{label}{optional && <span className="crumb-field-optional">{say.optional}</span>}</label>
      <div className="crumb-field-box">
        <input
          {...typed}
          ref={input}
          id={inputId}
          className="crumb-field-input"
          type="text"
          role="combobox"
          placeholder={placeholder}
          defaultValue={first}
          form={rest.form}
          required={required}
          disabled={disabled}
          autoFocus={autoFocus}
          tabIndex={tabIndex}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-autocomplete="list"
          aria-expanded={false}
          aria-controls={`${inputId}-list`}
          aria-label={rest["aria-label"]}
          aria-invalid={now ? true : rest["aria-invalid"]}
          aria-describedby={[rest["aria-describedby"], now ? `${inputId}-error` : description && `${inputId}-description`].filter(Boolean).join(" ") || undefined}
          // The form was sent: show our error instead of the browser's, and focus the first one
          onInvalid={e => { onInvalid?.(e as never); e.preventDefault(); const i = e.currentTarget; if (!error) setFound(i.value.trim() ? i.validationMessage : say.empty); if (i.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === i) i.focus(); }}
        />
        <select {...held} ref={select} id={`${inputId}-value`} disabled={disabled} hidden>
          <option value="" hidden>{placeholder}</option>
          {children}
        </select>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5" /></svg>
      </div>
      {description && <div className="crumb-field-note" data-kind="description" id={`${inputId}-description`} data-show={now ? undefined : ""}><span><span>{description}</span></span></div>}
      <div className="crumb-field-note" data-kind="error" id={`${inputId}-error`} aria-live="polite" data-show={now ? "" : undefined} onTransitionEnd={() => { if (!now) setLast(""); }}>
        {last && <span><span>{last}</span></span>}
      </div>
      <div ref={list} className="crumb-list" id={`${inputId}-list`} popover="manual" role="listbox" tabIndex={-1} />
      <span ref={status} className="crumb-combobox-status" role="status" />
    </div>
  );
});
