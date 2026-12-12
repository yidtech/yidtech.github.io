# ADR-0008: Halaman akun mandiri & onboarding saat sign-in pertama

**Status:** ✅ verified (Approval Gate 2026-12-04) · sumber: `adr.0008-account-flows-and-onboarding` v1

## Konteks

Setelah ADR-0007, form `/login` sudah berada di `invitation-web` lewat BFF Keycloak. Namun registrasi, verifikasi email, reset password, dan pengisian profil pengguna baru + workspace awal masih perlu dimiliki penuh oleh aplikasi.

## Keputusan

1. **Seluruh halaman akun berada di `invitation-web`:** `/register`, `/verify-email`, `/forgot-password`, `/reset-password` (serta `/settings/account#change-password` setelah login). Keycloak tidak pernah menampilkan UI bawaannya kepada pengguna akhir.
2. **Logika manajemen user berada di `invitation-service`** (`/api/v1/account/*`) menggunakan confidential admin client `invitation-admin` (`manage-users`, `view-users`) dan mengirim email sendiri via SMTP (Mailpit di dev). Admin secret tidak pernah ada di proses Next.js web.
3. **Anti-enumeration & keamanan tautan:** `/register`, `/resend-verification`, dan `/forgot-password` selalu menjawab `202 { sent: true }` untuk email terdaftar maupun tidak; token link acak 32 byte disimpan hanya sebagai hash SHA-256 di Redis (TTL 24 jam verifikasi, 30 menit reset) dengan header `Referrer-Policy: no-referrer`.
4. **Onboarding saat login pertama:** middleware auth hanya membuat baris `users` awal. User wajib menyelesaikan `/onboarding` (3 tahap: detail diri & nomor WhatsApp E.164 `+628...`, tipe akun `PERSONAL | BUSINESS`, dan sumber akuisisi) sebelum mengakses dashboard. Sebelum selesai, endpoint tenant dan `POST/PATCH /workspaces` menjawab `403 INV-20-001`.
5. **Web guard (`OnboardingGate`):** berada di antara `AuthProvider` dan `WorkspaceProvider`; membaca `GET /user/profile` + `/onboarding/status` dan mengeksekusi `resolveUserJourney` agar user diarahkan ke `/onboarding` atau tur yang belum selesai tanpa redirect loop.

## Konsekuensi

- Aturan validasi password (8–128 karakter, tidak boleh sama dengan email), pembersihan nama (`person.CleanName`), dan normalisasi nomor HP Indonesia (`+628...`) identik di Go dan TypeScript beserta parity test-nya.
- Nama user ikut disinkronkan ke Keycloak (`firstName`) saat onboarding maupun saat pembaruan profil di `/settings/account`.
