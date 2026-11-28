# Undangan & tema

Undangan (`Invitation`) adalah aggregate utama: identitas acara (`type` + `details`), sesi (`events`),
tampilan (`themeId`, `themeOverrides`, `templateId`, `widgets`/`sections`), dan status lifecycle. Bentuk
lengkapnya ada di [Model data](/reference/models#invitation).

## `GET /themes`

Daftar preset tema (`ThemeConfig`) sesuai urutan tampil. Preset ikut dalam binary dan disinkron ke tabel
`themes` setiap kali service start.

Id saat ini: `minimalist`, `botanical`, `javanese-heritage`, `midnight`, `nocturne`, `french-blue`,
`dusty-rose`.

```json
{ "success": true, "code": "INV-00-001", "data": [
  { "schemaVersion": 1, "id": "minimalist", "name": "Minimalist",
    "meta": { "description": "Tata letak lapang dengan warna netral hangat.", "version": 1, "tags": ["minimal"] },
    "colors": { "primary": "#8E6E45", "background": "#FFFFFF", "...": "..." },
    "typography": { "...": "..." } }
] }
```

## `GET /invitations`

Semua undangan di workspace aktif, terbaru dulu.

## `POST /invitations`

Membuat undangan **draft**.

| Field | Tipe | Wajib | Aturan |
|---|---|---|---|
| `title` | string | ya | 1–200 karakter |
| `slug` | string | ya | 3–60 karakter, `a-z0-9` dipisah `-`, tidak reserved, unik global |
| `themeId` | string | ya | id tema yang ada |
| `type` | string | tidak | salah satu [jenis acara](#jenis-acara); default `wedding`; **tidak bisa diubah** |
| `details` | object | tidak | sesuai bentuk jenis acara; field kosong diisi default |
| `couple` | object | tidak | alias lama `details` untuk jenis couple |
| `timezone` | string | tidak | `Asia/Jakarta` (default), `Asia/Makassar`, `Asia/Jayapura` |
| `events` | `Event[]` | tidak | maks 30 sesi, lihat [Event](/reference/models#event) |

Default yang diisi server: `status: "draft"`, `templateId: "classic"`, `themeOverrides: {}`, `sections`
default template, `events: []`.

```bash
curl -s -X POST localhost:8080/api/v1/invitations -H 'Content-Type: application/json' -d '{
  "title": "Pernikahan Andi & Sari",
  "slug": "andi-sari-2027",
  "themeId": "minimalist",
  "type": "wedding",
  "details": { "groom": { "fullName": "Andi" }, "bride": { "fullName": "Sari" } },
  "timezone": "Asia/Jakarta",
  "events": [{
    "id": "evt_1", "name": "Resepsi", "date": "2027-02-14", "startTime": "11:00", "endTime": null,
    "venueName": "Gedung Serbaguna", "address": "Jl. Mawar 1", "mapsUrl": null
  }]
}'
```

| Status | Kode | Kapan |
|---|---|---|
| 201 | `INV-00-001` | `Invitation` baru |
| 409 | `INV-15-001` | Slug sudah dipakai (oleh siapa pun) |
| 422 | `INV-11-001` | Title/slug/tema/jenis/details/timezone/events tidak valid |

### Slug reserved

`api`, `app`, `admin`, `dashboard`, `login`, `logout`, `register`, `settings`, `static`, `public`, `_next`,
`i`, `invitation`, `invitations`, `billing`, `checkin`.

### Jenis acara

| `type` | Bentuk `details` |
|---|---|
| `wedding`, `engagement` | couple |
| `birthday`, `aqiqah`, `khitanan`, `graduation` | person |
| `syukuran`, `reunion`, `other` | host |
| `corporate`, `seminar` | organization |

Detail tiap bentuk: [Model data → details](/reference/models#details).

## `GET /invitations/slug-availability`

| Query | Keterangan |
|---|---|
| `slug` | Slug yang dicek |
| `excludeId` | Opsional; id undangan sendiri (saat mengedit) |

```json
{ "success": true, "code": "INV-00-001", "data": { "slug": "andi-sari-2027", "available": true } }
```

Slug yang formatnya tidak valid atau reserved selalu `available: false`. Ketersediaan bersifat global
(lintas workspace).

## `GET /invitations/{id}`

| Status | Kode | Kapan |
|---|---|---|
| 200 | `INV-00-001` | `Invitation` |
| 404 | `INV-00-004` | Tidak ada / milik workspace lain |

## `PATCH /invitations/{id}`

Update parsial. Field yang bisa diubah:

| Field | Aturan |
|---|---|
| `title`, `slug`, `themeId`, `timezone` | sama seperti create |
| `details` / `couple` | divalidasi sesuai `type` undangan |
| `events` | mengganti seluruh daftar sesi |
| `themeOverrides` | object JSON, maks 64 KB |
| `templateId` | `classic` atau `split` |
| `widgets` | dokumen widget builder, lihat [di bawah](#validasi-widget) |
| `sections` | daftar section lama (id & type unik) |
| `type` | **ditolak** bila berbeda dari jenis saat dibuat |

Undangan yang **published** harus tetap lengkap: PATCH yang membuatnya punya blocker ditolak
`422 INV-15-003`.

| Status | Kode | Kapan |
|---|---|---|
| 200 | `INV-00-001` | `Invitation` yang diperbarui |
| 404 | `INV-00-004` | Tidak ditemukan |
| 409 | `INV-15-001` | Slug baru sudah dipakai |
| 422 | `INV-11-001` | Field tidak valid / `type` diubah |
| 422 | `INV-15-003` | Undangan published menjadi tidak lengkap |

### Validasi widget

Backend hanya memvalidasi **bentuk** dokumen; validasi props tiap widget adalah tanggung jawab registry widget
di frontend.

- Array, maks 200 widget; `id` wajib dan unik.
- `type` salah satu: `button`, `countdown`, `couple`, `cover`, `divider`, `events`, `footer`, `gallery`,
  `gift`, `heading`, `image`, `location`, `loveStory`, `music`, `rsvp`, `spacer`, `text`.
- `visible` boolean; `props`, `styles`, `responsive` harus object.
- Maks **1** widget `rsvp`. Props-nya divalidasi karena dipakai backend untuk RSVP:
  `deadline` (`YYYY-MM-DD`, opsional), `maxGuests` (integer 1–10, default 2), `allowMaybe` (boolean, default
  false).

## `DELETE /invitations/{id}`

Menghapus undangan **draft** atau **archived** beserta tamu, RSVP, dan check-in-nya.

| Status | Kode | Kapan |
|---|---|---|
| 200 | `INV-00-001` | `data: null` |
| 404 | `INV-00-004` | Tidak ditemukan |
| 409 | `INV-15-002` | Undangan masih published (unpublish/archive dulu) |

## Lifecycle

```
          publish                 archive
  draft ───────────▶ published ───────────▶ archived
    ▲  ◀───────────      │                    │
    │    unpublish       │ archive            │
    │                    ▼                    │
    └──────────────── restore ◀───────────────┘
        (archived → draft; draft juga bisa langsung di-archive)
```

| Aksi | Endpoint | Dari | Ke |
|---|---|---|---|
| publish | `POST /invitations/{id}/publish` | draft | published (set `publishedAt`) |
| unpublish | `POST /invitations/{id}/unpublish` | published | draft |
| archive | `POST /invitations/{id}/archive` | draft, published | archived (set `archivedAt`, `publishedAt` → null) |
| restore | `POST /invitations/{id}/restore` | archived | draft |

Body tidak diperlukan. Semua aksi mengembalikan `Invitation` terbaru.

| Status | Kode | Kapan |
|---|---|---|
| 200 | `INV-00-001` | Berhasil |
| 403 | `INV-19-001` | Publish melebihi kuota `invitations.active` plan workspace; `data: { key, limit, used }` |
| 404 | `INV-00-004` | Tidak ditemukan |
| 409 | `INV-15-002` | Aksi tidak berlaku untuk status saat ini |
| 422 | `INV-15-003` | Publish dengan blocker, mis. `"Not publishable: personName, noEvents"` ([daftar blocker](/guide/errors#blocker-publish)) |

::: info Kuota publish
Pada plan Free hanya 1 undangan published. Undangan yang punya **upgrade Premium aktif tidak memakai slot**
ini. Pengecekan dilakukan di transaksi yang sama dengan perubahan status (lock baris workspace), jadi publish
paralel tidak bisa melewati batas.
:::

## Publik

### `GET /public/invitations/{slug}`

Tanpa auth, tanpa `x-workspace-id`. Hanya undangan **published**; draft, archived, dan slug tak dikenal → `404`.
Response: `Invitation` lengkap, `Cache-Control: public, max-age=60`.

```bash
curl -s localhost:8080/api/v1/public/invitations/budi-maya | jq '.data | {title, type, timezone, events}'
```

```json
{
  "title": "Budi & Maya",
  "type": "wedding",
  "timezone": "Asia/Makassar",
  "events": [{ "id": "evt_003", "name": "Resepsi", "date": "2026-12-20", "startTime": "19:00",
               "endTime": "21:00", "venueName": "Hotel Nusantara",
               "address": "Jl. Sudirman No. 5, Makassar", "mapsUrl": null }]
}
```
