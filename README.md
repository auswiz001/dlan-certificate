# DLAN Academy certificate generator

Next.js (App Router, TypeScript). The background is always `public/WPS_Photo.png`.

```bash
npm install
npm run dev     # http://localhost:3000
```

- Fields: recipient name, course title, program, date (optional), signature (optional).
- Print or save as PDF: the page prints as a single 297 × 198 mm page (the template is 3:2).
- To use the `.webp` version, put it in `public/` and change `TEMPLATE_SRC` in `components/Certificate.tsx`.
  Keep the 3:2 ratio (1536 × 1024) or the text positions will drift.
- All text positions are pixel coordinates on the 1536 × 1024 template, in `components/Certificate.tsx`.
