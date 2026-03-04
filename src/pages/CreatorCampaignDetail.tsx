import { useParams, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Upload, DollarSign, FileText, CheckCircle, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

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

const CreatorCampaignDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [fileUrl, setFileUrl] = useState("");

  const { data: creator } = useQuery({
    queryKey: ["creator-profile", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      const { data } = await supabase.from("creator_profiles").select("id").eq("user_id", profile.id).maybeSingle();
      return data;
    },
    enabled: !!profile?.id,
  });

  const { data: campaign, isLoading } = useQuery({
    queryKey: ["campaign-detail", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("campaigns").select("*, brand_profiles(company_name)").eq("id", id!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: application } = useQuery({
    queryKey: ["my-application", id, creator?.id],
    queryFn: async () => {
      if (!creator?.id) return null;
      const { data } = await supabase
        .from("campaign_applications")
        .select("*")
        .eq("campaign_id", id!)
        .eq("creator_id", creator.id)
        .maybeSingle();
      return data;
    },
    enabled: !!creator?.id && !!id,
  });

  const { data: payment } = useQuery({
    queryKey: ["my-payment", id, creator?.id],
    queryFn: async () => {
      if (!creator?.id) return null;
      const { data } = await supabase
        .from("payments")
        .select("*")
        .eq("campaign_id", id!)
        .eq("creator_id", creator.id)
        .maybeSingle();
      return data;
    },
    enabled: !!creator?.id && !!id,
  });

  const { data: deliverables = [] } = useQuery({
    queryKey: ["my-deliverables", application?.id],
    queryFn: async () => {
      if (!application?.id) return [];
      const { data, error } = await supabase
        .from("deliverables")
        .select("*")
        .eq("application_id", application.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!application?.id,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!application?.id) throw new Error("No application");
      const { error } = await supabase.from("deliverables").insert({
        application_id: application.id,
        title: title || "Deliverable",
        submission_notes: notes || null,
        file_url: fileUrl || null,
        status: "submitted",
        submitted_at: new Date().toISOString(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Deliverable submitted!", description: "The brand will review your work." });
      queryClient.invalidateQueries({ queryKey: ["my-deliverables"] });
      setTitle("");
      setNotes("");
      setFileUrl("");
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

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

  const brand = campaign.brand_profiles as any;
  const isAccepted = application?.status === "accepted";
  const isFunded = payment && ["funded", "held"].includes(payment.escrow_status);
  const isReleased = payment?.escrow_status === "released";

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-start gap-4">
          <Button asChild variant="ghost" size="icon"><Link to="/dashboard/campaigns"><ArrowLeft className="h-5 w-5" /></Link></Button>
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold text-foreground">{campaign.title}</h1>
            {brand?.company_name && <p className="text-muted-foreground">by {brand.company_name}</p>}
          </div>
          {application && <Badge className={
            application.status === "accepted" ? "bg-primary/10 text-primary" :
            application.status === "pending" ? "bg-accent text-accent-foreground" :
            "bg-muted text-muted-foreground"
          }>{application.status}</Badge>}
        </div>

        {/* Campaign Brief */}
        <Card>
          <CardHeader><CardTitle>Campaign Brief</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {campaign.description && <p className="text-sm text-foreground">{campaign.description}</p>}
            {campaign.brief && <p className="text-sm text-muted-foreground">{campaign.brief}</p>}
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              {campaign.budget_per_creator && (
                <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" /> Rp {Number(campaign.budget_per_creator).toLocaleString("id-ID")} / creator</span>
              )}
              {campaign.deadline && (
                <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {new Date(campaign.deadline).toLocaleDateString("id-ID")}</span>
              )}
              {campaign.campaign_type && <Badge variant="outline" className="capitalize">{campaign.campaign_type}</Badge>}
            </div>
            {campaign.required_niche && (campaign.required_niche as string[]).length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {(campaign.required_niche as string[]).map((n: string) => <Badge key={n} variant="secondary">{n}</Badge>)}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Status */}
        {isAccepted && (
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><DollarSign className="h-5 w-5 text-primary" /> Payment Status</CardTitle></CardHeader>
            <CardContent>
              {payment ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-foreground">Rp {Number(payment.creator_payout).toLocaleString("id-ID")}</p>
                    <p className="text-sm text-muted-foreground">Your payout (after {Math.round(Number(payment.platform_fee) / Number(payment.amount) * 100)}% platform fee)</p>
                  </div>
                  <Badge className={escrowColors[payment.escrow_status] || ""}>{payment.escrow_status}</Badge>
                </div>
              ) : (
                <p className="text-muted-foreground">Waiting for brand to fund escrow...</p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Deliverables */}
        {isAccepted && (
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5 text-primary" /> Deliverables</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {deliverables.map(d => (
                <div key={d.id} className="p-3 rounded-xl border border-border space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-foreground">{d.title || "Deliverable"}</p>
                    <Badge className={deliverableColors[d.status] || ""}>{d.status.replace("_", " ")}</Badge>
                  </div>
                  {d.submission_notes && <p className="text-sm text-muted-foreground">{d.submission_notes}</p>}
                  {d.file_url && <a href={d.file_url} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline">View file</a>}
                  {d.brand_feedback && (
                    <div className="mt-2 p-2 rounded-lg bg-muted/50">
                      <p className="text-xs font-medium text-muted-foreground">Brand feedback:</p>
                      <p className="text-sm text-foreground">{d.brand_feedback}</p>
                    </div>
                  )}
                </div>
              ))}

              {/* Submit form - show if escrow is funded and not yet released */}
              {isFunded && !isReleased && (
                <div className="p-4 rounded-xl border-2 border-dashed border-border space-y-3">
                  <p className="font-medium text-foreground flex items-center gap-2"><Upload className="h-4 w-4" /> Submit Deliverable</p>
                  <Input placeholder="Title (e.g. Instagram Post Draft)" value={title} onChange={e => setTitle(e.target.value)} />
                  <Input placeholder="File URL (Google Drive, Dropbox, etc.)" value={fileUrl} onChange={e => setFileUrl(e.target.value)} />
                  <Textarea placeholder="Notes for the brand..." value={notes} onChange={e => setNotes(e.target.value)} rows={3} />
                  <Button onClick={() => submitMutation.mutate()} disabled={submitMutation.isPending || !title.trim()}>
                    {submitMutation.isPending ? "Submitting..." : "Submit Deliverable"}
                  </Button>
                </div>
              )}

              {isReleased && (
                <div className="text-center py-4">
                  <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <p className="font-semibold text-foreground">Payment Released!</p>
                  <p className="text-sm text-muted-foreground">This gig is complete. Great work!</p>
                </div>
              )}

              {!isFunded && !isReleased && deliverables.length === 0 && (
                <p className="text-center text-muted-foreground py-4">Escrow must be funded before you can submit deliverables.</p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CreatorCampaignDetail;
