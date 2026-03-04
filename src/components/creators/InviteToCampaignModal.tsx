import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Send, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  creatorId: string;
  creatorName: string;
}

const InviteToCampaignModal = ({ open, onOpenChange, creatorId, creatorName }: Props) => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [selectedCampaign, setSelectedCampaign] = useState<string>("");

  const { data: campaigns = [], isLoading } = useQuery({
    queryKey: ["brand-campaigns-for-invite", profile?.id],
    queryFn: async () => {
      const { data: bp } = await supabase
        .from("brand_profiles")
        .select("id")
        .eq("user_id", profile!.id)
        .maybeSingle();
      if (!bp) return [];
      const { data, error } = await supabase
        .from("campaigns")
        .select("id, title, status")
        .eq("brand_id", bp.id)
        .in("status", ["active", "open", "draft"])
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: open && !!profile?.id,
  });

  const invite = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("campaign_applications").insert({
        campaign_id: selectedCampaign,
        creator_id: creatorId,
        status: "invited" as any,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(`Invited ${creatorName} to campaign!`);
      queryClient.invalidateQueries({ queryKey: ["campaign-applications"] });
      onOpenChange(false);
      setSelectedCampaign("");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to send invite");
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Invite {creatorName} to Campaign</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : campaigns.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">
            You don't have any active campaigns. Create one first.
          </p>
        ) : (
          <div className="space-y-4">
            <RadioGroup value={selectedCampaign} onValueChange={setSelectedCampaign} className="space-y-2">
              {campaigns.map((c: any) => (
                <label
                  key={c.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                    selectedCampaign === c.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
                  }`}
                >
                  <RadioGroupItem value={c.id} />
                  <div>
                    <p className="text-sm font-medium text-foreground">{c.title}</p>
                    <p className="text-xs text-muted-foreground capitalize">{c.status}</p>
                  </div>
                </label>
              ))}
            </RadioGroup>

            <Button
              className="w-full rounded-xl h-11 gap-2 font-semibold"
              disabled={!selectedCampaign || invite.isPending}
              onClick={() => invite.mutate()}
            >
              {invite.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Send Invitation
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default InviteToCampaignModal;
