"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { site } from "@/lib/site";

export type FormState = { error?: string; success?: string; fieldErrors?: Record<string, string> };

const registerSchema = z.object({
  company_name: z.string().trim().min(2, "Enter your company name").max(200),
  contact_person: z.string().trim().min(2, "Enter the contact person's name").max(200),
  country: z.string().trim().min(2, "Enter your country").max(100),
  business_type: z.string().trim().min(2, "Select a business type").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid business email"),
  phone: z.string().trim().min(6, "Enter a phone number").max(40),
  website: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === "" || /^https?:\/\/.+\..+/i.test(v), "Website must start with http:// or https://"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), error: "Please correct the highlighted fields." };

  const { email, password, ...meta } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: meta, // consumed by the handle_new_user() DB trigger; role/status are forced server-side
      emailRedirectTo: `${site.url}/auth/callback?next=/pending`,
    },
  });

  if (error) return { error: error.message };
  return {
    success:
      "Registration received. Please check your email and click the verification link. Your account will then be reviewed by our team before catalogue access is enabled.",
  };
}

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return {
      error: /confirm/i.test(error.message)
        ? "Please verify your email first — check your inbox for the verification link."
        : "Incorrect email or password.",
    };
  }

  const next = String(formData.get("next") ?? "");
  // Only allow same-site relative redirects.
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/catalogue");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.string().trim().toLowerCase().email().safeParse(formData.get("email"));
  if (!parsed.success) return { fieldErrors: { email: "Enter a valid email" } };

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${site.url}/auth/callback?next=/reset-password`,
  });
  // Same message whether or not the account exists, to avoid leaking registered emails.
  return { success: "If an account exists for that email, a password reset link has been sent." };
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.string().min(8, "Password must be at least 8 characters").max(72).safeParse(formData.get("password"));
  if (!parsed.success) return { fieldErrors: { password: parsed.error.issues[0].message } };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data });
  if (error) return { error: error.message };
  redirect("/catalogue");
}