import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type ProfileStatus = "pending" | "approved" | "rejected" | "suspended";

export type Profile = {
  id: string;
  email: string;
  contact_person: string;
  role: "buyer" | "admin" | "super_admin";
  status: ProfileStatus;
};

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("id, email, contact_person, role, status")
    .eq("id", auth.user.id)
    .single();
  return (data as Profile) ?? null;
}

/** Server-side gate for the private catalogue. RLS enforces the same rule in the database. */
export async function requireApprovedBuyer(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.status !== "approved") redirect("/pending");
  return profile;
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await requireApprovedBuyer();
  if (profile.role !== "admin" && profile.role !== "super_admin") redirect("/catalogue");
  return profile;
}
