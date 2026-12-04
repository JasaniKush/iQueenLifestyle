import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Section";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getCurrentProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const profile = await getCurrentProfile();
  if (!profile || profile.status !== "approved") {
    notFound();
  }

  // Fetch key metrics using admin client (bypasses RLS)
  const {
    count: totalProducts,
    count: pendingReviews,
    count: publishedProducts,
  } = await supabaseAdmin
    .from("products")
    .select("*, status", { count: "exact", head: true })
    .in("status", ["draft", "pending_review", "published", "archived"]);

  const {
    count: totalBuyers,
    count: pendingBuyerApprovals,
  } = await supabaseAdmin
    .from("profiles")
    .select("*, status", { count: "exact", head: true })
    .in("status", ["pending", "approved", "rejected", "suspended"]);

  const {
    count: newEnquiries,
  } = await supabaseAdmin
    .from("enquiries")
    .select("*, status", { count: "exact", head: true })
    .eq("status", "new");

  const {
    count: pendingReviewsCount,
  } = await supabaseAdmin
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending_review");

  return (
    <div className="min-h-screen bg-gray-50">
      <Container>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Total Products Card */}
          <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.1em] text-stone">Total Products</p>
                <p className="text-4xl font-medium text-charcoal">
                  {totalProducts ?? 0}
                </p>
              </div>
              <div className="p-3 bg-gold-light rounded-lg">
                <svg
                  className="w-6 h-6 text-gold"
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
              </div>
            </div>
          </div>

          {/* Published Products Card */}
          <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.1em] text-stone">Published Products</p>
                <p className="text-4xl font-medium text-charcoal">
                  {publishedProducts ?? 0}
                </p>
              </div>
              <div className="p-3 bg-gold-light rounded-lg">
                <svg
                  className="w-6 h-6 text-gold"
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
              </div>
            </div>
          </div>

          {/* Pending AI Reviews Card */}
          <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.1em] text-stone">Pending AI Reviews</p>
                <p className="text-4xl font-medium text-charcoal">
                  {pendingReviewsCount ?? 0}
                </p>
              </div>
              <div className="p-3 bg-gold-light rounded-lg">
                <svg
                  className="w-6 h-6 text-gold"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLineCap="round"
                    strokeLineJoin="round"
                    strokeWidth={2}
                    d="M10 14l2-2m0 0l2-2m-2 2l2 2m2-6l-2-2m2 2l2 2m7-3l-2-2m2 2l-2 2m7 3l-2 2m2-2l2-2m2 2l2 2m-3-3l-1 2m-1-2l1 2M17 15v5m-1-6v5m-1-6h3m-3-3h3m-3 6h3m3-6h3m6 6v-5m-2-6v5m2 6v-5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Total Buyers Card */}
          <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.1em] text-stone">Total Buyers</p>
                <p className="text-4xl font-medium text-charcoal">
                  {totalBuyers ?? 0}
                </p>
              </div>
              <div className="p-3 bg-gold-light rounded-lg">
                <svg
                  className="w-6 h-6 text-gold"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLineCap="round"
                    strokeLineJoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 014 4v3a4 4 0 01-4 4m0-11a4 4 0 01-4 4v3a4 4 0 014-4h3a4 4 0 014 4v3a4 4 0 01-4-4h-3a4 4 0 01-4-4v-3a4 4 0 014-4z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Pending Buyer Approvals Card */}
          <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.1em] text-stone">Pending Buyer Approvals</p>
                <p className="text-4xl font-medium text-charcoal">
                  {pendingBuyerApprovals ?? 0}
                </p>
              </div>
              <div className="p-3 bg-gold-light rounded-lg">
                <svg
                  className="w-6 h-6 text-gold"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLineCap="round"
                    strokeLineJoin="round"
                    strokeWidth={2}
                    d="M10 14l2-2m0 0l2-2m-2 2l2 2m2-6l-2-2m2 2l2 2m7-3l-2-2m2 2l-2 2m7 3l-2 2m2-2l2-2m2 2l2 2m-3-3l-1 2m-1-2l1 2M17 15v5m-1-6v5m-1-6h3m-3-3h3m-3 6h3m6 6v-5m-2-6v5m2 6v-5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* New Enquiries Card */}
          <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.1em] text-stone">New Enquiries</p>
                <p className="text-4xl font-medium text-charcoal">
                  {newEnquiries ?? 0}
                </p>
              </div>
              <div className="p-3 bg-gold-light rounded-lg">
                <svg
                  className="w-6 h-6 text-gold"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLineCap="round"
                    strokeLineJoin="round"
                    strokeWidth={2}
                    d="M8 12l4-2m-4 4l4 2m0 0l4-4m4 4l4 2m-4 4l4 2m-5-10v5m5-5H3m4.187 6.813l-.558-.297m-.772 1.6l-.134.25m.772-1.6l-.134-.25m.558.297l-.558-.297m1.232 0l-.558.297m.772-1.6l-.134-.25m1.232 0l-.558.297m.772-1.6l-.134-.25M10 7a3 3 0 100-6 3 3 0 000 6z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity Section */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-medium text-charcoal mb-4">Recent Activity</h2>
          <p className="text-stone text-sm">
            Activity logs are available in the Admin Dashboard → Enquiry Management section.
          </p>
        </div>
      </Container>
    </div>
  );
}