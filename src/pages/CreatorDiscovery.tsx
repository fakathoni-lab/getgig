import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Star, Users, MapPin } from "lucide-react";

const tierColors: Record<string, string> = {
  bronze: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  silver: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  gold: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  diamond: "bg-primary/10 text-primary",
};

const CreatorDiscovery = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [nicheFilter, setNicheFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");

  const { data: creators = [], isLoading } = useQuery({
    queryKey: ["creators-discovery"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("creators")
        .select("*, profiles(display_name, avatar_url, location, bio)")
        .order("trust_score", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const filtered = creators.filter((c: any) => {
    const profile = c.profiles;
    const matchesSearch =
      !searchQuery ||
      profile?.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.niche?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesNiche = nicheFilter === "all" || c.niche === nicheFilter;
    const matchesTier = tierFilter === "all" || c.tier === tierFilter;
    const matchesPlatform = platformFilter === "all" || c.platform === platformFilter;
    return matchesSearch && matchesNiche && matchesTier && matchesPlatform;
  });

  const uniqueNiches = [...new Set(creators.map((c: any) => c.niche).filter(Boolean))];
  const uniquePlatforms = [...new Set(creators.map((c: any) => c.platform).filter(Boolean))];

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Discover Creators</h1>
          <p className="text-muted-foreground">Find the perfect creators for your campaigns</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or niche..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={nicheFilter} onValueChange={setNicheFilter}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Niche" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Niches</SelectItem>
              {uniqueNiches.map((n) => <SelectItem key={n as string} value={n as string}>{n as string}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={tierFilter} onValueChange={setTierFilter}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Tier" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tiers</SelectItem>
              <SelectItem value="diamond">Diamond</SelectItem>
              <SelectItem value="gold">Gold</SelectItem>
              <SelectItem value="silver">Silver</SelectItem>
              <SelectItem value="bronze">Bronze</SelectItem>
            </SelectContent>
          </Select>
          <Select value={platformFilter} onValueChange={setPlatformFilter}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Platform" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              {uniquePlatforms.map((p) => <SelectItem key={p as string} value={p as string}>{p as string}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Creator Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-48 bg-muted animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Users className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
            <p className="text-muted-foreground">No creators found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((creator: any) => {
              const profile = creator.profiles;
              return (
                <Card key={creator.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">
                        {profile?.display_name?.[0]?.toUpperCase() || "?"}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-foreground truncate">{profile?.display_name || "Creator"}</p>
                        {creator.niche && <p className="text-sm text-muted-foreground">{creator.niche}</p>}
                      </div>
                      <Badge className={`ml-auto shrink-0 capitalize ${tierColors[creator.tier] || ""}`}>
                        {creator.tier}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Star className="h-3.5 w-3.5 text-primary" />
                        <span className="font-medium">{Number(creator.trust_score).toFixed(1)}</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Users className="h-3.5 w-3.5" />
                        <span>{(creator.follower_count || 0).toLocaleString()}</span>
                      </div>
                      {profile?.location && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5" />
                          <span className="truncate">{profile.location}</span>
                        </div>
                      )}
                    </div>
                    {profile?.bio && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{profile.bio}</p>
                    )}
                    <div className="flex items-center justify-between text-sm pt-1 border-t border-border">
                      <span className="text-muted-foreground">{creator.completed_gigs || 0} gigs done</span>
                      <span className="capitalize text-muted-foreground">{creator.platform}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CreatorDiscovery;
