# Check-in hari H

<Badge type="warning" text="partial" /> · sumber: `feature.event-checkin` v3 · PR #7

Dikunci oleh entitlement `checkin.enabled` (layar live: `checkin.live_screen`). Bergantung pada tamu dan token tamu.

## Sudah ada (mock API)

- **Token tamu** `gt_` + 32 hex — opaque, tanpa data pribadi, bisa dirotasi (QR lama berhenti berlaku).
  Host mengambil QR tiap tamu dari tabel tamu; halaman personal menampilkan QR tamu sendiri.
- **Model:** `CheckIn { id, workspaceId, invitationId, eventId, guestId, arrivedPax, souvenirAt, note, clientId, deviceId, checkedInAt }`.
  Snapshot usher hanya membawa `{ id, fullname, group_name, token, source }` — **tanpa** nomor HP atau catatan di perangkat.
- **API** (di bawah `/api/v1/invitations/:id`):

| Method | Path | Catatan |
|---|---|---|
| GET | `/checkin` | snapshot: judul, sesi, tamu, check-in |
| POST | `/checkins` | idempotent per `clientId`; satu per tamu per sesi |
| POST | `/checkins/walk-in` | membuat tamu `walk_in`, dihitung ke kuota tamu |
| PATCH | `/checkins/:id` | `{ souvenir?, note? }` |
| DELETE | `/checkins/:id` | undo (tamu tetap ada) |

- **Offline:** domain Redux `checkin` optimistis. Setiap submit langsung tampil dan masuk antrean dengan
  `clientId`; saga mengirim antrean **berurutan**, berhenti di error jaringan pertama, rollback item yang ditolak
  server, retry saat `online` dan setiap 15 detik. Snapshot dan antrean di-cache di **localStorage** per undangan
  sehingga layar bisa dibuka offline. Konflik antar perangkat diselesaikan server (`CHECKIN_ALREADY_DONE`).
- **Layar usher `/checkin/:id`** (mobile-first): pilih sesi, badge online/offline, jumlah antrean, penghitung
  (hadir/diundang, pax, walk-in, suvenir), mode **Pindai QR** (BarcodeDetector + kamera belakang, fallback
  manual), **Cari nama** (abaikan aksen), **Tamu baru** (walk-in), kartu tamu, check-in terbaru.
- **Sisi owner:** tab "Check-in" di `/invitations/:id` (statistik per sesi, tabel, link ke layar usher);
  terkunci dengan ajakan upgrade bila plan tidak mencakup check-in.

## Belum ada

Buku tamu digital (tanda tangan/foto/pesan), **layar live** `/live/:invitationId` (animasi sapaan, ucapan
bergilir, penghitung kehadiran, token display read-only), role usher, jendela hari sesi untuk
`CHECKIN_NOT_OPEN`, IndexedDB, SSE/WebSocket.

## Kode error (domain `checkin` 21)

| Kode | Nama | HTTP | Kapan |
|---|---|---|---|
| INV-21-001 | `CHECKIN_TOKEN_INVALID` | 404 | token tidak dikenal/dirotasi atau milik undangan lain |
| INV-21-002 | `CHECKIN_ALREADY_DONE` | 409 | tamu sudah check-in di sesi itu (`data` = check-in pertama) |
| INV-21-003 | `CHECKIN_NOT_OPEN` | 422 | sesi bukan milik undangan |

## Aturan penting

- QR hanya meng-encode token opaque, tidak pernah nama atau nomor HP.
- Jalur tulis yang harus tahan koneksi lemah = optimistis + antrean + idempotency key dari client.
- Jangan `autoFocus` tombol aksi di layar usher (Enter dari scanner akan menekannya).
