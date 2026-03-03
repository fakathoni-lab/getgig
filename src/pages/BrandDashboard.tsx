import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Briefcase, Users, Clock, DollarSign, ArrowRight } from "lucide-react";
import { Link, Navigate } from "react-router-dom";

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  active: "bg-primary/10 text-primary",
  open: "bg-primary/10 text-primary",
  in_progress: "bg-accent text-accent-foreground",
  paused: "bg-accent text-accent-foreground",
  completed: "bg-secondary text-secondary-foreground",
  cancelled: "bg-destructive/10 text-destructive",
};

const BrandDashboard = () => {
  const { profile } = useAuth();

  if (profile && !profile.onboarding_completed) {
    return <Navigate to="/onboarding/brand" replace />;
  }

  const { data: brandProfile } = useQuery({
    queryKey: ["brand-profile", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      const { data } = await supabase
        .from("brand_profiles")
        .select("*")
        .eq("user_id", profile.id)
        .maybeSingle();
      return data;
    },
    enabled: !!profile?.id,
  });

  const { data: campaigns = [], isLoading } = useQuery({
    queryKey: ["brand-campaigns", brandProfile?.id],
    queryFn: async () => {
      if (!brandProfile?.id) return [];
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("brand_id", brandProfile.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!brandProfile?.id,
  });

  // Get application counts & accepted counts per campaign
  const campaignIds = campaigns.map((c) => c.id);

  const { data: appData = [] } = useQuery({
    queryKey: ["brand-app-data", campaignIds],
    queryFn: async () => {
      if (campaignIds.length === 0) return [];
      const { data, error } = await supabase
        .from("campaign_applications")
        .select("campaign_id, status")
        .in("campaign_id", campaignIds);
      if (error) throw error;
      return data || [];
    },
    enabled: campaignIds.length > 0,
  });

  // Get total spent from payments
  const { data: payments = [] } = useQuery({
    queryKey: ["brand-payments-total", brandProfile?.id],
    queryFn: async () => {
      if (!brandProfile?.id) return [];
      const { data, error } = await supabase
        .from("payments")
        .select("amount, escrow_status")
        .eq("brand_id", brandProfile.id);
      if (error) throw error;
      return data || [];
    },
    enabled: !!brandProfile?.id,
  });

  // Compute stats
  const appCountMap: Record<string, number> = {};
  const acceptedCountMap: Record<string, number> = {};
  let totalPendingApprovals = 0;
  let totalCreatorsHired = 0;

  appData.forEach((app) => {
    appCountMap[app.campaign_id] = (appCountMap[app.campaign_id] || 0) + 1;
    if (app.status === "accepted") {
      acceptedCountMap[app.campaign_id] = (acceptedCountMap[app.campaign_id] || 0) + 1;
      totalCreatorsHired++;
    }
    if (app.status === "pending") {
      totalPendingApprovals++;
    }
  });

  const activeCampaigns = campaigns.filter(
    (c) => c.status === "active" || c.status === "open" || c.status === "in_progress"
  );

  const totalSpent = payments
    .filter((p) => p.escrow_status === "released")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const stats = [
    { label: "Active Campaigns", value: activeCampaigns.length, icon: Briefcase },
    { label: "Creators Hired", value: totalCreatorsHired, icon: Users },
    { label: "Pending Approvals", value: totalPendingApprovals, icon: Clock },
    {
      label: "Total Spent (IDR)",
      value: totalSpent > 0 ? `Rp ${totalSpent.toLocaleString("id-ID")}` : "Rp 0",
      icon: DollarSign,
    },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">Overview</h1>
            <p className="text-muted-foreground">Welcome back. Here's what's happening.</p>
          </div>
          <Link to="/dashboard/campaigns/new">
            <Button className="rounded-full font-bold">
              <Plus className="h-4 w-4 mr-2" /> New Campaign
            </Button>
          </Link>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-primary/10 p-2.5">
                    <stat.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Active Campaigns Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Active Campaigns</CardTitle>
            {campaigns.length > 0 && (
              <Link to="/dashboard/campaigns">
                <Button variant="ghost" size="sm" className="text-primary">
                  View all <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            )}
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : activeCampaigns.length === 0 ? (
              <div className="text-center py-16">
                <Briefcase className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
                <p className="text-lg font-semibold text-foreground mb-1">No campaigns yet</p>
                <p className="text-muted-foreground mb-6">Create your first campaign to start connecting with creators.</p>
                <Link to="/dashboard/campaigns/new">
                  <Button className="rounded-full font-bold">
                    Create your first campaign <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Campaign</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-center">Creators</TableHead>
                      <TableHead>Deadline</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeCampaigns.map((campaign) => (
                      <TableRow key={campaign.id}>
                        <TableCell className="font-medium max-w-[200px] truncate">
                          {campaign.title}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={statusColors[campaign.status] || ""}>
                            {campaign.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          {acceptedCountMap[campaign.id] || 0} / {campaign.max_creators || "–"}
                        </TableCell>
                        <TableCell>
                          {campaign.deadline
                            ? new Date(campaign.deadline).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" className="text-primary" asChild>
                            <Link to={`/dashboard/campaigns/${campaign.id}`}>View</Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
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

export default BrandDashboard;
