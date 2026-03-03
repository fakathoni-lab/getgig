import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface CampaignFormData {
  title: string;
  description: string;
  brief: string;
  campaign_type: string;
  budget_total: string;
  budget_per_creator: string;
  currency: string;
  deadline: string;
  is_public: boolean;
  required_niche: string[];
  niche_input: string;
  deliverables: string[];
  deliverable_input: string;
  max_creators: string;
}

interface Props {
  form: CampaignFormData;
  update: (field: string, value: string | boolean) => void;
}

const CampaignStepBrief = ({ form, update }: Props) => (
  <>
    <div className="space-y-2">
      <Label htmlFor="title">Campaign Title *</Label>
      <Input id="title" placeholder="e.g. Summer Product Launch" value={form.title} onChange={(e) => update("title", e.target.value)} />
    </div>
    <div className="space-y-2">
      <Label htmlFor="description">Description</Label>
      <Textarea id="description" placeholder="Short public description..." rows={3} value={form.description} onChange={(e) => update("description", e.target.value)} />
    </div>
    <div className="space-y-2">
      <Label htmlFor="brief">Campaign Brief</Label>
      <Textarea id="brief" placeholder="Detailed brief for creators..." rows={5} value={form.brief} onChange={(e) => update("brief", e.target.value)} />
    </div>
    <div className="space-y-2">
      <Label>Campaign Type</Label>
      <Select value={form.campaign_type} onValueChange={(v) => update("campaign_type", v)}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="ugc">UGC</SelectItem>
          <SelectItem value="review">Review</SelectItem>
          <SelectItem value="unboxing">Unboxing</SelectItem>
          <SelectItem value="tutorial">Tutorial</SelectItem>
          <SelectItem value="awareness">Awareness</SelectItem>
        </SelectContent>
      </Select>
    </div>
  </>
);

export type { CampaignFormData };
export default CampaignStepBrief;
