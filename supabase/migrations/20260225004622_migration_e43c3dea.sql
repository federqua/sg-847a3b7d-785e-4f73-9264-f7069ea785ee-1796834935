-- Modifico site_images per supportare multiple immagini per sezione (slider)
-- Aggiungo ordine per le immagini nello slider

ALTER TABLE site_images ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;

-- Creo tabella per le immagini della galleria matrimonio
CREATE TABLE IF NOT EXISTS project_gallery_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE project_gallery_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view gallery images" ON project_gallery_images FOR SELECT USING (true);
CREATE POLICY "Admin can manage gallery images" ON project_gallery_images FOR ALL USING (auth.uid() IS NOT NULL);