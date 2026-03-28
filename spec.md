# Ishu Print Portal

## Current State
New project, no existing code.

## Requested Changes (Diff)

### Add
- Customer upload page: upload print files (PDF/images), specify copies and paper size
- Admin dashboard (password-protected): view submissions list, mark as printed, delete files
- 24-hour auto-cleanup of old files
- Simple, mobile-friendly UI

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend: file storage with blob-storage, authorization for admin, submission records (filename, copies, paper size, timestamp, status)
2. Frontend: two views -- Customer Upload and Admin Dashboard
3. Admin login via authorization component
