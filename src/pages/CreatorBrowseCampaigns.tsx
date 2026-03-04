import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Briefcase, Calendar, DollarSign, Users, Search, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const tierColors: Record<string, string> = {
  bronze: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  silver: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  gold: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  diamond: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
};

const CreatorBrowseCampaigns = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [applyingCampaign, setApplyingCampaign] = useState<any>(null);
  const [coverNote, setCoverNote] = useState("");
  const [proposedRate, setProposedRate] = useState("");

  // Get creator profile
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

  // Get existing applications to check duplicates
  const { data: myApplications = [] } = useQuery({
    queryKey: ["my-applications", creator?.id],
    queryFn: async () => {
      if (!creator?.id) return [];
      const { data } = await supabase
        .from("campaign_applications")
        .select("campaign_id, status")
        .eq("creator_id", creator.id);
      return data || [];
    },
    enabled: !!creator?.id,
  });

  const appliedCampaignIds = new Set(myApplications.map((a) => a.campaign_id));

  // Get available campaigns
  const { data: campaigns = [], isLoading } = useQuery({
    queryKey: ["browse-campaigns", search],
    queryFn: async () => {
      let query = supabase
        .from("campaigns")
        .select("*, brand_profiles(company_name, logo_url)")
        .eq("is_public", true)
        .in("status", ["active", "open"])
        .order("created_at", { ascending: false });

      if (search.trim()) {
        query = query.ilike("title", `%${search.trim()}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const applyMutation = useMutation({
    mutationFn: async () => {
      if (!creator?.id || !applyingCampaign) throw new Error("Missing data");
      const { error } = await supabase.from("campaign_applications").insert({
        campaign_id: applyingCampaign.id,
        creator_id: creator.id,
        cover_note: coverNote || null,
        proposed_rate: proposedRate ? Number(proposedRate) : null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Application sent!", description: "The brand will review your application." });
      queryClient.invalidateQueries({ queryKey: ["my-applications"] });
      queryClient.invalidateQueries({ queryKey: ["creator-applications"] });
      setApplyingCampaign(null);
      setCoverNote("");
      setProposedRate("");
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">Browse Campaigns</h1>
            <p className="text-muted-foreground">Find gigs that match your niche and apply</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search campaigns..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : campaigns.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Briefcase className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
              <p className="text-muted-foreground">No open campaigns at the moment. Check back soon!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {campaigns.map((campaign) => {
              const applied = appliedCampaignIds.has(campaign.id);
              const brand = campaign.brand_profiles as any;
              return (
                <Card key={campaign.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex flex-col md:flex-row md:items-start gap-4">
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-lg font-bold text-foreground">{campaign.title}</h3>
                            {brand?.company_name && (
                              <p className="text-sm text-muted-foreground">by {brand.company_name}</p>
                            )}
                          </div>
                          {campaign.campaign_type && (
                            <Badge variant="outline" className="capitalize shrink-0">
                              {campaign.campaign_type}
                            </Badge>
                          )}
                        </div>
                        {campaign.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">{campaign.description}</p>
                        )}
                        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                          {campaign.budget_per_creator ? (
                            <span className="flex items-center gap-1">
                              <DollarSign className="h-3.5 w-3.5" />
                              Rp {Number(campaign.budget_per_creator).toLocaleString("id-ID")} / creator
                            </span>
                          ) : null}
                          {campaign.deadline && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              {new Date(campaign.deadline).toLocaleDateString("id-ID")}
                            </span>
                          )}
                          {campaign.max_creators && (
                            <span className="flex items-center gap-1">
                              <Users className="h-3.5 w-3.5" />
                              Max {campaign.max_creators} creators
                            </span>
                          )}
                          {campaign.min_trust_tier && (
                            <Badge className={tierColors[campaign.min_trust_tier] || ""}>
                              Min: {campaign.min_trust_tier}
                            </Badge>
                          )}
                        </div>
                        {campaign.required_niche && campaign.required_niche.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {campaign.required_niche.map((n: string) => (
                              <Badge key={n} variant="secondary" className="text-xs">{n}</Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="shrink-0">
                        {applied ? (
                          <Badge className="bg-primary/10 text-primary">Applied</Badge>
                        ) : (
                          <Button size="sm" onClick={() => setApplyingCampaign(campaign)}>
                            <Send className="h-4 w-4 mr-1.5" /> Apply
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Apply Dialog */}
      <Dialog open={!!applyingCampaign} onOpenChange={(o) => !o && setApplyingCampaign(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply to "{applyingCampaign?.title}"</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Proposed Rate (IDR)</label>
              <Input
                type="number"
                placeholder="e.g. 500000"
                value={proposedRate}
                onChange={(e) => setProposedRate(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Cover Note</label>
              <Textarea
                placeholder="Why are you a great fit for this campaign?"
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApplyingCampaign(null)}>Cancel</Button>
            <Button onClick={() => applyMutation.mutate()} disabled={applyMutation.isPending}>
              {applyMutation.isPending ? "Sending..." : "Submit Application"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default CreatorBrowseCampaigns;
