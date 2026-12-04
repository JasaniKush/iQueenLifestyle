import type { Metadata } from "next";
import { AuthShell } from "@/components/site/AuthShell";
import { RegisterForm } from "@/components/site/AuthForms";

export const metadata: Metadata = { title: "Wholesale buyer registration" };

export default function RegisterPage() {
  return (
    <AuthShell
      wide
      title="Wholesale buyer registration"
      intro="Register your business to request access to the complete iQueen Lifestyle catalogue. Every application is reviewed by our team."
    >
      <RegisterForm />
    </AuthShell>
  );
}
