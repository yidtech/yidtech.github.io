# Ringkasan status fitur

Legenda: ✅ terimplementasi (verified) · 🟡 sebagian · 📝 spec siap, belum dibangun · 💡 proposal awal.
"Mock" berarti berjalan di `invitation-web` terhadap API yang di-mock MSW.

| Fitur | Status | Inti yang sudah ada | Yang belum |
|---|---|---|---|
| [Autentikasi](/features/auth) | ✅ | Keycloak 26 OIDC lewat BFF (`/api/v1/auth/*`), registrasi, verifikasi email, lupa/reset/ubah password, onboarding guard | MFA / login sosial |
| [Widget builder](/features/template-builder) | ✅ | 17 widget, 7 preset theme, DnD, undo/redo, animasi, validasi | Autosave, galeri template, cek konkurensi |
| [Halaman publik](/features/public-invitation) | ✅ | SSR + cache, OG image, noindex, link personal, QR tamu | Revalidasi via webhook, watermark |
| [RSVP tamu](/features/guest-rsvp) | ✅ | Server Action, deadline, "mungkin", jawaban terhubung ke tamu, drawer Balasan | Rate limit (backend) |
| [Manajemen tamu](/features/guest-management) | 🟡 | Tabel, bulk add (≤500), import CSV, pax, token, QR, link personal | Edit inline, XLSX, deteksi duplikat, ekspor |
| [Share WhatsApp](/features/whatsapp-share) | 📝 | Registry variabel + engine referensi di MCP | Seluruh UI & port engine ke web |
| [Workspace & tim](/features/workspaces-teams) | 🟡 | Workspace personal + bisnis, switcher, daftar & active workspace di `/settings/workspace`, isolasi 404 | Member & role, klien, white-label, custom domain |
| [Plan & billing](/features/plans-billing) | 🟡 | Free + Premium, `/subscribe` modal checkout in-place, `/billing/orders/:id` (`PageBlank`), `useEntitlement`, kuota, voucher + welcome discount referral | Gateway nyata, langganan, invoice, watermark |
| [Check-in hari H](/features/event-checkin) | 🟡 | Layar usher, scan QR, antrean offline, walk-in, suvenir | Buku tamu digital, layar live, role usher |
| [Layout dashboard](/features/dashboard-layout) | ✅ | Sider collapsible + left Drawer mobile, logo + `yuyuid`, submenu Settings (Account/Workspace), `PageHeaderAlt` & `PageBlank`, i18n, dark mode | — |
| [Onboarding & tour](/features/onboarding-and-tours) | ✅ | Onboarding 3 langkah tersimpan di DB, 3 Ant Design Product Tours, `/settings/account` (profil + BFF change password) | — |
| [Referral & Cuan](/features/referral-commission) | ✅ | Atribusi `?ref=&inv=` + footer viral, welcome discount 10%, komisi 15–20% idempotent, wallet & payout (`/referrals`) | Webhook pencairan otomatis bank/e-wallet |

## Riwayat PR penting (`YIDTech/invitation-web`)

| PR | Isi |
|---|---|
| #1 | RSVP tamu (`feat/guest-rsvp`) |
| #5 | Workspace / tenancy (`feat/workspaces`) |
| #6 | Plan, entitlement, checkout mock (`feat/billing`) |
| #7 | QR check-in (`feat/checkin`) |
| #9 | Link tamu personal `?to=<token>` |
| #10 | Merge ke `development` |
| #12 | Onboarding auth Keycloak + layout dashboard responsif & i18n |
| #13 | List pagination & dynamic `meta` |
| #14 | Onboarding 3-step & product tours, referral cuan, `/subscribe` modal in-place, `PageBlank`, submenu Settings (`/settings/account` & `/settings/workspace`) |
