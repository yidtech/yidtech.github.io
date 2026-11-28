# Layout dashboard

<Badge type="warning" text="partial" /> · sumber: `feature.dashboard-layout` v3

## Kondisi saat ini

- `app/(dashboard)/layout.tsx` = `DashboardProviders` + `TheDashboard` (sider + header + konten).
- Sider 240 px, status collapsed dipersist di `state.app.theme.sider`. Menu: **Dashboard** `/dashboard`,
  **Undangan** `/invitations` (+ pengaturan workspace).
- Header: workspace switcher di kiri, dropdown profil di kanan. *WIP:* label masih bahasa Inggris hard-coded,
  beberapa item belum punya aksi, avatar belum memakai data user.
- **Bobot huruf dashboard:** body 500 selama dashboard ter-mount (termasuk portal antd); penekanan pakai
  `fontWeightStrong` (600). Jangan set `font-weight: 400` di teks dashboard.
- `/dashboard` masih placeholder. Route dibangun dengan `navigate(key, params)` dari `src/utils/navigation`.
- Editor `/editor/:id` berada di luar layout ini.

## Target

| Item sidebar | Route | Status |
|---|---|---|
| Dashboard | `/dashboard` | route ada |
| Undangan | `/invitations` | ada |
| Template Desain | `/templates` | proposed |
| Template Pesan | `/message-templates` | proposed |
| Pengaturan | `/settings` | proposed |

- Item aktif dari `usePathname()` (prefix terpanjang).
- Sider bisa diciutkan 240 → 80 px tanpa offset hard-coded; di bawah `lg` menjadi `Drawer`.
- Header: breadcrumb, toggle tema, ganti bahasa, menu user.
- Dashboard home: kartu statistik (undangan per status, total RSVP / tamu hadir), undangan terbaru dengan aksi cepat.

## Kriteria penerimaan

Navigasi jalan di desktop dan mobile; sider yang diciutkan tidak menimpa header/konten; dark mode hanya memakai token antd.
