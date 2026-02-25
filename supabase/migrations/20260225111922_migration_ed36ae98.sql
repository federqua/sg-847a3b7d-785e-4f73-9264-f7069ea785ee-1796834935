-- Rimuovo la policy esistente e la ricreo correttamente
DROP POLICY IF EXISTS "Admin can manage site images" ON site_images;

-- Creo la policy corretta con WITH CHECK per gli inserimenti
CREATE POLICY "Admin can manage site images" 
ON site_images 
FOR ALL 
TO public 
USING (auth.uid() IS NOT NULL) 
WITH CHECK (auth.uid() IS NOT NULL);