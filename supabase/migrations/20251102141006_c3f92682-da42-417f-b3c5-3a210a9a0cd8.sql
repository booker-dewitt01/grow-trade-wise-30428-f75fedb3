-- Create translation cache table
CREATE TABLE public.translation_cache (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  source_text TEXT NOT NULL,
  source_lang TEXT NOT NULL,
  target_lang TEXT NOT NULL,
  translated_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(source_text, source_lang, target_lang)
);

-- Create index for faster lookups
CREATE INDEX idx_translation_cache_lookup ON public.translation_cache(source_text, source_lang, target_lang);

-- Enable Row Level Security
ALTER TABLE public.translation_cache ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anyone to read translations (public cache)
CREATE POLICY "Anyone can read translation cache" 
ON public.translation_cache 
FOR SELECT 
USING (true);

-- Create policy to allow authenticated users to insert translations
CREATE POLICY "Authenticated users can insert translations" 
ON public.translation_cache 
FOR INSERT 
WITH CHECK (true);