"use client";
import { Children, createContext, Fragment, forwardRef, isValidElement, useContext, useEffect, useId, type FieldsetHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import "../tokens.css";
import "../text-field/text-field.css";
import "./segmented-control.css";

type Group = { name: string; value?: string; defaultValue?: string };
const InGroup = createContext<Group | null>(null);

export type SegmentProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "children" | "name" | "value" | "checked" | "defaultChecked" | "required"> & {
  /** Visible label. One or two words, such as "List". */
  label: string;
  /** Value submitted with the form when it's chosen. */
  value: string;
  /** An icon before the label, 16 by 16. */
  icon?: ReactNode;
  /** Shows only the icon. Screen readers still read the label. */
  hideLabel?: boolean;
};

/** One option. Its name and size come from the SegmentedControl around it. */
export const Segment = forwardRef<HTMLInputElement, SegmentProps>(function Segment({ label, value, icon, hideLabel, className, style, ...rest }, ref) {
  const group = useContext(InGroup);
  if (!group) throw new Error("Put Segment inside a SegmentedControl.");
  const chosen = group.value !== undefined ? { checked: group.value === value } : { defaultChecked: group.defaultValue === value };
  return (
    <label className={className ? `crumb-segment ${className}` : "crumb-segment"} style={style}>
      <input onChange={() => {}} {...rest} {...chosen} ref={ref} type="radio" className="crumb-segment-input" name={group.name} value={value} />
      {icon}
      <span className="crumb-segment-label" data-hidden={hideLabel ? "" : undefined}>{label}</span>
    </label>
  );
});

export type SegmentedControlProps = Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "children" | "defaultValue" | "onChange"> & {
  /** Visible label. What is being changed, such as "View". Screen readers read it even with `hideLabel`. */
  label: string;
  /** Visually hides the label. Screen readers still read it. */
  hideLabel?: boolean;
  /** Two to five Segments. Seven at most. */
  children: ReactNode;
  /** The value chosen at the start. Without it, the first one. */
  defaultValue?: string;
  /** Controlled value. Use with `onValueChange`. */
  value?: string;
  /** Called when an option is chosen. */
  onValueChange?: (value: string) => void;
  /** Form field name. */
  name?: string;
  /** Text under the control. */
  description?: ReactNode;
  /** Match the fields and buttons beside it. On touch screens both sizes become 44. */
  size?: "small" | "default";
  /** Fills the space it's in. Without it, it's as wide as its options need. */
  fullWidth?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
};

// The Segments, including any inside a fragment
const segments = (children: ReactNode): SegmentProps[] =>
  Children.toArray(children).flatMap(c => !isValidElement<SegmentProps>(c) ? [] : c.type === Fragment ? segments((c.props as { children?: ReactNode }).children) : [c.props]);

export function SegmentedControl({ label, hideLabel, children, defaultValue, value, onValueChange, name, description, size = "default", fullWidth, disabled, id, className, ...rest }: SegmentedControlProps) {
  const own = useId(), groupId = id ?? own;
  const all = segments(children), first = all[0]?.value, tooMany = all.length > 7;
  useEffect(() => { if (tooMany) console.error(`SegmentedControl "${label}" has more than seven options. Use Select instead.`); }, [tooMany, label]);
  return (
    <fieldset {...rest} id={id} className={["crumb-field crumb-segmented", className].filter(Boolean).join(" ")} disabled={disabled} data-size={size} data-full-width={fullWidth ? "" : undefined} aria-describedby={[rest["aria-describedby"], description && `${groupId}-description`].filter(Boolean).join(" ") || undefined} onChange={e => onValueChange?.((e.target as unknown as HTMLInputElement).value)}>
      <legend className="crumb-field-label" data-hidden={hideLabel ? "" : undefined}>{label}</legend>
      <div className="crumb-segmented-track">
        <InGroup.Provider value={{ name: name ?? own, value, defaultValue: defaultValue ?? first }}>{children}</InGroup.Provider>
        <span className="crumb-segmented-piece" aria-hidden="true" />
      </div>
      {description && <div className="crumb-field-note" data-kind="description" id={`${groupId}-description`} data-show=""><span><span>{description}</span></span></div>}
    </fieldset>
  );
}
