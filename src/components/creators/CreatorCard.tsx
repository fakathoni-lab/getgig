import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Star, Users, TrendingUp, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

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

interface Props {
  creator: any;
  index: number;
}

const CreatorCard = ({ creator, index }: Props) => {
  const profile = creator.profiles;
  const tier = tierConfig[creator.trust_tier] || tierConfig.bronze;
  const totalFollowers = (creator.follower_count_ig || 0) + (creator.follower_count_tiktok || 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.3 }}
    >
      <Card className="group relative overflow-hidden rounded-2xl transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
        <div className="h-1 bg-gradient-to-r from-primary to-primary/40" />
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div className="relative">
              <Avatar className="h-12 w-12 ring-2 ring-border">
                {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt={profile?.full_name} />}
                <AvatarFallback className="bg-primary/10 text-primary font-bold">
                  {profile?.full_name?.[0]?.toUpperCase() || "?"}
                </AvatarFallback>
              </Avatar>
              {(creator.trust_tier === "diamond" || creator.trust_tier === "gold") && (
                <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-primary flex items-center justify-center">
                  <CheckCircle2 className="h-3 w-3 text-primary-foreground" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-sm text-foreground truncate">{profile?.full_name || "Creator"}</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {(creator.niche || []).slice(0, 3).map((n: string) => (
                  <Badge key={n} variant="secondary" className="text-[10px] px-1.5 py-0 capitalize">
                    {n}
                  </Badge>
                ))}
              </div>
            </div>
            <Badge className={`shrink-0 text-[10px] px-2 py-0.5 border-0 ${tier.color}`}>
              {tier.icon} {tier.label}
            </Badge>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Users className="h-3 w-3" />
              <span className="font-semibold text-foreground">{formatFollowers(totalFollowers)}</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <TrendingUp className="h-3 w-3" />
              <span>{Number(creator.engagement_rate || 0).toFixed(1)}%</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Star className="h-3 w-3 text-primary fill-primary" />
              <span className="font-semibold text-foreground">{Number(creator.trust_score).toFixed(1)}</span>
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-bold text-foreground">
                Rp {Number(creator.base_rate_per_post || 0).toLocaleString("id-ID")}
              </span>
              <span className="text-[10px] text-muted-foreground ml-1">/post</span>
            </div>
            <Button asChild size="sm" className="rounded-lg text-xs h-8">
              <Link to={`/creators/${creator.id}`}>View Profile</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default CreatorCard;
