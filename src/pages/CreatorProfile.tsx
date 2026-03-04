import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import InviteToCampaignModal from "@/components/creators/InviteToCampaignModal";
import TrustScoreRadar from "@/components/creators/TrustScoreRadar";
import {
  Star, Users, TrendingUp, Clock, ShieldCheck, CheckCircle2,
  ArrowLeft, Send, Briefcase, ExternalLink,
} from "lucide-react";

const tierConfig: Record<string, { color: string; label: string; icon: string }> = {
  bronze: { color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400", label: "Bronze", icon: "🥉" },
  silver: { color: "bg-slate-100 text-slate-700 dark:bg-slate-800/60 dark:text-slate-300", label: "Silver", icon: "🥈" },
  gold: { color: "bg-yellow-50 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400", label: "Gold", icon: "🥇" },
  diamond: { color: "bg-primary/10 text-primary", label: "Diamond", icon: "💎" },
};

const formatFollowers = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
};

const CreatorProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showInvite, setShowInvite] = useState(false);

  const { data: creator, isLoading } = useQuery({
    queryKey: ["creator-profile", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("creator_profiles")
        .select("*, profiles:user_id(full_name, avatar_url, bio)")
        .eq("id", id!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: campaignCount = 0 } = useQuery({
    queryKey: ["creator-campaign-count", id],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("campaign_applications")
        .select("id", { count: "exact", head: true })
        .eq("creator_id", id!)
        .eq("status", "accepted");
      if (error) throw error;
      return count || 0;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto">
          <div className="h-64 bg-muted animate-pulse rounded-2xl" />
        </div>
      </DashboardLayout>
    );
  }

  if (!creator) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <p className="text-lg font-semibold text-foreground">Creator not found</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate("/creators")}>
            Back to Creators
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const profile = creator.profiles as any;
  const tier = tierConfig[creator.trust_tier] || tierConfig.bronze;
  const totalFollowers = (creator.follower_count_ig || 0) + (creator.follower_count_tiktok || 0);
  const portfolioUrls = Array.isArray(creator.portfolio_urls) ? creator.portfolio_urls : [];

  const stats = [
    { label: "Trust Score", value: Number(creator.trust_score).toFixed(1), icon: Star, accent: true },
    { label: "Followers", value: formatFollowers(totalFollowers), icon: Users },
    { label: "Engagement", value: `${Number(creator.engagement_rate || 0).toFixed(1)}%`, icon: TrendingUp },
    { label: "Campaigns", value: String(campaignCount), icon: Briefcase },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Button variant="ghost" className="gap-2 text-muted-foreground" onClick={() => navigate("/creators")}>
          <ArrowLeft className="h-4 w-4" /> Back to Creators
        </Button>

        {/* Header */}
        <Card className="overflow-hidden rounded-2xl">
          <div className="relative h-32 bg-gradient-to-br from-primary/20 via-primary/10 to-accent">
            <div className="absolute -bottom-10 left-6">
              <Avatar className="h-20 w-20 ring-4 ring-card">
                {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt={profile?.full_name} />}
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                  {profile?.full_name?.[0]?.toUpperCase() || "?"}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="absolute top-4 right-4">
              <Badge className={`${tier.color} border-0`}>{tier.icon} {tier.label} Creator</Badge>
            </div>
          </div>

          <CardContent className="pt-14 pb-6 px-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <h1 className="text-xl font-extrabold text-foreground flex items-center gap-2">
                  {profile?.full_name || "Creator"}
                  {(creator.trust_tier === "diamond" || creator.trust_tier === "gold") && (
                    <ShieldCheck className="h-5 w-5 text-primary" />
                  )}
                </h1>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(creator.niche || []).map((n: string) => (
                    <Badge key={n} variant="secondary" className="text-xs capitalize">{n}</Badge>
                  ))}
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-extrabold text-foreground">
                  Rp {Number(creator.base_rate_per_post || 0).toLocaleString("id-ID")}
                </p>
                <p className="text-xs text-muted-foreground">per post</p>
              </div>
            </div>

            {profile?.bio && (
              <p className="text-sm text-muted-foreground leading-relaxed">{profile.bio}</p>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {stats.map((s) => (
                <div key={s.label} className="p-3 rounded-xl bg-muted/50 text-center space-y-1">
                  <s.icon className={`h-4 w-4 mx-auto ${s.accent ? "text-primary fill-primary" : "text-muted-foreground"}`} />
                  <p className="text-lg font-bold text-foreground">{s.value}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Trust Score Radar Chart */}
            <TrustScoreRadar
              trustScore={Number(creator.trust_score) || 0}
              trustTier={creator.trust_tier}
            />

            {/* Trust Score Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-muted-foreground uppercase tracking-wider">Trust Score</span>
                <span className="font-bold text-foreground">{Number(creator.trust_score).toFixed(1)} / 100</span>
              </div>
              <Progress value={Number(creator.trust_score)} className="h-2" />
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="gap-1 text-xs py-1 px-3 rounded-lg">
                <ShieldCheck className="h-3 w-3 text-primary" /> Verified
              </Badge>
              <Badge variant="outline" className="gap-1 text-xs py-1 px-3 rounded-lg">
                <CheckCircle2 className="h-3 w-3 text-primary" /> Content Licensed
              </Badge>
              {creator.is_available && (
                <Badge variant="outline" className="gap-1 text-xs py-1 px-3 rounded-lg">
                  <Clock className="h-3 w-3 text-primary" /> Available Now
                </Badge>
              )}
            </div>

            <Separator />

            <Button className="w-full sm:w-auto rounded-xl h-11 gap-2 font-semibold" onClick={() => setShowInvite(true)}>
              <Send className="h-4 w-4" /> Invite to Campaign
            </Button>
          </CardContent>
        </Card>

        {/* Portfolio */}
        {portfolioUrls.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">Portfolio</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {portfolioUrls.map((url: string, i: number) => {
                const isImage = /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i.test(url);
                return isImage ? (
                  <div key={i} className="rounded-xl overflow-hidden border border-border aspect-square bg-muted">
                    <img src={url} alt={`Portfolio ${i + 1}`} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-4 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors text-sm text-foreground"
                  >
                    <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="truncate">{url}</span>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <InviteToCampaignModal
        open={showInvite}
        onOpenChange={setShowInvite}
        creatorId={creator.id}
        creatorName={profile?.full_name || "Creator"}
      />
    </DashboardLayout>
  );
};

export default CreatorProfile;
