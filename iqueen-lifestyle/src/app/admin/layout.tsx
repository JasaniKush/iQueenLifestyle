import { notFound } from "next/navigation";
import { SidebarNav } from "@/components/admin/SidebarNav";
import { getCurrentProfile } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();

  // Redirect to /pending if the user's status is not approved
  if (!profile) {
    redirect("/login");
  }

  if (profile.status !== "approved") {
    if (profile.status === "pending") {
      redirect("/pending");
    }
    if (profile.status === "rejected") {
      redirect("/");
    }
    if (profile.status === "suspended") {
      redirect("/pending");
    }
    redirect("/pending");
  }

  return (
    <div className="min-h-screen flex">
      <SidebarNav />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="border-b border-line bg-white py-4">
          <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
            <h1 className="text-xl font-medium text-charcoal">iQueen Lifestyle Admin</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-stone">
                Signed in as {profile.email}
              </span>
              <button
                onClick={() => {
                  // Handle sign out - will be implemented with auth action
                  redirect("/");
                }}
                className="text-xs font-medium text-gold hover:text-gold-dark"
              >
                Sign out
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}