import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Briefcase, Users, DollarSign, TrendingUp } from "lucide-react";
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

  // First fetch brand_profile to get brand_id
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

  const { data: applicationCounts = {} } = useQuery({
    queryKey: ["brand-app-counts", brandProfile?.id],
    queryFn: async () => {
      if (!brandProfile?.id) return {};
      const campaignIds = campaigns.map((c) => c.id);
      if (campaignIds.length === 0) return {};
      const { data, error } = await supabase
        .from("campaign_applications")
        .select("campaign_id, status")
        .in("campaign_id", campaignIds);
      if (error) throw error;
      const counts: Record<string, number> = {};
      data?.forEach((app) => {
        counts[app.campaign_id] = (counts[app.campaign_id] || 0) + 1;
      });
      return counts;
    },
    enabled: campaigns.length > 0,
  });

  const activeCampaigns = campaigns.filter((c) => c.status === "active" || c.status === "open").length;
  const totalBudget = campaigns.reduce((sum, c) => sum + (Number(c.budget_total) || 0), 0);
  const totalApps = Object.values(applicationCounts).reduce((sum: number, c) => sum + (c as number), 0);

  const stats = [
    { label: "Active Campaigns", value: activeCampaigns, icon: Briefcase, color: "text-primary" },
    { label: "Total Campaigns", value: campaigns.length, icon: TrendingUp, color: "text-accent-foreground" },
    { label: "Applications", value: totalApps, icon: Users, color: "text-primary" },
    { label: "Total Budget", value: `Rp ${(totalBudget / 1_000_000).toFixed(1)}M`, icon: DollarSign, color: "text-primary" },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">Brand Dashboard</h1>
            <p className="text-muted-foreground">Manage your campaigns and discover creators</p>
          </div>
          <Link to="/dashboard/campaigns/new">
            <Button className="rounded-full font-bold">
              <Plus className="h-4 w-4 mr-2" /> New Campaign
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-primary/10 p-2.5">
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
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

        {/* Campaign List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Campaigns</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : campaigns.length === 0 ? (
              <div className="text-center py-12">
                <Briefcase className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">No campaigns yet. Create your first one!</p>
                <Link to="/dashboard/campaigns/new">
                  <Button variant="outline" className="rounded-full">
                    <Plus className="h-4 w-4 mr-2" /> Create Campaign
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {campaigns.map((campaign) => (
                  <div
                    key={campaign.id}
                    className="flex items-center justify-between p-4 rounded-xl border border-border hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">{campaign.title}</p>
                      <p className="text-sm text-muted-foreground truncate">{campaign.description || "No description"}</p>
                    </div>
                    <div className="flex items-center gap-3 ml-4">
                      <span className="text-sm text-muted-foreground hidden sm:block">
                        {applicationCounts[campaign.id] || 0} apps
                      </span>
                      <Badge variant="secondary" className={statusColors[campaign.status] || ""}>
                        {campaign.status}
                      </Badge>
                      {campaign.budget_total ? (
                        <span className="text-sm font-medium text-foreground hidden md:block">
                          Rp {Number(campaign.budget_total).toLocaleString("id-ID")}
                        </span>
                      ) : null}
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

export default BrandDashboard;
