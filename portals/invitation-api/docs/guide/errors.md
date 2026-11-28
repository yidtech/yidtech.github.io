# Kode error

Format **`INV-DD-NNN`**: `DD` = domain, `NNN` = nomor urut. Kode bersifat stabil dan **tidak pernah dinomori
ulang**; frontend boleh bergantung padanya. Skema ini sama dengan standar `standard.error-codes` di
invitation-mcp.

| Domain | Arti |
|---|---|
| `00` | Umum |
| `11` | Validasi |
| `15` | Undangan |
| `19` | Billing |
| `21` | Check-in |

## Daftar kode

| Kode | Nama | HTTP | Kapan | `data` |
|---|---|---|---|---|
| `INV-00-001` | `OK` | 200/201 | Sukses | payload |
| `INV-00-002` | `GENERAL` | 500/503 | Kesalahan server, database tidak tersedia | `null` |
| `INV-00-003` | `BAD_REQUEST` | 400/413 | Multipart rusak, file terlalu besar | `null` |
| `INV-00-004` | `NOT_FOUND` | 404 | Resource tidak ada **atau milik tenant lain**, route tidak dikenal | `null` |
| `INV-00-005` | `UNAUTHORIZED` | 401 | Token tidak ada / tidak valid / kedaluwarsa | `null` |
| `INV-11-001` | `VALIDATION_FAILED` | 422 | Body tidak valid | `null` |
| `INV-15-001` | `INVITATION_SLUG_TAKEN` | 409 | Slug sudah dipakai (unik global) | `null` |
| `INV-15-002` | `INVITATION_INVALID_TRANSITION` | 409 | Transisi status tidak diizinkan; hapus undangan published | `null` |
| `INV-15-003` | `INVITATION_NOT_PUBLISHABLE` | 422 | Publish / PATCH undangan published yang belum lengkap | `null` (blocker di `message`) |
| `INV-15-004` | `INVITATION_RSVP_CLOSED` | 422 | RSVP lewat deadline atau widget RSVP tidak aktif | `null` |
| `INV-19-001` | `BILLING_QUOTA_EXCEEDED` | 403 | Kuota undangan aktif / tamu habis | `{ key, limit, used }` |
| `INV-19-002` | `BILLING_FEATURE_NOT_IN_PLAN` | 403 | Fitur tidak termasuk plan (mis. check-in) | `{ key }` |
| `INV-19-003` | `BILLING_VOUCHER_INVALID` | 422 | Voucher kosong, tidak dikenal, kedaluwarsa, atau bukan untuk plan ini | `null` |
| `INV-19-006` | `BILLING_ALREADY_ACTIVE` | 409 | Undangan sudah punya upgrade aktif untuk plan yang sama | `null` |
| `INV-19-007` | `BILLING_ORDER_NOT_PENDING` | 409 | Hasil pembayaran untuk order yang sudah final | `null` |
| `INV-21-001` | `CHECKIN_TOKEN_INVALID` | 404 | Token QR tidak dikenal untuk undangan ini | `null` |
| `INV-21-002` | `CHECKIN_ALREADY_DONE` | 409 | Tamu sudah check-in di sesi ini | check-in pertama |
| `INV-21-003` | `CHECKIN_NOT_OPEN` | 422 | `eventId` bukan sesi undangan ini | `null` |

::: tip Nomor yang dilewati
`INV-19-004` dan `INV-19-005` dicadangkan di knowledge base untuk fitur billing berikutnya dan belum dipakai
backend.
:::

## Blocker publish

`INV-15-003` menyebut daftar blocker di `message`, misalnya
`"Not publishable: personName, noEvents"`.

| Blocker | Arti |
|---|---|
| `brideName`, `groomName` | Nama mempelai kosong (wedding, engagement) |
| `personName` | Nama yang dirayakan kosong (birthday, aqiqah, khitanan, graduation) |
| `hostName` | Nama tuan rumah kosong (syukuran, reunion, other) |
| `organizerName` | Nama penyelenggara kosong (corporate, seminar) |
| `invalidDetails` | `details` tidak valid untuk jenis acara |
| `noEvents` | Belum ada sesi |
| `incompleteEvent` | Ada sesi tanpa nama, tanggal, jam mulai, atau nama tempat |

## Menangani error di client

```ts
const res = await fetch(url, init)
const body: ApiResponse<unknown> = await res.json()
if (!body.success) {
  switch (body.code) {
    case 'INV-19-001': // tampilkan upsell dengan body.data.limit / used
    case 'INV-15-001': // slug dipakai → minta slug lain
    default:
      throw new ApiError(res.status, body.code, body.message)
  }
}
```
