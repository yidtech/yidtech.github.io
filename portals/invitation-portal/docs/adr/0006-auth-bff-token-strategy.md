# ADR-0006: Autentikasi lewat BFF Next.js

**Status:** ✅ accepted (2026-11-24); **diamandemen oleh [ADR-0007](/adr/0007-nextauth-iam-federation)** (cookie refresh `yid_rt` diganti cookie sesi Auth.js).

## Konteks
`invitation-web` harus mengautentikasi user ke `iam-service`. Fakta IAM:
- Login (password grant) mengembalikan `access_token` dan `refresh_token`; cookie yang diset IAM tidak bisa dipakai origin aplikasi lain.
- Guard IAM hanya membaca `Authorization: Bearer`.
- Refresh = `GET /auth/pre-connect` dengan refresh token sebagai Bearer dan `x-signature`.
- Access token **tanpa klaim `exp`**; validitasnya = sesi IAM (60 menit, diperpanjang setiap pre-connect).
- CORS IAM hanya mengizinkan origin client terdaftar; tidak ada halaman login SSO dengan redirect.

## Opsi
1. Browser langsung ke IAM, token di localStorage — sederhana, tapi refresh token terbaca XSS.
2. **BFF di route handler Next.js** — dipilih.
3. BFF penuh (semua panggilan backend lewat Next) — paling kuat, tapi menulis ulang seluruh lapisan data. Ditolak untuk saat ini.

## Keputusan
1. Endpoint auth milik aplikasi: `POST /api/v1/iam/login`, `GET /api/v1/iam/session`, `POST /api/v1/iam/logout`,
   memanggil IAM server-to-server.
2. Refresh token hanya di cookie httpOnly (kini: JWT Auth.js); JavaScript tidak pernah melihatnya.
3. **Access token hanya di memori** (Redux + holder modul untuk interceptor), dikirim sebagai Bearer.
4. `GET /session` = "beri saya access token segar" — dipakai saat boot, sebelum kedaluwarsa, dan setelah 401.
5. `expiresAt` dihitung BFF (`now + 60 menit`).
6. `proxy.ts` melakukan redirect optimistis ke `/login?next=…` bila cookie tidak ada.
7. POST auth menolak `Origin` asing (CSRF login).

## Konsekuensi
- XSS tidak bisa mencuri kredensial berumur panjang.
- Reload butuh satu round trip sebelum dashboard tampil.
- **Satu sesi aktif per user per platform** di IAM — logout harus memanggil IAM.
- Invitation API belum bisa memverifikasi token IAM; di lokal API memakai `AUTH_MODE=dev` + header `x-user-id`.
