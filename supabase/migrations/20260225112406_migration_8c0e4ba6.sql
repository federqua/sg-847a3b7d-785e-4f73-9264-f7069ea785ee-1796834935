-- Fix RLS per projects
DROP POLICY IF EXISTS "Admin can manage projects" ON projects;
CREATE POLICY "Admin can manage projects" 
ON projects 
FOR ALL 
TO public 
USING (auth.uid() IS NOT NULL) 
WITH CHECK (auth.uid() IS NOT NULL);

-- Fix RLS per project_images
DROP POLICY IF EXISTS "Admin can manage project images" ON project_images;
CREATE POLICY "Admin can manage project images" 
ON project_images 
FOR ALL 
TO public 
USING (auth.uid() IS NOT NULL) 
WITH CHECK (auth.uid() IS NOT NULL);

-- Fix RLS per videos
DROP POLICY IF EXISTS "Admin can manage videos" ON videos;
CREATE POLICY "Admin can manage videos" 
ON videos 
FOR ALL 
TO public 
USING (auth.uid() IS NOT NULL) 
WITH CHECK (auth.uid() IS NOT NULL);