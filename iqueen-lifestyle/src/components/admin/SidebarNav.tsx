import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth";
import { redirect } from "next/navigation";
import { useEffect, useState } from "react";

export function SidebarNav() {
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    getCurrentProfile().then((p: any) => setProfile(p)).catch(() => setProfile(null));
  }, []);

  // After profile loads, redirect if not approved
  useEffect(() => {
    if (!profile || profile.status !== "approved") {
      redirect("/pending");
    }
  }, [profile]);

  return (
    <nav className="fixed left-0 top-0 h-full w-64 bg-white border-r-line shadow-lg flex-shrink-0">
      <div className="h-20 border-b border-line px-3 py-4">
        <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-gold">iQueen Admin</h2>
      </div>

      <ul className="flex-1 flex flex-col space-y-1 px-3 py-2">
        <li>
          <Link
            href="/admin"
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${window?.location?.pathname === '/admin' ? 'bg-gold text-charcoal' : 'text-charcoal hover:text-gold-dark'}`}
          >
            <svg
              className="w-4 h-4 text-gold"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLineCap="round"
                strokeLineJoin="round"
                strokeWidth={2}
                d="M3 8l7 8 7-8M7 16l5 5 5-5M3 16l7 8 7-8"
              />
            </svg>
            Dashboard
          </Link>
        </li>
        <li>
          <Link
            href="/admin/ai-catalogue-upload"
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${window?.location?.pathname?.startsWith('/admin/ai-catalogue-upload') ? 'bg-gold text-charcoal' : 'text-charcoal hover:text-gold-dark'}`}
          >
            <svg
              className="w-4 h-4 text-gold"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLineCap="round"
                strokeLineJoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7l7 9l-9 2h-1zM10 14l2-2 2 2m-4 5l2 2 2-2m0 0l2 2 2-2m-6 7l-2-2h12l-2-2m0 0l-2 2h-12l2 2m14-6a4 4 0 01-4 4H6.2a4 4 0 01-4-4V10a4 4 0 014-4z"
              />
            </svg>
            AI Catalogue Upload
          </Link>
        </li>
        <li>
          <Link
            href="/admin/processing-jobs"
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${window?.location?.pathname?.startsWith('/admin/processing-jobs') ? 'bg-gold text-charcoal' : 'text-charcoal hover:text-gold-dark'}`}
          >
            <svg
              className="w-4 h-4 text-gold"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLineCap="round"
                strokeLineJoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2V5a2 2 0 00-2-2H6a2 2 0 00-2 2v8m6-8v9m-6 4h12a2 2 0 012 2v-6a2 2 0 01-2-2H6a2 2 0 01-2 2v6z"
              />
            </svg>
            Processing Jobs
          </Link>
        </li>
        <li>
          <Link
            href="/admin/products"
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${window?.location?.pathname?.startsWith('/admin/products') ? 'bg-gold text-charcoal' : 'text-charcoal hover:text-gold-dark'}`}
          >
            <svg
              className="w-4 h-4 text-gold"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLineCap="round"
                strokeLineJoin="round"
                strokeWidth={2}
                d="M12 6v6l4 2m-4-2v-6l-4 2M8 6V5a2 2 0 012-2h4a2 2 0 012 2v1m-5.5.4a1 1 0 011.4 0h3.1M5.5 10a1 1 0 011.4 0H15m-3.5 4.42A8.956 8.956 0 005 14.5c0 2.27 1.67 3.865 4 4.577m5.725-5.225A11.007 11.007 0 0121 8.5c0-2.228-1.772-4-4-4z"
              />
            </svg>
            Products
          </Link>
        </li>
        <li>
          <Link
            href="/admin/collections"
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${window?.location?.pathname?.startsWith('/admin/collections') ? 'bg-gold text-charcoal' : 'text-charcoal hover:text-gold-dark'}`}
          >
            <svg
              className="w-4 h-4 text-gold"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLineCap="round"
                strokeLineJoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7l7 9l-9 2h-1zM10 14l2-2 2 2m-4 5l2 2 2-2m0 0l2 2 2-2m-6 7l-2-2h12l-2-2m0 0l-2 2h-12l2 2m14-6a4 4 0 01-4 4H6.2a4 4 0 01-4-4V10a4 4 0 014-4z"
              />
            </svg>
            Collections
          </Link>
        </li>
        <li>
          <Link
            href="/admin/buyers"
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${window?.location?.pathname?.startsWith('/admin/buyers') ? 'bg-gold text-charcoal' : 'text-charcoal hover:text-gold-dark'}`}
          >
            <svg
              className="w-4 h-4 text-gold"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLineCap="round"
                strokeLineJoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H11a2 2 0 00-2 2v6a2 2 0 002 2zm0 0V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14m2-4h-2m-4 0H9"
              />
            </svg>
            Buyer Management
          </Link>
        </li>
        <li>
          <Link
            href="/admin/enquiries"
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${window?.location?.pathname?.startsWith('/admin/enquiries') ? 'bg-gold text-charcoal' : 'text-charcoal hover:text-gold-dark'}`}
          >
            <svg
              className="w-4 h-4 text-gold"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLineCap="round"
                strokeLineJoin="round"
                strokeWidth={2}
                d="M3 3h2l.4 2M7 13h10a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v8m2-6h10a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"
              />
            </svg>
            Enquiry Management
          </Link>
        </li>
        <li>
          <Link
            href="/admin/pdf-generator"
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${window?.location?.pathname?.startsWith('/admin/pdf-generator') ? 'bg-gold text-charcoal' : 'text-charcoal hover:text-gold-dark'}`}
          >
            <svg
              className="w-4 h-4 text-gold"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLineCap="round"
                strokeLineJoin="round"
                strokeWidth={2}
                d="M11 3.055A9.001 9.001 0 1020.995 13H12V6h-1zM2 12a10 10 0 1119.546 2.917m.084-.699-.181-.055A7.029 7.029 0 119 11.05v.05z"
              />
            </svg>
            PDF Generator
          </Link>
        </li>
        <li>
          <Link
            href="/admin/settings"
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${window?.location?.pathname?.startsWith('/admin/settings') ? 'bg-gold text-charcoal' : 'text-charcoal hover:text-gold-dark'}`}
          >
            <svg
              className="w-4 h-4 text-gold"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLineCap="round"
                strokeLineJoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H11a2 2 0 00-2 2v6a2 2 0 002 2zm0 0V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14m2-4h-2m-4 0H9"
              />
            </svg>
            Settings
          </Link>
        </li>
      </ul>
    </nav>
  );
}