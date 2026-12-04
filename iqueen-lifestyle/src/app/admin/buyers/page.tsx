import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getCurrentProfile } from "@/lib/auth";
import { Table, TableHeader, TableRow, TableCell } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { useState } from "react";

export const dynamic = "force-dynamic";

export default async function BuyerManagementPage() {
  const profile = await getCurrentProfile();
  if (!profile || profile.status !== "approved") {
    notFound();
  }

  const [buyers, setBuyers] = useState<Array<{
    id: string;
    email: string;
    company_name: string | null;
    contact_person: string;
    role: string;
    status: string;
    created_at: string;
  }>>([]);

  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  // Fetch all buyers using admin client
  const fetchBuyers = async () => {
    try {
      const { data, error } = await supabaseAdmin
        .from("profiles")
        .select(`
          id,
          email,
          contact_person,
          role,
          status,
          created_at,
          companies (name)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const buyersData = (data || []).map((p: any) => ({
        id: p.id,
        email: p.email,
        company_name: p.companies?.[0]?.name || null,
        contact_person: p.contact_person || "",
        role: p.role || "buyer",
        status: p.status || "pending",
        created_at: p.created_at || "",
      }));

      setBuyers(buyersData);
    } catch (error) {
      console.error("Error fetching buyers:", error);
    }
  };

  // Apply filter
  const filteredBuyers = filterStatus
    ? buyers.filter((b) => b.status === filterStatus)
    : buyers;

  const handleApprove = async (buyerId: string) => {
    try {
      const { error } = await supabaseAdmin
        .from("profiles")
        .update({ status: "approved", approved_at: new Date().toISOString(), approved_by: profile.id })
        .eq("id", buyerId);

      if (error) throw error;
      await fetchBuyers();
    } catch (error) {
      console.error("Error approving buyer:", error);
    }
  };

  const handleReject = async (buyerId: string) => {
    try {
      const { error } = await supabaseAdmin
        .from("profiles")
        .update({ status: "rejected" })
        .eq("id", buyerId);

      if (error) throw error;
      await fetchBuyers();
    } catch (error) {
      console.error("Error rejecting buyer:", error);
    }
  };

  const handleSuspend = async (buyerId: string) => {
    try {
      const { error } = await supabaseAdmin
        .from("profiles")
        .update({ status: "suspended" })
        .eq("id", buyerId);

      if (error) throw error;
      await fetchBuyers();
    } catch (error) {
      console.error("Error suspending buyer:", error);
    }
  };

  // Initial fetch
  fetchBuyers();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8">
        {/* Header with filter */}
        <div className="bg-white rounded-xl p-6 mb-6 shadow-sm">
          <h1 className="text-2xl font-medium text-charcoal mb-4">
            Buyer Management
          </h1>

          {/* Filter controls */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <div>
              <select
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full rounded-border border-line px-4 py-3 text-sm text-charcoal placeholder:text-stone"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>

            <div>
              {/* Status badge count display */}
              <p className="text-sm text-stone">
                {buyers.length} total buyers
              </p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl overflow-x-auto shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableCell>Email</TableCell>
                <TableCell>Company</TableCell>
                <TableCell>Contact Person</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Registered</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHeader>

            {filteredBuyers.map((buyer) => (
              <TableRow key={buyer.id}>
                <TableCell className="font-medium">
                  {buyer.email}
                </TableCell>
                <TableCell>{buyer.company_name || "-"}</TableCell>
                <TableCell>{buyer.contact_person}</TableCell>
                <TableCell>
                  <span className="text-xs font-medium">
                    {buyer.role}
                  </span>
                </TableCell>
                <TableCell>
                  <span className={`px-2 py-1 text-xs rounded ${buyer.status === 'pending' ? 'bg-gold text-charcoal' : buyer.status === 'approved' ? 'bg-green-100 text-green-800' : buyer.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'}`}>
                    {buyer.status}
                  </span>
                </TableCell>
                <TableCell>{buyer.created_at?.slice(0, 10) || "-"}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    {buyer.status === "pending" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleApprove(buyer.id)}
                        className="text-sm"
                      >
                        Approve
                      </Button>
                    )}
                    {buyer.status === "approved" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReject(buyer.id)}
                        className="text-sm"
                      >
                        Reject
                      </Button>
                    )}
                    {buyer.status === "approved" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSuspend(buyer.id)}
                        className="text-sm"
                      >
                        Suspend
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </div>
      </div>
    </div>
  );
}