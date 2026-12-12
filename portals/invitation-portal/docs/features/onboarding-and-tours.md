# Onboarding, Product Tour & Pengaturan Akun

<Badge type="tip" text="verified" /> · sumber: `feature.onboarding-and-tours` v1 (2026-12-12)

Alur pengenalan pengguna baru yang tersimpan penuh di database (`invitation-service` migrasi `20260615000000_onboarding_and_product_tours`), dipadukan dengan panduan interaktif Ant Design `Tour` dan halaman pengaturan akun.

## Onboarding 3 Langkah (`/onboarding`)

1. **Data Diri (`USER_DETAILS`):** Nama lengkap (`person.CleanName`), nomor WhatsApp/telepon (`phone.NormalizeID`), serta unggah/hapus avatar (`/onboarding/avatar`). Dapat dilanjutkan dari langkah terakhir yang belum selesai.
2. **Tipe Akun (`ACCOUNT_TYPE`):** Pilihan **Personal** (`PERSONAL`) atau **Business** (`BUSINESS`). Tipe Business menampilkan `BusinessInformationForm` (nama bisnis, kategori, telepon, email/alamat/website opsional) yang disimpan terpisah di `user_business_profiles`.
3. **Sumber Akuisisi (`ACQUISITION_SOURCE`):** Pertanyaan kanal sumber informasi (Google Search, Instagram, TikTok, Facebook, YouTube, Friends/Family, Advertisement, Other + detail).

Submit akhir (`POST /onboarding/submit`) berjalan di dalam transaksi database, mencatat `completed_at` & `onboarded_at`, menginisialisasi `DASHBOARD_TOUR`, lalu mengarahkan user melalui `resolveUserJourney`.

## Product Tour Interaktif (Ant Design `Tour`)

- Mengelola tiga tur independen: `DASHBOARD_TOUR`, `INVITATION_LIST_TOUR`, dan `INVITATION_CREATE_TOUR`.
- Progres step, status (`NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`, `SKIPPED`), serta riwayat interaksi imutabel (`user_product_tour_events`) disimpan di database dan aman saat refresh atau ganti perangkat.
- Tur yang sudah selesai atau di-skip tidak akan muncul otomatis lagi, namun dapat diputar ulang kapan saja dari tombol Bantuan di header atau menu **Pengaturan → Akun**.

## Pengaturan Akun (`/settings/account`)

- **Profil Pribadi:** Unggah/hapus avatar (`/onboarding/avatar`), ubah nama lengkap dan nomor WhatsApp (`PATCH /user/profile` + sinkronisasi nama ke Keycloak). Email ditampilkan read-only.
- **Ubah Kata Sandi (`#change-password`):** Verifikasi kata sandi saat ini melalui BFF Next.js `POST /api/v1/account/change-password`, pembaruan kata sandi ke Keycloak Admin API via `invitation-service`, serta rotasi cookie sesi agar user tetap login (disertai tautan alternatif ke `/forgot-password`).
- **Tipe Akun & Profil Bisnis:** Mengubah mode `PERSONAL` / `BUSINESS` pasca-onboarding (`PATCH /user/account-type`) tanpa menimpa catatan historis onboarding.
- **Panduan Produk Interaktif:** Memutar ulang tur Dashboard, Daftar Undangan, atau Buat Undangan.
