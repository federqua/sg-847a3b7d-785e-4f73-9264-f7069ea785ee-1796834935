-- Correggo le policy RLS per usare auth.uid() correttamente
-- e permettere operazioni solo agli utenti autenticati

DROP POLICY IF EXISTS "Admin can manage site images" ON site_images;
DROP POLICY IF EXISTS "Admin can manage projects" ON projects;
DROP POLICY IF EXISTS "Admin can manage project images" ON project_images;
DROP POLICY IF EXISTS "Admin can manage gallery images" ON project_gallery_images;
DROP POLICY IF EXISTS "Admin can manage videos" ON videos;
DROP POLICY IF EXISTS "Admin can manage uploads" ON uploads;
DROP POLICY IF EXISTS "Admin can manage settings" ON site_settings;

-- Crea policy corrette con auth.uid()
CREATE POLICY "Admin can manage site images" ON site_images FOR ALL USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin can manage projects" ON projects FOR ALL USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin can manage project images" ON project_images FOR ALL USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin can manage gallery images" ON project_gallery_images FOR ALL USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin can manage videos" ON videos FOR ALL USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin can manage uploads" ON uploads FOR ALL USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin can manage settings" ON site_settings FOR ALL USING (auth.uid() IS NOT NULL);