# YIDTech Portal (`yidtech.github.io`)

Repository GitHub Pages organisasi **Yuyuid Technologies (`YIDTech`)** yang menampung halaman utama (hub) dan seluruh portal dokumentasi produk/layanan di bawah domain **`https://yidtech.github.io/`**.

## Daftar Portal

| Portal | URL | Lokasi | Sumber Knowledge |
| --- | --- | --- | --- |
| **YIDTech Hub** | `https://yidtech.github.io/` | `portal/` | — |
| **Invitation Docs** | `https://yidtech.github.io/invitation-portal/` | `portals/invitation-portal/` | `YIDTech/invitation-mcp` |
| **Invitation API** | `https://yidtech.github.io/invitation-api/` | `portals/invitation-api/` | `YIDTech/invitation-service-go` |

## Struktur Repository

```text
yidtech.github.io/
├── .github/
│   └── workflows/
│       └── deploy.yml             # Build & deploy otomatis ke GitHub Pages
├── portal/                        # Hub utama YIDTech (VitePress, base: '/')
│   ├── docs/
│   └── package.json
├── portals/
│   ├── invitation-portal/         # Portal Invitation (VitePress, base: '/invitation-portal/')
│   │   ├── docs/
│   │   ├── package.json
│   │   └── README.md
│   └── invitation-api/            # Dokumentasi REST API invitation-service-go (base: '/invitation-api/')
│       ├── docs/
│       ├── package.json
│       └── README.md
├── scripts/
│   ├── build.mjs                  # Build hub + auto-discover & build semua portals/* ke ./dist
│   └── preview.mjs                # Preview lokal full site (hub + semua sub-portal)
└── package.json                   # npm workspaces root
```

## Menjalankan Lokal

```bash
# Install seluruh dependency workspace
npm install

# Jalankan dev server hub utama (http://localhost:5173/)
npm run dev:hub

# Jalankan dev server Invitation Docs (http://localhost:5173/invitation-portal/)
npm run dev:invitation

# Jalankan dev server Invitation API (http://localhost:5173/invitation-api/)
npm run dev:invitation-api

# Build seluruh portal ke ./dist
npm run build

# Preview hasil build lengkap di http://localhost:4173/
npm run preview
```

## Menambah Portal Baru

1. Buat direktori baru di `portals/<slug>/` berisi `package.json` (script `docs:build`) dan folder `docs/` (VitePress).
2. Pastikan `base` di `docs/.vitepress/config.mts` menggunakan `process.env.DOCS_BASE ?? '/<slug>/'`.
3. Tambahkan tautan ke `/<slug>/` (dengan `target: '_self'`) di `portal/docs/index.md`, `portal/docs/portals.md`, dan `portal/docs/.vitepress/config.mts`.
4. Jalankan `npm run build && npm run preview` untuk verifikasi lokal, lalu push.
