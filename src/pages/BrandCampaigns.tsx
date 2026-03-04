import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Briefcase, Plus, Calendar, Users } from "lucide-react";

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  active: "bg-primary/10 text-primary",
  open: "bg-primary/10 text-primary",
  in_progress: "bg-accent text-accent-foreground",
  paused: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  cancelled: "bg-destructive/10 text-destructive",
};

const BrandCampaigns = () => {
  const { profile } = useAuth();

  const { data: brand } = useQuery({
    queryKey: ["brand-profile", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      const { data } = await supabase.from("brand_profiles").select("id").eq("user_id", profile.id).maybeSingle();
      return data;
    },
    enabled: !!profile?.id,
  });

  const { data: campaigns = [], isLoading } = useQuery({
    queryKey: ["brand-campaigns", brand?.id],
    queryFn: async () => {
      if (!brand?.id) return [];
      const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("brand_id", brand.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!brand?.id,
  });

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-foreground">My Campaigns</h1>
          <Button asChild><Link to="/dashboard/campaigns/new"><Plus className="h-4 w-4 mr-1.5" /> New Campaign</Link></Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
        ) : campaigns.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Briefcase className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
              <p className="text-muted-foreground mb-3">No campaigns yet.</p>
              <Button asChild size="sm"><Link to="/dashboard/campaigns/new">Create your first campaign</Link></Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {campaigns.map((c) => (
              <Link key={c.id} to={`/dashboard/campaigns/${c.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div className="min-w-0">
                        <h3 className="font-bold text-foreground">{c.title}</h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                          {c.budget_total && <span>Rp {Number(c.budget_total).toLocaleString("id-ID")}</span>}
                          {c.deadline && (
                            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(c.deadline).toLocaleDateString("id-ID")}</span>
                          )}
                          {c.max_creators && (
                            <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {c.max_creators} creators</span>
                          )}
                        </div>
                      </div>
                      <Badge className={statusColors[c.status] || ""}>{c.status}</Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default BrandCampaigns;
