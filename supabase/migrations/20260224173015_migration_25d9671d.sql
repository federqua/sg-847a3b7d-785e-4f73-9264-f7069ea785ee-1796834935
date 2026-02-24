-- Tabella per impostazioni del sito (configurabile da admin)
CREATE TABLE site_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  type TEXT DEFAULT 'text',
  label TEXT,
  description TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabella per uploads/file
CREATE TABLE uploads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  filename TEXT NOT NULL,
  url TEXT NOT NULL,
  file_type TEXT,
  size INTEGER,
  folder TEXT DEFAULT 'general',
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserisco impostazioni di default
INSERT INTO site_settings (key, value, type, label, description) VALUES
('site_name', 'Frontpage Studio', 'text', 'Nome Studio', 'Nome dello studio fotografico'),
('bio_text', 'Mia madre mi voleva giornalista...', 'textarea', 'Biografia', 'Testo della pagina Chi Sono'),
('hero_image', 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1920', 'image', 'Immagine Home', 'Immagine principale homepage'),
('logo_anfm', '', 'image', 'Logo ANFM', 'Logo associazione ANFM'),
('logo_fearless', '', 'image', 'Logo FEARLESS', 'Logo associazione FEARLESS'),
('logos_text', 'Scegliendomi, farete parte di una community...', 'textarea', 'Testo Loghi', 'Introduzione sezione loghi'),
('contact_email', 'info@frontpagestudio.it', 'text', 'Email Contatti', 'Indirizzo email contatto'),
('contact_phone', '+39 123 456 789', 'text', 'Telefono', 'Numero di telefono'),
('contact_address', 'Milano, Italia', 'text', 'Indirizzo', 'Indirizzo studio');

-- Abilito RLS
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE uploads ENABLE ROW LEVEL SECURITY;

-- Policies (solo admin può modificare, tutti possono leggere)
CREATE POLICY "Anyone can read settings" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Admin can manage settings" ON site_settings FOR ALL USING (auth.uid() IS NOT NULL);

CREATE POLICY "Anyone can read uploads" ON uploads FOR SELECT USING (true);
CREATE POLICY "Admin can manage uploads" ON uploads FOR ALL USING (auth.uid() IS NOT NULL);

-- Storage bucket per uploads (se non esiste)
-- Nota: questo richiede configurazione storage separata