# Autentikasi & Manajemen Akun (Keycloak OIDC)

<Badge type="tip" text="verified" /> · keputusan: [ADR-0007](/adr/0007-keycloak-oidc), [ADR-0008](/adr/0008-account-flows-and-onboarding)

**Cakupan:** login email/username + password lewat BFF Keycloak 26 (realm `yuyuid`), bootstrap sesi saat reload, refresh token otomatis, retry setelah 401, logout, halaman akun mandiri (`/register`, `/verify-email`, `/forgot-password`, `/reset-password`), ubah kata sandi terautentikasi (`/settings/account#change-password`), serta proteksi rute oleh `proxy.ts` dan `OnboardingGate`.

## Alur

```text
Login      LoginScreen → POST /api/v1/auth/login (Next.js BFF)
           → Keycloak OIDC Direct Access Grants (client invitation-web)
           → refresh token di httpOnly cookie yid_rt + AuthSession { accessToken, expiresAt, user }

Boot       proxy.ts: route terproteksi tanpa cookie yid_rt → redirect /login?next=<path>
           AuthProvider → GET /api/v1/auth/session → rotasi cookie yid_rt + accessToken di memori

Refresh    timer saga sebelum expiresAt; 401 pada client → single-flight refresh lalu retry
Logout     POST /api/v1/auth/logout → revoke sesi di Keycloak + hapus cookie yid_rt → /login

Akun       /register, /verify-email, /forgot-password, /reset-password
           → invitation-service (/api/v1/account/*) lewat Keycloak Admin API (invitation-admin) + SMTP

Ganti PW   POST /api/v1/account/change-password (Next.js BFF)
           → verifikasi currentPassword ke Keycloak → POST /account/change-password backend → rotasi sesi
```

## Lapisan

| Lapisan | File | Tanggung jawab |
|---|---|---|
| BFF Next.js | `app/api/v1/auth/{login,session,logout}`, `app/api/v1/account/change-password` | Same-origin check, simpan `KEYCLOAK_CLIENT_SECRET`, kelola cookie `yid_rt`, panggil Keycloak ROPC |
| Klien Keycloak (server) | `src/services/auth/keycloak.server.ts`, `src/services/auth/session-cookie.ts` | Password grant, refresh token rotation, revoke session |
| Akun publik & BFF | `src/services/account/account.service.ts`, `src/stores/reducers/account/` | Register, resend/verify email, forgot/reset password (`InterceptorPublic`), change password (`InterceptorApp`) |
| Browser Auth | `auth.token.ts`, `auth.saga.ts`, `interceptor-client.ts`, `AuthProvider` | Access token (≤5 menit) hanya di memori, header `Authorization: Bearer`, refresh proaktif |
| Onboarding Guard | `src/components/providers/onboarding-gate.tsx`, `resolve-user-journey.ts` | Pastikan `onboardedAt` terisi sebelum membuka dashboard/workspace |
| Backend JWKS | `invitation-service` (`AUTH_MODE=keycloak`) | Verifikasi RS256 lewat JWKS realm + cache Redis `inv:jwks:*`; klaim `sub` = `users.id` |

## Pemetaan error

| Kasus | HTTP | Kode |
|---|---|---|
| Kredensial / password saat ini salah | 401 | `AUTH_CREDENTIAL_INVALID` (`INV-00-006`) |
| Verifikasi / setup akun Keycloak belum selesai | 401 | `SESSION_VERIFY_BEFORE_LOGIN` (`INV-01-001`) |
| Token verifikasi / reset tidak valid atau kedaluwarsa | 400 | `ACCOUNT_TOKEN_INVALID` (`INV-22-001`) |
| Kata sandi baru ditolak kebijakan realm | 422 | `ACCOUNT_PASSWORD_REJECTED` (`INV-22-002`) |
| Body tidak valid | 422 | `VALIDATION_FAILED` (`INV-11-001`) |
| POST lintas origin / belum login | 403 / 401 | `UNAUTHORIZED` / `SESSION_HAS_NOT_FOUND` |
| Keycloak / flow akun tidak aktif | 503 | `ERROR_GENERAL` |

## Keamanan

- Refresh token hanya ada di cookie httpOnly `yid_rt`; access token hanya di memori (tidak pernah disimpan di `localStorage` atau `redux-persist`).
- Endpoint registrasi, kirim ulang verifikasi, dan lupa password selalu menjawab `202 { sent: true }` (*anti-enumeration*).
- `KEYCLOAK_CLIENT_SECRET` hanya tersedia di server Next.js (`env.server.ts`), sedangkan admin secret Keycloak hanya ada di backend `invitation-service`.
- Mode mock (`NEXT_PUBLIC_MOCK_ENABLED=true`): handler MSW melayani `/api/v1/auth/*` dan `/api/v1/account/*`.
