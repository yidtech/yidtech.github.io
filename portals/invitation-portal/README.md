# invitation-portal

Portal dokumentasi platform **Invitation** (undangan digital), dibangun dengan [VitePress](https://vitepress.dev)
dan di-deploy sebagai bagian dari **YIDTech Organization GitHub Pages** di `https://yidtech.github.io/invitation-portal/`.
Isinya adalah ringkasan knowledge base `YIDTech/invitation-mcp` (arsitektur, fitur, kontrak API, standar, ADR).

> Sumber kebenaran tetap `invitation-mcp/knowledge`. Perbarui knowledge dulu, lalu ringkasan di sini.

## Menjalankan lokal

Dari root repository (`YIDTech/yidtech.github.io`):

```bash
npm install
npm run dev:invitation   # http://localhost:5173/invitation-portal/
npm run build            # build hub + semua sub-portal ke ./dist
npm run preview          # http://localhost:4173/invitation-portal/
```

## Struktur

```text
docs/
  index.md               beranda
  guide/                 tentang portal, knowledge MCP
  overview/              arsitektur, roadmap, katalog fitur SaaS
  features/              spesifikasi fitur (auth, builder, publik, RSVP, tamu, WA, workspace, billing, check-in, dashboard)
  contracts/             REST API, domain model, variabel template
  standards/             kode error, konvensi frontend
  adr/                   ADR 0001–0007
  .vitepress/config.mts  navigasi & sidebar
```
