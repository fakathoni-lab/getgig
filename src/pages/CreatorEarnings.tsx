import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, Clock, CheckCircle } from "lucide-react";

const escrowColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  funded: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  held: "bg-primary/10 text-primary",
  released: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  refunded: "bg-muted text-muted-foreground",
  disputed: "bg-destructive/10 text-destructive",
};

const fmt = (cents: number) => `$${(cents / 100).toFixed(2)}`;

const CreatorEarnings = () => {
  const { profile } = useAuth();

  const { data: creator } = useQuery({
    queryKey: ["creator-profile", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      const { data } = await supabase
        .from("creator_profiles")
        .select("id")
        .eq("user_id", profile.id)
        .maybeSingle();
      return data;
    },
    enabled: !!profile?.id,
  });

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ["creator-payments", creator?.id],
    queryFn: async () => {
      if (!creator?.id) return [];
      const { data, error } = await supabase
        .from("payments")
        .select("*, campaigns(title)")
        .eq("creator_id", creator.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!creator?.id,
  });

  const totalEarned = payments
    .filter((p) => p.escrow_status === "released")
    .reduce((sum, p) => sum + Number(p.creator_payout), 0);

  const pendingAmount = payments
    .filter((p) => ["funded", "held"].includes(p.escrow_status))
    .reduce((sum, p) => sum + Number(p.creator_payout), 0);

  const completedPayments = payments.filter((p) => p.escrow_status === "released").length;

  const stats = [
    { label: "Total Earned", value: fmt(totalEarned), icon: DollarSign },
    { label: "Pending Payout", value: fmt(pendingAmount), icon: Clock },
    { label: "Completed Payments", value: completedPayments, icon: CheckCircle },
    { label: "Total Gigs Paid", value: payments.length, icon: TrendingUp },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Earnings</h1>
          <p className="text-muted-foreground">Track your payments and payouts</p>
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
              <p className="text-center text-muted-foreground py-8">No payments yet. Complete gigs to start earning!</p>
            ) : (
              <div className="space-y-3">
                {payments.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-3 rounded-xl border border-border">
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate">
                        {(payment.campaigns as any)?.title || "Campaign"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(payment.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-semibold text-foreground">
                        {fmt(Number(payment.creator_payout))}
                      </span>
                      <Badge className={escrowColors[payment.escrow_status] || ""}>
                        {payment.escrow_status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default CreatorEarnings;
