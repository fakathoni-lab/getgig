import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Sparkles,
  Instagram,
  Music2,
  DollarSign,
  LinkIcon,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  X,
} from "lucide-react";

const NICHE_OPTIONS = [
  "Beauty", "Fashion", "Food & Beverage", "Tech", "Gaming",
  "Fitness", "Travel", "Lifestyle", "Parenting", "Education",
  "Finance", "Entertainment", "Health", "Automotive", "Home & Living",
];

const STEPS = [
  { label: "Niche", icon: Sparkles },
  { label: "Rates & Socials", icon: DollarSign },
  { label: "Portfolio", icon: LinkIcon },
  { label: "Review", icon: CheckCircle2 },
];

const CreatorOnboarding = () => {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [niches, setNiches] = useState<string[]>([]);
  const [bio, setBio] = useState(profile?.bio || "");
  const [baseRate, setBaseRate] = useState("");
  const [followerIg, setFollowerIg] = useState("");
  const [followerTiktok, setFollowerTiktok] = useState("");
  const [engagementRate, setEngagementRate] = useState("");
  const [portfolioUrls, setPortfolioUrls] = useState<string[]>([""]);

  if (!user) { navigate("/login"); return null; }

  const toggleNiche = (n: string) => {
    setNiches((prev) =>
      prev.includes(n) ? prev.filter((x) => x !== n) : prev.length < 5 ? [...prev, n] : prev
    );
  };

  const addPortfolioField = () => {
    if (portfolioUrls.length < 5) setPortfolioUrls([...portfolioUrls, ""]);
  };

  const updatePortfolio = (i: number, val: string) => {
    const copy = [...portfolioUrls];
    copy[i] = val;
    setPortfolioUrls(copy);
  };

  const removePortfolio = (i: number) => {
    setPortfolioUrls(portfolioUrls.filter((_, idx) => idx !== i));
  };

  const canNext = () => {
    if (step === 0) return niches.length >= 1;
    if (step === 1) return !!baseRate;
    return true;
  };

  const handleSubmit = async () => {
    if (!profile?.id) return;
    setSubmitting(true);

    const cleanUrls = portfolioUrls.filter((u) => u.trim().length > 0);

    const { error } = await supabase
      .from("creator_profiles")
      .update({
        niche: niches,
        base_rate_per_post: parseFloat(baseRate) || 0,
        follower_count_ig: parseInt(followerIg) || 0,
        follower_count_tiktok: parseInt(followerTiktok) || 0,
        engagement_rate: parseFloat(engagementRate) || 0,
        portfolio_urls: cleanUrls,
      })
      .eq("user_id", profile.id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      setSubmitting(false);
      return;
    }

    // Update bio + onboarding flag on profiles
    await supabase
      .from("profiles")
      .update({ bio, onboarding_completed: true })
      .eq("id", profile.id);

    await refreshProfile();
    toast({ title: "Profile complete! 🎉", description: "Welcome to Giggo. Let's find you some deals." });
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
            <h1 className="text-lg font-extrabold text-foreground">Complete Your Profile</h1>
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
          {/* Step 0: Niche */}
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">What's your niche?</h2>
                <p className="text-muted-foreground mt-1">
                  Pick up to 5 categories that describe your content. This helps brands find you.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {NICHE_OPTIONS.map((n) => (
                  <Badge
                    key={n}
                    variant={niches.includes(n) ? "default" : "outline"}
                    className={`cursor-pointer text-sm px-4 py-2 transition-all ${
                      niches.includes(n)
                        ? "bg-primary text-primary-foreground hover:bg-primary/90"
                        : "hover:bg-accent hover:text-accent-foreground"
                    }`}
                    onClick={() => toggleNiche(n)}
                  >
                    {n}
                  </Badge>
                ))}
              </div>
              {niches.length > 0 && (
                <p className="text-sm text-muted-foreground">{niches.length}/5 selected</p>
              )}

              <div className="space-y-2">
                <Label htmlFor="bio">Short bio</Label>
                <Textarea
                  id="bio"
                  placeholder="Tell brands about yourself in 2-3 sentences..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value.slice(0, 300))}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground text-right">{bio.length}/300</p>
              </div>
            </div>
          )}

          {/* Step 1: Rates & Socials */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Set your rates & socials</h2>
                <p className="text-muted-foreground mt-1">
                  Help brands understand your reach and pricing.
                </p>
              </div>

              <Card>
                <CardContent className="p-6 space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="rate" className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-primary" /> Base rate per post (IDR)
                    </Label>
                    <Input
                      id="rate"
                      type="number"
                      placeholder="e.g. 500000"
                      value={baseRate}
                      onChange={(e) => setBaseRate(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="ig" className="flex items-center gap-2">
                        <Instagram className="h-4 w-4 text-primary" /> Instagram followers
                      </Label>
                      <Input
                        id="ig"
                        type="number"
                        placeholder="e.g. 10000"
                        value={followerIg}
                        onChange={(e) => setFollowerIg(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tiktok" className="flex items-center gap-2">
                        <Music2 className="h-4 w-4 text-primary" /> TikTok followers
                      </Label>
                      <Input
                        id="tiktok"
                        type="number"
                        placeholder="e.g. 5000"
                        value={followerTiktok}
                        onChange={(e) => setFollowerTiktok(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="er">Engagement rate (%)</Label>
                    <Input
                      id="er"
                      type="number"
                      step="0.1"
                      placeholder="e.g. 4.5"
                      value={engagementRate}
                      onChange={(e) => setEngagementRate(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Step 2: Portfolio */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Add portfolio links</h2>
                <p className="text-muted-foreground mt-1">
                  Share links to your best work — Instagram posts, TikTok videos, YouTube, etc.
                </p>
              </div>

              <div className="space-y-3">
                {portfolioUrls.map((url, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <LinkIcon className="h-4 w-4 text-muted-foreground shrink-0" />
                    <Input
                      placeholder="https://instagram.com/p/..."
                      value={url}
                      onChange={(e) => updatePortfolio(i, e.target.value)}
                    />
                    {portfolioUrls.length > 1 && (
                      <Button variant="ghost" size="icon" onClick={() => removePortfolio(i)}>
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {portfolioUrls.length < 5 && (
                <Button variant="outline" size="sm" onClick={addPortfolioField}>
                  + Add another link
                </Button>
              )}
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Review your profile</h2>
                <p className="text-muted-foreground mt-1">
                  Make sure everything looks good before you go live.
                </p>
              </div>

              <Card>
                <CardContent className="p-6 space-y-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Niche</p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {niches.map((n) => (
                        <Badge key={n} variant="secondary">{n}</Badge>
                      ))}
                    </div>
                  </div>

                  {bio && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Bio</p>
                      <p className="text-foreground mt-1">{bio}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Base Rate</p>
                      <p className="text-foreground font-semibold">
                        Rp {parseInt(baseRate || "0").toLocaleString("id-ID")}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Engagement Rate</p>
                      <p className="text-foreground font-semibold">{engagementRate || "0"}%</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Instagram</p>
                      <p className="text-foreground font-semibold">
                        {parseInt(followerIg || "0").toLocaleString("id-ID")} followers
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">TikTok</p>
                      <p className="text-foreground font-semibold">
                        {parseInt(followerTiktok || "0").toLocaleString("id-ID")} followers
                      </p>
                    </div>
                  </div>

                  {portfolioUrls.filter((u) => u.trim()).length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Portfolio</p>
                      <ul className="mt-1 space-y-1">
                        {portfolioUrls.filter((u) => u.trim()).map((u, i) => (
                          <li key={i} className="text-sm text-primary truncate">{u}</li>
                        ))}
                      </ul>
                    </div>
                  )}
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

export default CreatorOnboarding;
