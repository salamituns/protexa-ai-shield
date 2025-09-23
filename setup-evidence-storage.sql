-- Setup script for Evidence Storage Bucket
-- Run this in your Supabase SQL Editor to create the evidence storage bucket

-- Create the evidence storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'evidence',
  'evidence',
  true, -- Make it public so files can be accessed via URL
  10485760, -- 10MB file size limit
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/csv',
    'application/json',
    'image/jpeg',
    'image/png',
    'image/gif'
  ]
);

-- Set up RLS policies for the evidence bucket
-- Allow authenticated users to upload files
CREATE POLICY "Users can upload evidence files" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'evidence' 
  AND auth.role() = 'authenticated'
);

-- Allow users to view their own files and admins to view all files
CREATE POLICY "Users can view evidence files" ON storage.objects
FOR SELECT USING (
  bucket_id = 'evidence' 
  AND (
    auth.uid()::text = (storage.foldername(name))[1] 
    OR EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'admin'
    )
  )
);

-- Allow users to update their own files and admins to update all files
CREATE POLICY "Users can update evidence files" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'evidence' 
  AND (
    auth.uid()::text = (storage.foldername(name))[1] 
    OR EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'admin'
    )
  )
);

-- Allow users to delete their own files and admins to delete all files
CREATE POLICY "Users can delete evidence files" ON storage.objects
FOR DELETE USING (
  bucket_id = 'evidence' 
  AND (
    auth.uid()::text = (storage.foldername(name))[1] 
    OR EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role = 'admin'
    )
  )
);
