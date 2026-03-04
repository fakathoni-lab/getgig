import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Input } from "@/components/ui/input";
import { Search, Users } from "lucide-react";
import CreatorCard from "@/components/creators/CreatorCard";
import {
  CreatorFiltersSidebar,
  CreatorFiltersMobile,
  type CreatorFiltersState,
} from "@/components/creators/CreatorFilters";

const TIER_RANK: Record<string, number> = { bronze: 1, silver: 2, gold: 3, diamond: 4 };
const MIN_TIER_MAP: Record<string, number> = { any: 0, bronze: 1, silver: 2, gold: 3 };

const FindCreators = () => {
  const [filters, setFilters] = useState<CreatorFiltersState>({
    niches: [],
    minTier: "any",
    minFollowers: 0,
    maxRate: 10_000_000,
    availableOnly: true,
    search: "",
  });

  const { data: creators = [], isLoading } = useQuery({
    queryKey: ["find-creators"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("creator_profiles")
        .select("*, profiles:user_id(full_name, avatar_url, bio, onboarding_completed)")
        .eq("is_available", true)
        .order("trust_score", { ascending: false });
      if (error) throw error;
      // Client-side filter for onboarding_completed
      return (data || []).filter((c: any) => c.profiles?.onboarding_completed === true);
    },
  });

  const allNiches = useMemo(() => {
    const set = new Set<string>();
    creators.forEach((c: any) => (c.niche || []).forEach((n: string) => set.add(n)));
    return [...set].sort();
  }, [creators]);

  const filtered = useMemo(() => {
    const minRank = MIN_TIER_MAP[filters.minTier] || 0;
    return creators.filter((c: any) => {
      const profile = c.profiles;
      const total = (c.follower_count_ig || 0) + (c.follower_count_tiktok || 0);
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const nameMatch = profile?.full_name?.toLowerCase().includes(q);
        const nicheMatch = (c.niche || []).some((n: string) => n.toLowerCase().includes(q));
        if (!nameMatch && !nicheMatch) return false;
      }
      if (filters.niches.length > 0 && !filters.niches.some((n) => (c.niche || []).includes(n))) return false;
      if ((TIER_RANK[c.trust_tier] || 0) < minRank) return false;
      if (total < filters.minFollowers) return false;
      if ((c.base_rate_per_post || 0) > filters.maxRate && filters.maxRate < 10_000_000) return false;
      if (filters.availableOnly && !c.is_available) return false;
      return true;
    });
  }, [creators, filters]);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">Find Creators</h1>
          <p className="text-muted-foreground mt-1">Browse verified UGC creators and invite them to your campaigns.</p>
        </div>

        <div className="flex gap-2 lg:hidden">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search name or niche..."
              className="pl-10 h-11 rounded-xl bg-card border-border"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <CreatorFiltersMobile filters={filters} onChange={setFilters} allNiches={allNiches} />
        </div>

        <div className="flex gap-6">
          <CreatorFiltersSidebar filters={filters} onChange={setFilters} allNiches={allNiches} />

          <div className="flex-1 space-y-4">
            <div className="hidden lg:block">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or niche..."
                  className="pl-10 h-11 rounded-xl bg-card border-border"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                />
              </div>
            </div>

            <p className="text-sm text-muted-foreground font-medium">
              {isLoading ? "Loading..." : `${filtered.length} creator${filtered.length !== 1 ? "s" : ""} found`}
            </p>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-56 bg-muted animate-pulse rounded-2xl" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <Users className="h-7 w-7 text-muted-foreground/50" />
                </div>
                <p className="text-lg font-semibold text-foreground">No creators available yet.</p>
                <p className="text-muted-foreground text-sm mt-1">Check back soon.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filtered.map((creator: any, i: number) => (
                  <CreatorCard key={creator.id} creator={creator} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FindCreators;
