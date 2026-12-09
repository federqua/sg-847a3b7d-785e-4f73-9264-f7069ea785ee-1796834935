ALTER TABLE site_images ENABLE ROW LEVEL SECURITY;

-- Rimuovo eventuali policy create in questa sessione per evitare duplicati
DROP POLICY IF EXISTS "public_read_site_images_new" ON site_images;
DROP POLICY IF EXISTS "auth_all_site_images_new" ON site_images;

-- Consento a tutti di LEGGERE le immagini (necessario per il sito pubblico)
CREATE POLICY "public_read_site_images_new" ON site_images 
FOR SELECT USING (true);

-- Consento agli utenti loggati (admin) di FARE TUTTO (aggiungere, modificare, cancellare)
CREATE POLICY "auth_all_site_images_new" ON site_images 
FOR ALL USING (auth.role() = 'authenticated');