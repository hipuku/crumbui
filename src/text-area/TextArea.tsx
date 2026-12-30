"use client";
import { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type TextareaHTMLAttributes } from "react";
import "../tokens.css";
import "../text-field/text-field.css";
import "./text-area.css";

const WORDS = { optional: "Optional", left: (n: number) => `${n} left`, over: (n: number) => `${n} over`, tooLong: (characterLimit: number) => `Keep it to ${characterLimit} characters` };
const size = (v: string) => [...v].length;

export type TextAreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "children" | "cols" | "wrap"> & {
  /** Visible label. The name of the field, such as "Your feedback". */
  label: string;
  /** Visually hides the label and the count. Screen readers still read them. */
  hideLabel?: boolean;
  /** Information needed before typing. */
  description?: ReactNode;
  /** Shows "Optional" beside the label. */
  optional?: boolean;
  /** Match the fields around it. */
  size?: "small" | "default";
  /** Minimum number of lines. */
  rows?: number;
  /** Maximum number of lines before it scrolls. */
  maxRows?: number;
  /** The most characters allowed. Typing isn't blocked: a count shows near the end, and an error if it's too long. */
  characterLimit?: number;
  /** Returns an error message, or nothing if the entry is valid. The error shows on leaving the field and clears once it's fixed. */
  validate?: (value: string) => string | undefined | null | false;
  /** Error message. Shows until the prop is cleared, and doesn't stop the form. */
  error?: string;
  /** The built-in text, for other languages. */
  labels?: Partial<typeof WORDS>;
};

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea({ label, hideLabel, description, optional, size: fit = "default", rows = 3, maxRows = 10, characterLimit, validate, error, labels, id, placeholder, className, style, onChange, onBlur, onFocus, onInvalid, ...rest }, outer) {
  const own = useId(), inputId = id ?? own, say = { ...WORDS, ...labels };
  const input = useRef<HTMLTextAreaElement>(null), box = useRef<HTMLDivElement>(null), height = useRef(0), wasEmpty = useRef(false);
  useImperativeHandle(outer, () => input.current!, []);
  const [found, setFound] = useState(""), [length, setLength] = useState(size(String(rest.value ?? rest.defaultValue ?? ""))), [spoken, setSpoken] = useState("");
  const now = error || found, left = characterLimit ? characterLimit - length : 0, near = !!characterLimit && left <= characterLimit / 5, count = left < 0 ? say.over(-left) : say.left(left);
  // The text stays until the transition ends
  const [last, setLast] = useState(now); if (now && now !== last) setLast(now);

  // Your own check first, then the browser's, which is already translated
  const wrong = () => { const i = input.current!; i.setCustomValidity((characterLimit && size(i.value) > characterLimit && say.tooLong(characterLimit)) || (i.value && validate?.(i.value)) || ""); return i.validationMessage; };
  const check = useRef(wrong); check.current = wrong;
  // Your code may have changed the entry, or what counts as valid. `error` only shows
  useEffect(() => { const w = wrong(); if (found && !w) setFound(""); });

  // The text area takes its new height at once. The box around it moves there
  const grow = () => {
    const b = box.current!, i = input.current!, from = b.style.height ? b.offsetHeight : height.current; b.style.height = "";
    if (!CSS.supports("field-sizing", "content")) { i.style.height = "auto"; i.style.height = `${i.scrollHeight}px`; }
    height.current = b.offsetHeight; if (!from || from === height.current) return;
    b.style.height = `${from}px`; b.offsetWidth; b.style.height = `${height.current}px`;
    if (!b.getAnimations().some(a => (a as CSSTransition).transitionProperty === "height")) b.style.height = "";
  };
  const refresh = () => { grow(); setLength(size(input.current!.value)); };
  useLayoutEffect(refresh, [rest.value, rows, maxRows]);
  useEffect(() => {
    const form = input.current!.form, reset = () => setTimeout(() => { if (input.current) { setFound(""); check.current(); refresh(); } });
    form?.addEventListener("reset", reset);
    let w = 0; const seen = CSS.supports("field-sizing", "content") ? null : new ResizeObserver(([e]) => { if (e.contentRect.width !== w) { w = e.contentRect.width; grow(); } }); seen?.observe(box.current!.parentElement!);
    return () => { form?.removeEventListener("reset", reset); seen?.disconnect(); };
  }, []);
  // Screen readers hear the count once typing pauses
  const typed = useRef(false);
  useEffect(() => { if (!typed.current) return; const t = setTimeout(() => setSpoken(near ? count : ""), 1000); return () => clearTimeout(t); }, [length]);

  return (
    <div className={className ? `crumb-field crumb-text-area ${className}` : "crumb-field crumb-text-area"} style={{ "--rows": rows, "--max": maxRows, ...style } as CSSProperties} data-size={fit} data-error={now ? "" : undefined}>
      <label className="crumb-field-label" htmlFor={inputId} data-hidden={hideLabel ? "" : undefined}>{label}{optional && <span className="crumb-field-optional">{say.optional}</span>}{characterLimit && <span className="crumb-text-area-count" aria-hidden="true" data-show={near ? "" : undefined} data-over={left < 0 ? "" : undefined}>{count}</span>}</label>
      <div className="crumb-field-box" ref={box} onTransitionEnd={e => { if (e.target === box.current && e.propertyName === "height") box.current!.style.height = ""; }}>
        <textarea
          {...rest}
          ref={input}
          id={inputId}
          className="crumb-field-input"
          rows={rows}
          placeholder={placeholder ?? " "}
          aria-invalid={now ? true : rest["aria-invalid"]}
          aria-describedby={[rest["aria-describedby"], now ? `${inputId}-error` : description && `${inputId}-description`].filter(Boolean).join(" ") || undefined}
          onFocus={e => { if (!box.current!.style.height) height.current = box.current!.offsetHeight; onFocus?.(e); }}
          onChange={e => { typed.current = true; const w = wrong(); if (found && (e.target.value || !w)) setFound(wasEmpty.current ? "" : w); wasEmpty.current = false; refresh(); onChange?.(e); }}
          onBlur={e => { onBlur?.(e); if (e.target.value) setFound(wrong()); }}
          // The form was sent: show our error instead of the browser's, and focus the first one
          onInvalid={e => { onInvalid?.(e); e.preventDefault(); const i = e.currentTarget; wasEmpty.current = !i.value; if (!error) setFound(i.validationMessage); if (i.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === i) i.focus(); }}
        />
      </div>
      {description && <div className="crumb-field-note" data-kind="description" id={`${inputId}-description`} data-show={now ? undefined : ""}><span><span>{description}</span></span></div>}
      <div className="crumb-field-note" data-kind="error" id={`${inputId}-error`} aria-live="polite" data-show={now ? "" : undefined} onTransitionEnd={() => { if (!now) setLast(""); }}>
        {last && <span><span>{last}</span></span>}
      </div>
      {characterLimit && <span className="crumb-text-area-say" role="status">{spoken}</span>}
    </div>
  );
});
