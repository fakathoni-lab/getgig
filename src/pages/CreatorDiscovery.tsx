import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Star, Users, MapPin, Clock, CheckCircle2,
  SlidersHorizontal, X, Play, ShieldCheck, Send, Heart,
  Instagram, Youtube, Video, Filter, ChevronDown,
  Briefcase, DollarSign, TrendingUp, Award
} from "lucide-react";

const tierConfig: Record<string, { color: string; label: string; icon: string }> = {
  bronze: { color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400", label: "Bronze", icon: "🥉" },
  silver: { color: "bg-slate-100 text-slate-700 dark:bg-slate-800/60 dark:text-slate-300", label: "Silver", icon: "🥈" },
  gold: { color: "bg-yellow-50 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400", label: "Gold", icon: "🥇" },
  diamond: { color: "bg-primary/10 text-primary", label: "Diamond", icon: "💎" },
};

const CreatorDiscovery = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [nicheFilter, setNicheFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const [priceRange, setPriceRange] = useState([0, 500]);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCreator, setSelectedCreator] = useState<any>(null);
  const [selectedCreators, setSelectedCreators] = useState<Set<string>>(new Set());

  const { data: creators = [], isLoading } = useQuery({
    queryKey: ["creators-discovery"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("creator_profiles")
        .select("*, profiles:user_id(full_name, avatar_url, bio)")
        .order("trust_score", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const uniqueNiches = useMemo(() => {
    const niches = new Set<string>();
    creators.forEach((c: any) => {
      if (c.niche && Array.isArray(c.niche)) {
        c.niche.forEach((n: string) => niches.add(n));
      }
    });
    return [...niches];
  }, [creators]);

  const filtered = useMemo(() => creators.filter((c: any) => {
    const profile = c.profiles;
    const matchesSearch =
      !searchQuery ||
      profile?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.niche || []).some((n: string) => n.toLowerCase().includes(searchQuery.toLowerCase())) ||
      profile?.bio?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesNiche = nicheFilter === "all" || (c.niche || []).includes(nicheFilter);
    const matchesTier = tierFilter === "all" || c.trust_tier === tierFilter;
    const matchesPrice = (c.base_rate_per_post || 0) >= priceRange[0] && (c.base_rate_per_post || 0) <= priceRange[1];
    return matchesSearch && matchesNiche && matchesTier && matchesPrice;
  }), [creators, searchQuery, nicheFilter, tierFilter, priceRange]);

  const toggleSelect = (id: string) => {
    setSelectedCreators(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const clearFilters = () => {
    setSearchQuery(""); setNicheFilter("all"); setTierFilter("all"); setPriceRange([0, 500]);
  };

  const activeFilterCount = [nicheFilter !== "all", tierFilter !== "all", priceRange[0] > 0 || priceRange[1] < 500].filter(Boolean).length;

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">
              Creator Marketplace
            </h1>
            <p className="text-muted-foreground mt-1">
              Discover verified UGC creators. Filter, compare, and invite to campaigns.
            </p>
          </div>
          {selectedCreators.size > 0 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Button className="rounded-full gap-2">
                <Send className="h-4 w-4" />
                Invite {selectedCreators.size} to Campaign
              </Button>
            </motion.div>
          )}
        </div>

        {/* Search & Filter Bar */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, niche, or keyword..."
                className="pl-10 h-11 rounded-xl bg-card border-border"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button
              variant={showFilters ? "default" : "outline"}
              className="rounded-xl h-11 gap-2"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="hidden sm:inline">Filters</span>
              {activeFilterCount > 0 && (
                <span className="h-5 w-5 rounded-full bg-primary-foreground text-primary text-xs flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 rounded-xl border border-border bg-card space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Niche</label>
                      <Select value={nicheFilter} onValueChange={setNicheFilter}>
                        <SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Niches</SelectItem>
                          {uniqueNiches.map((n) => (
                            <SelectItem key={n} value={n}>{n}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Trust Tier</label>
                      <Select value={tierFilter} onValueChange={setTierFilter}>
                        <SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Tiers</SelectItem>
                          <SelectItem value="diamond">💎 Diamond</SelectItem>
                          <SelectItem value="gold">🥇 Gold</SelectItem>
                          <SelectItem value="silver">🥈 Silver</SelectItem>
                          <SelectItem value="bronze">🥉 Bronze</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Rate: ${priceRange[0]} – ${priceRange[1] === 500 ? "500+" : priceRange[1]}
                      </label>
                      <div className="pt-2 px-1">
                        <Slider value={priceRange} onValueChange={setPriceRange} max={500} step={10} className="w-full" />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <p className="text-xs text-muted-foreground">{filtered.length} creator{filtered.length !== 1 ? "s" : ""} found</p>
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs h-7 gap-1">
                      <X className="h-3 w-3" /> Clear all
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Results */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground font-medium">
            {isLoading ? "Loading..." : `${filtered.length} creators available`}
          </p>
          {selectedCreators.size > 0 && (
            <Button variant="ghost" size="sm" className="text-xs" onClick={() => setSelectedCreators(new Set())}>
              Clear selection ({selectedCreators.size})
            </Button>
          )}
        </div>

        {/* Creator Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-72 bg-muted animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Users className="h-7 w-7 text-muted-foreground/50" />
            </div>
            <p className="text-lg font-semibold text-foreground">No creators found</p>
            <p className="text-muted-foreground text-sm mt-1">Adjust your filters or try a different search.</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={clearFilters}>Clear filters</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((creator: any, index: number) => {
              const profile = creator.profiles;
              const tier = tierConfig[creator.trust_tier] || tierConfig.bronze;
              const isSelected = selectedCreators.has(creator.id);
              const totalFollowers = (creator.follower_count_ig || 0) + (creator.follower_count_tiktok || 0);

              return (
                <motion.div
                  key={creator.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03, duration: 0.3 }}
                >
                  <Card
                    className={`group relative overflow-hidden rounded-2xl transition-all duration-200 hover:shadow-lg hover:-translate-y-1 cursor-pointer ${
                      isSelected ? "ring-2 ring-primary shadow-lg" : ""
                    }`}
                    onClick={() => setSelectedCreator(creator)}
                  >
                    <div className="h-1 bg-gradient-to-r from-primary to-primary/40" />
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="relative">
                          <Avatar className="h-12 w-12 ring-2 ring-border">
                            {profile?.avatar_url ? (
                              <AvatarImage src={profile.avatar_url} alt={profile?.full_name} />
                            ) : null}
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
                          <p className="text-xs text-muted-foreground truncate capitalize">
                            {(creator.niche || []).join(", ") || "General"}
                          </p>
                        </div>
                        <Badge className={`shrink-0 text-[10px] px-2 py-0.5 border-0 ${tier.color}`}>
                          {tier.icon} {tier.label}
                        </Badge>
                      </div>

                      {profile?.bio && (
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{profile.bio}</p>
                      )}

                      <div className="flex items-center gap-3 text-xs">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Star className="h-3 w-3 text-primary fill-primary" />
                          <span className="font-semibold text-foreground">{Number(creator.trust_score).toFixed(1)}</span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Users className="h-3 w-3" />
                          <span>{totalFollowers.toLocaleString()}</span>
                        </div>
                      </div>

                      <Separator />

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-foreground">
                            Rp {Number(creator.base_rate_per_post || 0).toLocaleString("id-ID")}
                          </span>
                          <span className="text-[10px] text-muted-foreground">/post</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {creator.follower_count_ig > 0 && <Instagram className="h-3.5 w-3.5 text-muted-foreground" />}
                          {creator.follower_count_tiktok > 0 && <Video className="h-3.5 w-3.5 text-muted-foreground" />}
                        </div>
                      </div>

                      <div className="flex gap-2 pt-1">
                        <Button
                          size="sm"
                          className="flex-1 rounded-lg text-xs h-8"
                          onClick={(e) => { e.stopPropagation(); setSelectedCreator(creator); }}
                        >
                          View Profile
                        </Button>
                        <Button
                          size="sm"
                          variant={isSelected ? "default" : "outline"}
                          className="rounded-lg text-xs h-8 gap-1"
                          onClick={(e) => { e.stopPropagation(); toggleSelect(creator.id); }}
                        >
                          {isSelected ? <CheckCircle2 className="h-3 w-3" /> : <Send className="h-3 w-3" />}
                          <span className="hidden sm:inline">{isSelected ? "Selected" : "Invite"}</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Creator Profile Dialog */}
      <Dialog open={!!selectedCreator} onOpenChange={() => setSelectedCreator(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
          {selectedCreator && <CreatorProfileDetail creator={selectedCreator} />}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

const CreatorProfileDetail = ({ creator }: { creator: any }) => {
  const profile = creator.profiles;
  const tier = tierConfig[creator.trust_tier] || tierConfig.bronze;
  const totalFollowers = (creator.follower_count_ig || 0) + (creator.follower_count_tiktok || 0);

  const stats = [
    { label: "Trust Score", value: Number(creator.trust_score).toFixed(1), icon: Star, accent: true },
    { label: "Followers", value: totalFollowers.toLocaleString(), icon: Users },
    { label: "Engagement", value: `${Number(creator.engagement_rate || 0).toFixed(1)}%`, icon: TrendingUp },
    { label: "Avg. Delivery", value: "48h", icon: Clock },
  ];

  return (
    <div>
      <div className="relative h-28 bg-gradient-to-br from-primary/20 via-primary/10 to-accent">
        <div className="absolute -bottom-10 left-6">
          <Avatar className="h-20 w-20 ring-4 ring-card">
            {profile?.avatar_url ? (
              <AvatarImage src={profile.avatar_url} alt={profile?.full_name} />
            ) : null}
            <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
              {profile?.full_name?.[0]?.toUpperCase() || "?"}
            </AvatarFallback>
          </Avatar>
        </div>
        <div className="absolute top-4 right-4">
          <Badge className={`${tier.color} border-0`}>{tier.icon} {tier.label} Creator</Badge>
        </div>
      </div>

      <div className="pt-14 px-6 pb-6 space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-foreground flex items-center gap-2">
              {profile?.full_name || "Creator"}
              {(creator.trust_tier === "diamond" || creator.trust_tier === "gold") && (
                <ShieldCheck className="h-5 w-5 text-primary" />
              )}
            </h2>
            <p className="text-sm text-muted-foreground capitalize">
              {(creator.niche || []).join(", ") || "General"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-extrabold text-foreground">Rp {Number(creator.base_rate_per_post || 0).toLocaleString("id-ID")}</p>
            <p className="text-xs text-muted-foreground">per post</p>
          </div>
        </div>

        {profile?.bio && (
          <p className="text-sm text-muted-foreground leading-relaxed">{profile.bio}</p>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="p-3 rounded-xl bg-muted/50 text-center space-y-1">
              <s.icon className={`h-4 w-4 mx-auto ${s.accent ? "text-primary fill-primary" : "text-muted-foreground"}`} />
              <p className="text-lg font-bold text-foreground">{s.value}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="gap-1 text-xs py-1 px-3 rounded-lg">
            <ShieldCheck className="h-3 w-3 text-primary" /> Verified Creator
          </Badge>
          <Badge variant="outline" className="gap-1 text-xs py-1 px-3 rounded-lg">
            <CheckCircle2 className="h-3 w-3 text-primary" /> Content Licensed
          </Badge>
          <Badge variant="outline" className="gap-1 text-xs py-1 px-3 rounded-lg">
            <Clock className="h-3 w-3 text-primary" /> Fast Delivery
          </Badge>
        </div>

        <Separator />

        <div className="flex gap-3">
          <Button className="flex-1 rounded-xl h-11 gap-2 font-semibold">
            <Send className="h-4 w-4" /> Invite to Campaign
          </Button>
          <Button variant="outline" className="rounded-xl h-11 gap-2">
            <Heart className="h-4 w-4" /> Save
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CreatorDiscovery;
