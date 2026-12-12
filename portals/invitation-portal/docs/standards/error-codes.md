# Kode status & error (`INV-DD-NNN`)

<Badge type="tip" text="verified" /> · sumber: `standard.error-codes` v6 (2026-12-12)

Format: `INV-<domain 2 digit>-<kode 3 digit>`. Bangun dengan `codeSchema.instance(domain, "NNN")` dan daftarkan
di `CODE_SCHEMA` (`src/configs/code-schema.ts`). **Jangan pernah** menomori ulang kode yang sudah ada; domain
baru ditambahkan ke `DomainType` + `getDomain()`.

## Domain

| Domain | Digit | Domain | Digit |
|---|---|---|---|
| general | 00 | integration | 14 |
| session | 01 | invitation | 15 |
| auth | 02 | template *(proposal)* | 16 |
| realm | 03 | guest *(proposal)* | 17 |
| user | 04 | message *(proposal)* | 18 |
| role | 05 | billing | 19 |
| permission | 06 | workspace | 20 |
| client | 07 | checkin | 21 |
| token | 08 | account | 22 |
| socket | 09 | referral | 23 |
| notification | 10 | | |
| validation | 11 | | |
| database | 12 | | |
| storage | 13 | | |

## Kode yang dipakai

| Nama | Kode | HTTP | Dipakai untuk |
|---|---|---|---|
| `OK` | INV-00-001 | 2xx | setiap envelope sukses |
| `ERROR_GENERAL` | INV-00-002 | 500/503 | error tak terduga |
| `BAD_REQUEST` | INV-00-003 | 400 | request rusak (mis. file upload hilang) |
| `NOT_FOUND` | INV-00-004 | 404 | resource tidak dikenal; undangan unpublished di endpoint publik; resource tenant lain |
| `UNAUTHORIZED` | INV-00-005 | 403 | – |
| `AUTH_CREDENTIAL_*` | INV-00-006..008 | 401 | IAM |
| `SESSION_*` | INV-01-001..005 | 401/409 | sesi IAM |
| `VALIDATION_FAILED` | INV-11-001 | 422 | validasi input |
| `YOUTUBE_NOT_CONFIGURED` / `_QUOTA_EXCEEDED` / `_UPSTREAM_FAILED` | INV-14-001..003 | 503/503/502 | proxy pencarian YouTube |
| `INVITATION_SLUG_TAKEN` | INV-15-001 | 409 | create/update |
| `INVITATION_INVALID_TRANSITION` | INV-15-002 | 409 | aksi status tidak diizinkan; hapus undangan published |
| `INVITATION_NOT_PUBLISHABLE` | INV-15-003 | 422 | publish diblokir |
| `INVITATION_RSVP_CLOSED` | INV-15-004 | 422 | RSVP lewat deadline / tanpa widget RSVP |
| `BILLING_QUOTA_EXCEEDED` | INV-19-001 | 403 | kuota hitungan terlampaui; `data: { key, limit, used }` |
| `BILLING_FEATURE_NOT_IN_PLAN` | INV-19-002 | 403 | entitlement boolean tidak ada; `data: { key }` |
| `BILLING_VOUCHER_INVALID` | INV-19-003 | 422 | voucher tidak dikenal/kedaluwarsa |
| `BILLING_ALREADY_ACTIVE` | INV-19-006 | 409 | order untuk plan yang sudah aktif |
| `BILLING_ORDER_NOT_PENDING` | INV-19-007 | 409 | hasil pembayaran untuk order yang tidak pending |
| `WORKSPACE_ONBOARDING_REQUIRED` | INV-20-001 | 403 | endpoint tenant dipanggil sebelum onboarding selesai |
| `WORKSPACE_ONBOARDING_DONE` | INV-20-002 | 409 | `POST /onboarding` ketika onboarding sudah selesai |
| `CHECKIN_TOKEN_INVALID` | INV-21-001 | 404 | token tamu tidak dikenal/dirotasi |
| `CHECKIN_ALREADY_DONE` | INV-21-002 | 409 | sudah check-in di sesi itu |
| `CHECKIN_NOT_OPEN` | INV-21-003 | 422 | sesi bukan milik undangan |
| `ACCOUNT_TOKEN_INVALID` | INV-22-001 | 400 | tautan verifikasi/reset tidak valid atau kedaluwarsa |
| `ACCOUNT_PASSWORD_REJECTED` | INV-22-002 | 422 | kata sandi ditolak kebijakan realm |
| `REFERRAL_CODE_INVALID` | INV-23-001 | 422 | kode referral tidak valid atau nonaktif |
| `REFERRAL_SELF_FORBIDDEN` | INV-23-002 | 422 | self-referral ditolak |
| `REFERRAL_ALREADY_ATTRIBUTED` | INV-23-003 | 409 | akun sudah pernah ter-atribusi ke referrer |
| `REFERRAL_INSUFFICIENT_BALANCE` | INV-23-004 | 422 | saldo komisi available di bawah minimum penarikan (Rp 50.000) |

## Pemetaan ke pesan UI

- `common/error.ts` → `getInvitationErrorMessage` (termasuk kuota saat publish)
- `screens/billing/billing-error.ts` → `getBillingErrorMessage`
- `screens/checkin/checkin-error.ts` → `getCheckinErrorMessage`

## Proposal

Kode fitur baru sebaiknya memakai domain baru, bukan membebani `invitation`: mis. `GUEST_PHONE_INVALID`
INV-17-001, `MESSAGE_UNKNOWN_VARIABLE` INV-18-001, `WORKSPACE_*` INV-20-xxx. Tambahkan hanya saat fiturnya dibangun.
