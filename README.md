# Kratika (aka KT): Personal Notebook

A personal website designed like Apple Notes: simple folders, individual notes, text, links, and photographs.

All content lives in `content/` and `public/images/`. You never need to edit React or UI components to add, update, reorder, or delete entries.

---

## Folder & File Map

```text
content/
  site.json           # Name, subtitle, homepage intro, social links, email, page metadata
  projects.json       # Projects folder (ordered top to bottom)
  residencies.json    # Residencies folder (ordered top to bottom)
  experience.json     # Experience folder (ordered top to bottom)
  reading.json        # Reading folder (ordered top to bottom)
  watchlist.json      # Watchlist (movie recs) folder (ordered top to bottom)
  writing/            # Writing folder: add .md files here

public/images/
  projects/
  residencies/
  experience/
  writing/
  reading/
```

---

## Editing Your Details & Social Links (`content/site.json`)

Open `content/site.json` to update:
- `name`, `subtitle`
- `intro` (`title`, `body`, `subtext`)
- `socialLinks`: keep or edit links in display order. Email uses `mailto:kratikavyas08@gmail.com`.

---

## Adding Photographs

1. Drop your image files into the matching folder under `public/images/`, for example:
   `public/images/residencies/goa-1.jpg`
2. Reference them in any entry's `"photos"` array using a leading slash:

```json
"photos": [
  {
    "src": "/images/residencies/goa-1.jpg",
    "caption": "Morning walk before demo day",
    "alt": "View from Hacker House Goa"
  }
]
```

You can add as many photographs as you want to a single entry. `caption` and `alt` are optional.

---

## Editing JSON Folders (`projects.json`, `residencies.json`, `experience.json`, `reading.json`, `watchlist.json`)

- **Add an entry**: Add a new JSON object `{ ... }` to the array.
- **Reorder entries**: Move the object up or down in the array. The website preserves the exact array order.
- **Delete an entry**: Remove the object from the array.
- **Markdown support**: Fields like `detailedDescription`, `description`, `personalNote`, `workedOn`, and `notes` support standard Markdown (paragraphs, bold, italics, links, bullet lists, blockquotes).

### Project entry (`content/projects.json`)
```json
{
  "slug": "my-project",
  "name": "My Project",
  "shortDescription": "One-sentence summary shown in the folder list.",
  "detailedDescription": "Longer write-up (Markdown supported).",
  "date": "2026",
  "website": "https://...",
  "github": "https://github.com/...",
  "technologies": ["Next.js", "TypeScript"],
  "links": [{ "label": "Demo", "url": "https://..." }],
  "photos": [{ "src": "/images/projects/shot.png", "caption": "Optional caption" }],
  "notes": "Any extra thoughts."
}
```

### Residency entry (`content/residencies.json`)
```json
{
  "slug": "residency-name",
  "name": "Residency Name",
  "subtext": "Month Year",
  "organisation": "Organisation",
  "location": "City, Country",
  "date": "Month Year",
  "description": "First-person description.",
  "workedOn": "What I worked on or experienced.",
  "peopleMet": ["Person One", "Person Two"],
  "links": [{ "label": "Website", "url": "https://..." }],
  "embeddedPosts": ["https://x.com/.../status/..."],
  "photos": [
    { "src": "/images/residencies/photo-1.jpg", "caption": "Optional caption" }
  ],
  "notes": "Additional notes."
}
```

### Experience entry (`content/experience.json`)
```json
{
  "slug": "organisation-name",
  "organisation": "Organisation Name",
  "role": "Your Role",
  "type": "Volunteering",
  "date": "2025 to 2026",
  "description": "About the experience.",
  "personalNote": "Optional anecdote (Markdown links supported).",
  "responsibilities": ["First responsibility", "Second responsibility"],
  "links": [{ "label": "Website", "url": "https://..." }],
  "photos": [],
  "notes": ""
}
```

### Reading entry (`content/reading.json`)
```json
{
  "slug": "book-title",
  "title": "Book Title",
  "author": "Author Name",
  "status": "Read",
  "url": "https://www.google.com/search?tbm=bks&q=Book+Title+Author+Name"
}
```

Visitor checkboxes on the Reading page are stored independently in each visitor's browser `localStorage` and never modify `content/reading.json`.

### Watchlist entry (`content/watchlist.json`)
```json
{
  "slug": "film-title-year",
  "title": "Film Title (Year)",
  "rating": 5
}
```

`rating` is optional. Visitor checkboxes on the Watchlist page are stored independently in each visitor's browser `localStorage` and never modify `content/watchlist.json`.

---

## Writing Notes (`content/writing/*.md`)

Create a `.md` file inside `content/writing/`, for example `content/writing/notes-from-goa.md`:

```markdown
---
title: Notes from Goa
date: October 2026
summary: A few thoughts from a week of building.
published: true
---

Write your note here using **Markdown**.

- Bullet points work
- [Links work](https://example.com)

![Optional caption](/images/writing/photo.jpg)
```

Set `published: false` to keep a draft hidden until you are ready to publish it.

---

## Local Development & Production Build

```bash
npm run dev      # Start local dev server at http://localhost:3000
npm run build    # Run production build
npm run start    # Serve production build
npm run lint     # Run ESLint
```
