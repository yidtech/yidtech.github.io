# Billing

Billing di service ini mengikuti tiga aturan:

- **Plan adalah data**, disimpan di tabel `plans`. Kode backend memeriksa **entitlement key**, tidak pernah
  memeriksa nama plan.
- **Entitlement efektif** sebuah undangan = plan workspace ⊕ upgrade aktif undangan itu. Boolean
  digabung dengan OR, angka diambil maksimumnya, dan `-1` berarti tanpa batas.
- Kuota **ditegakkan backend** di transaksi yang sama dengan penulisan data.

## Plan saat ini

| Entitlement | Free | Premium (Rp149.000, sekali bayar per undangan) |
|---|---|---|
| `invitations.active` | 1 | – (undangan ber-upgrade tidak memakai slot) |
| `guests.per_invitation` | 100 | 1.000 |
| `invitation.active_days` | 30 | 365 |
| `checkin.enabled` | ✗ | ✓ |
| `templates.premium` | ✗ | ✓ |
| `branding.no_watermark` | ✗ | ✓ |
| `access.private` | ✗ | ✓ |
| `rsvp.custom_questions` | ✗ | ✓ |
| `export.data` | ✗ | ✓ |
| `analytics.advanced` | ✗ | ✓ |

## `GET /billing/plans`

Publik, tanpa auth. Mengembalikan plan aktif sesuai urutan tampil.

```json
{ "success": true, "code": "INV-00-001", "data": [
  { "id": "free", "name": "Free", "kind": "free", "priceIdr": 0, "entitlements": { "invitations.active": 1, "...": "..." } },
  { "id": "premium", "name": "Premium", "kind": "one_off", "priceIdr": 149000, "entitlements": { "checkin.enabled": true, "...": "..." } }
] }
```

## `GET /billing/summary`

Plan workspace aktif beserta pemakaiannya.

```json
{ "success": true, "code": "INV-00-001", "data": {
  "plan": { "id": "free", "name": "Free", "kind": "free", "priceIdr": 0, "entitlements": { "...": "..." } },
  "entitlements": { "invitations.active": 1, "guests.per_invitation": 100, "...": "..." },
  "usage": [{ "key": "invitations.active", "limit": 1, "used": 1 }]
} }
```

`used` untuk `invitations.active` hanya menghitung undangan published **tanpa** upgrade aktif.

## `GET /billing/entitlements`

| Query | Keterangan |
|---|---|
| `invitationId` | wajib, undangan di workspace aktif |

```json
{ "success": true, "code": "INV-00-001", "data": {
  "invitationId": "inv_002",
  "plan": { "id": "premium", "name": "Premium", "...": "..." },
  "upgrade": { "id": "upg_…", "workspaceId": "ws_personal", "invitationId": "inv_002", "planId": "premium",
               "source": "purchase", "activeUntil": "2027-10-15T08:00:00Z", "createdAt": "2026-10-15T08:00:00Z" },
  "entitlements": { "guests.per_invitation": 1000, "checkin.enabled": true, "...": "..." },
  "usage": [{ "key": "guests.per_invitation", "limit": 1000, "used": 3 }]
} }
```

Tanpa upgrade aktif, `upgrade: null` dan `plan` adalah plan workspace. Undangan tidak ditemukan →
`404`.

## `POST /billing/vouchers/validate`

Menghitung harga dengan voucher, tanpa membuat order.

```json
{ "code": "hemat20", "planId": "premium" }
```

```json
{ "success": true, "code": "INV-00-001",
  "data": { "code": "HEMAT20", "planId": "premium", "priceIdr": 149000, "discountIdr": 29800, "amountIdr": 119200 } }
```

Kode voucher di-*trim* dan diubah ke huruf besar. Diskon persen dibulatkan ke bawah ke rupiah penuh.

