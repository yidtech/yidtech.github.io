# Autentikasi & tenancy

## Mode autentikasi

Diatur oleh variabel `AUTH_MODE`.

| Mode | Identitas user | Kapan dipakai |
|---|---|---|
| `keycloak` | `Authorization: Bearer <token>` RS256 (Keycloak 26 JWKS realm `yuyuid`, cache memori + Redis `inv:jwks:*`) | Staging & produksi (dan lokal saat terhubung ke Keycloak). Memvalidasi `iss`, `exp`, `typ`, `azp` (+ `aud`). |
| `dev` | `DEV_USER_ID` (default `usr_001`) atau Bearer JWT dev | Hanya lokal & test. **Ditolak saat start** bila `APP_ENV=production`. |

Klaim JWT yang dibaca:

| Klaim | Wajib | Arti |
|---|---|---|
| `sub` | ya | User id (`users.id`) |
| `exp` | ya | Kedaluwarsa (detik epoch) |
| `iss` | ya (`keycloak`) | Issuer realm Keycloak |
| `azp` | ya (`keycloak`) | Client ID (`KEYCLOAK_CLIENT_ID`) |
| `name`, `email` | tidak | Dipakai saat user pertama kali dibuat |

Token tidak ada, rusak, atau kedaluwarsa → `401 INV-00-005` / `INV-00-007`. Header lama `x-realm`, `x-client-id`, dan `x-user-id` tidak dipakai lagi.

### Provisioning awal & onboarding wajib

Middleware auth membuat baris `users` saat pertama kali user terautentikasi (`users.id = sub`). Selanjutnya user **wajib menyelesaikan `/onboarding`** (mengisi nama, nomor WhatsApp, tipe akun, serta membuat workspace pertama) sebelum mengakses endpoint tenant atau `POST/PATCH /workspaces` (jika belum, backend menjawab **`403 INV-20-001`**).

## Header request

| Header | Wajib | Keterangan |
|---|---|---|
| `Authorization` | mode `keycloak` | `Bearer <access token>` |
| `x-workspace-id` | tidak | Workspace aktif. Tanpa header → workspace personal user. |
| `Idempotency-Key` | tidak | `POST /billing/orders` (maks 128 karakter). |
| `Content-Type` | untuk body | `application/json`, kecuali upload media (`multipart/form-data`). |
| `x-state`, `Accept-Language` | tidak | Konteks environment dan bahasa respons/validasi. |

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
curl -s -H 'x-workspace-id: ws_bukan_milikku' localhost:8081/api/v1/invitations
# {"success":false,"code":"INV-00-004","message":"Workspace not found","data":null}
```

## Endpoint tanpa auth

- `GET /healthz`, `GET /readyz` (di luar `/api/v1`)
- `POST /account/{register,resend-verification,forgot-password,verify-email,reset-password}`
- `GET /billing/plans`
- `GET /referrals/validate`
- `GET /public/invitations/{slug}`
- `GET /public/invitations/{slug}/guests/{token}`
- `POST /public/invitations/{slug}/rsvps`
- File media `GET /media-files/...`

## CORS

Origin yang diizinkan diatur `CORS_ALLOW_ORIGINS` (default `http://localhost:4001,http://localhost:3000`). Preflight dijawab `204` dengan `Access-Control-Max-Age: 600`.
