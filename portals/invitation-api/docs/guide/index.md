# Mulai

**invitation-service-go** adalah backend REST untuk platform undangan digital **invitation-web**. Service ini
menggantikan mock MSW di frontend dengan kontrak yang sama, sehingga frontend cukup diarahkan ke URL API
tanpa perubahan kode.

| | |
|---|---|
| Bahasa / runtime | Go 1.26, `net/http` |
| Database | PostgreSQL 14+ (`pgx/v5`), migrasi SQL ter-embed |
| Base path | `/api/v1` |
| Format | JSON, envelope `{ success, code, message?, data }` |
| Repo | `YIDTech/invitation-service-go` |

## Base URL

| Lingkungan | Base URL |
|---|---|
| Lokal | `http://localhost:8080/api/v1` |
| Docker Compose | `http://localhost:8080/api/v1` (PostgreSQL di port host `5433`) |

Semua path di referensi ditulis relatif terhadap `/api/v1`. Contoh: `GET /invitations` berarti
`GET http://localhost:8080/api/v1/invitations`.

## Request pertama

Dalam mode `AUTH_MODE=dev` (default lokal), request tanpa header `x-user-id` dianggap sebagai user demo
`usr_001`. Setelah `make seed`:

```bash
# Daftar undangan di workspace personal usr_001
curl -s localhost:8080/api/v1/invitations | jq '.data[].slug'

# Undangan di workspace bisnis (EO)
curl -s -H 'x-workspace-id: ws_eo' localhost:8080/api/v1/invitations

# Halaman publik (tanpa auth)
curl -s localhost:8080/api/v1/public/invitations/budi-maya | jq .data.title
```

Response sukses:

```json
{
  "success": true,
  "code": "INV-00-001",
  "data": [ { "id": "inv_002", "slug": "budi-maya", "status": "published", "...": "..." } ]
}
```

## Kelompok endpoint

| Kelompok | Auth | Halaman |
|---|---|---|
| Health check | – | [Akun & workspace](/reference/account#health-check) |
| Workspace, profil | user | [Akun & workspace](/reference/account) |
| Undangan, tema | user + workspace | [Undangan & tema](/reference/invitations) |
| Tamu, RSVP | user + workspace | [Tamu & RSVP](/reference/guests) |
| Billing | user + workspace (`/billing/plans` publik) | [Billing](/reference/billing) |
| Check-in | user + workspace + entitlement `checkin.enabled` | [Check-in](/reference/checkin) |
| Media | user + workspace | [Media](/reference/media) |
| `/public/*` | – | [Undangan](/reference/invitations#publik), [Tamu & RSVP](/reference/guests#publik) |

## Lanjut membaca

- [Autentikasi & tenancy](/guide/auth-tenancy) — header wajib dan aturan 404 lintas tenant.
- [Konvensi](/guide/conventions) — envelope, validasi, idempotensi, waktu, dan uang.
- [Kode error](/guide/errors) — daftar lengkap `INV-DD-NNN`.
