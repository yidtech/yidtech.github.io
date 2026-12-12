# Akun & workspace

## Health check

Di luar `/api/v1`, tanpa auth. Dipakai probe load balancer / Kubernetes.

| Endpoint | Sukses | Gagal |
|---|---|---|
| `GET /healthz` | `200 { "status": "ok" }` — proses hidup | – |
| `GET /readyz` | `200 { "status": "ready" }` — database bisa di-ping (timeout 2 detik) | `503 INV-00-002` |

## `GET /workspaces`

Daftar workspace tempat user menjadi anggota. Workspace personal selalu di urutan pertama, sisanya urut
waktu dibuat.

```json
{
  "success": true,
  "code": "INV-00-001",
  "data": [
    { "id": "ws_personal", "name": "Workspace Pribadi", "kind": "personal", "ownerId": "usr_001",
      "role": "owner", "createdAt": "2025-05-01T08:00:00Z", "updatedAt": "2025-05-01T08:00:00Z" },
    { "id": "ws_eo", "name": "Nusantara Event Organizer", "kind": "business", "ownerId": "usr_001",
      "role": "owner", "createdAt": "2026-09-01T08:00:00Z", "updatedAt": "2026-09-01T08:00:00Z" }
  ]
}
```

`role` adalah role user yang meminta di workspace tersebut (`owner`, `admin`, …).

## `POST /workspaces`

Membuat workspace bisnis (`kind: "business"`) dengan user sebagai `owner`.

| Field | Tipe | Aturan |
|---|---|---|
| `name` | string | wajib, 2–60 karakter setelah trim |

```bash
curl -s -X POST localhost:8080/api/v1/workspaces \
  -H 'Content-Type: application/json' -d '{"name":"Nusantara Event Organizer"}'
```

| Status | Kode | Kapan |
|---|---|---|
| 201 | `INV-00-001` | `Workspace` baru |
| 422 | `INV-11-001` | `name` kosong / di luar 2–60 karakter |

## `PATCH /workspaces/{id}`

Mengganti nama workspace. Hanya `owner` atau `admin`.

| Field | Tipe | Aturan |
|---|---|---|
| `name` | string | wajib, 2–60 karakter |

| Status | Kode | Kapan |
|---|---|---|
| 200 | `INV-00-001` | `Workspace` yang diperbarui |
| 404 | `INV-00-004` | Bukan anggota, atau role bukan owner/admin |
| 422 | `INV-11-001` | Nama tidak valid |

## `GET /user/profile`

```json
{ "success": true, "code": "INV-00-001",
  "data": { "id": "usr_001", "name": "Yudi", "email": "user@example.test", "avatarUrl": null } }
```

| Status | Kode | Kapan |
|---|---|---|
| 200 | `INV-00-001` | `User` |
| 401 | `INV-00-005` | User tidak ditemukan / sudah dihapus |

## `PATCH /user/profile`

Update parsial. `email` dikelola IAM dan tidak bisa diubah di sini.

| Field | Tipe | Aturan |
|---|---|---|
| `name` | string? | 2–100 karakter valid (`person.CleanName`), ikut disinkronkan ke Keycloak bila aktif |
| `phone` | string \| null? | dinormalisasi ke format E.164 Indonesia (`phone.NormalizeID`), string kosong/null menghapus nomor |
| `avatarUrl` | string \| null? | maks 2.048 karakter |

| Status | Kode | Kapan |
|---|---|---|
| 200 | `INV-00-001` | `User` yang diperbarui |
| 422 | `INV-11-001` | Nama atau nomor telepon tidak valid |

## `POST /account/change-password`

Mengubah kata sandi user yang sedang login (terautentikasi `Authorization: Bearer ...` + rate limit per user). Pada `invitation-web`, rute ini dipanggil via Next.js BFF `/api/v1/account/change-password` yang lebih dulu memverifikasi `currentPassword` ke Keycloak lalu merotasi session cookie.

| Field | Tipe | Aturan |
|---|---|---|
| `password` | string | minimal 8 karakter, tidak boleh sama dengan email/username |

| Status | Kode | Kapan |
|---|---|---|
| 200 | `INV-00-001` | `{ "changed": true }` |
| 422 | `INV-22-002` / `INV-11-001` | Kebijakan kata sandi ditolak |
| 429 | – | Terlalu banyak percobaan |
| 503 | – | Account flows tidak aktif (`AUTH_MODE=dev`) atau Keycloak down |

## Onboarding, Product Tour & Referral

- **Onboarding:** `GET /onboarding/status`, `POST/DELETE /onboarding/avatar`, `PUT /onboarding/steps/{user-details,account-type,acquisition-source}`, `POST /onboarding/submit`, serta `PATCH /user/account-type`.
- **Product Tours:** `GET /product-tours`, `POST /product-tours/{tourKey}/{start,step,complete,skip,restart}` (`DASHBOARD_TOUR`, `INVITATION_LIST_TOUR`, `INVITATION_CREATE_TOUR`).
- **Referral & Cuan:** `GET /referrals/validate?code=`, `POST /referrals/apply`, `GET /referrals/me`, `GET /referrals/commissions`, `GET /referrals/payouts`, `POST /referrals/payouts`.
