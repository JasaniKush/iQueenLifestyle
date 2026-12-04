import type { Metadata } from "next";
import { AuthShell } from "@/components/site/AuthShell";
import { LoginForm } from "@/components/site/AuthForms";

export const metadata: Metadata = { title: "Buyer login" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  const notice =
    sp.error === "verification"
      ? "That verification link is invalid or has expired. Please sign in or register again."
      : undefined;
  return (
    <AuthShell title="Buyer login" intro="Sign in to view the private wholesale catalogue.">
      <LoginForm next={next} notice={notice} />
    </AuthShell>
  );
}
