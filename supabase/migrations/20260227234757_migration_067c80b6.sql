-- 1. Abilita l'estensione necessaria se non c'è (solitamente c'è già)
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Correggi le policy per la tabella PROJECTS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin can manage projects" ON projects;
DROP POLICY IF EXISTS "Anyone can view published projects" ON projects;

CREATE POLICY "Public can view published projects" 
ON projects FOR SELECT 
USING (published = true);

CREATE POLICY "Authenticated users can manage projects" 
ON projects FOR ALL 
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- 3. Correggi le policy per la tabella PROJECT_IMAGES
ALTER TABLE project_images ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin can manage project images" ON project_images;
DROP POLICY IF EXISTS "Anyone can view project images" ON project_images;

CREATE POLICY "Public can view project images" 
ON project_images FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can manage project images" 
ON project_images FOR ALL 
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- 4. Correggi le policy per la tabella SITE_IMAGES
ALTER TABLE site_images ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin can manage site images" ON site_images;
DROP POLICY IF EXISTS "Authenticated users can delete" ON site_images;
DROP POLICY IF EXISTS "Authenticated users can insert" ON site_images;
DROP POLICY IF EXISTS "Authenticated users can update" ON site_images;
DROP POLICY IF EXISTS "Public Read Access" ON site_images;

CREATE POLICY "Public can view site images" 
ON site_images FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can manage site images" 
ON site_images FOR ALL 
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- 5. Correggi le policy per la tabella VIDEOS
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin can manage videos" ON videos;
DROP POLICY IF EXISTS "Public can view published videos" ON videos;

CREATE POLICY "Public can view published videos" 
ON videos FOR SELECT 
USING (published = true);

CREATE POLICY "Authenticated users can manage videos" 
ON videos FOR ALL 
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- 6. Configurazione STORAGE (Bucket 'wedding-photos')
-- Assicura che il bucket esista (idempotente via insert on conflict)
INSERT INTO storage.buckets (id, name, public)
VALUES ('wedding-photos', 'wedding-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Rimuovi vecchie policy storage se esistono (per pulizia)
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Upload" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Update" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Delete" ON storage.objects;

-- Crea nuove policy storage corrette
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'wedding-photos' );

CREATE POLICY "Authenticated Upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'wedding-photos' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Authenticated Update"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'wedding-photos' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Authenticated Delete"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'wedding-photos' 
  AND auth.role() = 'authenticated'
);