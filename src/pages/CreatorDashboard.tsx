import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Navigate, Link } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Briefcase, TrendingUp, DollarSign, Clock, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const appStatusColors: Record<string, string> = {
  pending: "bg-accent text-accent-foreground",
  accepted: "bg-primary/10 text-primary",
  rejected: "bg-destructive/10 text-destructive",
  withdrawn: "bg-muted text-muted-foreground",
};

const CreatorDashboard = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  if (profile && !profile.onboarding_completed) {
    return <Navigate to="/onboarding/creator" replace />;
  }

  const { data: creator } = useQuery({
    queryKey: ["creator-profile", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      const { data } = await supabase
        .from("creator_profiles")
        .select("*")
        .eq("user_id", profile.id)
        .maybeSingle();
      return data;
    },
    enabled: !!profile?.id,
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["creator-applications", creator?.id],
    queryFn: async () => {
      if (!creator?.id) return [];
      const { data, error } = await supabase
        .from("campaign_applications")
        .select("*, campaigns(title, budget_total, currency, deadline, status)")
        .eq("creator_id", creator.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!creator?.id,
  });

  const { data: availableCampaigns = [] } = useQuery({
    queryKey: ["available-campaigns"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("is_public", true)
        .in("status", ["active", "open"])
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return data;
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async (appId: string) => {
      const { error } = await supabase
        .from("campaign_applications")
        .update({ status: "withdrawn" })
        .eq("id", appId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Application withdrawn" });
      queryClient.invalidateQueries({ queryKey: ["creator-applications"] });
    },
  });

  const acceptedApps = applications.filter((a) => a.status === "accepted").length;
  const pendingApps = applications.filter((a) => a.status === "pending").length;

  const stats = [
    { label: "Trust Score", value: creator ? Number(creator.trust_score).toFixed(1) : "0.0", icon: Star },
    { label: "Trust Tier", value: creator?.trust_tier || "bronze", icon: DollarSign },
    { label: "Active Deals", value: acceptedApps, icon: TrendingUp },
    { label: "Pending Apps", value: pendingApps, icon: Clock },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Creator Dashboard</h1>
          <p className="text-muted-foreground">Track your gigs, earnings, and reputation</p>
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
                    <p className="text-2xl font-extrabold text-foreground capitalize">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" /> My Applications
                {pendingApps > 0 && <Badge className="bg-primary/10 text-primary">{pendingApps} pending</Badge>}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {applications.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-3">No applications yet.</p>
                  <Button asChild size="sm">
                    <Link to="/dashboard/campaigns">Browse Campaigns</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {applications.slice(0, 5).map((app: any) => (
                    <div key={app.id} className="flex items-center justify-between p-3 rounded-xl border border-border">
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">{app.campaigns?.title || "Campaign"}</p>
                        <p className="text-sm text-muted-foreground">
                          {app.proposed_rate ? `Rp ${Number(app.proposed_rate).toLocaleString("id-ID")}` : "No rate proposed"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={appStatusColors[app.status] || ""}>{app.status}</Badge>
                        {app.status === "pending" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                            onClick={() => withdrawMutation.mutate(app.id)}
                            disabled={withdrawMutation.isPending}
                            title="Withdraw"
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" /> Available Campaigns
              </CardTitle>
              <Button asChild variant="outline" size="sm">
                <Link to="/dashboard/campaigns">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {availableCampaigns.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No open campaigns at the moment.</p>
              ) : (
                <div className="space-y-3">
                  {availableCampaigns.map((campaign) => (
                    <div key={campaign.id} className="p-3 rounded-xl border border-border hover:bg-accent/50 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium text-foreground truncate">{campaign.title}</p>
                        {campaign.budget_total ? (
                          <span className="text-sm font-semibold text-primary shrink-0 ml-2">
                            Rp {Number(campaign.budget_total).toLocaleString("id-ID")}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-1">{campaign.description || "No description"}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CreatorDashboard;
