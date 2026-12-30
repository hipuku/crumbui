"use client";
import { createContext, forwardRef, useContext, useEffect, useId, useImperativeHandle, useRef, useState, type FieldsetHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import "../tokens.css";
import "../text-field/text-field.css";
import "./checkbox.css";
import { boxes, syncAll, toggleAll } from "./select-all.js";

type Size = "small" | "default";
const InGroup = createContext(false);
const Box = () => <span className="crumb-checkbox-box" aria-hidden="true"><svg viewBox="0 0 16 16"><path className="crumb-checkbox-tick" d="M3.5 8.5 L6.5 11.5 L12.5 5" pathLength="100" /><path className="crumb-checkbox-line" d="M4 8 L12 8" pathLength="100" /></svg></span>;
const isFirst = (i: HTMLInputElement) => i.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === i;

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "children"> & {
  /** Visible label. What ticking it means, such as "Email me about new feedback". Can include a link. */
  label: ReactNode;
  /** Visually hides the label. Screen readers still read it. */
  hideLabel?: boolean;
  /** Text under the label. */
  description?: ReactNode;
  /** Shows a line instead of a tick, when only some of what it stands for is ticked. */
  indeterminate?: boolean;
  /** Match the fields around it. In a group, set it on the group. On touch screens both sizes become 44. */
  size?: Size;
  /** Sets the error yourself. In a group, set it on the group. */
  error?: string;
  /** The built-in text, for other languages. */
  labels?: { empty?: string };
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ label, hideLabel, description, indeterminate = false, size = "default", error, labels, id, className, style, onChange, onInvalid, ...rest }, outer) {
  const own = useId(), inputId = id ?? own, grouped = useContext(InGroup), input = useRef<HTMLInputElement>(null);
  useImperativeHandle(outer, () => input.current!, []);
  const [found, setFound] = useState(""), now = grouped ? "" : error || found;
  // The text stays until the transition ends
  const [last, setLast] = useState(now); if (now && now !== last) setLast(now);
  useEffect(() => { input.current!.indeterminate = indeterminate; if (found && input.current!.validity.valid) setFound(""); });   // your code may have ticked it
  useEffect(() => { const f = input.current!.form, clear = () => setFound(""); f?.addEventListener("reset", clear); return () => f?.removeEventListener("reset", clear); }, []);

  return (
    <div className={["crumb-checkbox", !grouped && "crumb-field", className].filter(Boolean).join(" ")} style={style} data-size={grouped ? undefined : size} data-error={now ? "" : undefined}>
      <label className="crumb-checkbox-row" data-hide-label={hideLabel ? "" : undefined}>
        <input
          {...rest}
          ref={input}
          id={inputId}
          type="checkbox"
          className="crumb-checkbox-input"
          aria-labelledby={rest["aria-label"] ? undefined : `${inputId}-label`}
          aria-invalid={now ? true : rest["aria-invalid"]}
          aria-describedby={[rest["aria-describedby"], description && `${inputId}-description`, now && `${inputId}-error`].filter(Boolean).join(" ") || undefined}
          onChange={e => { setFound(""); e.target.indeterminate = indeterminate; onChange?.(e); }}   // the browser clears it on every press
          // The form was sent: show our error instead of the browser's, and focus the first one
          onInvalid={e => { onInvalid?.(e); if (grouped) return; e.preventDefault(); const i = e.currentTarget; if (!error) setFound(labels?.empty ?? "Tick this to continue"); if (isFirst(i)) i.focus(); }}
        />
        <Box />
        <span className="crumb-checkbox-words">
          <span id={`${inputId}-label`}>{label}</span>
          {description && <span className="crumb-checkbox-description" id={`${inputId}-description`}>{description}</span>}
        </span>
      </label>
      {!grouped && <div className="crumb-field-note" data-kind="error" id={`${inputId}-error`} aria-live="polite" data-show={now ? "" : undefined} onTransitionEnd={() => { if (!now) setLast(""); }}>
        {last && <span><span>{last}</span></span>}
      </div>}
    </div>
  );
});

