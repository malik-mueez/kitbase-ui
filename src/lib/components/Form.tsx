import { createContext, useCallback, useContext, useId, useMemo, useRef, useState, type FormEvent, type MutableRefObject, type ReactNode } from "react";
import { cn } from "../utils/cn";

/* ─────────────────────────── Rules ─────────────────────────── */

export interface Rule {
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: RegExp;
  type?: "email" | "number" | "url";
  /** Return an error message, or nothing when valid */
  validator?: (value: unknown, values: Record<string, unknown>) => string | undefined | void;
  message?: string;
}

const isEmpty = (v: unknown) => v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

function check(rules: Rule[] | undefined, value: unknown, values: Record<string, unknown>, label: string): string | undefined {
  for (const r of rules ?? []) {
    if (r.required && isEmpty(value)) return r.message ?? `${label} is required`;
    if (isEmpty(value)) continue;
    const str = String(value);
    if (r.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) return r.message ?? "Enter a valid email address";
    if (r.type === "url" && !/^https?:\/\/\S+$/.test(str)) return r.message ?? "Enter a valid URL";
    if (r.type === "number" && Number.isNaN(Number(value))) return r.message ?? `${label} must be a number`;
    const size = typeof value === "number" ? value : str.length;
    if (r.min !== undefined && size < r.min) return r.message ?? (typeof value === "number" ? `${label} must be at least ${r.min}` : `${label} needs at least ${r.min} characters`);
    if (r.max !== undefined && size > r.max) return r.message ?? (typeof value === "number" ? `${label} must be at most ${r.max}` : `${label} can be at most ${r.max} characters`);
    if (r.pattern && !r.pattern.test(str)) return r.message ?? `${label} is not valid`;
    const custom = r.validator?.(value, values);
    if (custom) return custom;
  }
}

/* ─────────────────────────── useForm ─────────────────────────── */

export interface FormInstance<T extends Record<string, unknown> = Record<string, unknown>> {
  values: T;
  errors: Partial<Record<keyof T & string, string>>;
  getValue: (name: keyof T & string) => unknown;
  setValue: (name: keyof T & string, value: unknown) => void;
  setValues: (values: Partial<T>) => void;
  setError: (name: keyof T & string, error?: string) => void;
  /** Runs every registered rule; resolves to the values, or rejects with the errors */
  validate: () => Promise<T>;
  reset: () => void;
}

/** Holds the form state. Pass the result to <Form form={…}> to read or set values from outside. */
export function useForm<T extends Record<string, unknown> = Record<string, unknown>>(initialValues: Partial<T> = {}): FormInstance<T> & { _rules: MutableRefObject<Record<string, { rules?: Rule[]; label: string }>> } {
  const initial = useRef(initialValues);
  const [values, setAll] = useState<T>(initialValues as T);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const rules = useRef<Record<string, { rules?: Rule[]; label: string }>>({});
  const latest = useRef(values);
  latest.current = values;

  const setValue = useCallback((name: string, value: unknown) => {
    setAll((p) => ({ ...p, [name]: value }));
    const r = rules.current[name];
    setErrors((e) => (e[name] ? { ...e, [name]: check(r?.rules, value, { ...latest.current, [name]: value }, r?.label ?? name) } : e));
  }, []);
  const validate = useCallback(() => {
    const next: Record<string, string> = {};
    for (const [name, r] of Object.entries(rules.current)) {
      const err = check(r.rules, latest.current[name], latest.current, r.label);
      if (err) next[name] = err;
    }
    setErrors(next);
    return Object.keys(next).length ? Promise.reject(next) : Promise.resolve(latest.current);
  }, []);

  return useMemo(() => ({
    values, errors: errors as FormInstance<T>["errors"], _rules: rules,
    getValue: (n: string) => latest.current[n],
    setValue,
    setValues: (v: Partial<T>) => setAll((p) => ({ ...p, ...v })),
    setError: (n: string, err?: string) => setErrors((e) => ({ ...e, [n]: err })),
    validate,
    reset: () => { setAll(initial.current as T); setErrors({}); },
  }), [values, errors, setValue, validate]);
}

/* ─────────────────────────── Form ─────────────────────────── */

type AnyForm = ReturnType<typeof useForm>;
const FormCtx = createContext<{ form: AnyForm; layout: "vertical" | "horizontal"; disabled?: boolean } | null>(null);

