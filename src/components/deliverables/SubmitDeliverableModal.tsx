import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Upload, FileText, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Props {
  applicationId: string;
  open: boolean;
  onClose: () => void;
}

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB
const ACCEPTED_TYPES = [
  "image/jpeg", "image/png", "image/gif",
  "video/mp4", "video/quicktime",
];

const SubmitDeliverableModal = ({ applicationId, open, onClose }: Props) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const reset = () => {
    setTitle("");
    setNotes("");
    setFile(null);
    setProgress(0);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!ACCEPTED_TYPES.includes(f.type)) {
      toast({ title: "Invalid file type", description: "Only JPG, PNG, GIF, MP4, and MOV files are allowed.", variant: "destructive" });
      return;
    }
    if (f.size > MAX_FILE_SIZE) {
      toast({ title: "File too large", description: "Maximum file size is 500MB.", variant: "destructive" });
      return;
    }
    setFile(f);
  };

  const submitMutation = useMutation({
    mutationFn: async () => {
      setUploading(true);
      setProgress(10);

      let fileUrl: string | null = null;

      if (file) {
        const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
        const path = `${applicationId}/${crypto.randomUUID()}.${ext}`;
        setProgress(30);

        const { error: uploadErr } = await supabase.storage
          .from("deliverables")
          .upload(path, file, { cacheControl: "3600", upsert: false });
        if (uploadErr) throw uploadErr;
        setProgress(70);

        // Create signed URL (valid for 7 days)
        const { data: signedData, error: signErr } = await supabase.storage
          .from("deliverables")
          .createSignedUrl(path, 60 * 60 * 24 * 7);
        if (signErr) throw signErr;
        fileUrl = signedData.signedUrl;
        setProgress(85);
      }

      const { error } = await supabase.from("deliverables").insert({
        application_id: applicationId,
        title: title.trim() || "Deliverable",
        submission_notes: notes.trim() || null,
        file_url: fileUrl,
        status: "submitted",
        submitted_at: new Date().toISOString(),
      });
      if (error) throw error;
      setProgress(100);
    },
    onSuccess: () => {
      toast({ title: "Deliverable submitted!", description: "The brand will review your work." });
      queryClient.invalidateQueries({ queryKey: ["my-work-deliverables"] });
      reset();
      onClose();
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
    onSettled: () => setUploading(false),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o && !uploading) { reset(); onClose(); } }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Submit Deliverable</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground">Title *</label>
            <Input
              placeholder='e.g. "IG Reel — Product Demo"'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground">Upload File</label>
            <input
              ref={fileRef}
              type="file"
              accept=".jpg,.jpeg,.png,.gif,.mp4,.mov"
              className="hidden"
              onChange={handleFileChange}
            />
            {file ? (
              <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-border p-3 bg-muted/30">
                <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm text-foreground truncate flex-1">{file.name}</span>
                <span className="text-xs text-muted-foreground shrink-0">
                  {(file.size / (1024 * 1024)).toFixed(1)} MB
                </span>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setFile(null)}>
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                className="mt-1.5 w-full gap-2"
                onClick={() => fileRef.current?.click()}
              >
                <Upload className="h-4 w-4" />
                Choose file (JPG, PNG, GIF, MP4, MOV — max 500MB)
              </Button>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-foreground">Notes</label>
            <Textarea
              placeholder="Any notes for the brand..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          {uploading && (
            <div className="space-y-1">
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground text-center">Uploading...</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { reset(); onClose(); }} disabled={uploading}>
            Cancel
          </Button>
          <Button
            onClick={() => submitMutation.mutate()}
            disabled={uploading || !title.trim()}
          >
            {uploading ? "Uploading..." : "Submit"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SubmitDeliverableModal;
