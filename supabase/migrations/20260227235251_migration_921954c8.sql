-- 1. ASSICURAZIONE BUCKET
INSERT INTO storage.buckets (id, name, public) 
VALUES ('wedding-photos', 'wedding-photos', true) 
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. POLICY STORAGE (Accesso Totale per Admin)
-- Rimuoviamo vecchie policy potenzialmente restrittive o duplicate se conosciamo i nomi, 
-- ma per sicurezza aggiungiamo una "Golden Rule" che scavalca tutto per gli utenti autenticati.

-- Bucket: Permetti a tutti di vedere che i bucket esistono (spesso causa di errori client nascosti)
DROP POLICY IF EXISTS "Public see buckets" ON storage.buckets;
CREATE POLICY "Public see buckets" ON storage.buckets FOR SELECT USING (true);

-- Oggetti (Files): Admin fa tutto
DROP POLICY IF EXISTS "Admin Insert Images" ON storage.objects;
CREATE POLICY "Admin Insert Images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'wedding-photos');

DROP POLICY IF EXISTS "Admin Update Images" ON storage.objects;
CREATE POLICY "Admin Update Images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'wedding-photos');

DROP POLICY IF EXISTS "Admin Delete Images" ON storage.objects;
CREATE POLICY "Admin Delete Images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'wedding-photos');

DROP POLICY IF EXISTS "Public View Images" ON storage.objects;
CREATE POLICY "Public View Images" ON storage.objects FOR SELECT USING (bucket_id = 'wedding-photos');

-- 3. POLICY TABELLE DATI (Accesso Totale per Admin)
-- Applichiamo una regola "Admin Universal" su tutte le tabelle critiche
-- Projects
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin Full Access Projects" ON projects;
CREATE POLICY "Admin Full Access Projects" ON projects FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Project Images
ALTER TABLE project_images ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin Full Access Project Images" ON project_images;
CREATE POLICY "Admin Full Access Project Images" ON project_images FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Videos
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin Full Access Videos" ON videos;
CREATE POLICY "Admin Full Access Videos" ON videos FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Site Images
ALTER TABLE site_images ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin Full Access Site Images" ON site_images;
CREATE POLICY "Admin Full Access Site Images" ON site_images FOR ALL TO authenticated USING (true) WITH CHECK (true);