export interface FormProps<T extends Record<string, unknown>> {
  form?: FormInstance<T>;
  initialValues?: Partial<T>;
  /** Called with the values after every rule passes */
  onFinish?: (values: T) => void | Promise<void>;
  onFinishFailed?: (errors: Record<string, string>) => void;
  layout?: "vertical" | "horizontal";
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function Form<T extends Record<string, unknown>>({ form: external, initialValues, onFinish, onFinishFailed, layout = "vertical", disabled, className, children }: FormProps<T>) {
  const own = useForm<T>(initialValues);
  const form = (external ?? own) as unknown as AnyForm;
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const values = await form.validate();
      setBusy(true);
      await onFinish?.(values as T);
    } catch (errs) {
      if (errs && typeof errs === "object" && !(errs instanceof Error)) onFinishFailed?.(errs as Record<string, string>);
      else throw errs;
    } finally {
      setBusy(false);
    }
  };
  return (
    <FormCtx.Provider value={{ form, layout, disabled: disabled || busy }}>
      <form noValidate onSubmit={submit} className={cn("space-y-4", className)}>{children}</form>
    </FormCtx.Provider>
  );
}

/* ─────────────────────────── Form.Item ─────────────────────────── */

export interface FieldControl {
  id: string;
  value: unknown;
  onChange: (value: unknown) => void;
  invalid: boolean;
  disabled?: boolean;
}

export interface FormItemProps {
  /** Key in the form values. Leave out for a purely visual row (e.g. the submit buttons). */
  name?: string;
  label?: ReactNode;
  rules?: Rule[];
  /** Shown under the field when there is no error */
  help?: ReactNode;
  /** Text after the label, e.g. "(optional)" */
  extra?: ReactNode;
  /**
   * Render the control. Wire `value` and `onChange` to any input:
   * `{(f) => <Input id={f.id} value={f.value} onChange={(e) => f.onChange(e.target.value)} />}`
   */
  children: ReactNode | ((field: FieldControl) => ReactNode);
  className?: string;
}

export function FormItem({ name, label, rules, help, extra, children, className }: FormItemProps) {
  const ctx = useContext(FormCtx);
  const id = useId();
  const required = rules?.some((r) => r.required);
  const labelText = typeof label === "string" ? label : name ?? "This field";
  if (ctx && name) ctx.form._rules.current[name] = { rules, label: labelText };
  const error = ctx && name ? (ctx.form.errors as Record<string, string | undefined>)[name] : undefined;
  const field: FieldControl = {
    id,
    value: ctx && name ? ctx.form.values[name] ?? "" : undefined,
    onChange: (v) => { if (ctx && name) ctx.form.setValue(name, v); },
    invalid: Boolean(error),
    disabled: ctx?.disabled,
  };
  const horizontal = ctx?.layout === "horizontal";
  return (
    <div className={cn(horizontal ? "grid gap-1.5 sm:grid-cols-[10rem_1fr] sm:items-start sm:gap-4" : "space-y-1.5", className)}>
      {label ? (
        <label htmlFor={id} className={cn("block text-sm font-medium text-zinc-800 dark:text-zinc-200", horizontal && "sm:pt-2.5")}>
          {label}
          {required && <span className="ml-0.5 text-red-500" aria-hidden="true">*</span>}
          {extra && <span className="ml-1 font-normal text-zinc-400">{extra}</span>}
        </label>
      ) : horizontal ? <span /> : null}
      <div className={cn("space-y-1.5", error && "[&_input]:border-red-500 [&_select]:border-red-500 [&_textarea]:border-red-500 [&_button[aria-haspopup]]:border-red-500")}>
        {typeof children === "function" ? children(field) : children}
        {error ? <p role="alert" className="text-xs text-red-600 motion-safe:animate-[ui-fade-in_.15s] dark:text-red-400">{error}</p> : help ? <p className="text-xs text-zinc-500">{help}</p> : null}
      </div>
    </div>
  );
}

/** Read the surrounding form, e.g. to disable the submit button while it sends. */
export function useFormContext() {
  const ctx = useContext(FormCtx);
  if (!ctx) throw new Error("useFormContext must be used inside <Form>");
  return ctx;
}

Form.Item = FormItem;
