-- Rendo pubblico il bucket 'wedding-photos' per assicurare che le immagini si vedano
UPDATE storage.buckets
SET public = true
WHERE id = 'wedding-photos';

-- Aggiungo policy di lettura pubblica sugli oggetti dello storage (se non esiste già)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Public Access to Wedding Photos'
    ) THEN
        CREATE POLICY "Public Access to Wedding Photos"
        ON storage.objects FOR SELECT
        USING ( bucket_id = 'wedding-photos' );
    END IF;
END
$$;