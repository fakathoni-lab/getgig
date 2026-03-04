import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { SlidersHorizontal, X } from "lucide-react";

export interface CreatorFiltersState {
  niches: string[];
  minTier: string;
  minFollowers: number;
  maxRate: number;
  availableOnly: boolean;
  search: string;
}

interface Props {
  filters: CreatorFiltersState;
  onChange: (f: CreatorFiltersState) => void;
  allNiches: string[];
}

const TIER_OPTIONS = [
  { value: "any", label: "Any" },
  { value: "bronze", label: "Bronze+" },
  { value: "silver", label: "Silver+" },
  { value: "gold", label: "Gold+" },
];

const formatFollowers = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
};

const FilterContent = ({ filters, onChange, allNiches }: Props) => {
  const toggleNiche = (niche: string) => {
    const next = filters.niches.includes(niche)
      ? filters.niches.filter((n) => n !== niche)
      : [...filters.niches, niche];
    onChange({ ...filters, niches: next });
  };

  const clearAll = () =>
    onChange({ niches: [], minTier: "any", minFollowers: 0, maxRate: 10_000_000, availableOnly: true, search: "" });

  const activeCount = [
    filters.niches.length > 0,
    filters.minTier !== "any",
    filters.minFollowers > 0,
    filters.maxRate < 10_000_000,
    !filters.availableOnly,
  ].filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-foreground text-sm uppercase tracking-wider">Filters</h3>
        {activeCount > 0 && (
          <Button variant="ghost" size="sm" className="text-xs h-7 gap-1" onClick={clearAll}>
            <X className="h-3 w-3" /> Clear ({activeCount})
          </Button>
        )}
      </div>

      <Separator />

      {/* Niche */}
      <div className="space-y-3">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Niche</Label>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {allNiches.length === 0 ? (
            <p className="text-xs text-muted-foreground">No niches available</p>
          ) : (
            allNiches.map((n) => (
              <label key={n} className="flex items-center gap-2 cursor-pointer text-sm text-foreground">
                <Checkbox checked={filters.niches.includes(n)} onCheckedChange={() => toggleNiche(n)} />
                <span className="capitalize">{n}</span>
              </label>
            ))
          )}
        </div>
      </div>

      <Separator />

      {/* Trust Tier */}
      <div className="space-y-3">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Trust Tier</Label>
        <RadioGroup value={filters.minTier} onValueChange={(v) => onChange({ ...filters, minTier: v })}>
          {TIER_OPTIONS.map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 cursor-pointer text-sm text-foreground">
              <RadioGroupItem value={opt.value} />
              <span>{opt.label}</span>
            </label>
          ))}
        </RadioGroup>
      </div>

      <Separator />

      {/* Min Followers */}
      <div className="space-y-3">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Min Followers: {formatFollowers(filters.minFollowers)}
        </Label>
        <Slider
          value={[filters.minFollowers]}
          onValueChange={([v]) => onChange({ ...filters, minFollowers: v })}
          max={500_000}
          step={1_000}
          className="w-full"
        />
      </div>

      <Separator />

      {/* Max Rate */}
      <div className="space-y-3">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Max Rate: Rp {filters.maxRate >= 10_000_000 ? "10M+" : Number(filters.maxRate).toLocaleString("id-ID")}
        </Label>
        <Slider
          value={[filters.maxRate]}
          onValueChange={([v]) => onChange({ ...filters, maxRate: v })}
          max={10_000_000}
          step={100_000}
          className="w-full"
        />
      </div>

      <Separator />

      {/* Availability */}
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Available Now Only</Label>
        <Switch checked={filters.availableOnly} onCheckedChange={(v) => onChange({ ...filters, availableOnly: v })} />
      </div>
    </div>
  );
};

export const CreatorFiltersSidebar = (props: Props) => (
  <aside className="hidden lg:block w-72 shrink-0">
    <div className="sticky top-6 p-5 rounded-2xl border border-border bg-card space-y-4">
      <FilterContent {...props} />
    </div>
  </aside>
);

export const CreatorFiltersMobile = (props: Props) => {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="lg:hidden rounded-xl h-11 gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 p-6 overflow-y-auto">
        <FilterContent {...props} />
      </SheetContent>
    </Sheet>
  );
};
