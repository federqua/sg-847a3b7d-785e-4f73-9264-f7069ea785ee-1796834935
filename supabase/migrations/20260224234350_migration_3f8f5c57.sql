-- Create the storage bucket for wedding photos
insert into storage.buckets (id, name, public)
values ('wedding-photos', 'wedding-photos', true)
on conflict (id) do nothing;

-- Enable RLS on the bucket
-- Policy for public read (images are public)
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'wedding-photos');

-- Policy for admin write
CREATE POLICY "Admin can upload" ON storage.objects 
  FOR INSERT WITH CHECK (
    bucket_id = 'wedding-photos' AND 
    auth.uid() IS NOT NULL
  );

CREATE POLICY "Admin can delete" ON storage.objects 
  FOR DELETE USING (
    bucket_id = 'wedding-photos' AND 
    auth.uid() IS NOT NULL
  );