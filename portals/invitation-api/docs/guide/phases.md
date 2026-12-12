# Fase pengembangan

Status: ✅ selesai & dites · ⏳ rencana

| Phase | Isi | Migrasi | Status |
|---|---|---|---|
| 1 | Fondasi, auth, tenancy (workspace), profil | `0001_foundation` | ✅ |
| 2 | Undangan: jenis acara, lifecycle, slug, halaman publik, tema | `0002_invitations` | ✅ |
| 3 | Daftar tamu, link personal, RSVP (+ jawaban "Mungkin") | `0003_guests_rsvps`, `0007_rsvp_maybe` | ✅ |
| 4 | Plan, entitlement, kuota, voucher, order, mock gateway | `0004_billing` | ✅ |
| 5 | Check-in hari H (usher, replay offline, walk-in, souvenir) | `0005_checkins` | ✅ |
| 6 | Upload media (penyimpanan lokal) | `0006_media` | ✅ |
| 7 | Keycloak OIDC, Account Flows Admin API, Onboarding & Product Tours, Referral Cuan | `20260615..20260616` | ✅ |
| 8 | Fitur SaaS lanjutan | – | ⏳ |

## Phase 1 — Fondasi & tenancy ✅ {#phase-1}

Envelope dan kode `INV-DD-NNN`, middleware `yuyuid-core` (request id, recover, access log, CORS), auth `keycloak`/`dev`,
resolusi tenant lewat `x-workspace-id`, dan aturan 404 lintas tenant. → [Akun & workspace](/reference/account)

## Phase 2 — Undangan ✅ {#phase-2}

11 jenis acara dengan 4 bentuk `details`, slug unik global dan daftar reserved, lifecycle
publish/unpublish/archive/restore beserta blocker, validasi dokumen widget, tema dari preset.
→ [Undangan & tema](/reference/invitations)

## Phase 3 — Tamu & RSVP ✅ {#phase-3}

Bulk add (all-or-nothing, maks 500), normalisasi nomor HP, token tamu yang bisa dirotasi, link personal, dan
RSVP publik dengan deadline per zona waktu, batas `maxGuests`/pax, serta upsert satu jawaban per tamu.
→ [Tamu & RSVP](/reference/guests)

## Phase 4 — Billing ✅ {#phase-4}

Plan sebagai data, penggabungan entitlement, kuota publish & tamu dalam transaksi, voucher persen, order
dengan `Idempotency-Key` dan kedaluwarsa, mock gateway `simulate`. → [Billing](/reference/billing)

## Phase 5 — Check-in ✅ {#phase-5}

Snapshot offline, check-in via token/daftar, replay `clientId`, satu check-in per tamu per sesi, walk-in yang
masuk kuota, souvenir, catatan, undo. → [Check-in](/reference/checkin)

## Phase 6 — Media ✅ {#phase-6}

Upload multipart, deteksi tipe dari isi file (SVG ditolak), interface `Storage`. → [Media](/reference/media)

## Phase 7 — Keycloak OIDC, Onboarding, Tours & Referral ✅ {#phase-7}

1. **Keycloak OIDC (`AUTH_MODE=keycloak`)**: verifikasi token RS256 JWKS realm `yuyuid` + cache Redis `inv:jwks:*` serta manajemen user (`/api/v1/account/*`) lewat `invitation-admin`.
2. **Onboarding & Product Tours**: onboarding 3 langkah persisten + upload avatar + pelacakan tur Ant Design terpisah di `20260615000000_onboarding_and_product_tours`.
3. **Referral & Komisi ("Cuan")**: atribusi referral, welcome discount 10% di billing, komisi idempoten, dan pengajuan payout di `20260616000000_referral_system`.
4. **Produksi lanjutan** *(rencana)*: webhook payment gateway nyata (`Midtrans`/`Xendit`), job kedaluwarsa order/retensi UU PDP, metrics & tracing, serta object storage (S3/GCS).

## Phase 8 — Fitur SaaS lanjutan ⏳ {#phase-8}

- WhatsApp share + template pesan, wishes wall + moderasi.
- Tamu per sesi, pertanyaan RSVP kustom, ekspor CSV/Excel, analytics.
- Anggota & role workspace, klien WO/EO, white-label, custom domain.
- Subscription Business, kredit reseller, bulk messaging, tiket berbayar, e-sertifikat, konsol admin.
