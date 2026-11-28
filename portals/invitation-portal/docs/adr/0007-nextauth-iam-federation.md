# ADR-0007: Auth.js dengan Google, GitHub & password IAM, difederasikan ke IAM

**Status:** ✅ accepted (2026-11-24). **Mengamandemen** [ADR-0006](/adr/0006-auth-bff-token-strategy): BFF tetap,
tetapi Auth.js memegang sesi browser.

## Konteks
Produk ingin login dengan **Google dan GitHub** (satu-satunya provider sosial yang diizinkan) sambil
mempertahankan login password IAM. IAM adalah sumber user untuk seluruh platform, tetapi hanya mendukung grant
`password` dan `client_credentials` dan belum mengenal identitas eksternal.

## Keputusan
1. **Auth.js v5** (`next-auth@5.0.0-beta.32`) dengan tiga provider: `google`, `github`, dan Credentials `iam`.
2. **IAM tetap menjadi penyimpan user.** Setelah OAuth selesai, callback `signIn` memanggil endpoint IAM baru
   **`POST /api/v1/auth/federated`** sebagai *confidential client*. IAM mencari user lewat
   `(realm, provider, providerAccountId)` di tabel `user_identity`, lalu menautkan user dengan email **terverifikasi**
   yang sama, atau membuat user baru — lalu menerbitkan token seperti login password.
3. Hanya email terverifikasi yang dipercaya (Google `email_verified`; email primer GitHub yang `verified`).
4. Token IAM disimpan di **JWT Auth.js** (JWE, cookie httpOnly). Callback `jwt` me-refresh lewat pre-connect
   2 menit sebelum sesi IAM kedaluwarsa; refresh gagal mengakhiri sesi.
5. **Kontrak frontend tidak berubah:** `/api/v1/iam/{login,session,logout}` menjadi facade di atas Auth.js, sehingga
   saga, interceptor, AuthProvider dan mock MSW tetap sama.
6. `GET /api/v1/iam/session` memakai wrapper `auth((req) => …)` karena hanya bentuk itu yang meneruskan cookie hasil rotasi.
7. Secret (`AUTH_SECRET`, `AUTH_GOOGLE_*`, `AUTH_GITHUB_*`, `IAM_CLIENT_SECRET`) hanya env server.

## Konsekuensi
- Satu user IAM per orang lintas provider bila email terverifikasi.
- Aturan satu-sesi-per-platform berlaku juga untuk login sosial.
- IAM mendapat endpoint, entitas + migrasi `user_identity`, dan route rotasi client secret.
- Login sosial tidak bisa dicoba di mode mock; tombolnya disembunyikan saat mocking atau saat provider belum dikonfigurasi.
