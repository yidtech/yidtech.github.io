# Check-in

Check-in di hari H dilakukan oleh usher dengan memindai QR tamu (token) atau memilih nama dari daftar. Semua
endpoint di halaman ini membutuhkan entitlement **`checkin.enabled`** pada undangan, yaitu undangan dengan
upgrade Premium aktif. Tanpa entitlement itu, server menjawab:

```json
{ "success": false, "code": "INV-19-002",
  "message": "Check-in is not included in the plan of this invitation", "data": { "key": "checkin.enabled" } }
```

## `GET /invitations/{id}/checkin`

Snapshot untuk di-cache di perangkat usher, supaya scan tetap bisa jalan saat koneksi lemah. Snapshot tidak
memuat nomor HP atau catatan tamu.

```json
{ "success": true, "code": "INV-00-001", "data": {
  "invitationId": "inv_002",
  "title": "Budi & Maya",
  "events": [{ "id": "evt_003", "name": "Resepsi", "date": "2026-12-20", "startTime": "19:00" }],
  "guests": [{ "id": "guest_seed_1", "fullname": "Rina Marlina", "group_name": "Teman",
               "token": "gt_seed0000000000000000000000000001", "source": "list" }],
  "checkins": [],
  "syncedAt": "2026-12-20T10:55:00Z"
} }
```

## `POST /invitations/{id}/checkins`

Mencatat kedatangan tamu yang ada di daftar.

```json
{ "token": "gt_seed0000000000000000000000000001", "eventId": "evt_003", "arrivedPax": 2,
  "clientId": "c0b5c1d2-…", "deviceId": "usher-hp-1", "checkedInAt": "2026-12-20T11:02:13Z" }
```

| Field | Tipe | Aturan |
|---|---|---|
| `token` / `guestId` | string | salah satu wajib: token QR, atau id tamu bila dipilih dari daftar |
| `eventId` | string | wajib, harus id sesi undangan |
| `arrivedPax` | integer | wajib, 1–20 |
| `clientId` | string | wajib; idempotency key yang dibuat perangkat (UUID) |
| `deviceId` | string? | label perangkat; default `"unknown"` |
| `checkedInAt` | string? | waktu perangkat (RFC 3339). Dipakai untuk antrean offline kecuali kosong, tidak valid, atau di masa depan (→ waktu server). |

Aturan:

- **Replay**: request dengan `clientId` yang sudah pernah tercatat menjawab `200` dengan hasil yang sama, tanpa
  membuat data baru. Antrean offline bisa di-*retry* dengan aman.
- **Satu check-in per tamu per sesi**. Percobaan kedua (dengan `clientId` berbeda) → `409` dengan data
  check-in pertama, supaya usher bisa melihat kapan tamu itu masuk.

```json
{ "success": true, "code": "INV-00-001", "data": {
  "checkin": { "id": "chk_9f2c…", "workspaceId": "ws_personal", "invitationId": "inv_002", "eventId": "evt_003",
               "guestId": "guest_seed_1", "arrivedPax": 2, "souvenirAt": null, "note": "",
               "clientId": "c0b5c1d2-…", "deviceId": "usher-hp-1", "checkedInAt": "2026-12-20T11:02:13Z" },
  "guest": { "id": "guest_seed_1", "fullname": "Rina Marlina", "group_name": "Teman",
             "token": "gt_seed0000000000000000000000000001", "source": "list" }
} }
```

| Status | Kode | Kapan |
|---|---|---|
| 201 | `INV-00-001` | Check-in baru |
| 200 | `INV-00-001` | Replay `clientId` |
| 403 | `INV-19-002` | Undangan tanpa `checkin.enabled` |
| 404 | `INV-21-001` | Token QR tidak dikenal untuk undangan ini |
| 404 | `INV-00-004` | Undangan / `guestId` tidak ditemukan |
| 409 | `INV-21-002` | Tamu sudah check-in di sesi ini; `data` = check-in pertama |
| 422 | `INV-21-003` | `eventId` bukan sesi undangan |
| 422 | `INV-11-001` | `arrivedPax` di luar 1–20 / `clientId` kosong |

## `POST /invitations/{id}/checkins/walk-in`

Tamu yang tidak ada di daftar. Server menambahkannya ke daftar tamu (`source: "walk_in"`, `pax` =
`arrivedPax`, token baru) lalu mencatat check-in-nya, dalam satu transaksi.

```json
{ "fullname": "Tamu Tambahan", "group_name": "Keluarga", "eventId": "evt_003", "arrivedPax": 1,
  "clientId": "4e1a…", "deviceId": "usher-hp-1" }
```

| Field | Aturan |
|---|---|
| `fullname` | wajib, maks 120 |
| `group_name` | opsional, dipotong ke 50 karakter |
| `eventId`, `arrivedPax`, `clientId`, `deviceId`, `checkedInAt` | sama seperti check-in biasa |

Walk-in **dihitung dalam kuota tamu** (`guests.per_invitation`) → `403 INV-19-001` bila penuh. Replay
`clientId` → `200`.

## `PATCH /invitations/{id}/checkins/{checkinId}`

| Field | Tipe | Efek |
|---|---|---|
| `souvenir` | boolean? | `true` mencatat pengambilan souvenir (waktu pertama dipertahankan); `false` menghapusnya |
| `note` | string? | catatan usher, maks 200 |

Response: `CheckIn` terbaru, atau `404 INV-00-004`.

## `DELETE /invitations/{id}/checkins/{checkinId}`

Membatalkan check-in (mis. salah scan). Tamu tetap ada di daftar. `200 data: null`, atau `404`.
