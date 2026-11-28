# Cara Menambah Portal Baru

Repository `YIDTech/yidtech.github.io` dirancang sebagai **monorepo multi-portal**. Script build (`scripts/build.mjs`) secara otomatis mendeteksi setiap folder di dalam `portals/` yang memiliki `package.json`.

## Struktur Direktori

```text
yidtech.github.io/
├── .github/workflows/deploy.yml   # Build & deploy otomatis ke GitHub Pages
├── portal/                        # Hub utama (/)
│   ├── docs/
│   └── package.json
├── portals/
│   ├── invitation-portal/         # Sub-portal (/invitation-portal/)
│   └── <nama-portal-baru>/        # Sub-portal baru (/<nama-portal-baru>/)
├── scripts/
│   ├── build.mjs                  # Auto-discover & build semua portal -> dist/
│   └── preview.mjs                # Preview lokal seluruh dist/
└── package.json                   # npm workspaces root
```

## Langkah Menambah Sub-Portal

### 1. Buat folder di `portals/<slug>/`

Gunakan slug huruf kecil dengan tanda hubung (contoh: `simrs-portal`, `iam-portal`).

Buat `portals/<slug>/package.json`:

```json
{
  "name": "<slug>",
  "private": true,
  "type": "module",
  "scripts": {
    "docs:dev": "vitepress dev docs",
    "docs:build": "vitepress build docs",
    "docs:preview": "vitepress preview docs"
  }
}
```

### 2. Konfigurasi VitePress (`docs/.vitepress/config.mts`)

Pastikan `base` membaca environment variable `DOCS_BASE`:

```ts
import { defineConfig } from 'vitepress'

const base = process.env.DOCS_BASE ?? '/<slug>/'

export default defineConfig({
  lang: 'id-ID',
  title: 'Nama Portal',
  base,
  cleanUrls: true,
  lastUpdated: true,
  themeConfig: {
    nav: [
      { text: '← YIDTech Portal', link: 'https://yidtech.github.io/', target: '_self', noIcon: true },
    ],
  },
})
```

### 3. Daftarkan di Hub Utama

Tambahkan entri portal baru pada:

1. `portal/docs/index.md` (kartu di bagian `features`)
2. `portal/docs/.vitepress/config.mts` (dropdown `Portal Produk` dan `sidebar`)
3. `portal/docs/portals.md` (tabel daftar portal)

> **Penting:** Untuk tautan lintas sub-portal (mis. dari `/` ke `/<slug>/` atau sebaliknya), selalu sertakan `target: '_self'` (atau atribut HTML `target="_self"`) agar SPA router VitePress melakukan navigasi halaman penuh antar aplikasi VitePress yang berbeda.

### 4. Verifikasi Lokal

```bash
npm install
npm run build
npm run preview
```

Buka `http://localhost:4173/` dan `http://localhost:4173/<slug>/` untuk memastikan semua halaman dan aset termuat dengan benar.
