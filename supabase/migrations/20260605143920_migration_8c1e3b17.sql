-- Aggiunta campi multilingua e SEO avanzato alla tabella posts
ALTER TABLE posts 
  ADD COLUMN IF NOT EXISTS title_en text NULL,
  ADD COLUMN IF NOT EXISTS content_en jsonb NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS excerpt_en text NULL,
  ADD COLUMN IF NOT EXISTS meta_title_en text NULL,
  ADD COLUMN IF NOT EXISTS meta_description_en text NULL,
  ADD COLUMN IF NOT EXISTS slug_en text NULL,
  ADD COLUMN IF NOT EXISTS locale text NULL DEFAULT 'it',
  ADD COLUMN IF NOT EXISTS tags text[] NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS target_keyword text NULL,
  ADD COLUMN IF NOT EXISTS ai_generated boolean NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS ai_generated_at timestamp with time zone NULL,
  ADD COLUMN IF NOT EXISTS status text NULL DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS reading_time_minutes integer NULL DEFAULT 0;

-- Indice per slug inglese
CREATE UNIQUE INDEX IF NOT EXISTS posts_slug_en_key ON posts (slug_en) WHERE slug_en IS NOT NULL;

-- Indice per tags (per query veloci per categoria/tag)
CREATE INDEX IF NOT EXISTS posts_tags_idx ON posts USING GIN (tags);

-- Indice per status (draft/published)
CREATE INDEX IF NOT EXISTS posts_status_idx ON posts (status);

-- Indice per target_keyword
CREATE INDEX IF NOT EXISTS posts_target_keyword_idx ON posts (target_keyword);

-- Aggiornamento constraint status (draft, review, ready, published)
ALTER TABLE posts ADD CONSTRAINT posts_status_check CHECK (status IN ('idea', 'draft', 'review', 'ready', 'published'));

-- Aggiorniamo i post esistenti: se published=true, status='published', altrimenti 'draft'
UPDATE posts SET 
  status = CASE WHEN published = true THEN 'published' ELSE 'draft' END,
  locale = 'it'
WHERE status IS NULL;