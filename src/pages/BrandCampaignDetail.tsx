import { useParams, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ArrowLeft, DollarSign, CheckCircle, XCircle, Clock, Users, FileText, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const PLATFORM_FEE_RATE = 0.1;

const statusColors: Record<string, string> = {
  pending: "bg-accent text-accent-foreground",
  accepted: "bg-primary/10 text-primary",
  rejected: "bg-destructive/10 text-destructive",
  withdrawn: "bg-muted text-muted-foreground",
};

const escrowColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  funded: "bg-accent text-accent-foreground",
  held: "bg-primary/10 text-primary",
  released: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  refunded: "bg-destructive/10 text-destructive",
};

const deliverableColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  submitted: "bg-accent text-accent-foreground",
  approved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  revision_requested: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  rejected: "bg-destructive/10 text-destructive",
};

const BrandCampaignDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [feedbackDialog, setFeedbackDialog] = useState<{ deliverableId: string; action: "approve" | "revision" | "reject" } | null>(null);
  const [feedback, setFeedback] = useState("");

  const { data: brand } = useQuery({
    queryKey: ["brand-profile", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      const { data } = await supabase.from("brand_profiles").select("id").eq("user_id", profile.id).maybeSingle();
      return data;
    },
    enabled: !!profile?.id,
  });

  const { data: campaign, isLoading } = useQuery({
    queryKey: ["campaign-detail", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("campaigns").select("*").eq("id", id!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["campaign-applications", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campaign_applications")
        .select("*, creator_profiles(id, trust_score, trust_tier, niche, base_rate_per_post, user_id), profiles:creator_profiles(user_id)")
        .eq("campaign_id", id!)
        .order("created_at", { ascending: false });
      if (error) throw error;

      // Fetch profile names for each creator
      const creatorUserIds = (data || []).map((a: any) => a.creator_profiles?.user_id).filter(Boolean);
      if (creatorUserIds.length > 0) {
        const { data: profiles } = await supabase.from("profiles").select("id, full_name, avatar_url").in("id", creatorUserIds);
        const profileMap = new Map((profiles || []).map(p => [p.id, p]));
        return (data || []).map((a: any) => ({
          ...a,
          creator_name: profileMap.get(a.creator_profiles?.user_id)?.full_name || "Creator",
          creator_avatar: profileMap.get(a.creator_profiles?.user_id)?.avatar_url,
        }));
      }
      return data || [];
    },
    enabled: !!id,
  });

  const { data: payments = [] } = useQuery({
    queryKey: ["campaign-payments", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("payments").select("*").eq("campaign_id", id!);
      if (error) throw error;
      return data || [];
    },
    enabled: !!id,
  });

  const { data: deliverables = [] } = useQuery({
    queryKey: ["campaign-deliverables", id],
    queryFn: async () => {
      const appIds = applications.map(a => a.id);
      if (appIds.length === 0) return [];
      const { data, error } = await supabase.from("deliverables").select("*").in("application_id", appIds).order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: applications.length > 0,
  });

  const acceptMutation = useMutation({
    mutationFn: async (appId: string) => {
      const { error } = await supabase.from("campaign_applications").update({ status: "accepted" }).eq("id", appId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Creator accepted!" });
      queryClient.invalidateQueries({ queryKey: ["campaign-applications", id] });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (appId: string) => {
      const { error } = await supabase.from("campaign_applications").update({ status: "rejected" }).eq("id", appId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Application rejected" });
      queryClient.invalidateQueries({ queryKey: ["campaign-applications", id] });
    },
  });

  const fundEscrowMutation = useMutation({
    mutationFn: async ({ creatorId, amount }: { creatorId: string; amount: number }) => {
      if (!brand?.id || !id) throw new Error("Missing data");
      const platformFee = Math.round(amount * PLATFORM_FEE_RATE);
      const creatorPayout = amount - platformFee;
      const { error } = await supabase.from("payments").insert({
        campaign_id: id,
        brand_id: brand.id,
        creator_id: creatorId,
        amount,
        platform_fee: platformFee,
        creator_payout: creatorPayout,
        escrow_status: "funded",
        funded_at: new Date().toISOString(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Escrow funded!", description: "Payment is now held in escrow." });
      queryClient.invalidateQueries({ queryKey: ["campaign-payments", id] });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deliverableActionMutation = useMutation({
    mutationFn: async ({ deliverableId, action, brandFeedback }: { deliverableId: string; action: string; brandFeedback: string }) => {
      const statusMap: Record<string, string> = {
        approve: "approved",
        revision: "revision_requested",
        reject: "rejected",
      };
      const updates: any = {
        status: statusMap[action],
        brand_feedback: brandFeedback || null,
      };
      if (action === "approve") {
        updates.approved_at = new Date().toISOString();
      }
      const { error } = await supabase.from("deliverables").update(updates).eq("id", deliverableId);
      if (error) throw error;

      // If approved, release payment for this creator
      if (action === "approve") {
        const deliverable = deliverables.find(d => d.id === deliverableId);
        if (deliverable) {
          const app = applications.find(a => a.id === deliverable.application_id);
          if (app) {
            const payment = payments.find(p => p.creator_id === app.creator_profiles?.id && ["funded", "held"].includes(p.escrow_status));
            if (payment) {
              await supabase.from("payments").update({
                escrow_status: "released",
                released_at: new Date().toISOString(),
              }).eq("id", payment.id);
            }
          }
        }
      }
    },
    onSuccess: () => {
      toast({ title: feedbackDialog?.action === "approve" ? "Deliverable approved & payment released!" : "Feedback sent" });
      queryClient.invalidateQueries({ queryKey: ["campaign-deliverables", id] });
      queryClient.invalidateQueries({ queryKey: ["campaign-payments", id] });
      setFeedbackDialog(null);
      setFeedback("");
    },
  });

  const getPaymentForCreator = (creatorId: string) => payments.find(p => p.creator_id === creatorId);
  const getDeliverablesForApp = (appId: string) => deliverables.filter(d => d.application_id === appId);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
      </DashboardLayout>
    );
  }

  if (!campaign) {
    return (
      <DashboardLayout>
        <div className="text-center py-16">
          <p className="text-muted-foreground">Campaign not found.</p>
          <Button asChild variant="outline" className="mt-4"><Link to="/dashboard/campaigns">Back</Link></Button>
        </div>
      </DashboardLayout>
    );
  }

  const acceptedApps = applications.filter(a => a.status === "accepted");
  const pendingApps = applications.filter(a => a.status === "pending");

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-start gap-4">
          <Button asChild variant="ghost" size="icon"><Link to="/dashboard/campaigns"><ArrowLeft className="h-5 w-5" /></Link></Button>
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold text-foreground">{campaign.title}</h1>
            <p className="text-muted-foreground">{campaign.description || "No description"}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to={`/dashboard/campaigns/${id}/review`}>
                <FileText className="h-4 w-4 mr-1" /> Review Deliverables
              </Link>
            </Button>
            <Badge variant="outline" className="capitalize">{campaign.status}</Badge>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Budget", value: `Rp ${Number(campaign.budget_total || 0).toLocaleString("id-ID")}`, icon: DollarSign },
            { label: "Applications", value: applications.length, icon: FileText },
            { label: "Accepted", value: acceptedApps.length, icon: CheckCircle },
            { label: "Pending", value: pendingApps.length, icon: Clock },
          ].map(s => (
            <Card key={s.label}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-primary/10 p-2"><s.icon className="h-4 w-4 text-primary" /></div>
                  <div>
                    <p className="text-lg font-bold text-foreground">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Pending Applications */}
        {pendingApps.length > 0 && (
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Clock className="h-5 w-5 text-primary" /> Pending Applications</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {pendingApps.map((app: any) => (
                <div key={app.id} className="flex items-center justify-between p-3 rounded-xl border border-border">
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">{app.creator_name}</p>
                    <p className="text-sm text-muted-foreground">
                      Rate: Rp {Number(app.proposed_rate || 0).toLocaleString("id-ID")}
                      {app.creator_profiles?.trust_tier && <> · <span className="capitalize">{app.creator_profiles.trust_tier}</span> tier</>}
                    </p>
                    {app.cover_note && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{app.cover_note}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button size="sm" onClick={() => acceptMutation.mutate(app.id)} disabled={acceptMutation.isPending}>
                      <CheckCircle className="h-4 w-4 mr-1" /> Accept
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => rejectMutation.mutate(app.id)} disabled={rejectMutation.isPending}>
                      <XCircle className="h-4 w-4 mr-1" /> Reject
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Accepted Creators & Escrow */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Users className="h-5 w-5 text-primary" /> Accepted Creators & Escrow</CardTitle></CardHeader>
          <CardContent>
            {acceptedApps.length === 0 ? (
              <p className="text-center text-muted-foreground py-6">No accepted creators yet.</p>
            ) : (
              <div className="space-y-4">
                {acceptedApps.map((app: any) => {
                  const payment = getPaymentForCreator(app.creator_profiles?.id);
                  const appDeliverables = getDeliverablesForApp(app.id);
                  const budgetPerCreator = Number(campaign.budget_per_creator || 0);

                  return (
                    <div key={app.id} className="p-4 rounded-xl border border-border space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-foreground">{app.creator_name}</p>
                          <p className="text-sm text-muted-foreground">
                            Agreed rate: Rp {Number(app.proposed_rate || budgetPerCreator).toLocaleString("id-ID")}
                          </p>
                        </div>
                        {payment ? (
                          <Badge className={escrowColors[payment.escrow_status] || ""}>{payment.escrow_status}</Badge>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => fundEscrowMutation.mutate({
                              creatorId: app.creator_profiles?.id,
                              amount: Number(app.proposed_rate || budgetPerCreator),
                            })}
                            disabled={fundEscrowMutation.isPending}
                          >
                            <DollarSign className="h-4 w-4 mr-1" /> Fund Escrow
                          </Button>
                        )}
                      </div>

                      {/* Deliverables */}
                      {appDeliverables.length > 0 && (
                        <div className="space-y-2 pl-4 border-l-2 border-border">
                          <p className="text-sm font-medium text-muted-foreground">Deliverables</p>
                          {appDeliverables.map((d) => (
                            <div key={d.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/30">
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-foreground">{d.title || "Deliverable"}</p>
                                {d.submission_notes && <p className="text-xs text-muted-foreground line-clamp-1">{d.submission_notes}</p>}
                                {d.file_url && (
                                  <a href={d.file_url} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">View file</a>
                                )}
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <Badge className={deliverableColors[d.status] || ""}>{d.status.replace("_", " ")}</Badge>
                                {d.status === "submitted" && (
                                  <div className="flex gap-1">
                                    <Button size="sm" variant="default" onClick={() => setFeedbackDialog({ deliverableId: d.id, action: "approve" })}>
                                      Approve
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={() => setFeedbackDialog({ deliverableId: d.id, action: "revision" })}>
                                      Revise
                                    </Button>
                                    <Button size="sm" variant="destructive" onClick={() => setFeedbackDialog({ deliverableId: d.id, action: "reject" })}>
                                      Reject
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {appDeliverables.length === 0 && payment && (
                        <p className="text-sm text-muted-foreground pl-4">Waiting for creator to submit deliverables...</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Feedback Dialog */}
      <Dialog open={!!feedbackDialog} onOpenChange={(o) => !o && setFeedbackDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {feedbackDialog?.action === "approve" ? "Approve Deliverable" :
               feedbackDialog?.action === "revision" ? "Request Revision" : "Reject Deliverable"}
            </DialogTitle>
          </DialogHeader>
          <Textarea
            placeholder={feedbackDialog?.action === "approve" ? "Optional feedback..." : "Provide feedback for the creator..."}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={4}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setFeedbackDialog(null)}>Cancel</Button>
            <Button
              variant={feedbackDialog?.action === "reject" ? "destructive" : "default"}
              onClick={() => feedbackDialog && deliverableActionMutation.mutate({
                deliverableId: feedbackDialog.deliverableId,
                action: feedbackDialog.action,
                brandFeedback: feedback,
              })}
              disabled={deliverableActionMutation.isPending}
            >
              {deliverableActionMutation.isPending ? "Processing..." :
               feedbackDialog?.action === "approve" ? "Approve & Release Payment" :
               feedbackDialog?.action === "revision" ? "Request Revision" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default BrandCampaignDetail;
