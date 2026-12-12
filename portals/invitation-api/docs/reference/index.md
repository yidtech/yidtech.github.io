# Ringkasan endpoint

Semua path relatif terhadap `/api/v1`, kecuali health check. **Auth**: `–` publik, `U` user,
`W` user + workspace (`x-workspace-id` opsional, default workspace personal).

## Akun & workspace

| Method | Path | Auth | Sukses | Detail |
|---|---|---|---|---|
| GET | `/healthz` *(tanpa /api/v1)* | – | 200 | [→](/reference/account#health-check) |
| GET | `/readyz` *(tanpa /api/v1)* | – | 200 / 503 | [→](/reference/account#health-check) |
| GET | `/workspaces` | U | 200 `Workspace[]` | [→](/reference/account#get-workspaces) |
| POST | `/workspaces` | U | 201 `Workspace` | [→](/reference/account#post-workspaces) |
| PATCH | `/workspaces/{id}` | U | 200 `Workspace` | [→](/reference/account#patch-workspaces-id) |
| GET | `/user/profile` | U | 200 `User` | [→](/reference/account#get-user-profile) |
| PATCH | `/user/profile` | U | 200 `User` | [→](/reference/account#patch-user-profile) |
| PATCH | `/user/account-type` | U | 200 `{ accountType, businessProfile? }` | [→](/reference/account#onboarding-product-tour-referral) |
| POST | `/account/change-password` | U | 200 `{ changed: true }` | [→](/reference/account#post-account-change-password) |
| GET / POST / PUT | `/onboarding/*`, `/product-tours/*`, `/referrals/*` | U | onboarding, tur, komisi & payout | [→](/reference/account#onboarding-product-tour-referral) |

## Undangan & tema

| Method | Path | Auth | Sukses | Detail |
|---|---|---|---|---|
| GET | `/themes` | U | 200 `ThemeConfig[]` | [→](/reference/invitations#get-themes) |
| GET | `/invitations` | W | 200 `Invitation[]` | [→](/reference/invitations#get-invitations) |
| POST | `/invitations` | W | 201 `Invitation` | [→](/reference/invitations#post-invitations) |
| GET | `/invitations/slug-availability` | W | 200 `{ slug, available }` | [→](/reference/invitations#get-invitations-slug-availability) |
| GET | `/invitations/{id}` | W | 200 `Invitation` | [→](/reference/invitations#get-invitations-id) |
| PATCH | `/invitations/{id}` | W | 200 `Invitation` | [→](/reference/invitations#patch-invitations-id) |
| DELETE | `/invitations/{id}` | W | 200 `null` | [→](/reference/invitations#delete-invitations-id) |
| POST | `/invitations/{id}/publish` | W | 200 `Invitation` | [→](/reference/invitations#lifecycle) |
| POST | `/invitations/{id}/unpublish` | W | 200 `Invitation` | [→](/reference/invitations#lifecycle) |
| POST | `/invitations/{id}/archive` | W | 200 `Invitation` | [→](/reference/invitations#lifecycle) |
| POST | `/invitations/{id}/restore` | W | 200 `Invitation` | [→](/reference/invitations#lifecycle) |
| GET | `/public/invitations/{slug}` | – | 200 `Invitation` | [→](/reference/invitations#get-public-invitations-slug) |

## Tamu & RSVP

| Method | Path | Auth | Sukses | Detail |
|---|---|---|---|---|
| GET | `/invitations/{id}/guests` | W | 200 `Guest[]` | [→](/reference/guests#get-invitations-id-guests) |
| POST | `/invitations/{id}/guests/bulk` | W | 201 `Guest[]` | [→](/reference/guests#post-invitations-id-guests-bulk) |
| PATCH | `/invitations/{id}/guests/{guestId}` | W | 200 `Guest` | [→](/reference/guests#patch-invitations-id-guests-guestid) |
| DELETE | `/invitations/{id}/guests/{guestId}` | W | 200 `null` | [→](/reference/guests#delete-invitations-id-guests-guestid) |
| POST | `/invitations/{id}/guests/{guestId}/token` | W | 200 `Guest` | [→](/reference/guests#post-invitations-id-guests-guestid-token) |
| GET | `/invitations/{id}/rsvps` | W | 200 `Rsvp[]` | [→](/reference/guests#get-invitations-id-rsvps) |
| GET | `/public/invitations/{slug}/guests/{token}` | – | 200 `PublicGuest` | [→](/reference/guests#get-public-invitations-slug-guests-token) |
| POST | `/public/invitations/{slug}/rsvps` | – | 201 / 200 `Rsvp` | [→](/reference/guests#post-public-invitations-slug-rsvps) |

## Billing

| Method | Path | Auth | Sukses | Detail |
|---|---|---|---|---|
| GET | `/billing/plans` | – | 200 `Plan[]` | [→](/reference/billing#get-billing-plans) |
| GET | `/billing/summary` | W | 200 `Summary` | [→](/reference/billing#get-billing-summary) |
| GET | `/billing/entitlements?invitationId=` | W | 200 `InvitationEntitlements` | [→](/reference/billing#get-billing-entitlements) |
| POST | `/billing/vouchers/validate` | W | 200 `Quote` | [→](/reference/billing#post-billing-vouchers-validate) |
| GET | `/billing/orders` | W | 200 `Order[]` | [→](/reference/billing#get-billing-orders) |
| POST | `/billing/orders` | W | 201 / 200 `Order` | [→](/reference/billing#post-billing-orders) |
| GET | `/billing/orders/{id}` | W | 200 `Order` | [→](/reference/billing#get-billing-orders-id) |
| POST | `/billing/orders/{id}/simulate` | W | 200 `Order` | [→](/reference/billing#post-billing-orders-id-simulate) — hanya gateway `mock` |

## Check-in

| Method | Path | Auth | Sukses | Detail |
|---|---|---|---|---|
| GET | `/invitations/{id}/checkin` | W | 200 `CheckinSnapshot` | [→](/reference/checkin#get-invitations-id-checkin) |
| POST | `/invitations/{id}/checkins` | W | 201 / 200 `CheckinResult` | [→](/reference/checkin#post-invitations-id-checkins) |
| POST | `/invitations/{id}/checkins/walk-in` | W | 201 / 200 `CheckinResult` | [→](/reference/checkin#post-invitations-id-checkins-walk-in) |
| PATCH | `/invitations/{id}/checkins/{checkinId}` | W | 200 `CheckIn` | [→](/reference/checkin#patch-invitations-id-checkins-checkinid) |
| DELETE | `/invitations/{id}/checkins/{checkinId}` | W | 200 `null` | [→](/reference/checkin#delete-invitations-id-checkins-checkinid) |

## Media

| Method | Path | Auth | Sukses | Detail |
|---|---|---|---|---|
| GET | `/media` | W | 200 `Media[]` | [→](/reference/media#get-media) |
| POST | `/media` | W | 201 `Media` | [→](/reference/media#post-media) |
| DELETE | `/media/{id}` | W | 200 `null` | [→](/reference/media#delete-media-id) |
| GET | `/media-files/{key}` *(tanpa /api/v1)* | – | file | [→](/reference/media#file-media) |

## Tidak diimplementasikan di service ini

- `/api/v1/auth/{login,session,logout}` — berada di BFF Next.js (`invitation-web`) untuk menukar password/refresh cookie langsung ke Keycloak OIDC.
- Webhook payment gateway asli — direncanakan di [Phase 7](/guide/phases#phase-7).
