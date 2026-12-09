ALTER TABLE site_images ADD COLUMN IF NOT EXISTS title text DEFAULT '';
ALTER TABLE site_images ADD COLUMN IF NOT EXISTS description text DEFAULT '';