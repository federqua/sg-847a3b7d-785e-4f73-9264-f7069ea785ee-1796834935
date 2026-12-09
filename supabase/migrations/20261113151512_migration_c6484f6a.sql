ALTER TABLE site_images ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_site_images" ON site_images;
DROP POLICY IF EXISTS "auth_all_site_images" ON site_images;
DROP POLICY IF EXISTS "auth_all_site_images_new" ON site_images;
CREATE POLICY "public_read_site_images" ON site_images FOR SELECT USING (true);
CREATE POLICY "auth_all_site_images" ON site_images FOR ALL USING (auth.role() = 'authenticated');