"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "./auth";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(200),
  company: z.string().trim().max(200).optional(),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone: z.string().trim().max(40).optional(),
  country: z.string().trim().max(100).optional(),
  message: z.string().trim().min(10, "Please write a few words about your enquiry").max(5000),
  // Honeypot: real users leave this empty.
  website_url: z.string().max(0).optional(),
});

export async function sendContactMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    for (const i of parsed.error.issues) fe[String(i.path[0])] ??= i.message;
    return { fieldErrors: fe, error: "Please correct the highlighted fields." };
  }

  const { website_url: _hp, ...row } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert(row);
  if (error) return { error: "We couldn't send your message right now. Please try again shortly." };
  return { success: "Thank you. Your message has been received and our team will get back to you." };
}
