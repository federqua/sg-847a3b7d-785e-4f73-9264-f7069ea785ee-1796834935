ALTER TABLE posts ALTER COLUMN category SET DEFAULT 'storie';

UPDATE posts
SET category = CASE
  WHEN category IN ('consigli', 'guide', 'extra') THEN 'guide'
  ELSE 'storie'
END
WHERE category IS NULL
   OR category NOT IN ('storie', 'guide')
   OR category IN ('consigli', 'guide', 'extra');