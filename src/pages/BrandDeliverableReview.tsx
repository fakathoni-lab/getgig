import { useParams, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import DeliverableReviewCard from "@/components/deliverables/DeliverableReviewCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const BrandDeliverableReview = () => {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: brand } = useQuery({
    queryKey: ["brand-profile", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      const { data } = await supabase.from("brand_profiles").select("id").eq("user_id", profile.id).maybeSingle();
      return data;
    },
    enabled: !!profile?.id,
  });

  const { data: campaign } = useQuery({
    queryKey: ["campaign-review", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("campaigns").select("*").eq("id", id!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["campaign-review-apps", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campaign_applications")
        .select("*, creator_profiles(id, user_id)")
        .eq("campaign_id", id!)
        .eq("status", "accepted");
      if (error) throw error;

      const creatorUserIds = (data || []).map((a: any) => a.creator_profiles?.user_id).filter(Boolean);
      if (creatorUserIds.length > 0) {
        const { data: profiles } = await supabase.from("profiles").select("id, full_name").in("id", creatorUserIds);
        const profileMap = new Map((profiles || []).map(p => [p.id, p]));
        return (data || []).map((a: any) => ({
          ...a,
          creator_name: profileMap.get(a.creator_profiles?.user_id)?.full_name || "Creator",
        }));
      }
      return data || [];
    },
    enabled: !!id,
  });

  const { data: deliverables = [], isLoading } = useQuery({
    queryKey: ["campaign-review-deliverables", id, applications],
    queryFn: async () => {
      const appIds = applications.map((a: any) => a.id);
      if (appIds.length === 0) return [];
      const { data, error } = await supabase
        .from("deliverables")
        .select("*")
        .in("application_id", appIds)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: applications.length > 0,
  });

  const { data: payments = [] } = useQuery({
    queryKey: ["campaign-review-payments", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("payments").select("*").eq("campaign_id", id!);
      if (error) throw error;
      return data || [];
    },
    enabled: !!id,
  });

  const approveMutation = useMutation({
    mutationFn: async (deliverableId: string) => {
      const deliverable = deliverables.find(d => d.id === deliverableId);
      if (!deliverable) throw new Error("Deliverable not found");
      const app = applications.find((a: any) => a.id === deliverable.application_id);
      if (!app) throw new Error("Application not found");
      const payment = payments.find(p => p.creator_id === app.creator_profiles?.id && ["funded", "held"].includes(p.escrow_status));

      if (payment) {
        // Use edge function for secure payment release
        const { error } = await supabase.functions.invoke("release-payment", {
          body: { payment_id: payment.id, deliverable_id: deliverableId },
        });
        if (error) throw error;
      } else {
        // No payment to release, just approve
        const { error } = await supabase.from("deliverables").update({
          status: "approved",
          approved_at: new Date().toISOString(),
        }).eq("id", deliverableId);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast({ title: "Deliverable approved!", description: "Payment has been released to the creator." });
      queryClient.invalidateQueries({ queryKey: ["campaign-review-deliverables"] });
      queryClient.invalidateQueries({ queryKey: ["campaign-review-payments"] });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const revisionMutation = useMutation({
    mutationFn: async ({ deliverableId, feedback }: { deliverableId: string; feedback: string }) => {
      const { error } = await supabase.from("deliverables").update({
        status: "revision_requested",
        brand_feedback: feedback,
      }).eq("id", deliverableId);
      if (error) throw error;

      // Notify creator
      const deliverable = deliverables.find(d => d.id === deliverableId);
      const app = applications.find((a: any) => a.id === deliverable?.application_id);
      if (app?.creator_profiles?.user_id) {
        await supabase.from("notifications").insert({
          user_id: app.creator_profiles.user_id,
          type: "revision_requested",
          title: "Revision requested",
          body: `The brand requested revisions on "${deliverable?.title || "your deliverable"}".`,
          related_entity_type: "deliverable",
          related_entity_id: deliverableId,
        });
      }
    },
    onSuccess: () => {
      toast({ title: "Revision requested", description: "The creator has been notified." });
      queryClient.invalidateQueries({ queryKey: ["campaign-review-deliverables"] });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const getCreatorName = (appId: string) => {
    const app = applications.find((a: any) => a.id === appId);
    return (app as any)?.creator_name || "Creator";
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon">
            <Link to={`/dashboard/campaigns/${id}`}><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">Review Deliverables</h1>
            <p className="text-muted-foreground">{campaign?.title}</p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map(i => <div key={i} className="h-48 bg-muted animate-pulse rounded-2xl" />)}
          </div>
        ) : deliverables.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <FileText className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
              <p className="text-lg font-semibold text-foreground">No deliverables yet</p>
              <p className="text-muted-foreground text-sm mt-1">Creators haven't submitted any work for this campaign.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {deliverables.map((d) => (
              <DeliverableReviewCard
                key={d.id}
                deliverable={d}
                creatorName={getCreatorName(d.application_id)}
                onApprove={(id) => approveMutation.mutate(id)}
                onRequestRevision={(id, fb) => revisionMutation.mutate({ deliverableId: id, feedback: fb })}
                isProcessing={approveMutation.isPending || revisionMutation.isPending}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default BrandDeliverableReview;
