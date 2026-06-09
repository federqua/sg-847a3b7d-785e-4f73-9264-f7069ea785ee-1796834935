---
title: Journal Categories and SEO Extra Filter
status: in_progress
priority: high
type: feature
tags: [journal, seo, filtering]
created_by: agent
created_at: 2026-06-09T16:00:00Z
position: 5
---

## Notes:
- Add categories to Journal: Reportage, Consigli, Experience, Extra.
- "Extra" is a hidden category for SEO articles only (not visible on the public listing).
- Update Admin Blog panel to allow selecting these categories.
- Update public Journal index to show filter buttons and hide the Extra category.

## Checklist:
- [ ] Add category selector to `src/pages/admin/blog.tsx`.
- [ ] Implement filter UI in `src/pages/journal/index.tsx`.
- [ ] Filter out "extra" category from the public listing.
- [ ] Implement filtering logic for the visible categories.