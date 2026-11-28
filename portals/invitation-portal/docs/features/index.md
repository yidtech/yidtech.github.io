# Ringkasan status fitur

Legenda: ✅ terimplementasi (verified) · 🟡 sebagian · 📝 spec siap, belum dibangun · 💡 proposal awal.
"Mock" berarti berjalan di `invitation-web` terhadap API yang di-mock MSW.

| Fitur | Status | Inti yang sudah ada | Yang belum |
|---|---|---|---|
| [Autentikasi](/features/auth) | ✅ | Password IAM, Google & GitHub via Auth.js, refresh, logout, route guard | Sign-up, reset password, MFA |
| [Widget builder](/features/template-builder) | ✅ | 17 widget, 7 preset theme, DnD, undo/redo, animasi, validasi | Autosave, galeri template, cek konkurensi |
| [Halaman publik](/features/public-invitation) | ✅ | SSR + cache, OG image, noindex, link personal, QR tamu | Revalidasi via webhook, watermark |
| [RSVP tamu](/features/guest-rsvp) | ✅ | Server Action, deadline, "mungkin", jawaban terhubung ke tamu, drawer Balasan | Rate limit (backend) |
| [Manajemen tamu](/features/guest-management) | 🟡 | Tabel, bulk add (≤500), import CSV, pax, token, QR, link personal | Edit inline, XLSX, deteksi duplikat, ekspor |
| [Share WhatsApp](/features/whatsapp-share) | 📝 | Registry variabel + engine referensi di MCP | Seluruh UI & port engine ke web |
| [Workspace & tim](/features/workspaces-teams) | 🟡 | Workspace personal + bisnis, switcher, `x-workspace-id`, isolasi 404 | Member & role, klien, white-label, custom domain |
| [Plan & billing](/features/plans-billing) | 🟡 | Free + Premium, `useEntitlement`, kuota, order + voucher (mock gateway) | Gateway nyata, langganan, invoice, watermark |
| [Check-in hari H](/features/event-checkin) | 🟡 | Layar usher, scan QR, antrean offline, walk-in, suvenir | Buku tamu digital, layar live, role usher |
| [Layout dashboard](/features/dashboard-layout) | 🟡 | Sider + header + workspace switcher | Breadcrumb, drawer mobile, isi dashboard home |

## Riwayat PR penting (`YIDTech/invitation-web`)

| PR | Isi |
|---|---|
| #1 | RSVP tamu (`feat/guest-rsvp`) |
| #5 | Workspace / tenancy (`feat/workspaces`) |
| #6 | Plan, entitlement, checkout mock (`feat/billing`) |
| #7 | QR check-in (`feat/checkin`) |
| #9 | Link tamu personal `?to=<token>` |
| #10 | Merge ke `development` |
