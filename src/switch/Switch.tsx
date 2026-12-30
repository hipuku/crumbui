"use client";
import { createContext, forwardRef, useContext, useId, useImperativeHandle, useRef, useState, type FieldsetHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import "../tokens.css";
import "../text-field/text-field.css";
import "../checkbox/checkbox.css";
import "./switch.css";
import { saveChange } from "./save.js";

type Size = "small" | "default";
const InGroup = createContext(false);

export type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "role" | "required" | "children"> & {
  /** Visible label. What is on or off, such as "Comments". */
  label: ReactNode;
  /** Visually hides the label. Screen readers still read it. */
  hideLabel?: boolean;
  /** Text under the label. */
  description?: ReactNode;
  /** Saves the change. If the promise fails, the switch goes back and shows an error. Use it with defaultChecked. */
  action?: (on: boolean) => unknown;
  /** Match the fields around it. In a group, set it on the group. On touch screens both sizes become 44. */
  size?: Size;
  /** Sets the error yourself. */
  error?: string;
  /** The built-in text, for other languages. */
  labels?: { error?: string };
};

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({ label, hideLabel, description, action, size = "default", error, labels, id, className, style, onChange, ...rest }, outer) {
  const own = useId(), inputId = id ?? own, grouped = useContext(InGroup), input = useRef<HTMLInputElement>(null);
  useImperativeHandle(outer, () => input.current!, []);
  const [found, setFound] = useState(""), now = error || found;
  // The text stays until the transition ends
  const [last, setLast] = useState(now); if (now && now !== last) setLast(now);
  const latest = useRef(action); latest.current = action;

  return (
    <div className={["crumb-checkbox crumb-switch", !grouped && "crumb-field", className].filter(Boolean).join(" ")} style={style} data-size={grouped ? undefined : size} data-error={now ? "" : undefined}>
      <label className="crumb-checkbox-row" data-hide-label={hideLabel ? "" : undefined}>
        <span className="crumb-checkbox-words">
          <span id={`${inputId}-label`}>{label}</span>
          {description && <span className="crumb-checkbox-description" id={`${inputId}-description`}>{description}</span>}
        </span>
        <input
          {...rest}
          ref={input}
          id={inputId}
          type="checkbox"
          role="switch"
          className="crumb-checkbox-input"
          aria-labelledby={rest["aria-label"] ? undefined : `${inputId}-label`}
          aria-invalid={now ? true : rest["aria-invalid"]}
          aria-describedby={[rest["aria-describedby"], description && `${inputId}-description`, now && `${inputId}-error`].filter(Boolean).join(" ") || undefined}
          onChange={e => {
            setFound(""); onChange?.(e);
            // With `checked`, your code keeps the value, so only your code can put it back
            if (action && rest.checked === undefined) saveChange(e.target, on => latest.current?.(on), () => setFound(labels?.error ?? "Couldn’t save it. Try again"));
          }}
        />
        <span className="crumb-checkbox-box" aria-hidden="true" />
      </label>
      <div className="crumb-field-note" data-kind="error" id={`${inputId}-error`} aria-live="polite" data-show={now ? "" : undefined} onTransitionEnd={() => { if (!now) setLast(""); }}>
        {last && <span><span>{last}</span></span>}
      </div>
    </div>
  );
});

export type SwitchGroupProps = Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "children"> & {
  /** Visible label. The name of the group, such as "Project settings". */
  label: string;
  /** Visually hides the label. Screen readers still read it. */
  hideLabel?: boolean;
  /** Switches. Their size comes from the group. */
  children: ReactNode;
  /** Text under the label. */
  description?: ReactNode;
  size?: Size;
  disabled?: boolean;
  id?: string;
  className?: string;
};

export function SwitchGroup({ label, hideLabel, children, description, size = "default", disabled, id, className, ...rest }: SwitchGroupProps) {
  const own = useId(), groupId = id ?? own;
  return (
    <fieldset {...rest} id={id} className={className ? `crumb-field crumb-checkbox-group ${className}` : "crumb-field crumb-checkbox-group"} disabled={disabled} data-size={size} aria-describedby={[rest["aria-describedby"], description && `${groupId}-description`].filter(Boolean).join(" ") || undefined}>
      <legend className="crumb-field-label" data-hidden={hideLabel ? "" : undefined}>{label}</legend>
      {description && <p className="crumb-group-description" id={`${groupId}-description`}>{description}</p>}
      <InGroup.Provider value={true}>{children}</InGroup.Provider>
    </fieldset>
  );
}
