"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  login,
  register,
  requestPasswordReset,
  updatePassword,
  type FormState,
} from "@/app/actions/auth";
import { sendContactMessage } from "@/app/actions/contact";
import { Field, FormMessage, SubmitButton } from "@/components/ui/Form";
import { businessTypes } from "@/lib/site";

const empty: FormState = {};

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState(login, empty);
  return (
    <form action={action} className="space-y-5" noValidate>
      {notice && <p className="border border-gold-light bg-ivory px-4 py-3 text-sm">{notice}</p>}
      <FormMessage state={state} />
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Email" name="email" type="email" autoComplete="email" required state={state} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required state={state} />
      <SubmitButton className="w-full">Sign in</SubmitButton>
      <p className="flex justify-between text-sm text-stone">
        <Link href="/forgot-password" className="hover:text-gold">
          Forgot password?
        </Link>
        <Link href="/register" className="hover:text-gold">
          Register as a buyer
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(register, empty);
  if (state.success) return <FormMessage state={state} />;
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Company name" name="company_name" autoComplete="organization" required state={state} />
        <Field label="Contact person" name="contact_person" autoComplete="name" required state={state} />
        <Field label="Country" name="country" autoComplete="country-name" required state={state} />
        <div>
          <label htmlFor="business_type" className="label">
            Business type <span className="text-gold">*</span>
          </label>
          <select id="business_type" name="business_type" className="field" required defaultValue="">
            <option value="" disabled>
              Select…
            </option>
            {businessTypes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          {state.fieldErrors?.business_type && (
            <p className="mt-1.5 text-xs text-red-700">{state.fieldErrors.business_type}</p>
          )}
        </div>
        <Field label="Business email" name="email" type="email" autoComplete="email" required state={state} />
        <Field label="Phone / WhatsApp" name="phone" type="tel" autoComplete="tel" required state={state} />
        <Field
          label="Company website (optional)"
          name="website"
          type="url"
          placeholder="https://"
          state={state}
          className="sm:col-span-2"
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          state={state}
          className="sm:col-span-2"
        />
      </div>
      <SubmitButton className="w-full">Request wholesale access</SubmitButton>
      <p className="text-xs leading-relaxed text-stone">
        After you verify your email, our team reviews every application. Catalogue access is enabled once your
        account is approved.
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordReset, empty);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <Field label="Email" name="email" type="email" autoComplete="email" required state={state} />
      <SubmitButton className="w-full">Send reset link</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(updatePassword, empty);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <Field label="New password" name="password" type="password" autoComplete="new-password" minLength={8} required state={state} />
      <SubmitButton className="w-full">Update password</SubmitButton>
    </form>
  );
}

export function ContactForm() {
  const [state, action] = useActionState(sendContactMessage, empty);
  if (state.success) return <FormMessage state={state} />;
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" name="name" autoComplete="name" required state={state} />
        <Field label="Company" name="company" autoComplete="organization" state={state} />
        <Field label="Email" name="email" type="email" autoComplete="email" required state={state} />
        <Field label="Phone / WhatsApp" name="phone" type="tel" autoComplete="tel" state={state} />
        <Field label="Country" name="country" autoComplete="country-name" state={state} className="sm:col-span-2" />
      </div>
      {/* Honeypot field, hidden from people */}
      <div className="hidden" aria-hidden="true">
        <input name="website_url" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <label htmlFor="message" className="label">
          Message <span className="text-gold">*</span>
        </label>
        <textarea id="message" name="message" rows={6} className="field" required />
        {state.fieldErrors?.message && <p className="mt-1.5 text-xs text-red-700">{state.fieldErrors.message}</p>}
      </div>
      <SubmitButton>Send enquiry</SubmitButton>
    </form>
  );
}