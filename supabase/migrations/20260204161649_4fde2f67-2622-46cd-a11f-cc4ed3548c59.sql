-- Create storage bucket for crop images
INSERT INTO storage.buckets (id, name, public)
VALUES ('crop-images', 'crop-images', true);

-- Allow authenticated users to upload their own crop images
CREATE POLICY "Users can upload crop images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'crop-images' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow authenticated users to view their own crop images
CREATE POLICY "Users can view own crop images"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'crop-images' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow public read access to crop images (for display)
CREATE POLICY "Public can view crop images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'crop-images');

-- Allow authenticated users to delete their own crop images
CREATE POLICY "Users can delete own crop images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'crop-images' AND
  auth.uid()::text = (storage.foldername(name))[1]
);