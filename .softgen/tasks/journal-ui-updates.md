---
title: Journal UI and Navigation Updates
status: done
priority: high
type: feature
tags: [journal, navigation, admin]
created_by: agent
---

## Notes
The user wants to make the Journal visible in the public navigation and accessible from the Admin panel header.
Additionally, the public Journal index page should display posts as square images (`aspect-square`), resembling a minimal Instagram feed.

## Checklist
- [x] Update Navbar component to include a "Journal" link that points to `/journal` (and localized variants)
- [x] Update Admin page header to include a quick access button "Journal (Blog)" pointing to `/admin/blog`
- [x] Update the Journal index page post grid to use `aspect-square` for the cover images instead of the current aspect ratio