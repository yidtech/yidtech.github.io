# Layout dashboard

<Badge type="tip" text="verified" /> · sumber: `feature.dashboard-layout` v4 (2026-12-12)

## Kondisi saat ini

- **Shell dashboard:** `app/(dashboard)/layout.tsx` = `DashboardProviders` + `TheDashboard` (`TheDashboardSider` + `TheDashboardHeader` + `StyledContent` + `ProductTourProvider`).
- **Sidebar responsif:** `TheDashboard` memakai `Grid.useBreakpoint()` untuk collapse/expand sider desktop (`240px` <-> `80px`, dipersist di `state.app.theme.sider`) serta otomatis berubah menjadi `Drawer` dari kiri pada layar tablet/mobile (`< lg`). Offset header dan konten mengikuti `siderWidth`.
- **Branding & menu sidebar (`menus.tsx`, `TheMenuDashboard.tsx`):**
  - Header sidebar menampilkan logo undangan + nama **yuyuid** (`SidebarBrand`).
  - Menu berbasis kamus `react-intl`: **Dasbor** (`/dashboard`), **Undangan** (`/invitations`), **Berlangganan Premium** (`/subscribe`), **Tagihan & Paket** (`/billing`), **Referral & Cuan** (`/referrals`), serta submenu **Pengaturan** (`type: "submenu"`, otomatis terbuka pada `/settings/*`):
    - **Akun** (`/settings/account`)
    - **Workspace** (`/settings/workspace`)
  - Menu aktif ditentukan lewat `usePathname()` (longest-prefix match).
- **Header dashboard:** `WorkspaceSwitcher` di sisi kiri; tombol replay panduan produk, `DropdownLanguage` (`id_ID` / `en_US`), `SwitchThemeMode`, dan `DropdownProfile` (Akun → `/settings/account`, Ubah Kata Sandi → `/settings/account#change-password`, Pengaturan → `/settings/workspace`, Keluar) di sisi kanan.
- **Layout halaman konten:**
  - `PageHeaderAlt` (`src/components/molecules/page-header-alt/page-header-alt.tsx`): layout dengan header penuh (`colorBgContainer`), `title`, `backTo`, `description`, `actions`, serta mode `basic` / `tabs`.
  - `PageBlank` (`src/components/molecules/page-blank/page-blank.tsx`): layout full background putih (`colorBgContainer`) **tanpa header sama sekali** (`margin: -24px`, `width: calc(100% + 48px)`, `min-height: calc(100vh - 64px)`), opsional `container`, digunakan di halaman `/billing/orders/:id`.
- **Bobot huruf dashboard:** body `500` selama dashboard ter-mount (termasuk portal antd); penekanan memakai `fontWeightStrong` (`600`).
- **Dashboard home (`/dashboard`):** SaaS overview (`DashboardOverview`) berisi statistik undangan, statistik RSVP, acara terdekat, aksi cepat, dan target `DASHBOARD_TOUR`.
- Halaman landing (`/`) memakai route group `(landing-page)`, sedangkan editor (`/editor/:id`) dan check-in (`/checkin/:id`) berada di `(editor)` di luar layout dashboard.

## Kriteria penerimaan

Navigasi berjalan mulus di desktop (collapsible sider) maupun tablet/mobile (left Drawer); submenu & item aktif akurat; dark mode sepenuhnya memakai token `antd`; seluruh label memakai `useTranslation()`.
