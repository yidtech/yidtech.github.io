# Autentikasi & tenancy

## Mode autentikasi

Diatur oleh variabel `AUTH_MODE`.

| Mode | Identitas user | Kapan dipakai |
|---|---|---|
| `dev` | Header `x-user-id`; tanpa header → `DEV_USER_ID` (default `usr_001`) | Lokal & test. **Ditolak saat start** bila `APP_ENV=production`. |
| `jwt` | `Authorization: Bearer <token>` HS256, diverifikasi dengan `JWT_SECRET` | Staging / produksi (sementara, sampai verifier SSO di Phase 7). |

Klaim JWT yang dibaca:

| Klaim | Wajib | Arti |
|---|---|---|
| `sub` | ya | User id |
| `exp` | ya | Kedaluwarsa (detik epoch) |
| `iss` | bila `JWT_ISSUER` diisi | Harus sama dengan `JWT_ISSUER` |
| `name`, `email` | tidak | Dipakai saat user pertama kali dibuat |

Token tidak ada, rusak, atau kedaluwarsa → `401 INV-00-005`.

### Provisioning otomatis

User yang pertama kali terlihat otomatis dibuat beserta **workspace personal** (`kind: "personal"`, nama
"Workspace Pribadi", role `owner`). Ini setara dengan sign-up; tidak ada endpoint registrasi terpisah.

## Header request

| Header | Wajib | Keterangan |
|---|---|---|
| `Authorization` | mode `jwt` | `Bearer <access token>` |
| `x-user-id` | mode `dev` | User id tepercaya (hanya non-produksi) |
| `x-workspace-id` | tidak | Workspace aktif. Tanpa header → workspace personal user. |
| `Idempotency-Key` | tidak | Hanya `POST /billing/orders` (maks 128 karakter). |
| `Content-Type` | untuk body | `application/json`, kecuali upload media (`multipart/form-data`). |
| `x-state`, `x-realm`, `x-client-id`, `Accept-Language` | tidak | Dikirim frontend; diizinkan CORS, belum dipakai backend. |

Setiap response membawa `X-Request-Id` (diteruskan dari request bila ada) untuk korelasi log.

## Tenancy (workspace)

Workspace adalah tenant. Semua data dashboard (undangan, tamu, order, media) milik satu workspace.

1. Backend membaca `x-workspace-id`. Bila kosong, dipakai workspace personal user.
2. User harus menjadi anggota workspace tersebut. Bila bukan → **`404 INV-00-004`** (bukan 403), supaya
   keberadaan workspace orang lain tidak bocor.
3. Record milik workspace lain (undangan, tamu, order, check-in, media) juga selalu **404**.
4. Field `workspaceId` di body request **selalu diabaikan**; workspace hanya berasal dari header.
5. Endpoint `/public/*` tidak membaca `x-workspace-id` dan tidak butuh auth.

```bash
# Workspace milik orang lain → 404
curl -s -H 'x-workspace-id: ws_bukan_milikku' localhost:8080/api/v1/invitations
# {"success":false,"code":"INV-00-004","message":"Workspace not found","data":null}
```

## Endpoint tanpa auth

- `GET /healthz`, `GET /readyz` (di luar `/api/v1`)
- `GET /billing/plans`
- `GET /public/invitations/{slug}`
- `GET /public/invitations/{slug}/guests/{token}`
- `POST /public/invitations/{slug}/rsvps`
- File media `GET /media-files/...`

## CORS

Origin yang diizinkan diatur `CORS_ORIGINS` (default `http://localhost:4001`, dev server invitation-web;
`*` mengizinkan semua). Preflight dijawab `204` dengan `Access-Control-Max-Age: 600`.
