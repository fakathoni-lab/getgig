import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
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

  const [form, setForm] = useState({
    title: "",
    description: "",
    budget: "",
    currency: "IDR",
    deadline: "",
    requirements: "",
    is_public: true,
  });

  const update = (field: string, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const canProceed = () => {
    if (step === 0) return form.title.trim().length >= 3;
    if (step === 1) return true;
    return true;
  };

  const handleSubmit = async () => {
    if (!profile?.id) return;
    setSubmitting(true);
    const { error } = await supabase.from("campaigns").insert({
      brand_id: profile.id,
      title: form.title,
      description: form.description || null,
      budget: form.budget ? Number(form.budget) : null,
      currency: form.currency,
      deadline: form.deadline || null,
      requirements: form.requirements || null,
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
                  <Label htmlFor="description">Brief / Description</Label>
                  <Textarea id="description" placeholder="Describe what you're looking for..." rows={5} value={form.description} onChange={(e) => update("description", e.target.value)} />
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="budget">Budget</Label>
                    <Input id="budget" type="number" placeholder="5000000" value={form.budget} onChange={(e) => update("budget", e.target.value)} />
                  </div>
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
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deadline">Deadline</Label>
                  <Input id="deadline" type="date" value={form.deadline} onChange={(e) => update("deadline", e.target.value)} />
                </div>
              </>
            )}

            {step === 2 && (
              <div className="space-y-2">
                <Label htmlFor="requirements">Creator Requirements</Label>
                <Textarea id="requirements" placeholder="Minimum follower count, niche, content style..." rows={5} value={form.requirements} onChange={(e) => update("requirements", e.target.value)} />
                <div className="flex items-center gap-2 mt-4">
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
                    <p className="text-sm text-muted-foreground">Brief</p>
                    <p className="text-foreground">{form.description}</p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  {form.budget && (
                    <div className="rounded-xl bg-accent/50 p-4 space-y-1">
                      <p className="text-sm text-muted-foreground">Budget</p>
                      <p className="font-semibold text-foreground">{form.currency} {Number(form.budget).toLocaleString("id-ID")}</p>
                    </div>
                  )}
                  {form.deadline && (
                    <div className="rounded-xl bg-accent/50 p-4 space-y-1">
                      <p className="text-sm text-muted-foreground">Deadline</p>
                      <p className="font-semibold text-foreground">{form.deadline}</p>
                    </div>
                  )}
                </div>
                {form.requirements && (
                  <div className="rounded-xl bg-accent/50 p-4 space-y-2">
                    <p className="text-sm text-muted-foreground">Requirements</p>
                    <p className="text-foreground">{form.requirements}</p>
                  </div>
                )}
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
