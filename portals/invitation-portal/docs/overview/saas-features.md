# Katalog fitur SaaS

<Badge type="warning" text="proposed" /> · sumber: `overview.saas-features` v5 (2026-11-24)

Daftar tunggal setiap fitur yang menjadikan produk sebuah SaaS: **modul**, **plan** yang membukanya,
**entitlement key** yang dicek backend, dan urutan pembangunan.

## Kesimpulan riset pasar (2026-11-23)

- Undangan B2C Indonesia dijual **paket sekali beli** (kira-kira Rp100–500 ribu), biasanya tamu tak terbatas
  dan masa aktif ~1 tahun. Upsell umum: musik, live streaming, amplop digital, dinding ucapan.
- Model **reseller** umum di pasar lokal; SaaS global menjual per *event aktif* dan *tamu per event*.
- **QR check-in** jarang ada di paket lokal → pembeda untuk korporat, seminar dan pernikahan besar.

Maka: **one-off per undangan** untuk B2C, **langganan** untuk B2B; kuota berbasis *undangan aktif*,
*tamu per undangan* dan *masa aktif*; upsell utama = alat hari H dan alat B2B.

## Modul

| Modul | Cakupan | Spec |
|---|---|---|
| Core invitation | undangan, jenis acara, sesi, siklus publish, slug | [ADR-0005](/adr/0005-event-types), [Domain model](/contracts/domain-model) |
| Design | theme, template, widget builder, media, musik | [Widget builder](/features/template-builder) |
| Public page | render `/<slug>`, OG, akses privat, dinding ucapan | [Halaman publik](/features/public-invitation) |
| Guests | daftar tamu, grup, import/ekspor, link personal | [Manajemen tamu](/features/guest-management) |
| RSVP | jawaban, pertanyaan kustom, kapasitas, pengingat | [RSVP tamu](/features/guest-rsvp) |
| Distribution | share WhatsApp, template pesan, kirim massal | [Share WhatsApp](/features/whatsapp-share) |
| Event day | QR check-in, buku tamu, walk-in, suvenir, layar live | [Check-in](/features/event-checkin) |
| Insights | views, open per tamu, rate RSVP/check-in, ekspor | *spec belum ditulis* |
| Account & tenancy | workspace, member & role, klien, white-label | [Workspace & tim](/features/workspaces-teams) |
| Billing | plan, entitlement/kuota, checkout, order, voucher | [Plan & billing](/features/plans-billing) |
| Platform admin | back office | *spec belum ditulis* |

## Fitur per plan (ringkas)

| Fitur | Status | Plan | Entitlement |
|---|---|---|---|
| Buat/edit undangan, sesi, publish | ✅ ada | Free | `invitations.active` |
| Jenis acara, widget builder, musik YouTube, slug kustom | ✅ ada | Free | – |
| Link tamu personal | ✅ ada (mock) | Free | – |
| RSVP anonim + daftar owner | ✅ ada | Free | – |
| Daftar tamu, bulk add, import CSV | 🟡 sebagian | Free | `guests.per_invitation` |
| Workspace per akun, isolasi data | ✅ ada (mock) | Free | – |
| Plan, entitlement, UI kuota | ✅ ada (mock) | – | – |
| Checkout one-off + voucher | 🟡 mock gateway | – | – |
| QR check-in usher, walk-in, suvenir | ✅ ada (mock) | Premium | `checkin.enabled` |
| Template premium, hapus watermark, undangan privat | proposed | Premium | `templates.premium`, `branding.no_watermark`, `access.private` |
| Pertanyaan RSVP kustom, ekspor, analitik lanjut | proposed | Premium | `rsvp.custom_questions`, `export.data`, `analytics.advanced` |
| Tamu per sesi | proposed | Premium | `guests.sessions` |
| Layar sapaan live | proposed | Business | `checkin.live_screen` |
| Member & role, klien WO/EO | proposed | Business | `members.max`, `clients.max` |
| White-label, custom domain | proposed | Business | `branding.white_label`, `branding.custom_domain` |
| Kirim massal WA Business / email | proposed | Business | `messaging.bulk` |
| Tiket berbayar, e-sertifikat | proposed | Business | `ticketing.enabled`, `certificates.enabled` |
| Paket kredit reseller | proposed | Reseller | credits |

## Urutan build (MVP berbayar)

1. ✅ **Fondasi tenancy di model data** — setiap record membawa `workspaceId` sejak awal (PR #5).
2. 🟡 **Fitur tamu Fase 1** — link personal selesai (PR #9); share WhatsApp dan dinding ucapan belum.
3. ✅ **Plan + entitlement + checkout one-off** — PR #6 dengan mock gateway; pilih Midtrans/Xendit + webhook masih tersisa.
4. 🟡 **QR check-in + buku tamu** — check-in selesai (PR #7); buku tamu dan layar live belum.
5. Ekspor & analitik, lalu Business (member, klien, white-label), reseller, pesan massal, tiket.

## Aturan lintas fitur

- **Entitlement, bukan nama plan, di kode**: cek `entitlements["checkin.enabled"]`, jangan `plan === "premium"`.
- **Backend menegakkan, frontend menjelaskan** (sisa kuota + ajakan upgrade).
- **Isolasi tenant** di semua resource milik owner; endpoint publik resolve via slug / token tamu.
- **Downgrade tidak pernah menghapus data.**
- Kode error baru masuk ke domain baru ([Kode error](/standards/error-codes)).
