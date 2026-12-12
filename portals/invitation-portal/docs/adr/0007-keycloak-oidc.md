# ADR-0007: Keycloak (OIDC) menggantikan IAM kustom untuk sign-in

**Status:** ✅ verified (Approval Gate 2026-12-04) · sumber: `adr.0007-keycloak-oidc` v1

## Konteks

Sign-in sebelumnya melewati layanan IAM kustom (`iam-service`) dengan token HS256 shared secret, BFF `/api/v1/iam/*`, serta header `x-realm`, `x-client-id`, dan `x-user-id` di setiap request. Semua layanan pemverifikasi token bisa sekaligus memalsukan token, sementara fitur SSO, verifikasi email, dan reset password harus dibuat manual.

## Keputusan

1. **Keycloak 26** (realm `yuyuid`, confidential client `invitation-web`) menjadi satu-satunya identity provider.
2. **Form login tetap di halaman `/login` milik aplikasi** (keputusan produk). BFF Next.js menukar kredensial ke Keycloak lewat Direct Access Grants (`grant_type=password`); browser tidak pernah berkomunikasi langsung dengan Keycloak.
3. **BFF `app/api/v1/auth/{login,session,logout}`** menyimpan `KEYCLOAK_CLIENT_SECRET` (server-only env, tidak pernah `NEXT_PUBLIC_*`), menyimpan refresh token di httpOnly cookie `yid_rt`, dan mengembalikan access token (5 menit) hanya di memori (`auth.token.ts`).
4. **Backend (`invitation-service`) memverifikasi token secara mandiri (`AUTH_MODE=keycloak`):** RS256 dari JWKS realm (cache memori + Redis `inv:jwks:*`), memvalidasi `iss`/`exp`/`typ`/`azp`. Identitas user diambil dari klaim `sub`; `x-user-id`, `x-realm`, dan `x-client-id` dihapus. (`AUTH_MODE=dev` hanya untuk lokal dan ditolak saat `APP_ENV=production`.)
5. **Workspace & role tetap berada di database invitation:** Keycloak hanya menjawab siapa user; request terautentikasi pertama membuat baris `users` (`users.id = sub`).

## Konsekuensi

- Request API hanya membawa `Authorization: Bearer <token>` + `x-workspace-id`.
- Logout merevokasi sesi Keycloak di server dan menghapus cookie `yid_rt`.
- Halaman publik (`/<slug>`) tidak pernah bergantung pada Keycloak; saat Keycloak down sementara, dashboard tetap jalan sampai access token kedaluwarsa (JWKS ter-cache).

> **Pembaruan ADR-0008:** alur registrasi, verifikasi email, lupa/reset password, dan onboarding pertama kali kini dimiliki halaman `invitation-web` dan backend `invitation-service` lewat Keycloak Admin API (`invitation-admin`).
