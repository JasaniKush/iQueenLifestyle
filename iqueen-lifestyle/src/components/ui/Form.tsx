"use client";

import { useFormStatus } from "react-dom";
import type { ComponentProps } from "react";
import type { FormState } from "@/app/actions/auth";
import { Button } from "./Button";

export function SubmitButton({ children, ...props }: ComponentProps<typeof Button>) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} {...props}>
      {pending ? "Please wait…" : children}
    </Button>
  );
}

export function Field({
  label,
  name,
  state,
  className = "",
  ...props
}: { label: string; name: string; state: FormState } & ComponentProps<"input">) {
  const err = state.fieldErrors?.[name];
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label}
        {props.required && <span className="text-gold"> *</span>}
      </label>
      <input
        id={name}
        name={name}
        className="field"
        aria-invalid={!!err}
        aria-describedby={err ? `${name}-err` : undefined}
        {...props}
      />
      {err && (
        <p id={`${name}-err`} className="mt-1.5 text-xs text-red-700">
          {err}
        </p>
      )}
    </div>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (state.error)
    return (
      <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
        {state.error}
      </p>
    );
  if (state.success)
    return (
      <p role="status" className="border border-gold-light bg-ivory px-4 py-3 text-sm text-charcoal">
        {state.success}
      </p>
    );
  return null;
}
