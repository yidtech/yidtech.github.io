# Tamu & RSVP

## `GET /invitations/{id}/guests`

Daftar tamu undangan, terbaru dulu. Field tamu memakai **snake_case** pada `phone_number` dan `group_name`,
sama seperti frontend.

```json
{ "success": true, "code": "INV-00-001", "data": [{
  "id": "guest_seed_1", "workspaceId": "ws_personal", "invitationId": "inv_002",
  "fullname": "Rina Marlina", "description": "Teman kantor", "phone_number": "6281200000001",
  "group_name": "Teman", "pax": 2, "token": "gt_seed0000000000000000000000000001", "source": "list",
  "createdAt": "2026-10-18T08:00:00Z", "updatedAt": "2026-10-18T08:00:00Z"
}] }
```

## `POST /invitations/{id}/guests/bulk`

Menambah 1–500 tamu sekaligus (form, import CSV). **All-or-nothing**: bila satu baris tidak valid, tidak ada
yang disimpan.

```json
{ "guests": [
  { "fullname": "Rina Marlina", "phone_number": "0812-0000-0001", "group_name": "Teman", "pax": 2 },
  { "fullname": "Pak Joko", "description": "Atasan", "pax": "1" }
] }
```

| Field | Tipe | Aturan |
|---|---|---|
| `fullname` | string | wajib, maks 100 |
| `description` | string? | maks 255 |
| `phone_number` | string? | kosong atau nomor HP Indonesia; dinormalisasi ke `62…` (`0812…`, `812…`, `+62 812…` → `62812…`). Notasi Excel `6.28E+12` ditolak. |
| `group_name` | string? | maks 50 |
| `pax` | number \| string? | integer 1–10, kosong = 1 |

Server mengisi `id`, `token` (`gt_` + 32 hex), `source: "list"`.

| Status | Kode | Kapan |
|---|---|---|
| 201 | `INV-00-001` | `Guest[]` yang dibuat |
| 403 | `INV-19-001` | Melebihi `guests.per_invitation`; `data: { key, limit, used }` |
| 404 | `INV-00-004` | Undangan tidak ditemukan |
| 422 | `INV-11-001` | Mis. `"guests.3.phone_number Invalid phone number"` |

Kuota dicek dalam transaksi yang sama dengan insert (lock baris undangan), aman terhadap request paralel.

## `PATCH /invitations/{id}/guests/{guestId}`

Update parsial dengan aturan field yang sama seperti bulk. Token tidak berubah.

| Status | Kode | Kapan |
|---|---|---|
| 200 | `INV-00-001` | `Guest` yang diperbarui |
| 404 | `INV-00-004` | Undangan / tamu tidak ditemukan |
| 422 | `INV-11-001` | Field tidak valid |

## `DELETE /invitations/{id}/guests/{guestId}`

`200 data: null`, atau `404`.

## `POST /invitations/{id}/guests/{guestId}/token`

Membuat token baru (mis. link bocor). Link personal lama langsung tidak berlaku. Response: `Guest` dengan
`token` baru.

## `GET /invitations/{id}/rsvps`

Semua jawaban RSVP undangan, terbaru dulu. Lihat [Rsvp](/reference/models#rsvp).

## Publik

### `GET /public/invitations/{slug}/guests/{token}`

Data link personal (`/<slug>?to=<token>` di frontend). Hanya untuk undangan published. Tidak memuat nomor HP
atau catatan. `Cache-Control: no-store`.

```json
{ "success": true, "code": "INV-00-001", "data": {
  "token": "gt_seed0000000000000000000000000001",
  "name": "Rina Marlina",
  "pax": 2,
  "rsvp": { "attending": true, "guests": 2, "message": "Selamat ya!" },
  "checkinEnabled": true
} }
```

`rsvp` berisi jawaban sebelumnya (atau `null`) untuk mengisi form. `checkinEnabled` menandakan undangan
punya entitlement check-in, sehingga halaman bisa menampilkan QR.

Token tidak dikenal, sudah dirotasi, atau milik undangan lain → `404 INV-00-004`.

### `POST /public/invitations/{slug}/rsvps`

```json
{ "name": "Rina Marlina", "attending": true, "guests": 2, "message": "Selamat ya!",
  "token": "gt_seed0000000000000000000000000001" }
```

| Field | Tipe | Aturan |
|---|---|---|
| `name` | string | wajib, maks 80 |
| `attending` | boolean | wajib |
| `maybe` | boolean? | jawaban "Mungkin"; hanya bila widget RSVP `allowMaybe: true`, dan harus `attending: false` |
| `guests` | integer | 0–10; hadir → ≥ 1; tidak hadir/mungkin → 0; ≤ `maxGuests` widget dan ≤ `pax` tamu |
| `message` | string? | maks 500 |
| `token` | string? | token tamu; tidak dikenal → jawaban disimpan sebagai anonim |

Aturan:

- Konfigurasi RSVP diambil dari widget `rsvp` yang visible. Bila undangan belum punya widget, dipakai section
  lama, lalu default template.
- **Deadline inklusif**: RSVP tutup pukul 00:00 hari setelah `deadline`, menurut zona waktu undangan
  (WIB/WITA/WIT).
- Satu jawaban per tamu: tamu dengan token yang menjawab lagi akan **memperbarui** jawabannya (`200`,
  `updatedAt` terisi).

| Status | Kode | Kapan |
|---|---|---|
| 201 | `INV-00-001` | Jawaban baru |
| 200 | `INV-00-001` | Jawaban tamu yang sama diperbarui |
| 404 | `INV-00-004` | Undangan tidak ada / tidak published |
| 422 | `INV-11-001` | Mis. `"guests At most 2 guests"`, `"attending Maybe is not offered"` |
| 422 | `INV-15-004` | Lewat deadline atau tidak ada widget RSVP aktif |
