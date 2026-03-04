import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CreditCard, DollarSign, Clock, CheckCircle, ExternalLink } from "lucide-react";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

const escrowBadge: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-muted text-muted-foreground" },
  funded: { label: "Funded", className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" },
  held: { label: "Held", className: "bg-primary/10 text-primary" },
  released: { label: "Released", className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" },
  refunded: { label: "Refunded", className: "bg-muted text-muted-foreground" },
  disputed: { label: "Disputed", className: "bg-destructive/10 text-destructive" },
};

const BrandPayments = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: brand } = useQuery({
    queryKey: ["brand-profile", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      const { data } = await supabase
        .from("brand_profiles")
        .select("id")
        .eq("user_id", profile.id)
        .maybeSingle();
      return data;
    },
    enabled: !!profile?.id,
  });

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ["brand-payments", brand?.id],
    queryFn: async () => {
      if (!brand?.id) return [];
      const { data, error } = await supabase
        .from("payments")
        .select("*, campaigns(title), creator_profiles:creator_id(user_id, niche)")
        .eq("brand_id", brand.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!brand?.id,
  });

  // Fetch creator names separately
  const creatorUserIds = payments
    .map((p: any) => (p.creator_profiles as any)?.user_id)
    .filter(Boolean);

  const { data: creatorNames = {} } = useQuery({
    queryKey: ["creator-names", creatorUserIds],
    queryFn: async () => {
      if (creatorUserIds.length === 0) return {};
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", creatorUserIds);
      const map: Record<string, string> = {};
      data?.forEach((p) => { map[p.id] = p.full_name || "Creator"; });
      return map;
    },
    enabled: creatorUserIds.length > 0,
  });

  // Real-time subscription
  useEffect(() => {
    if (!brand?.id) return;
    const channel = supabase
      .channel("brand-payments-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "payments", filter: `brand_id=eq.${brand.id}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ["brand-payments", brand.id] });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [brand?.id, queryClient]);

  const handleFundEscrow = async (payment: any) => {
    if (payment.xendit_invoice_id && payment.escrow_status === "pending") {
      // Create a new checkout since the old one may have expired
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const res = await supabase.functions.invoke("create-invoice", {
          body: {
            campaign_id: payment.campaign_id,
            creator_id: payment.creator_id,
            amount: Number(payment.creator_payout),
          },
        });
        if (res.error) throw new Error(res.error.message || "Failed to create checkout");
        if (res.data?.checkout_url) {
          window.open(res.data.checkout_url, "_blank");
        }
      } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    }
  };

  const totalSpent = payments
    .filter((p) => p.escrow_status === "released")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const escrowHeld = payments
    .filter((p) => ["funded", "held"].includes(p.escrow_status))
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const pendingCount = payments.filter((p) => p.escrow_status === "pending").length;

  const stats = [
    { label: "Total Spent", value: `$${(totalSpent / 100).toFixed(2)}`, icon: DollarSign },
    { label: "In Escrow", value: `$${(escrowHeld / 100).toFixed(2)}`, icon: Clock },
    { label: "Payments Released", value: payments.filter((p) => p.escrow_status === "released").length, icon: CheckCircle },
    { label: "Pending Funding", value: pendingCount, icon: CreditCard },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Payments</h1>
          <p className="text-muted-foreground">Manage escrow payments and track spending</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-primary/10 p-2.5">
                    <stat.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xl font-extrabold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
              </div>
            ) : payments.length === 0 ? (
              <div className="text-center py-12">
                <CreditCard className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
                <p className="text-muted-foreground">No payments yet. Accept a creator application to get started.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Creator</TableHead>
                      <TableHead>Campaign</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Platform Fee</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => {
                      const creatorUserId = (payment.creator_profiles as any)?.user_id;
                      const creatorName = creatorUserId
                        ? creatorNames[creatorUserId] || "Creator"
                        : "Creator";
                      const badge = escrowBadge[payment.escrow_status] || escrowBadge.pending;

                      return (
                        <TableRow key={payment.id}>
                          <TableCell className="font-medium">{creatorName}</TableCell>
                          <TableCell>{(payment.campaigns as any)?.title || "—"}</TableCell>
                          <TableCell className="text-right font-semibold">
                            ${(Number(payment.amount) / 100).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            ${(Number(payment.platform_fee) / 100).toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Badge className={badge.className}>{badge.label}</Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {new Date(payment.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            {payment.escrow_status === "pending" && (
                              <Button
                                size="sm"
                                onClick={() => handleFundEscrow(payment)}
                                className="gap-1.5"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                Fund Escrow
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default BrandPayments;
