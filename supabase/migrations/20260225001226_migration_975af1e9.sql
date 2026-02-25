-- Aggiungo colonna featured (in homepage) alla tabella projects
ALTER TABLE projects ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;

-- Aggiungo colonna header_image
ALTER TABLE projects ADD COLUMN IF NOT EXISTS header_image TEXT;

-- Tabella per le immagini del sito (homepage, party, etc.)
CREATE TABLE IF NOT EXISTS site_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  section TEXT NOT NULL, -- 'homepage', 'party', 'chi-sono', etc.
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS per site_images
ALTER TABLE site_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view site images" ON site_images FOR SELECT USING (true);
CREATE POLICY "Admin can manage site images" ON site_images FOR ALL USING (auth.uid() IS NOT NULL);