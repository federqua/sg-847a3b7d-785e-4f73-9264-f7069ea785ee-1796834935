CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  couple_names TEXT NOT NULL,
  location TEXT NOT NULL,
  date DATE NOT NULL,
  story_text TEXT,
  cover_image TEXT NOT NULL,
  category TEXT DEFAULT 'matrimonio',
  published BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS project_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  storage_path TEXT,
  order_index INTEGER DEFAULT 0,
  caption TEXT,
  alt_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE uploads ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE CASCADE;

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published projects" ON projects 
  FOR SELECT USING (published = true);
CREATE POLICY "Admin can manage projects" ON projects 
  FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Anyone can view project images" ON project_images 
  FOR SELECT USING (true);
CREATE POLICY "Admin can manage project images" ON project_images 
  FOR ALL USING (auth.uid() IS NOT NULL);