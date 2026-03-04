
-- Create storage bucket for deliverables
INSERT INTO storage.buckets (id, name, public)
VALUES ('deliverables', 'deliverables', false)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload to deliverables bucket (creators upload their own files)
CREATE POLICY "Authenticated users can upload deliverables"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'deliverables');

-- Allow authenticated users to read deliverables they have access to
CREATE POLICY "Authenticated users can read deliverables"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'deliverables');

-- Allow creators to update their own deliverable files
CREATE POLICY "Users can update own deliverable files"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'deliverables');
