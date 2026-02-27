-- 1. Verifica specifica se esistono foto per la categoria Ballo
SELECT count(*) as foto_ballo_count FROM site_images WHERE key LIKE 'party_ballo%';

-- 2. RESET TOTALE DEI PERMESSI DI LETTURA (Soluzione definitiva)
-- Rimuoviamo vecchie policy che potrebbero andare in conflitto
DROP POLICY IF EXISTS "Public can view site images" ON site_images;
DROP POLICY IF EXISTS "Anyone can view images" ON site_images;
DROP POLICY IF EXISTS "Public select" ON site_images;

-- Creiamo l'UNICA policy che conta: lettura libera per TUTTI
CREATE POLICY "Public Read Access"
ON site_images FOR SELECT
USING (true);

-- Assicuriamoci che RLS sia attivo (altrimenti le policy non servono, ma senza policy è tutto aperto o tutto chiuso dipenda da db settings. Con RLS on + Policy true siamo sicuri)
ALTER TABLE site_images ENABLE ROW LEVEL SECURITY;