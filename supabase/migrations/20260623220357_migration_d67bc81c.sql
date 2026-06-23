CREATE TABLE IF NOT EXISTS site_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL DEFAULT 'hero',
  image_url text NOT NULL,
  key text,
  order_index integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  slug text UNIQUE NOT NULL,
  couple_names text,
  location text,
  date text,
  story_text text,
  cover_image text,
  header_image text,
  featured boolean DEFAULT false,
  published boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  key text,
  order_index integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  youtube_url text,
  youtube_id text,
  description text,
  category text DEFAULT 'Seaside',
  duration text,
  thumbnail_url text,
  is_featured boolean DEFAULT false,
  published boolean DEFAULT false,
  order_index integer DEFAULT 0,
  slug text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_site_images_section ON site_images(section);
CREATE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug);
CREATE INDEX IF NOT EXISTS idx_projects_published ON projects(published);
CREATE INDEX IF NOT EXISTS idx_project_images_project ON project_images(project_id);
CREATE INDEX IF NOT EXISTS idx_videos_published ON videos(published);
CREATE INDEX IF NOT EXISTS idx_videos_category ON videos(category);

ALTER TABLE site_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "site_images public read" ON site_images FOR SELECT USING (true);
CREATE POLICY "site_images auth insert" ON site_images FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "site_images auth update" ON site_images FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "site_images auth delete" ON site_images FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "projects public read" ON projects FOR SELECT USING (true);
CREATE POLICY "projects auth insert" ON projects FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "projects auth update" ON projects FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "projects auth delete" ON projects FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "project_images public read" ON project_images FOR SELECT USING (true);
CREATE POLICY "project_images auth insert" ON project_images FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "project_images auth update" ON project_images FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "project_images auth delete" ON project_images FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "videos public read" ON videos FOR SELECT USING (true);
CREATE POLICY "videos auth insert" ON videos FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "videos auth update" ON videos FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "videos auth delete" ON videos FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "site_settings public read" ON site_settings FOR SELECT USING (true);
CREATE POLICY "site_settings auth insert" ON site_settings FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "site_settings auth update" ON site_settings FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "site_settings auth delete" ON site_settings FOR DELETE USING (auth.uid() IS NOT NULL);