# Autentikasi

<Badge type="tip" text="verified" /> · sumber: `feature.auth` v3 · keputusan: [ADR-0006](/adr/0006-auth-bff-token-strategy), [ADR-0007](/adr/0007-nextauth-iam-federation)

**Cakupan:** login email/username + password IAM, login **Google dan GitHub** (satu-satunya provider sosial
yang diizinkan), bootstrap sesi saat reload, refresh token IAM, retry setelah 401, logout, proteksi route
dashboard/editor. **Di luar cakupan:** sign-up, reset/ganti password, provider lain, MFA, UI account linking.

## Alur

```
Password  LoginScreen → POST /api/v1/iam/login → signIn("iam") → IAM POST /auth/login
          → token disimpan di JWT Auth.js (cookie httpOnly) → GET /api/v1/iam/session → AuthSession

Sosial    tombol → server action socialSignIn → OAuth Google/GitHub → /api/auth/callback/<provider>
          → callback signIn: identitas terverifikasi → IAM POST /auth/federated (client rahasia)
          → token IAM disimpan → redirect ke next

Boot      proxy.ts: route terproteksi tanpa cookie → 307 /login?next=<path>
          AuthProvider → GET /api/v1/iam/session → refresh lewat IAM pre-connect bila < 2 menit lagi kedaluwarsa

Refresh   timer saga 2 menit sebelum expiresAt
401       interceptor: satu refresh bersama → retry sekali; gagal → /login?next=
Logout    POST /api/v1/iam/logout → signOut → IAM /auth/logout → cookie dihapus → /login
```

## Lapisan

| Lapisan | File | Tanggung jawab |
|---|---|---|
| Konfigurasi Auth.js | `auth.ts` | Provider `iam` (Credentials), `google`, `github`; federasi; simpan + refresh token; `session` hanya mengekspos access token |
| Route Auth.js | `app/api/auth/[...nextauth]` | Redirect/callback OAuth, CSRF |
| Facade (kontrak tetap) | `app/api/v1/iam/{login,session,logout}` | Cek same-origin, pemetaan error ke envelope |
| Klien IAM (server) | `src/services/iam/iam.server.ts` | login, pre-connect, logout, federated |
| Browser | `auth.token.ts`, `auth.saga.ts`, `interceptor-client.ts`, `AuthProvider` | Access token di memori, header Bearer, refresh proaktif |
| Edge | `proxy.ts` | Redirect optimistis berdasarkan keberadaan cookie (dilewati di mode mock) |

## Pemetaan error (facade → client)

| Kasus | HTTP | Kode |
|---|---|---|
| Kredensial salah / realm tidak dikenal | 401 | `AUTH_CREDENTIAL_INVALID` |
| Sudah ada sesi aktif di platform ini | 409 | `SESSION_VERIFY_BEFORE_LOGIN` |
| Body tidak valid | 422 | `VALIDATION_FAILED` |
| POST lintas origin | 403 | `UNAUTHORIZED` |
| Tidak ada / sesi ditolak | 401 | `SESSION_HAS_NOT_FOUND` |
| IAM tidak terjangkau | 503 | `ERROR_GENERAL` |

## Keamanan

- Refresh token IAM hanya ada di dalam JWT Auth.js yang terenkripsi (httpOnly, `SameSite=Lax`, `__Secure-` di HTTPS).
  Browser hanya menerima `{ accessToken, expiresAt, user }`; state `auth` tidak dipersist di Redux.
- Identitas sosial dipercaya IAM hanya dari *confidential client*; email menautkan akun hanya bila
  **terverifikasi** oleh provider.
- `next`/`redirectTo` hanya path same-site; POST facade menolak `Origin` asing; OAuth memakai PKCE (S256).
  Token dan password tidak pernah di-log.

## Hal yang perlu diketahui

- IAM mengizinkan **satu sesi aktif per user per platform** (juga untuk login sosial); login kedua mendapat
  `SESSION_VERIFY_BEFORE_LOGIN`. Karena itu logout harus memanggil IAM.
- **Timeout:** BFF → IAM 8 detik, kecuali panggilan pembuka sesi (`login`, `federated`) 20 detik; browser → login 30 detik.
  Timeout terlalu pendek bisa membuka sesi yang tak pernah diterima browser dan mengunci user hingga 60 menit.
- Invitation API belum bisa memverifikasi token IAM (`AUTH_MODE=jwt` butuh klaim `exp`), jadi di lokal API
  berjalan di `AUTH_MODE=dev` dan frontend mengirim `x-user-id` di luar production.
- Mode mock: MSW menjawab `/api/v1/iam/*`, tombol sosial disembunyikan, proxy dilewati.
- Env server-only: `AUTH_SECRET`, `AUTH_URL`, `AUTH_GOOGLE_*`, `AUTH_GITHUB_*`, `IAM_CLIENT_SECRET`. Provider tanpa
  kedua nilainya tidak ditawarkan.
