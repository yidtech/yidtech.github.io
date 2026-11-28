# REST API

<Badge type="tip" text="verified (kontrak frontend)" /> · sumber: `contract.api` v6

Yang terverifikasi di sini adalah kontrak yang **diimplementasikan frontend** di service-nya dan ditegakkan
oleh mock MSW. Backend nyata harus mengikutinya (atau frontend yang berubah lebih dulu).

## Konvensi

- Base URL `NEXT_PUBLIC_API_URL`; path `/api/v1/<prefix>/...` (dibangun oleh `Service.url()`).
- Header di setiap request: `x-state`, `x-realm`, `x-client-id` (+ `Accept-Language` di browser).
- **Tenant:** request dashboard juga membawa `x-workspace-id`. Tanpa header → workspace personal. Workspace
  bukan milik user atau record workspace lain → **404 `NOT_FOUND`** (tidak pernah 403). `workspaceId` di body
  diabaikan. `/public/*` mengabaikan header ini.
- **Auth:** `Authorization: Bearer <access token IAM>`; di luar production juga `x-user-id`. 401 → client
  refresh sekali lewat `GET /api/v1/iam/session` lalu retry.
- **Envelope** untuk setiap response:

```ts
interface ApiResponse<T> {
  success: boolean
  data: T
  code?: string     // sukses: "INV-00-001"; gagal: INV-DD-NNN
  message?: string
}
```

Gagal: `success: false, data: null` (atau detail, mis. `{ key, limit, used }`). Client mengubahnya menjadi
`ApiError { status, code, message }`. Daftar kode: [Kode error](/standards/error-codes).

## Undangan

| Method | Path | Body / query | Sukses | Error |
|---|---|---|---|---|
| GET | `/invitations` | – | 200 `Invitation[]` workspace aktif | 404 |
| POST | `/invitations` | `{ title, slug, themeId, type?, details?, timezone?, events? }` | 201 `Invitation` | 422, 409 `INVITATION_SLUG_TAKEN` |
| GET | `/invitations/slug-availability` | `?slug&excludeId` | 200 `{ slug, available }` (global) | |
| GET | `/invitations/:id` | – | 200 `Invitation` | 404 |
| PATCH | `/invitations/:id` | sebagian field editable | 200 `Invitation` | 404, 422 (`INVITATION_NOT_PUBLISHABLE`), 409 slug |
| POST | `/invitations/:id/{publish,unpublish,archive,restore}` | – | 200 `Invitation` | 409 `INVITATION_INVALID_TRANSITION`, 422 `INVITATION_NOT_PUBLISHABLE`, 403 `BILLING_QUOTA_EXCEEDED` |
| DELETE | `/invitations/:id` | – | 200 `null` | 404, 409 bila published |
| GET | `/invitations/:id/rsvps` | – | 200 `Rsvp[]` terbaru dulu | 404 |

## Publik (tanpa auth)

| Method | Path | Body | Sukses | Error |
|---|---|---|---|---|
| GET | `/public/invitations/:slug` | – | 200 `Invitation` (published saja) | 404 untuk draft/archived |
| GET | `/public/invitations/:slug/guests/:token` | – | 200 `PublicGuest` | 404 token tidak dikenal/dirotasi |
| POST | `/public/invitations/:slug/rsvps` | `{ name, attending, maybe?, guests, message, token? }` | 201 `Rsvp`; tamu yang sudah menjawab → 200 diperbarui | 404, 422 `VALIDATION_FAILED`, 422 `INVITATION_RSVP_CLOSED` |

## Tamu & check-in

| Method | Path | Sukses | Error |
|---|---|---|---|
| GET | `/invitations/:id/guests` | 200 `Guest[]` | 404 |
| POST | `/invitations/:id/guests/bulk` | 201 (all-or-nothing) | 422, 403 kuota |
| DELETE | `/invitations/:id/guests/:guestId` | 200 `null` | 404 |
| POST | `/invitations/:id/guests/:guestId/token` | 200 `Guest` dengan token baru | 404 |
| GET | `/invitations/:id/checkin` | 200 `CheckinSnapshot` | 403 `BILLING_FEATURE_NOT_IN_PLAN`, 404 |
| POST | `/invitations/:id/checkins` | 201 `{ checkin, guest }`; `clientId` sama → 200 | 404 `CHECKIN_TOKEN_INVALID`, 409 `CHECKIN_ALREADY_DONE`, 422 |
| POST | `/invitations/:id/checkins/walk-in` | 201 `{ checkin, guest }` | 403 kuota, 422 |
| PATCH / DELETE | `/invitations/:id/checkins/:checkinId` | 200 `CheckIn` / `null` | 404, 422 |

## Workspace & billing

| Method | Path | Sukses | Error |
|---|---|---|---|
| GET | `/workspaces` | 200 `Workspace[]` (personal dulu) | |
| POST | `/workspaces` | 201 `Workspace` (`business`) | 422 |
| PATCH | `/workspaces/:id` | 200 `Workspace` | 404, 422 |
| GET | `/billing/plans` | 200 `Plan[]` | |
| GET | `/billing/summary` | 200 `{ plan, entitlements, usage }` | |
| GET | `/billing/entitlements?invitationId` | 200 `{ invitationId, plan, upgrade, entitlements, usage }` | 404 |
| POST | `/billing/vouchers/validate` | 200 `{ code, planId, priceIdr, discountIdr, amountIdr }` | 422 `BILLING_VOUCHER_INVALID` |
| GET | `/billing/orders`, `/billing/orders/:id` | 200 `Order[]` / `Order` | 404 |
| POST | `/billing/orders` + header `Idempotency-Key` | 201 `Order` (`pending`, `paymentUrl`); key sama → 200 | 404, 422, 409 `BILLING_ALREADY_ACTIVE` |
| POST | `/billing/orders/:id/simulate` *(mock saja)* | 200 `Order` | 409 `BILLING_ORDER_NOT_PENDING` |

## Lain-lain

| Method | Path | Sukses |
|---|---|---|
| GET | `/themes` | 200 `ThemeConfig[]` |
| GET / POST / DELETE | `/media`, `/media/:id` (multipart `file`) | 200 `Media[]` / 201 `Media` / 200 `null` |
| GET / PATCH / DELETE | `/user/profile` | 200 `User` |

## Route handler Next.js (di `invitation-web`, bukan invitation API)

| Method | Path | Keterangan |
|---|---|---|
| POST | `/api/v1/iam/login` | facade Auth.js; 401 `AUTH_CREDENTIAL_INVALID`, 409 `SESSION_VERIFY_BEFORE_LOGIN` |
| GET | `/api/v1/iam/session` | `AuthSession { accessToken, expiresAt, user }`, rotasi cookie |
| POST | `/api/v1/iam/logout` | akhiri sesi Auth.js + IAM |
| GET | `/api/v1/youtube/search?q&pageToken` | proxy YouTube Data API; 503 `YOUTUBE_NOT_CONFIGURED` / `YOUTUBE_QUOTA_EXCEEDED`, 502 `YOUTUBE_UPSTREAM_FAILED` |

## Proposal (belum dibuat)

`PATCH /invitations/:id/guests/:guestId`, `POST /invitations/:id/guests/import`,
`POST /invitations/:id/guests/:guestId/shared`, `/message-templates` (CRUD), `GET /templates` (galeri desain).
Ikuti konvensi di atas (envelope, `/api/v1`, `INV-DD-NNN`).
