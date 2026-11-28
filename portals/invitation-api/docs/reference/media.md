# Media

Upload gambar untuk widget builder (cover, galeri, dll.). File disimpan lewat interface `Storage`. Saat ini
memakai implementasi disk lokal; object storage (S3/GCS + CDN) direncanakan di Phase 7.

## `GET /media`

Media milik workspace aktif, terbaru dulu.

```json
{ "success": true, "code": "INV-00-001", "data": [{
  "id": "med_3a9f…", "workspaceId": "ws_personal",
  "url": "http://localhost:8080/media-files/ws_personal/med_3a9f….jpg",
  "fileName": "cover.jpg", "mimeType": "image/jpeg", "size": 248311, "createdAt": "2026-11-29T03:00:00Z"
}] }
```

## `POST /media`

`multipart/form-data` dengan field **`file`**.

```bash
curl -s -X POST localhost:8080/api/v1/media -F 'file=@cover.jpg'
```

- Tipe ditentukan dari **isi file**, bukan dari ekstensi atau header `Content-Type`.
- Diterima: `image/jpeg`, `image/png`, `image/webp`, `image/gif`.
- **SVG ditolak**, karena bisa berisi script.
- Ukuran maksimal diatur `MEDIA_MAX_BYTES` (default 5 MB).

| Status | Kode | Kapan |
|---|---|---|
| 201 | `INV-00-001` | `Media` |
| 400 | `INV-00-003` | Multipart rusak / field `file` tidak ada |
| 413 | `INV-00-003` | Body melebihi batas ukuran + 1 MB |
| 422 | `INV-11-001` | File melebihi batas, atau tipe tidak didukung |

## `DELETE /media/{id}`

`200 data: null`, atau `404`. Undangan yang masih memakai URL media tersebut tidak diubah otomatis.

## File media

`GET {MEDIA_BASE_URL}/{key}` — default `http://localhost:8080/media-files/...`. Publik, dengan
`Cache-Control: public, max-age=31536000, immutable` dan `X-Content-Type-Options: nosniff`. Daftar isi
direktori tidak tersedia.
