import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/site/AuthShell";
import { ButtonLink } from "@/components/ui/Button";
import { getCurrentProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Account status" };

const copy = {
  pending: {
    title: "Application under review",
    body: "Thank you for registering. Our team is reviewing your application. You will be able to view the full catalogue as soon as your account is approved.",
  },
  rejected: {
    title: "Application not approved",
    body: "We were unable to approve this application. If you believe this is a mistake, please contact us and we will be happy to help.",
  },
  suspended: {
    title: "Account suspended",
    body: "Access to this account is currently suspended. Please contact us for more information.",
  },
} as const;

export default async function PendingPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.status === "approved") redirect("/catalogue");

  const c = copy[profile.status];
  return (
    <AuthShell title={c.title} intro={`Signed in as ${profile.email}`}>
      <p className="leading-relaxed text-stone">{c.body}</p>
      <div className="mt-8">
        <ButtonLink href="/contact" variant="outline">
          Contact us
        </ButtonLink>
      </div>
    </AuthShell>
  );
}
