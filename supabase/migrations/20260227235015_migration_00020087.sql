-- 1. Uniformiamo le policy RLS per le tabelle che usavano 'uid() IS NOT NULL'
-- Passiamo a 'auth.role() = 'authenticated'' che è più standard e sicuro

-- PROJECT GALLERY IMAGES
DROP POLICY IF EXISTS "Admin can manage gallery images" ON project_gallery_images;
CREATE POLICY "Authenticated users can manage gallery images" 
ON project_gallery_images 
FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- SITE SETTINGS
DROP POLICY IF EXISTS "Admin can manage settings" ON site_settings;
CREATE POLICY "Authenticated users can manage settings" 
ON site_settings 
FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- UPLOADS
DROP POLICY IF EXISTS "Admin can manage uploads" ON uploads;
CREATE POLICY "Authenticated users can manage uploads" 
ON uploads 
FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- 2. Rinforziamo le policy dello Storage per il bucket 'wedding-photos'
-- Assicuriamo che esista e abbia i permessi giusti

INSERT INTO storage.buckets (id, name, public)
VALUES ('wedding-photos', 'wedding-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Rimuoviamo vecchie policy potenzialmente conflittuali
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Upload" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Update" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Delete" ON storage.objects;

-- Creiamo policy pulite e permissive per il bucket specifico
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'wedding-photos' );

CREATE POLICY "Authenticated Upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'wedding-photos' );

CREATE POLICY "Authenticated Update"
ON storage.objects FOR UPDATE
TO authenticated
USING ( bucket_id = 'wedding-photos' );

CREATE POLICY "Authenticated Delete"
ON storage.objects FOR DELETE
TO authenticated
USING ( bucket_id = 'wedding-photos' );