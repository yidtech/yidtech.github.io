# Manajemen tamu

<Badge type="warning" text="partial" /> · sumber: `feature.guest-management` v7

Daftar tamu per undangan yang menjadi sumber variabel `user.*` untuk share WhatsApp dan link personal.

## Sudah ada

- Tab **Tamu** di `/invitations/:id`: tabel dengan pencarian, filter grup, hapus.
- Redux domain `guest` (`list`, `createMany`, `remove`), `GuestService`, handler MSW + seed.
- Field yang dipakai: `fullname` (wajib), `description`, `phone_number`, `group_name`, `pax`, `token`,
  `source` (snake_case sesuai permintaan owner — berbeda dari daftar field proposal; perlu direkonsiliasi
  sebelum backend dibangun).
- Tambah tamu di Drawer: banyak baris sekaligus (maks 500) atau **import CSV** di browser (header
  `fullname, description, phone_number, group_name, pax`, `,` atau `;`) + template `template-tamu.csv`.
- Nomor HP dinormalisasi ke `62…`; nomor tidak valid **ditolak**.
- **Kuota:** bulk add harus muat utuh dalam `guests.per_invitation` (Free 100, Premium 1000), selain itu
  403 `BILLING_QUOTA_EXCEEDED`; panel menampilkan `x / limit`.
- **Token tamu** `gt_` + 32 hex (opaque, bisa dirotasi), aksi QR (lihat, unduh, rotasi), tag walk-in.
- **Link personal** `/<slug>?to=<token>` (salin dari tabel; hanya saat undangan published). `pax` 1–10.
- Tenancy: `Guest.workspaceId` dari undangannya; undangan workspace lain → 404.

## API (proposal frontend)

`GET /invitations/:id/guests` · `POST /invitations/:id/guests/bulk` (all-or-nothing, 422) ·
`DELETE /invitations/:id/guests/:guestId` · `POST /invitations/:id/guests/:guestId/token` (rotasi).

## Masih proposal

- Field tambahan: `name`, `nickname`, `salutation`, `notes`, `sharedAt`, `shareCount`.
- Edit inline, hapus massal, set grup massal, filter "sudah dibagikan".
- Import XLSX dengan pemetaan kolom + preview error per baris; header Indonesia
  (`nama, panggilan, sapaan, telepon/no_hp/whatsapp, grup, jumlah`).
- Deteksi duplikat via nomor HP ternormalisasi (peringatan, bukan blokir), ekspor CSV.