| Status | Kode | Kapan |
|---|---|---|
| 200 | `INV-00-001` | `Quote` |
| 422 | `INV-19-003` | Kode kosong, tidak dikenal, kedaluwarsa, atau bukan untuk plan ini |
| 422 | `INV-11-001` | Plan tidak dikenal atau tidak bisa dibeli (mis. `free`) |

::: tip Data demo
`make seed` membuat voucher `HEMAT20` (20%, berlaku sampai 2099) dan `LAMA10` (sudah kedaluwarsa).
:::

## `GET /billing/orders`

Semua order workspace, terbaru dulu. Order `pending` yang lewat `expiresAt` otomatis menjadi `expired`.

## `POST /billing/orders`

Memulai checkout satu plan untuk satu undangan.

```bash
curl -s -X POST localhost:8080/api/v1/billing/orders \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: 7d1e6a3c-checkout-inv_001' \
  -d '{"planId":"premium","invitationId":"inv_001","voucherCode":"HEMAT20"}'
```

| Field | Tipe | Aturan |
|---|---|---|
| `planId` | string | wajib, plan `one_off` |
| `invitationId` | string | wajib, undangan di workspace aktif |
| `voucherCode` | string? | opsional |

| Header | Aturan |
|---|---|
| `Idempotency-Key` | opsional, maks 128 karakter. Key yang sama di workspace yang sama → order yang sama (`200`). |

```json
{ "success": true, "code": "INV-00-001", "data": {
  "id": "ord_…", "workspaceId": "ws_personal", "planId": "premium", "planName": "Premium",
  "invitationId": "inv_001", "invitationTitle": "Pernikahan Andi & Sari",
  "priceIdr": 149000, "discountIdr": 29800, "amountIdr": 119200, "voucherCode": "HEMAT20",
  "status": "pending", "gateway": "mock", "paymentUrl": "/billing/orders/ord_…",
  "expiresAt": "2026-11-30T03:00:00Z", "paidAt": null, "createdAt": "2026-11-29T03:00:00Z"
} }
```

Dengan gateway `mock`, `paymentUrl` mengarah ke halaman order di frontend. Gateway asli (Phase 7) akan mengisi
URL halaman pembayaran dari gateway. Masa berlaku order diatur `ORDER_TTL` (default 24 jam).

| Status | Kode | Kapan |
|---|---|---|
| 201 | `INV-00-001` | Order baru |
| 200 | `INV-00-001` | Replay `Idempotency-Key` |
| 404 | `INV-00-004` | Undangan tidak ditemukan |
| 409 | `INV-19-006` | Undangan sudah punya upgrade aktif untuk plan ini |
| 422 | `INV-19-003` | Voucher tidak valid |
| 422 | `INV-11-001` | Plan tidak valid / `Idempotency-Key` terlalu panjang |

## `GET /billing/orders/{id}`

`Order`, atau `404`.

## `POST /billing/orders/{id}/simulate`

::: warning Hanya `PAYMENT_GATEWAY=mock`
Endpoint ini menggantikan webhook payment gateway selama pengembangan. Route-nya **tidak didaftarkan** bila
gateway bukan `mock`, dan konfigurasi `mock` ditolak saat start di `APP_ENV=production`.
:::

```json
{ "result": "paid" }
```

| `result` | Efek |
|---|---|
| `paid` | `status: "paid"`, `paidAt` diisi; membuat upgrade undangan, atau memperpanjangnya sebanyak `invitation.active_days` plan (Premium: 365 hari) |
| `failed` | `status: "failed"` |
| `expired` | `status: "expired"` |

Hasil yang sama untuk order yang sama bersifat idempoten (`200`, tanpa efek ganda).

| Status | Kode | Kapan |
|---|---|---|
| 200 | `INV-00-001` | `Order` terbaru |
| 404 | `INV-00-004` | Order tidak ditemukan |
| 409 | `INV-19-007` | Order sudah final dengan hasil lain |
| 422 | `INV-11-001` | `result` bukan `paid`/`failed`/`expired` |
