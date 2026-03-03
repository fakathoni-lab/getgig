import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import GiggoNavbar from "@/components/GiggoNavbar";
import GiggoFooter from "@/components/GiggoFooter";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Star, Users, MapPin, Clock, CheckCircle2,
  SlidersHorizontal, X, ShieldCheck, Send, Heart,
  Instagram, Youtube, Video, Briefcase, ArrowRight
} from "lucide-react";

const tierConfig: Record<string, { color: string; label: string; icon: string }> = {
  bronze: { color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400", label: "Bronze", icon: "🥉" },
  silver: { color: "bg-slate-100 text-slate-700 dark:bg-slate-800/60 dark:text-slate-300", label: "Silver", icon: "🥈" },
  gold: { color: "bg-yellow-50 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400", label: "Gold", icon: "🥇" },
  diamond: { color: "bg-primary/10 text-primary", label: "Diamond", icon: "💎" },
};

const platformIcons: Record<string, React.ReactNode> = {
  instagram: <Instagram className="h-3.5 w-3.5" />,
  youtube: <Youtube className="h-3.5 w-3.5" />,
  tiktok: <Video className="h-3.5 w-3.5" />,
};

const PublicCreators = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [nicheFilter, setNicheFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [priceRange, setPriceRange] = useState([0, 500]);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCreator, setSelectedCreator] = useState<any>(null);

  const { data: creators = [], isLoading } = useQuery({
    queryKey: ["public-creators"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("creators")
        .select("*, profiles(display_name, avatar_url, location, bio, instagram_url, tiktok_url, youtube_url)")
        .order("trust_score", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const uniqueNiches = useMemo(() => [...new Set(creators.map((c: any) => c.niche).filter(Boolean))], [creators]);
  const uniquePlatforms = useMemo(() => [...new Set(creators.map((c: any) => c.platform).filter(Boolean))], [creators]);

  const filtered = useMemo(() => creators.filter((c: any) => {
    const profile = c.profiles;
    const matchesSearch =
      !searchQuery ||
      profile?.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.niche?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      profile?.bio?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesNiche = nicheFilter === "all" || c.niche === nicheFilter;
    const matchesTier = tierFilter === "all" || c.tier === tierFilter;
    const matchesPlatform = platformFilter === "all" || c.platform === platformFilter;
    const matchesPrice = (c.hourly_rate || 0) >= priceRange[0] && (c.hourly_rate || 0) <= priceRange[1];
    return matchesSearch && matchesNiche && matchesTier && matchesPlatform && matchesPrice;
  }), [creators, searchQuery, nicheFilter, tierFilter, platformFilter, priceRange]);

  const clearFilters = () => {
    setSearchQuery(""); setNicheFilter("all"); setTierFilter("all");
    setPlatformFilter("all"); setPriceRange([0, 500]);
  };

  const activeFilterCount = [nicheFilter !== "all", tierFilter !== "all", platformFilter !== "all", priceRange[0] > 0 || priceRange[1] < 500].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Browse Verified UGC Creators | Giggo Marketplace</title>
        <meta name="description" content="Discover top-rated, verified UGC creators for your brand campaigns. Filter by platform, niche, price, and trust tier. Start collaborating on Giggo today." />
        <link rel="canonical" href="https://rapid-site-grab.lovable.app/creators" />
        <meta property="og:title" content="Browse Verified UGC Creators | Giggo Marketplace" />
        <meta property="og:description" content="Discover top-rated, verified UGC creators for your brand campaigns. Filter by platform, niche, price, and trust tier." />
        <meta property="og:url" content="https://rapid-site-grab.lovable.app/creators" />
        <meta property="og:type" content="website" />
        <meta name="twitter:title" content="Browse Verified UGC Creators | Giggo Marketplace" />
        <meta name="twitter:description" content="Discover top-rated, verified UGC creators for your brand campaigns. Filter by platform, niche, price, and trust tier." />
      </Helmet>
      <GiggoNavbar />

      {/* Hero */}
      <section className="pt-28 pb-12 px-4">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <h1 className="text-3xl md:text-5xl font-extrabold text-foreground tracking-tight">
            Discover Verified UGC Creators
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Browse our curated network of high-performing creators. Find the perfect match for your brand, then sign up to start collaborating.
          </p>
        </div>
      </section>

      {/* Marketplace */}
      <section className="pb-20 px-4">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Search & Filter */}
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Platform</label>
                        <Select value={platformFilter} onValueChange={setPlatformFilter}>
                          <SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Platforms</SelectItem>
                            {uniquePlatforms.map((p) => (
                              <SelectItem key={p as string} value={p as string} className="capitalize">{p as string}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Niche</label>
                        <Select value={nicheFilter} onValueChange={setNicheFilter}>
                          <SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Niches</SelectItem>
                            {uniqueNiches.map((n) => (
                              <SelectItem key={n as string} value={n as string}>{n as string}</SelectItem>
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
                          Price range: ${priceRange[0]} – ${priceRange[1] === 500 ? "500+" : priceRange[1]}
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
          <p className="text-sm text-muted-foreground font-medium">
            {isLoading ? "Loading..." : `${filtered.length} creators available`}
          </p>

          {/* Grid */}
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
                const tier = tierConfig[creator.tier] || tierConfig.bronze;

                return (
                  <motion.div
                    key={creator.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03, duration: 0.3 }}
                  >
                    <Card
                      className="group relative overflow-hidden rounded-2xl transition-all duration-200 hover:shadow-lg hover:-translate-y-1 cursor-pointer"
                      onClick={() => setSelectedCreator(creator)}
                    >
                      <div className="h-1 bg-gradient-to-r from-primary to-primary/40" />
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="relative">
                            <Avatar className="h-12 w-12 ring-2 ring-border">
                              {profile?.avatar_url ? <AvatarImage src={profile.avatar_url} alt={profile?.display_name} /> : null}
                              <AvatarFallback className="bg-primary/10 text-primary font-bold">
                                {profile?.display_name?.[0]?.toUpperCase() || "?"}
                              </AvatarFallback>
                            </Avatar>
                            {(creator.tier === "diamond" || creator.tier === "gold") && (
                              <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-primary flex items-center justify-center">
                                <CheckCircle2 className="h-3 w-3 text-primary-foreground" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-sm text-foreground truncate">{profile?.display_name || "Creator"}</p>
                            <p className="text-xs text-muted-foreground truncate capitalize">{creator.niche || "General"}</p>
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
                            <span>{(creator.follower_count || 0).toLocaleString()}</span>
                          </div>
                          {profile?.location && (
                            <div className="flex items-center gap-1 text-muted-foreground truncate">
                              <MapPin className="h-3 w-3 shrink-0" />
                              <span className="truncate">{profile.location}</span>
                            </div>
                          )}
                        </div>

                        <Separator />

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-foreground">${creator.hourly_rate || 0}</span>
                            <span className="text-[10px] text-muted-foreground">/project</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {platformIcons[creator.platform] || <Video className="h-3.5 w-3.5" />}
                            <span className="text-[10px] text-muted-foreground">{creator.completed_gigs || 0} gigs</span>
                          </div>
                        </div>

                        <Button size="sm" className="w-full rounded-lg text-xs h-8" onClick={(e) => { e.stopPropagation(); setSelectedCreator(creator); }}>
                          View Profile
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* CTA Banner */}
          <div className="mt-12 rounded-2xl border border-border bg-card p-8 text-center space-y-4">
            <h2 className="text-2xl font-extrabold text-foreground">Ready to work with these creators?</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Sign up for free to invite creators to your campaigns, manage content, and track performance — all in one place.
            </p>
            <Button size="lg" className="rounded-full px-8 gap-2" onClick={() => navigate("/signup")}>
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Profile Dialog */}
      <Dialog open={!!selectedCreator} onOpenChange={() => setSelectedCreator(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
          {selectedCreator && (() => {
            const profile = selectedCreator.profiles;
            const tier = tierConfig[selectedCreator.tier] || tierConfig.bronze;
            const stats = [
              { label: "Trust Score", value: Number(selectedCreator.trust_score).toFixed(1), icon: Star, accent: true },
              { label: "Followers", value: (selectedCreator.follower_count || 0).toLocaleString(), icon: Users },
              { label: "Gigs Done", value: selectedCreator.completed_gigs || 0, icon: Briefcase },
              { label: "Avg. Delivery", value: "48h", icon: Clock },
            ];
            return (
              <div>
                <div className="relative h-28 bg-gradient-to-br from-primary/20 via-primary/10 to-accent">
                  <div className="absolute -bottom-10 left-6">
                    <Avatar className="h-20 w-20 ring-4 ring-card">
                      {profile?.avatar_url ? <AvatarImage src={profile.avatar_url} alt={profile?.display_name} /> : null}
                      <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                        {profile?.display_name?.[0]?.toUpperCase() || "?"}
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
                        {profile?.display_name || "Creator"}
                        {(selectedCreator.tier === "diamond" || selectedCreator.tier === "gold") && <ShieldCheck className="h-5 w-5 text-primary" />}
                      </h2>
                      <p className="text-sm text-muted-foreground capitalize">{selectedCreator.niche || "General"} · {selectedCreator.platform}</p>
                      {profile?.location && <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><MapPin className="h-3 w-3" /> {profile.location}</p>}
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-extrabold text-foreground">${selectedCreator.hourly_rate || 0}</p>
                      <p className="text-xs text-muted-foreground">per project</p>
                    </div>
                  </div>
                  {profile?.bio && <p className="text-sm text-muted-foreground leading-relaxed">{profile.bio}</p>}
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
                    <Badge variant="outline" className="gap-1 text-xs py-1 px-3 rounded-lg"><ShieldCheck className="h-3 w-3 text-primary" /> Verified Creator</Badge>
                    <Badge variant="outline" className="gap-1 text-xs py-1 px-3 rounded-lg"><CheckCircle2 className="h-3 w-3 text-primary" /> Content Licensed</Badge>
                    <Badge variant="outline" className="gap-1 text-xs py-1 px-3 rounded-lg"><Clock className="h-3 w-3 text-primary" /> Fast Delivery</Badge>
                  </div>
                  <Separator />
                  <Button className="w-full rounded-xl h-11 gap-2 font-semibold" onClick={() => navigate("/signup")}>
                    <Send className="h-4 w-4" /> Sign Up to Invite
                  </Button>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      <GiggoFooter />
    </div>
  );
};

export default PublicCreators;
