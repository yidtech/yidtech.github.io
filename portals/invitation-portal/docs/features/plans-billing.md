# Plan, entitlement, kuota & billing

<Badge type="warning" text="partial" /> · sumber: `feature.plans-billing` v4 (2026-12-12) · PR #6, #14

Cara produk menghasilkan uang: plan memberi **entitlement**, entitlement ditegakkan backend, dan pembayaran
memindahkan workspace atau undangan ke sebuah plan.

## Sudah ada (mock)

| Plan | Jenis | Isi |
|---|---|---|
| `free` | plan workspace | 1 undangan aktif, 100 tamu/undangan, 30 hari, fitur premium mati |
| `premium` | one-off per undangan (harga placeholder) | 1000 tamu, 365 hari, template premium, tanpa watermark, privat, pertanyaan RSVP kustom, ekspor, analitik lanjut, check-in |

- **Entitlement efektif undangan** = entitlement plan workspace digabung dengan `InvitationUpgrade` aktif
  (OR untuk boolean, max untuk angka, `-1` = unlimited).
- **Kuota** (403 `BILLING_QUOTA_EXCEEDED`, `data: { key, limit, used }`): publish menghitung undangan
  published **tanpa** upgrade aktif terhadap `invitations.active`; batch tamu harus muat dalam `guests.per_invitation`.
- **Checkout:** order + voucher opsional → `pending`, `gateway: "mock"`, kedaluwarsa +24 jam. Satu order per
  header `Idempotency-Key`. `POST /billing/orders/:id/simulate` menggantikan webhook; `paid` membuat/memperpanjang upgrade.
- **Frontend:** domain Redux `billing`, hook `useEntitlement(key, invitationId?)`, halaman `/billing`, `/subscribe` (perbandingan paket + Modal checkout berbasis query param `?plan=<id>` yang saat submit **Process to Payment** berganti isi menjadi `?plan=<id>&orderId=<id>` memakai komponen bersama `OrderPaymentView` tanpa pindah halaman), dan `/billing/orders/:id` (memakai layout full putih tanpa header `PageBlank` + `OrderPaymentView`, polling 3 detik saat pending), badge Free/Premium dan drawer "Upgrade ke Premium" dengan preview diskon welcome referral 10%.

## Belum ada

Watermark di halaman publik, plan Business / Reseller, langganan, kredit, gateway nyata (Midtrans/Xendit) +
verifikasi signature webhook, invoice, job kedaluwarsa/downgrade, penegakan `invitation.active_days`.

## Plan target

| Plan | Dijual sebagai | Cakupan |
|---|---|---|
| Free | – | workspace: 1 undangan aktif, 100 tamu, watermark, online s.d. 30 hari setelah sesi terakhir |
| Premium | sekali beli per undangan | fitur premium untuk satu undangan, online 1 tahun |
| Business | langganan bulanan/tahunan | N undangan aktif, member, klien, white-label, custom domain, layar live, pesan massal |
| Reseller | paket kredit | setiap kredit meng-upgrade satu undangan klien ke Premium |

## Entitlement key

```ts
type EntitlementKey =
  | "invitations.active" | "guests.per_invitation" | "invitation.active_days" | "members.max" | "clients.max"
  | "templates.premium" | "branding.no_watermark" | "branding.white_label" | "branding.custom_domain"
  | "access.private" | "guests.sessions" | "rsvp.custom_questions" | "export.data" | "analytics.advanced"
  | "checkin.enabled" | "checkin.live_screen" | "messaging.bulk" | "ticketing.enabled" | "certificates.enabled";
```

## Aturan

- Kode mengecek **key**, tidak pernah id/nama plan. Plan adalah data, jadi perubahan harga tidak butuh deploy.
- Kuota hitungan dicek pada penulisan yang akan melampauinya, dalam transaksi yang sama.
- `invitations.active` menghitung undangan `published` (draft gratis dibuat).
- Uang disimpan sebagai **integer rupiah**, tidak pernah float.
- Downgrade/kedaluwarsa **tidak pernah menghapus data**; publish baru diblokir, widget premium memakai fallback.
- Webhook pembayaran adalah sumber kebenaran dan idempotent berdasarkan `gatewayRef`.

## Kode error (domain `billing` 19)

| Kode | Nama | HTTP | Status |
|---|---|---|---|
| INV-19-001 | `BILLING_QUOTA_EXCEEDED` | 403 | ✅ |
| INV-19-002 | `BILLING_FEATURE_NOT_IN_PLAN` | 403 | ✅ (check-in) |
| INV-19-003 | `BILLING_VOUCHER_INVALID` | 422 | ✅ |
| INV-19-004 | `BILLING_PAYMENT_FAILED` | 402 | reserved |
| INV-19-005 | `BILLING_NO_CREDITS` | 403 | reserved |
| INV-19-006 | `BILLING_ALREADY_ACTIVE` | 409 | ✅ |
| INV-19-007 | `BILLING_ORDER_NOT_PENDING` | 409 | ✅ |

## Di luar cakupan

Menahan uang tamu, payout penjualan tiket, faktur pajak (e-Faktur).
