CREATE TABLE public.media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  drive_file_id text NOT NULL,
  type text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT media_title_not_empty CHECK (length(trim(title)) > 0),
  CONSTRAINT media_type_valid CHECK (type IN ('video', 'audio'))
);
GRANT SELECT ON public.media TO anon, authenticated;
GRANT ALL ON public.media TO service_role;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read media" ON public.media FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX media_created_at_idx ON public.media (created_at DESC);