export type CheckboxGroupProps = Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "children"> & {
  /** Visible label. The name of the group, such as "Files to share". */
  label: string;
  /** Visually hides the label. Screen readers still read it. */
  hideLabel?: boolean;
  /** Checkboxes. Their size and errors come from the group. */
  children: ReactNode;
  /** Text under the label. It stays when an error shows. */
  description?: ReactNode;
  /** Shows "Optional" beside the label. */
  optional?: boolean;
  /** Blocks form submission until at least one is ticked. */
  required?: boolean;
  /** Adds a checkbox that ticks all the others. Its label, such as "All files". */
  selectAll?: string;
  size?: Size;
  disabled?: boolean;
  /** Sets the error yourself. */
  error?: string;
  /** The built-in text, for other languages. */
  labels?: { optional?: string; none?: string };
  id?: string;
  className?: string;
};

export function CheckboxGroup({ label, hideLabel, children, description, optional, required, selectAll, size = "default", disabled, error, labels, id, className, onChange, ...rest }: CheckboxGroupProps) {
  const own = useId(), groupId = id ?? own, group = useRef<HTMLFieldSetElement>(null), allRef = useRef<HTMLInputElement>(null);
  const [found, setFound] = useState(""), now = error || found;
  const [last, setLast] = useState(now); if (now && now !== last) setLast(now);
  const sync = () => {
    const g = group.current; if (!g) return; const list = boxes(g); syncAll(g, allRef.current); list.forEach(b => b.setCustomValidity(""));
    const bad = (required && !list.some(b => b.checked) ? labels?.none ?? "Choose at least one" : "");   // `error` only shows. It never stops the form
    if (bad) list.find(b => !b.disabled)?.setCustomValidity(bad); else if (found) setFound("");
  };
  const latest = useRef({ sync, error }); latest.current = { sync, error };
  useEffect(sync);   // your code may have ticked something, or refused a change
  useEffect(() => {
    const g = group.current!, f = g.form, reset = () => setTimeout(() => { latest.current.sync(); setFound(""); });
    const invalid = (e: Event) => { e.preventDefault(); const i = e.target as HTMLInputElement; if (!latest.current.error) setFound(i.validationMessage); if (isFirst(i)) i.focus(); };
    f?.addEventListener("reset", reset); g.addEventListener("invalid", invalid, true); return () => { f?.removeEventListener("reset", reset); g.removeEventListener("invalid", invalid, true); };
  }, []);

  return (
    <fieldset {...rest} ref={group} id={id} className={className ? `crumb-field crumb-checkbox-group ${className}` : "crumb-field crumb-checkbox-group"} disabled={disabled} data-size={size} data-error={now ? "" : undefined} aria-describedby={[rest["aria-describedby"], description && `${groupId}-description`, now && `${groupId}-error`].filter(Boolean).join(" ") || undefined} onChange={e => { sync(); setFound(""); onChange?.(e); }}>
      <legend className="crumb-field-label" data-hidden={hideLabel ? "" : undefined}>{label}{optional && <span className="crumb-field-optional">{labels?.optional ?? "Optional"}</span>}</legend>
      {description && <p className="crumb-group-description" id={`${groupId}-description`}>{description}</p>}
      {selectAll && <div className="crumb-checkbox" data-all="">
        <label className="crumb-checkbox-row"><input ref={allRef} type="checkbox" className="crumb-checkbox-input" onChange={() => toggleAll(group.current!, allRef.current!)} /><Box /><span className="crumb-checkbox-words"><span>{selectAll}</span></span></label>
      </div>}
      <InGroup.Provider value={true}>{children}</InGroup.Provider>
      <div className="crumb-field-note" data-kind="error" id={`${groupId}-error`} aria-live="polite" data-show={now ? "" : undefined} onTransitionEnd={() => { if (!now) setLast(""); }}>
        {last && <span><span>{last}</span></span>}
      </div>
    </fieldset>
  );
}
