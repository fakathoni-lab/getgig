import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Briefcase, Clock, CheckCircle2, XCircle, Upload, FileText,
  Send, AlertCircle, Eye,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUS_CONFIG: Record<string, { label: string; icon: React.ElementType; className: string }> = {
  pending: { label: "Pending Review", icon: Clock, className: "bg-accent text-accent-foreground" },
  accepted: { label: "Accepted", icon: CheckCircle2, className: "bg-primary/10 text-primary" },
  rejected: { label: "Rejected", icon: XCircle, className: "bg-destructive/10 text-destructive" },
  withdrawn: { label: "Withdrawn", icon: AlertCircle, className: "bg-muted text-muted-foreground" },
  invited: { label: "Invited", icon: Send, className: "bg-accent text-accent-foreground" },
};

const MyWork = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [deliverableApp, setDeliverableApp] = useState<any>(null);
  const [title, setTitle] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [notes, setNotes] = useState("");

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

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ["my-work-applications", creator?.id],
    queryFn: async () => {
      if (!creator?.id) return [];
      const { data, error } = await supabase
        .from("campaign_applications")
        .select("*, campaigns(id, title, budget_per_creator, deadline, status, brand_profiles(company_name, logo_url))")
        .eq("creator_id", creator.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!creator?.id,
  });

  const { data: deliverablesByApp = {} } = useQuery({
    queryKey: ["my-work-deliverables", creator?.id],
    queryFn: async () => {
      const acceptedIds = applications.filter((a) => a.status === "accepted").map((a) => a.id);
      if (acceptedIds.length === 0) return {};
      const { data, error } = await supabase
        .from("deliverables")
        .select("*")
        .in("application_id", acceptedIds)
        .order("created_at", { ascending: false });
      if (error) throw error;
      const grouped: Record<string, any[]> = {};
      (data || []).forEach((d) => {
        if (!grouped[d.application_id]) grouped[d.application_id] = [];
        grouped[d.application_id].push(d);
      });
      return grouped;
    },
    enabled: applications.some((a) => a.status === "accepted"),
  });

  const { data: paymentsByApp = {} } = useQuery({
    queryKey: ["my-work-payments", creator?.id],
    queryFn: async () => {
      if (!creator?.id) return {};
      const { data, error } = await supabase
        .from("payments")
        .select("*")
        .eq("creator_id", creator.id);
      if (error) throw error;
      const map: Record<string, any> = {};
      (data || []).forEach((p) => {
        const appMatch = applications.find(
          (a) => a.campaign_id === p.campaign_id && a.status === "accepted"
        );
        if (appMatch) map[appMatch.id] = p;
      });
      return map;
    },
    enabled: !!creator?.id && applications.length > 0,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!deliverableApp?.id) throw new Error("No application");
      const { error } = await supabase.from("deliverables").insert({
        application_id: deliverableApp.id,
        title: title.trim() || "Deliverable",
        submission_notes: notes.trim() || null,
        file_url: fileUrl.trim() || null,
        status: "submitted",
        submitted_at: new Date().toISOString(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Deliverable submitted!", description: "The brand will review your work." });
      queryClient.invalidateQueries({ queryKey: ["my-work-deliverables"] });
      setDeliverableApp(null);
      setTitle("");
      setFileUrl("");
      setNotes("");
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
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
      queryClient.invalidateQueries({ queryKey: ["my-work-applications"] });
    },
  });

  const getEffectiveStatus = (app: any) => {
    if (app.status !== "accepted") return app.status;
    const payment = paymentsByApp[app.id];
    if (payment?.escrow_status === "released") return "completed";
    return "accepted";
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">My Work</h1>
          <p className="text-muted-foreground mt-1">All your campaign applications and active gigs.</p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 bg-muted animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : applications.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Briefcase className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
              <p className="text-lg font-semibold text-foreground">No applications yet</p>
              <p className="text-muted-foreground text-sm mt-1 mb-4">Browse campaigns and start applying!</p>
              <Button asChild>
                <Link to="/campaigns">Browse Campaigns</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {applications.map((app: any) => {
              const campaign = app.campaigns;
              const brand = campaign?.brand_profiles as any;
              const effectiveStatus = getEffectiveStatus(app);
              const config = STATUS_CONFIG[effectiveStatus] || STATUS_CONFIG.pending;
              const StatusIcon = config.icon;
              const deliverables = deliverablesByApp[app.id] || [];
              const payment = paymentsByApp[app.id];
              const isFunded = payment && ["funded", "held"].includes(payment.escrow_status);
              const isReleased = payment?.escrow_status === "released";

              return (
                <Card key={app.id} className="overflow-hidden">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-foreground truncate">
                              {campaign?.title || "Campaign"}
                            </h3>
                            {brand?.company_name && (
                              <p className="text-sm text-muted-foreground">by {brand.company_name}</p>
                            )}
                          </div>
                          <Badge className={`${config.className} gap-1 shrink-0`}>
                            <StatusIcon className="h-3 w-3" />
                            {effectiveStatus === "completed" ? "Completed" : config.label}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                          {app.proposed_rate && (
                            <span>Your rate: Rp {Number(app.proposed_rate).toLocaleString("id-ID")}</span>
                          )}
                          {campaign?.deadline && (
                            <span>Deadline: {new Date(campaign.deadline).toLocaleDateString("id-ID")}</span>
                          )}
                          {deliverables.length > 0 && (
                            <span>{deliverables.length} deliverable{deliverables.length !== 1 ? "s" : ""}</span>
                          )}
                        </div>

                        {/* Deliverable summary for accepted */}
                        {app.status === "accepted" && deliverables.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {deliverables.slice(0, 2).map((d: any) => (
                              <div key={d.id} className="flex items-center gap-2 text-xs">
                                <FileText className="h-3 w-3 text-muted-foreground" />
                                <span className="text-foreground truncate">{d.title || "Deliverable"}</span>
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                  {d.status.replace("_", " ")}
                                </Badge>
                              </div>
                            ))}
                            {deliverables.length > 2 && (
                              <p className="text-[10px] text-muted-foreground">+{deliverables.length - 2} more</p>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex sm:flex-col gap-2 shrink-0">
                        {campaign?.id && (
                          <Button asChild variant="outline" size="sm" className="gap-1.5">
                            <Link to={`/campaigns/${campaign.id}`}>
                              <Eye className="h-3.5 w-3.5" /> View
                            </Link>
                          </Button>
                        )}
                        {app.status === "accepted" && isFunded && !isReleased && (
                          <Button size="sm" className="gap-1.5" onClick={() => setDeliverableApp(app)}>
                            <Upload className="h-3.5 w-3.5" /> Submit Work
                          </Button>
                        )}
                        {app.status === "pending" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground hover:text-destructive gap-1.5"
                            onClick={() => withdrawMutation.mutate(app.id)}
                            disabled={withdrawMutation.isPending}
                          >
                            <XCircle className="h-3.5 w-3.5" /> Withdraw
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

      {/* Submit Deliverable Dialog */}
      <Dialog open={!!deliverableApp} onOpenChange={(o) => !o && setDeliverableApp(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Deliverable</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Title</label>
              <Input
                placeholder="e.g. Instagram Post Draft"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">File URL</label>
              <Input
                placeholder="Google Drive, Dropbox, etc."
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Notes</label>
              <Textarea
                placeholder="Any notes for the brand..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeliverableApp(null)}>Cancel</Button>
            <Button
              onClick={() => submitMutation.mutate()}
              disabled={submitMutation.isPending || !title.trim()}
            >
              {submitMutation.isPending ? "Submitting..." : "Submit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default MyWork;
