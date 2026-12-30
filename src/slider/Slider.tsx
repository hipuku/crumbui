"use client";
import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type CSSProperties, type InputHTMLAttributes, type ReactNode } from "react";
import "../tokens.css";
import "../text-field/text-field.css";
import "./slider.css";
import { follow, placeOf } from "./follow.js";
import { words } from "./words.js";

export type SliderProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "value" | "defaultValue" | "min" | "max" | "step" | "required" | "prefix" | "children"> & {
  /** Visible label. What is being set, such as "Image quality". */
  label: string;
  /** Visually hides the label and the value. Screen readers still read them. */
  hideLabel?: boolean;
  min?: number;
  max?: number;
  /** The gap between values. */
  step?: number;
  /** Initial value (uncontrolled). Without it, the middle. */
  defaultValue?: number;
  /** Controlled value. Use with `onChange`. */
  value?: number;
  /** Called once on release, or after each key press. Use it for saving. onChange runs all the way along. */
  onChangeEnd?: (value: number) => void;
  /** Words before and after the number, such as "$", "%" or "px". Letters get a space beside the number. */
  prefix?: string;
  suffix?: string;
  /** Changes the number itself, such as 90 to "1 h 30 min". */
  format?: (value: number) => string;
  /** Visually hides the value. Screen readers still read it. */
  hideValue?: boolean;
  /** Shows a dot at each step. Use it for 12 values or fewer. */
  marks?: boolean;
  /** Text under the control. */
  description?: ReactNode;
  /** Match the fields around it. On touch screens both sizes become 44. */
  size?: "small" | "default";
};

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider({ label, hideLabel, min = 0, max = 100, step = 1, defaultValue, value, onChange, onChangeEnd, prefix, suffix, format, hideValue, marks, description, size = "default", id, className, style, ...rest }, outer) {
  const own = useId(), inputId = id ?? own, input = useRef<HTMLInputElement>(null), box = useRef<HTMLDivElement>(null);
  useImperativeHandle(outer, () => input.current!, []);
  const [start] = useState(() => value ?? defaultValue ?? min + Math.round((max - min) / 2 / step) * step);
  const [inner, setInner] = useState(start), now = value ?? inner, shown = words(now, { prefix, suffix, format, min, step });
  const [at] = useState(() => placeOf(start, min, max));   // only for the first drawing. After that the script moves it
  const drawn = useRef<ReturnType<typeof follow>>(null), latest = useRef(onChangeEnd); latest.current = onChangeEnd;
  useEffect(() => {
    const i = input.current!, f = i.form, ended = () => latest.current?.(i.valueAsNumber), reset = () => setTimeout(() => setInner(i.valueAsNumber));
    const live = drawn.current = follow(i, box.current!);
    i.addEventListener("change", ended); f?.addEventListener("reset", reset);
    return () => { live.stop(); i.removeEventListener("change", ended); f?.removeEventListener("reset", reset); };
  }, []);
  useEffect(() => drawn.current?.sync());   // your code may have changed the value, or refused a change

  return (
    <div className={className ? `crumb-field crumb-slider ${className}` : "crumb-field crumb-slider"} style={style} data-size={size}>
      <div className="crumb-field-label" data-hidden={hideLabel ? "" : undefined}><label htmlFor={inputId}>{label}</label>{!hideValue && <span className="crumb-slider-value" aria-hidden="true">{shown}</span>}</div>
      <div ref={box} className="crumb-slider-box" style={{ "--at": at } as CSSProperties}>
        <input
          {...rest}
          ref={input}
          id={inputId}
          type="range"
          className="crumb-slider-input"
          min={min} max={max} step={step}
          {...(value === undefined ? { defaultValue: start } : { value })}
          aria-valuetext={shown}
          aria-describedby={[rest["aria-describedby"], description && `${inputId}-description`].filter(Boolean).join(" ") || undefined}
          onChange={e => { setInner(e.target.valueAsNumber); onChange?.(e); }}
        />
        <span className="crumb-slider-track" aria-hidden="true">
          {marks && <span className="crumb-slider-marks">{Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, i) => <i key={i} />)}</span>}
          <span className="crumb-slider-handle" />
        </span>
      </div>
      {description && <div className="crumb-field-note" data-kind="description" id={`${inputId}-description`} data-show=""><span><span>{description}</span></span></div>}
    </div>
  );
});
