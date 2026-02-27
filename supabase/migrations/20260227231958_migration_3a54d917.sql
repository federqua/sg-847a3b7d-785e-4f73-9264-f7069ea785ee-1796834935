-- Abilita RLS sulla tabella (giusto per sicurezza)
ALTER TABLE site_images ENABLE ROW LEVEL SECURITY;

-- Rimuovi eventuali policy vecchie che potrebbero creare conflitti (silenziosamente)
DROP POLICY IF EXISTS "Public Read Access" ON site_images;
DROP POLICY IF EXISTS "Anyone can view images" ON site_images;

-- Crea la policy corretta: TUTTI possono leggere (SELECT)
CREATE POLICY "Anyone can view images" 
ON site_images 
FOR SELECT 
USING (true);

-- Policy per l'admin (già che ci siamo, assicuriamo che l'upload funzioni sempre)
DROP POLICY IF EXISTS "Authenticated users can insert" ON site_images;
CREATE POLICY "Authenticated users can insert" 
ON site_images 
FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update" ON site_images;
CREATE POLICY "Authenticated users can update" 
ON site_images 
FOR UPDATE 
USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can delete" ON site_images;
CREATE POLICY "Authenticated users can delete" 
ON site_images 
FOR DELETE 
USING (auth.role() = 'authenticated');