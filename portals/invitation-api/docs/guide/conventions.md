# Konvensi request/response

## Envelope

Setiap response JSON, termasuk error dan route yang tidak dikenal, memakai envelope yang sama:

```ts
interface ApiResponse<T> {
  success: boolean
  code: string      // sukses: "INV-00-001"; gagal: INV-DD-NNN
  message?: string  // hanya saat gagal
  data: T | null
}
```

Sukses:

```json
{ "success": true, "code": "INV-00-001", "data": { "id": "inv_001" } }
```

Gagal — `data` biasanya `null`, tetapi beberapa error membawa detail:

```json
{
  "success": false,
  "code": "INV-19-001",
  "message": "Active invitation quota of the plan is used up",
  "data": { "key": "invitations.active", "limit": 1, "used": 1 }
}
```

Error 5xx tidak membocorkan detail internal: penyebabnya hanya dicatat di log server (dengan `X-Request-Id`).

## Status HTTP

| Status | Arti |
|---|---|
| `200` | Sukses (termasuk replay idempoten dan update RSVP/order yang sudah ada) |
| `201` | Resource baru dibuat |
| `400` | Request rusak (mis. multipart tidak valid) |
| `401` | Tidak terautentikasi |
| `403` | Kuota habis / fitur tidak ada di plan |
| `404` | Tidak ditemukan, **termasuk record tenant lain** |
| `409` | Konflik state (slug dipakai, transisi tidak valid, sudah check-in, …) |
| `413` | File upload terlalu besar |
| `422` | Validasi gagal / aturan bisnis tidak terpenuhi |
| `500`, `503` | Kesalahan server / database tidak tersedia |

## Body JSON

- Maksimal **2 MB** per body JSON.
- Body kosong atau JSON rusak pada endpoint yang butuh body → `422 INV-11-001`.
- Field yang tidak dikenal diabaikan.
- String di-*trim* sebelum divalidasi.
- `PATCH` bersifat parsial: field yang tidak dikirim tidak berubah.

Pesan validasi diawali path field, mengikuti gaya zod di frontend, misalnya
`"guests.0.fullname Full name is required"` atau `"Invalid events: [0].date must be YYYY-MM-DD"`.

## ID

ID dibuat server dengan prefix per jenis: `ws_`, `inv_`, `guest_`, `rsvp_`, `ord_`, `upg_`, `chk_`,
`med_` + 16 hex. User id berasal dari IAM (`sub` JWT). Token tamu berformat `gt_` + 32 hex. Perlakukan semua ID sebagai string opaque.

## Waktu & tanggal

| Jenis | Format | Contoh |
|---|---|---|
| Timestamp | RFC 3339, UTC | `"2026-11-29T03:15:00Z"` |
| Tanggal sesi | `YYYY-MM-DD` di zona waktu undangan | `"2099-12-20"` |
| Jam sesi | `HH:mm` 24 jam | `"11:00"` |
| Zona waktu undangan | `Asia/Jakarta` (WIB), `Asia/Makassar` (WITA), `Asia/Jayapura` (WIT) | |

## Uang

Semua nominal adalah **integer rupiah** dengan sufiks `Idr` (`priceIdr`, `discountIdr`, `amountIdr`).
Diskon voucher persen dibulatkan ke bawah.

## Idempotensi

| Endpoint | Mekanisme | Replay |
|---|---|---|
| `POST /billing/orders` | Header `Idempotency-Key` (per workspace) | `200` + order yang sama |
| `POST /billing/orders/{id}/simulate` | Hasil yang sama untuk order yang sama | `200` + order apa adanya |
| `POST /invitations/{id}/checkins` & `/walk-in` | Field `clientId` dari perangkat | `200` + hasil check-in pertama |
| `POST /public/invitations/{slug}/rsvps` | Satu jawaban per tamu (token) | `200` + jawaban yang diperbarui |

## Pagination

Belum ada; endpoint list mengembalikan seluruh item workspace/undangan. Batas praktis: maks 500 tamu
per bulk dan 1.000 tamu per undangan (Premium).

## Cache

- `GET /public/invitations/{slug}` → `Cache-Control: public, max-age=60`
- `GET /public/invitations/{slug}/guests/{token}` → `Cache-Control: no-store`
- File media → `Cache-Control: public, max-age=31536000, immutable`
