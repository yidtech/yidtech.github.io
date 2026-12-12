# Workspace, member, klien & white-label

<Badge type="warning" text="partial" /> · sumber: `feature.workspaces-teams` v5 (2026-12-12) · PR #5, #14

Spec ini mendefinisikan **batas tenant** yang diandalkan semua fitur SaaS lain.

## Sudah ada

- **Model:** `Workspace { id, name, kind: "personal" | "business", ownerId, role, createdAt, updatedAt }`.
  `workspaceId` wajib di `Invitation`, `Guest`, `Rsvp`, `Media`. Hanya role `owner` yang dipakai saat ini.
- **Workspace aktif** disimpan di localStorage dan dikirim interceptor sebagai header `x-workspace-id`.
  Saat load: id tersimpan → personal → pertama. `WorkspaceProvider` baru merender children setelah workspace diketahui.
- **Ganti workspace** me-reset domain Redux milik tenant (invitation, guest, rsvp, media, design) dan
  pada switcher header mengarahkan ke `/invitations`, sedangkan di `/settings/workspace` langsung memperbarui workspace aktif di halaman.
- **API:** `GET /workspaces` (`?page&limit`, `pagination`, `meta`), `POST /workspaces { name }` (buat workspace bisnis), `PATCH /workspaces/:id`. Nama 2–60 karakter.
- **Isolasi:** header workspace asing atau record workspace lain → **404 `NOT_FOUND`** (bukan 403, agar id
  tenant lain tidak bisa ditebak). `workspaceId` di body diabaikan. Endpoint publik mengabaikan header; slug
  tetap unik global.
- **UI:**
  - Switcher di header dashboard & drawer "Buat workspace bisnis".
  - Submenu **Pengaturan** di sidebar (`Akun` → `/settings/account`, `Workspace` → `/settings/workspace`).
  - `/settings/workspace`: menampilkan kartu **Workspace Aktif** (badge aktif, form ubah nama, kind, role, tanggal dibuat, ID) serta kartu **Daftar Workspace** berisi seluruh workspace milik user dengan tombol **Gunakan Workspace** (`selectWorkspace`) dan tombol buat workspace bisnis.
  - `/settings/account`: mengelola profil pribadi, ubah kata sandi, tipe akun, dan replay product tour.

## Konsep target

- **Workspace** = tenant; memiliki undangan, tamu, RSVP, media, template pesan, order dan langganan.
- **Member** = user di workspace dengan **role**; satu user bisa di banyak workspace.
- **Client** (Business) = pelanggan WO/EO di dalam workspace, bisa mendapat login terbatas.

## Role & permission (proposal)

| Permission | owner | admin | editor | usher | client |
|---|---|---|---|---|---|
| Billing, plan, hapus workspace | ✓ | – | – | – | – |
| Kelola member & klien | ✓ | ✓ | – | – | – |
| Buat / publish / arsip undangan | ✓ | ✓ | ✓ | – | milik klien sendiri |
| Edit desain & detail | ✓ | ✓ | ✓ | – | milik klien sendiri |
| Tamu, RSVP, share | ✓ | ✓ | ✓ | – | milik klien sendiri |
| Scanner check-in, buku tamu | ✓ | ✓ | ✓ | ✓ (undangan yang ditugaskan) | – |
| Analitik / ekspor | ✓ | ✓ | ✓ | – | milik klien sendiri |

Cek berdasarkan **permission key** (`invitation.publish`, `guest.write`, `checkin.scan`, …), bukan nama role.

## White-label & custom domain (Business)

Branding mengganti logo platform dan menghapus "made with" di halaman publik. Custom domain: owner menambah
domain, aplikasi menampilkan target CNAME, verifikasi DNS, TLS dari hosting; Next.js me-resolve host ke workspace.

## Aturan tenancy

- Backend memverifikasi membership di setiap request.
- Endpoint publik tidak pernah menerima workspace id; resolve via slug / token.
- Hapus workspace = soft delete + masa tenggang 30 hari, lalu hapus permanen data pribadi tamu (UU PDP).

## Kode error (proposal, domain `workspace` 20)

`WORKSPACE_FORBIDDEN` INV-20-001 (403) · `WORKSPACE_MEMBER_EXISTS` INV-20-002 (409) ·
`WORKSPACE_LAST_OWNER` INV-20-003 (409) · `WORKSPACE_DOMAIN_INVALID` INV-20-004 (422).
