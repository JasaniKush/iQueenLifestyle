import type { Metadata } from "next";
import { AuthShell } from "@/components/site/AuthShell";
import { ForgotPasswordForm } from "@/components/site/AuthForms";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Reset password" intro="Enter your email and we will send you a link to choose a new password.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
