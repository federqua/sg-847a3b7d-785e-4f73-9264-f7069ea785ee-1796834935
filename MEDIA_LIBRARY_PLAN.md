# Media Library Implementation Plan

## Overview
A dedicated admin page (`/admin/media.tsx`) to manage all uploaded assets in Supabase Storage, with a strict separation between Article/Journal images and Website/Portfolio images.

## Features
1. **Categorized Viewing**: 
   - Tab 1: "Journal Media" (Files stored in `blog/` or `journal/` paths)
   - Tab 2: "Portfolio & Site" (Files stored in `portfolio/`, `hero/`, etc.)
2. **File Metrics**: Display file size in KB/MB and upload date.
3. **Storage Cleanup**: Ability to delete single files or multiple files to free up the 1GB Supabase free tier limit.
4. **Utility Actions**: "Copy URL to clipboard" for easy reuse in the distraction-free article editor.

## Technical Architecture

### 1. Storage Service Updates (`src/services/storageService.ts`)
Need to add/enhance the following methods:
- `listFilesInFolder(folderPath: string)`: Fetch all files within a specific bucket path.
- `deleteFiles(filePaths: string[])`: Bulk delete files from Supabase storage.
- `getFilePublicUrl(path: string)`: Ensure we can easily generate the CDN link for the grid preview.

### 2. UI Implementation (`src/pages/admin/media.tsx`)
- **Layout**: Extend the existing Admin layout (Sidebar/Navigation).
- **Components**:
  - `Tabs` from shadcn/ui to separate the categories.
  - A responsive CSS Grid (`grid-cols-2 md:grid-cols-4 lg:grid-cols-6`) for thumbnails.
  - Hover states on images revealing "Copy Link" and "Delete" overlay buttons.
  - Confirmation Dialog (`AlertDialog`) before permanent deletion to prevent accidental data loss.

### 3. Integration with Blog Editor
The images uploaded via the distraction-free blog editor will automatically be tagged/saved in the `blog/` folder so they seamlessly appear in the "Journal Media" tab of this new library.