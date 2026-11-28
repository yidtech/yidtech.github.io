# Daftar Portal YIDTech

Halaman ini berisi daftar portal dokumentasi yang di-host pada GitHub Pages organisasi **YIDTech** (`https://yidtech.github.io/`).

## Portal Aktif

| Portal | URL | Sumber Knowledge | Deskripsi |
| --- | --- | --- | --- |
| **Invitation Docs** | <a href="/invitation-portal/" target="_self">`/invitation-portal/`</a> | `YIDTech/invitation-mcp` | Dokumentasi platform undangan digital — arsitektur, fitur SaaS, kontrak API, domain model, standar, dan ADR. |

## Arsitektur Hosting

Semua portal berada di dalam satu repository organisasi **`YIDTech/yidtech.github.io`**:

- **`portal/`** — Hub & landing page utama (`https://yidtech.github.io/`)
- **`portals/<slug>/`** — Masing-masing sub-portal produk (`https://yidtech.github.io/<slug>/`)

Setiap push ke branch deploy akan menjalankan `npm run build` lewat GitHub Actions, menggabungkan hasil build seluruh portal ke direktori `dist/`, lalu men-deploy ke GitHub Pages.

> Ingin menambahkan portal baru? Baca [Panduan Menambah Portal Baru](/guide/add-portal).
