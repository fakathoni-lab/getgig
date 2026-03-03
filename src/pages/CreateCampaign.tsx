import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import CampaignStepBrief, { type CampaignFormData } from "@/components/campaign/CampaignStepBrief";
import CampaignStepBudget from "@/components/campaign/CampaignStepBudget";
import CampaignStepRequirements from "@/components/campaign/CampaignStepRequirements";
import CampaignStepReview from "@/components/campaign/CampaignStepReview";

const steps = ["Brief", "Budget & Timeline", "Requirements", "Review"];

const CreateCampaign = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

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

  const [form, setForm] = useState<CampaignFormData>({
    title: "",
    description: "",
    brief: "",
    campaign_type: "ugc",
    budget_total: "",
    budget_per_creator: "",
    currency: "IDR",
    deadline: "",
    is_public: true,
    required_niche: [],
    niche_input: "",
    deliverables: [],
    deliverable_input: "",
    max_creators: "",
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
      title: form.title.trim(),
      description: form.description || null,
      brief: form.brief || null,
      campaign_type: form.campaign_type as any,
      budget_total: form.budget_total ? Number(form.budget_total) : 0,
      budget_per_creator: form.budget_per_creator ? Number(form.budget_per_creator) : 0,
      currency: form.currency,
      deadline: form.deadline || null,
      is_public: form.is_public,
      required_niche: form.required_niche.length > 0 ? form.required_niche : [],
      required_deliverables: form.deliverables.length > 0 ? form.deliverables : [],
      max_creators: form.max_creators ? Number(form.max_creators) : 1,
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
            {step === 0 && <CampaignStepBrief form={form} update={update} />}
            {step === 1 && <CampaignStepBudget form={form} update={update} />}
            {step === 2 && <CampaignStepRequirements form={form} update={update} setForm={setForm} />}
            {step === 3 && <CampaignStepReview form={form} />}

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
