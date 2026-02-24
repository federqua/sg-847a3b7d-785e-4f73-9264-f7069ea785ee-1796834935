CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  couple_names TEXT NOT NULL,
  location TEXT NOT NULL,
  date TEXT,
  story_text TEXT,
  cover_image TEXT NOT NULL,
  category TEXT DEFAULT 'Wedding',
  published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE project_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  order_index INTEGER DEFAULT 0,
  caption TEXT,
  alt_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE wordpress_articles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  wp_id INTEGER UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  excerpt TEXT,
  featured_image TEXT,
  categories TEXT[],
  tags TEXT[],
  author_name TEXT,
  published_date TIMESTAMP WITH TIME ZONE,
  imported_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  sync_status TEXT DEFAULT 'active',
  last_synced TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE wordpress_articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view published projects" ON projects FOR SELECT USING (published = true);
CREATE POLICY "Public can view project images" ON project_images FOR SELECT USING (true);
CREATE POLICY "Public can view wordpress articles" ON wordpress_articles FOR SELECT USING (sync_status = 'active');

CREATE POLICY "Admin can manage projects" ON projects FOR ALL USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin can manage project images" ON project_images FOR ALL USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin can manage wordpress articles" ON wordpress_articles FOR ALL USING (auth.uid() IS NOT NULL);