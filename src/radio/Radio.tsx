"use client";
import { createContext, forwardRef, useContext, useEffect, useId, useRef, useState, type FieldsetHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import "../tokens.css";
import "../text-field/text-field.css";
import "../checkbox/checkbox.css";
import "./radio.css";

type Group = { name: string; value?: string; defaultValue?: string; required?: boolean };
const InGroup = createContext<Group | null>(null);

export type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "children" | "name" | "value" | "checked" | "defaultChecked" | "required"> & {
  /** Visible label, such as "My studio". */
  label: ReactNode;
  /** Value submitted with the form when it's chosen. */
  value: string;
  /** Text under the label. */
  description?: ReactNode;
};

/** One option. Its size, name and error come from the RadioGroup around it. */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio({ label, value, description, id, className, style, ...rest }, ref) {
  const own = useId(), inputId = id ?? own, group = useContext(InGroup);
  if (!group) throw new Error("Put Radio inside a RadioGroup.");
  const chosen = group.value !== undefined ? { checked: group.value === value } : { defaultChecked: group.defaultValue === value };
  return (
    <div className={className ? `crumb-checkbox crumb-radio ${className}` : "crumb-checkbox crumb-radio"} style={style}>
      <label className="crumb-checkbox-row">
        <input
          onChange={() => {}}   // the group's onChange hears it
          {...rest}
          {...chosen}
          ref={ref}
          id={inputId}
          type="radio"
          className="crumb-checkbox-input"
          name={group.name}
          value={value}
          required={group.required}
          aria-labelledby={rest["aria-label"] ? undefined : `${inputId}-label`}
          aria-describedby={[rest["aria-describedby"], description && `${inputId}-description`].filter(Boolean).join(" ") || undefined}
        />
        <span className="crumb-checkbox-box" aria-hidden="true" />
        <span className="crumb-checkbox-words">
          <span id={`${inputId}-label`}>{label}</span>
          {description && <span className="crumb-checkbox-description" id={`${inputId}-description`}>{description}</span>}
        </span>
      </label>
    </div>
  );
});

export type RadioGroupProps = Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "children" | "defaultValue" | "onChange"> & {
  /** Visible label. The question, such as "Who can see this project". */
  label: string;
  /** Visually hides the label. Screen readers still read it. */
  hideLabel?: boolean;
  /** Two to four Radios. */
  children: ReactNode;
  /** Form field name. */
  name?: string;
  /** Controlled value. Use with `onValueChange`, and "" for none. */
  value?: string;
  /** The value chosen at the start. */
  defaultValue?: string;
  /** Called when an option is chosen. */
  onValueChange?: (value: string) => void;
  /** Text under the label. It stays when an error shows. */
  description?: ReactNode;
  /** Shows "Optional" beside the label. */
  optional?: boolean;
  /** Blocks form submission until an option is chosen. */
  required?: boolean;
  /** Match the fields around it. On touch screens both sizes become 44. */
  size?: "small" | "default";
  disabled?: boolean;
  /** Sets the error yourself. */
  error?: string;
  /** The built-in text, for other languages. */
  labels?: { optional?: string; none?: string };
  id?: string;
  className?: string;
};

export function RadioGroup({ label, hideLabel, children, name, value, defaultValue, onValueChange, description, optional, required, size = "default", disabled, error, labels, id, className, ...rest }: RadioGroupProps) {
  const own = useId(), groupId = id ?? own, group = useRef<HTMLFieldSetElement>(null);
  const [found, setFound] = useState(""), now = error || found;
  // The text stays until the transition ends
  const [last, setLast] = useState(now); if (now && now !== last) setLast(now);
  useEffect(() => { if (found && !group.current!.querySelector("input:invalid")) setFound(""); });   // your code may have chosen something
  const latest = useRef({ error, labels }); latest.current = { error, labels };
  useEffect(() => {
    const g = group.current!, f = g.form, reset = () => setFound("");
    // The form was sent: show our error instead of the browser's, and focus the first one
    const invalid = (e: Event) => { e.preventDefault(); const i = e.target as HTMLInputElement, l = latest.current; if (!l.error) setFound(l.labels?.none ?? "Choose one"); if (i.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === i) i.focus(); };
    f?.addEventListener("reset", reset); g.addEventListener("invalid", invalid, true); return () => { f?.removeEventListener("reset", reset); g.removeEventListener("invalid", invalid, true); };
  }, []);

  return (
    <fieldset {...rest} ref={group} id={id} className={["crumb-field crumb-checkbox-group crumb-radio-group", className].filter(Boolean).join(" ")} disabled={disabled} data-size={size} data-error={now ? "" : undefined} aria-describedby={[rest["aria-describedby"], description && `${groupId}-description`, now && `${groupId}-error`].filter(Boolean).join(" ") || undefined} onChange={e => { const t = e.target as unknown as HTMLInputElement; if (t.type !== "radio") return; setFound(""); onValueChange?.(t.value); }}>
      <legend className="crumb-field-label" data-hidden={hideLabel ? "" : undefined}>{label}{optional && <span className="crumb-field-optional">{labels?.optional ?? "Optional"}</span>}</legend>
      {description && <p className="crumb-group-description" id={`${groupId}-description`}>{description}</p>}
      <InGroup.Provider value={{ name: name ?? own, value, defaultValue, required }}>{children}</InGroup.Provider>
      <div className="crumb-field-note" data-kind="error" id={`${groupId}-error`} aria-live="polite" data-show={now ? "" : undefined} onTransitionEnd={() => { if (!now) setLast(""); }}>
        {last && <span><span>{last}</span></span>}
      </div>
    </fieldset>
  );
}
