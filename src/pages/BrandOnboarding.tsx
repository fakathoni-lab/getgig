import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Building2,
  Globe,
  Briefcase,
  DollarSign,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ImageIcon,
} from "lucide-react";

const INDUSTRY_OPTIONS = [
  "Beauty & Skincare", "Fashion & Apparel", "Food & Beverage", "Technology",
  "Gaming", "Fitness & Wellness", "Travel & Hospitality", "Lifestyle",
  "Education", "Finance & Fintech", "Entertainment", "Health & Pharma",
  "Automotive", "Home & Living", "E-commerce",
];

const BUDGET_RANGES = [
  "< Rp 5.000.000",
  "Rp 5.000.000 – Rp 20.000.000",
  "Rp 20.000.000 – Rp 50.000.000",
  "Rp 50.000.000 – Rp 100.000.000",
  "> Rp 100.000.000",
];

const STEPS = [
  { label: "Company Info", icon: Building2 },
  { label: "Industry", icon: Briefcase },
  { label: "Budget", icon: DollarSign },
  { label: "Review", icon: CheckCircle2 },
];

const BrandOnboarding = () => {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [companyName, setCompanyName] = useState("");
  const [website, setWebsite] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [industry, setIndustry] = useState("");
  const [budgetRange, setBudgetRange] = useState("");

  if (!user) { navigate("/login"); return null; }

  const canNext = () => {
    if (step === 0) return companyName.trim().length >= 2;
    if (step === 1) return !!industry;
    if (step === 2) return !!budgetRange;
    return true;
  };

  const handleSubmit = async () => {
    if (!profile?.id) return;
    setSubmitting(true);

    const { error } = await supabase
      .from("brand_profiles")
      .update({
        company_name: companyName.trim(),
        website: website.trim() || null,
        logo_url: logoUrl.trim() || null,
        industry,
        monthly_budget_range: budgetRange,
      })
      .eq("user_id", profile.id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      setSubmitting(false);
      return;
    }

    await supabase
      .from("profiles")
      .update({ onboarding_completed: true })
      .eq("id", profile.id);

    await refreshProfile();
    toast({ title: "Company profile complete! 🎉", description: "Welcome to Giggo. Start discovering creators." });
    navigate("/dashboard");
    setSubmitting(false);
  };

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-extrabold text-foreground">Set Up Your Brand</h1>
            <p className="text-sm text-muted-foreground">
              Step {step + 1} of {STEPS.length} — {STEPS[step].label}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
            Skip for now
          </Button>
        </div>
        <div className="max-w-2xl mx-auto px-4 pb-3">
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 flex items-start justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          {/* Step 0: Company Info */}
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Tell us about your company</h2>
                <p className="text-muted-foreground mt-1">
                  This information will be visible to creators on the marketplace.
                </p>
              </div>

              <Card>
                <CardContent className="p-6 space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="company" className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-primary" /> Company name *
                    </Label>
                    <Input
                      id="company"
                      placeholder="e.g. PT Awesome Brand"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="website" className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-primary" /> Website
                    </Label>
                    <Input
                      id="website"
                      placeholder="https://yourbrand.com"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="logo" className="flex items-center gap-2">
                      <ImageIcon className="h-4 w-4 text-primary" /> Logo URL
                    </Label>
                    <Input
                      id="logo"
                      placeholder="https://yourbrand.com/logo.png"
                      value={logoUrl}
                      onChange={(e) => setLogoUrl(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Paste a direct link to your company logo image
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 1: Industry */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">What industry are you in?</h2>
                <p className="text-muted-foreground mt-1">
                  This helps us match you with creators in the right niche.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {INDUSTRY_OPTIONS.map((ind) => (
                  <Badge
                    key={ind}
                    variant={industry === ind ? "default" : "outline"}
                    className={`cursor-pointer text-sm px-4 py-2 transition-all ${
                      industry === ind
                        ? "bg-primary text-primary-foreground hover:bg-primary/90"
                        : "hover:bg-accent hover:text-accent-foreground"
                    }`}
                    onClick={() => setIndustry(ind)}
                  >
                    {ind}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Budget */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Monthly creator budget</h2>
                <p className="text-muted-foreground mt-1">
                  How much do you plan to spend on creator campaigns each month?
                </p>
              </div>
              <div className="grid gap-3">
                {BUDGET_RANGES.map((range) => (
                  <Card
                    key={range}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      budgetRange === range
                        ? "ring-2 ring-primary border-primary"
                        : "border-border"
                    }`}
                    onClick={() => setBudgetRange(range)}
                  >
                    <CardContent className="flex items-center gap-3 p-4">
                      <DollarSign className={`h-5 w-5 ${budgetRange === range ? "text-primary" : "text-muted-foreground"}`} />
                      <span className={`font-medium ${budgetRange === range ? "text-foreground" : "text-muted-foreground"}`}>
                        {range}
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Review your brand profile</h2>
                <p className="text-muted-foreground mt-1">
                  Make sure everything looks good before going live.
                </p>
              </div>

              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-4">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Logo" className="h-14 w-14 rounded-lg object-cover border border-border" />
                    ) : (
                      <div className="h-14 w-14 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Building2 className="h-7 w-7 text-primary" />
                      </div>
                    )}
                    <div>
                      <p className="text-lg font-bold text-foreground">{companyName}</p>
                      {website && (
                        <p className="text-sm text-primary">{website}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Industry</p>
                      <Badge variant="secondary" className="mt-1">{industry}</Badge>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Monthly Budget</p>
                      <p className="text-foreground font-semibold mt-1">{budgetRange}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            <Button
              variant="ghost"
              onClick={() => setStep(step - 1)}
              disabled={step === 0}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>

            {step < STEPS.length - 1 ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={!canNext()}
                className="gap-2 rounded-full px-6"
              >
                Next <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                className="gap-2 rounded-full px-6"
              >
                {submitting ? "Saving..." : "Complete Profile"} <CheckCircle2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrandOnboarding;
