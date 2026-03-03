import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

const steps = ["Brief", "Budget & Timeline", "Requirements", "Review"];

const CreateCampaign = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Get brand_profile id
  const { data: brandProfile } = useQuery({
    queryKey: ["brand-profile-for-campaign", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;
      const { data } = await supabase
        .from("brand_profiles")
        .select("id")
        .eq("user_id", profile.id)
        .maybeSingle();
      return data;
    },
    enabled: !!profile?.id,
  });

  const [form, setForm] = useState({
    title: "",
    description: "",
    brief: "",
    campaign_type: "ugc" as const,
    budget_total: "",
    budget_per_creator: "",
    currency: "IDR",
    deadline: "",
    is_public: true,
  });

  const update = (field: string, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const canProceed = () => {
    if (step === 0) return form.title.trim().length >= 3;
    return true;
  };

  const handleSubmit = async () => {
    if (!brandProfile?.id) {
      toast({ title: "Error", description: "Brand profile not found.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("campaigns").insert({
      brand_id: brandProfile.id,
      title: form.title,
      description: form.description || null,
      brief: form.brief || null,
      campaign_type: form.campaign_type,
      budget_total: form.budget_total ? Number(form.budget_total) : 0,
      budget_per_creator: form.budget_per_creator ? Number(form.budget_per_creator) : 0,
      currency: form.currency,
      deadline: form.deadline || null,
      is_public: form.is_public,
      status: "draft" as const,
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Campaign created!", description: "Your campaign has been saved as a draft." });
      navigate("/dashboard");
    }
    setSubmitting(false);
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <Button variant="ghost" onClick={() => navigate("/dashboard")} className="mb-2">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back
        </Button>

        {/* Step indicator */}
        <div className="flex items-center gap-2">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span className={`text-sm hidden sm:block ${i <= step ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                {s}
              </span>
              {i < steps.length - 1 && <div className="w-8 h-px bg-border" />}
            </div>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{steps[step]}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {step === 0 && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="title">Campaign Title *</Label>
                  <Input id="title" placeholder="e.g. Summer Product Launch" value={form.title} onChange={(e) => update("title", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" placeholder="Short public description..." rows={3} value={form.description} onChange={(e) => update("description", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="brief">Campaign Brief</Label>
                  <Textarea id="brief" placeholder="Detailed brief for creators..." rows={5} value={form.brief} onChange={(e) => update("brief", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Campaign Type</Label>
                  <Select value={form.campaign_type} onValueChange={(v) => update("campaign_type", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ugc">UGC</SelectItem>
                      <SelectItem value="review">Review</SelectItem>
                      <SelectItem value="unboxing">Unboxing</SelectItem>
                      <SelectItem value="tutorial">Tutorial</SelectItem>
                      <SelectItem value="awareness">Awareness</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="budget_total">Total Budget</Label>
                    <Input id="budget_total" type="number" placeholder="5000000" value={form.budget_total} onChange={(e) => update("budget_total", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="budget_per_creator">Budget per Creator</Label>
                    <Input id="budget_per_creator" type="number" placeholder="500000" value={form.budget_per_creator} onChange={(e) => update("budget_per_creator", e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select value={form.currency} onValueChange={(v) => update("currency", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="IDR">IDR (Rupiah)</SelectItem>
                        <SelectItem value="USD">USD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deadline">Deadline</Label>
                    <Input id="deadline" type="date" value={form.deadline} onChange={(e) => update("deadline", e.target.value)} />
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="public" checked={form.is_public} onChange={(e) => update("is_public", e.target.checked)} className="rounded border-border" />
                  <Label htmlFor="public" className="text-sm text-muted-foreground">Make this campaign public (visible to all creators)</Label>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="rounded-xl bg-accent/50 p-4 space-y-2">
                  <p className="text-sm text-muted-foreground">Title</p>
                  <p className="font-semibold text-foreground">{form.title}</p>
                </div>
                {form.description && (
                  <div className="rounded-xl bg-accent/50 p-4 space-y-2">
                    <p className="text-sm text-muted-foreground">Description</p>
                    <p className="text-foreground">{form.description}</p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-accent/50 p-4 space-y-1">
                    <p className="text-sm text-muted-foreground">Type</p>
                    <p className="font-semibold text-foreground capitalize">{form.campaign_type}</p>
                  </div>
                  {form.budget_total && (
                    <div className="rounded-xl bg-accent/50 p-4 space-y-1">
                      <p className="text-sm text-muted-foreground">Total Budget</p>
                      <p className="font-semibold text-foreground">{form.currency} {Number(form.budget_total).toLocaleString("id-ID")}</p>
                    </div>
                  )}
                  {form.deadline && (
                    <div className="rounded-xl bg-accent/50 p-4 space-y-1">
                      <p className="text-sm text-muted-foreground">Deadline</p>
                      <p className="font-semibold text-foreground">{form.deadline}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between pt-4">
              {step > 0 ? (
                <Button variant="outline" onClick={() => setStep(step - 1)}>
                  <ArrowLeft className="h-4 w-4 mr-2" /> Back
                </Button>
              ) : <div />}

              {step < steps.length - 1 ? (
                <Button onClick={() => setStep(step + 1)} disabled={!canProceed()}>
                  Next <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button onClick={handleSubmit} disabled={submitting} className="font-bold">
                  {submitting ? "Creating..." : "Create Campaign"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default CreateCampaign;
