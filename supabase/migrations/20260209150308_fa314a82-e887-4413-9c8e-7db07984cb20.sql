-- Allow authenticated users to insert disease results for their own crop images
CREATE POLICY "Users can insert own disease results"
ON public.disease_results
FOR INSERT
WITH CHECK (is_owner_of_crop_image(image_id));

-- Allow delete for own results
CREATE POLICY "Users can delete own disease results"
ON public.disease_results
FOR DELETE
USING (is_owner_of_crop_image(image_id));