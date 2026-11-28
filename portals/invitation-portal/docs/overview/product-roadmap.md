# Product roadmap

<Badge type="warning" text="proposed" /> · sumber: `overview.product-roadmap` v3 (2026-11-24)

Dari "undangan pernikahan digital" menjadi **platform undangan dan tamu untuk acara apa pun**: halaman
undangan yang indah, daftar tamu terkelola, RSVP, distribusi dan hari H yang lancar. Nilainya sama untuk
semua jenis acara; yang berubah hanya konten dan template ([ADR-0005](/adr/0005-event-types)).

## Segmen

| Segmen | Contoh | Membayar untuk |
|---|---|---|
| Personal (B2C, sekali beli) | pernikahan, lamaran, ulang tahun, aqiqah, khitanan, syukuran, wisuda | template premium, kuota tamu, tanpa watermark, masa aktif lebih lama |
| Komunitas | reuni, arisan, pengajian, alumni | kuota tamu, check-in, acara berulang |
| Korporat / organisasi | gathering, seminar, launching | form registrasi, tiket, sertifikat, akses tim, branding, ekspor |
| WO / EO (B2B, berulang) | WO/EO dengan banyak klien | dashboard multi-klien, white-label, harga reseller |

## Fase

### Fase 1 — Acara apa pun

| Fitur | Status |
|---|---|
| Jenis acara + detail per jenis | ✅ ada (core) |
| Template & widget per kategori | 🟡 sebagian (`eventTypes` di widget, widget Profil generik) |
| Link tamu personal ("Kepada Yth.") | ✅ ada (mock API) |
| Share WhatsApp dengan template pesan | 📝 spec siap |
| Dinding ucapan & doa (moderasi host) | proposed |
| Tamu per sesi, RSVP per sesi | proposed |
| Add to calendar (`.ics`), link livestream | proposed |

### Fase 2 — Monetisasi & hari H

Plan & kuota (Free / Premium / Business), pembayaran (Midtrans/Xendit), pertanyaan RSVP kustom, open
tracking & analitik, **QR check-in & buku tamu digital**, layar sapaan live, gift registry / amplop digital,
undangan privat.

### Fase 3 — Organisasi & B2B

Tim & role, dashboard multi-klien WO/EO, white-label + custom domain, form registrasi & tiket berbayar,
e-sertifikat, marketplace template / afiliasi, kirim massal via WhatsApp Business API / email.

## Keputusan lintas fitur

- **Uang:** platform **tidak** menahan uang tamu. Amplop digital menampilkan rekening/QRIS milik host; tiket
  memakai payment gateway dengan split/payout. Menahan dana butuh lisensi BI/OJK.
- **Data pribadi (UU PDP):** isolasi per akun, ekspor & hapus atas permintaan, tidak ada data tamu di URL
  (token opaque), retensi setelah acara selesai.
- **Kuota ada di backend**; frontend hanya menampilkan dan menangani error-nya.
- **Fitur hari H harus jalan di HP dengan koneksi lemah** (scanner men-cache daftar tamu).
- **Teks untuk tamu** lewat `LABELS` dan label per jenis acara, bukan react-intl.

## Pertanyaan terbuka

1. Jenis acara mana yang diluncurkan setelah pernikahan? (usulan: ulang tahun, aqiqah/khitanan, corporate gathering)
2. Unit harga: per undangan (sekali beli), langganan, atau keduanya?
3. Apakah B2B (WO/EO) cukup prioritas untuk mendesain tim/workspace sejak Fase 1? *(model data tenancy sudah dibuat)*
4. WhatsApp: share link saja (gratis) atau Business API resmi (bayar per pesan)?
