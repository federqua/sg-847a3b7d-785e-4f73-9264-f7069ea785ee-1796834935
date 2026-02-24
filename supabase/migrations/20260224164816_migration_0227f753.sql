CREATE TABLE videos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  youtube_url TEXT NOT NULL,
  youtube_id TEXT NOT NULL,
  thumbnail_url TEXT,
  category TEXT DEFAULT 'Showreel',
  duration TEXT,
  is_featured BOOLEAN DEFAULT false,
  order_index INTEGER DEFAULT 0,
  published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Abilita RLS
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

-- Policy per lettura pubblica
CREATE POLICY "Public can view published videos" ON videos 
  FOR SELECT USING (published = true);

-- Policy per admin (autenticati)
CREATE POLICY "Admin can manage videos" ON videos 
  FOR ALL USING (auth.uid() IS NOT NULL);

-- Index per performance
CREATE INDEX idx_videos_category ON videos(category);
CREATE INDEX idx_videos_featured ON videos(is_featured);
CREATE INDEX idx_videos_order ON videos(order_index);