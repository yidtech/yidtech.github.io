# Tentang portal ini

Portal ini adalah **ringkasan** knowledge engineering platform **Invitation** (undangan digital) yang
disimpan di repo `invitation-mcp` dan disajikan ke AI coding agent lewat MCP server `invitation-knowledge`.
Tujuannya: memberi gambaran cepat untuk manusia — developer baru, reviewer, product — tanpa harus membuka
dokumen Markdown satu per satu.

::: warning Sumber kebenaran
Portal ini **bukan** sumber kebenaran. Bila ada perbedaan, yang berlaku adalah dokumen di
`invitation-mcp/knowledge/` (dan pada akhirnya kode di `invitation-web`). Perbarui knowledge dulu, lalu
ringkasan di sini.
:::

## Produk dalam satu paragraf

Host membuat undangan, mengisi data acara (pasangan, yang berulang tahun, penyelenggara, …), mendesain
halamannya di **widget builder** layar penuh (theme + template + widget), mem-publish, lalu membagikan link
publik `/<slug>`. Tamu membuka halaman itu — bisa dengan link personal `?to=<token>` — dan mengisi **RSVP**.
Pada hari H, usher memindai QR tamu untuk **check-in**. Produk sedang digeneralisasi dari undangan pernikahan
menjadi **SaaS undangan dan tamu untuk acara apa pun** (B2C, komunitas, korporat, WO/EO).

## Status: `verified` vs `proposed`

Setiap dokumen knowledge punya status:

| Status | Arti |
|---|---|
| <Badge type="tip" text="verified" /> | Sudah ada di kode `invitation-web`; dokumen mencantumkan `source_files` |
| <Badge type="warning" text="proposed" /> | Desain target, **belum** diimplementasikan (atau baru sebagian) |

Banyak fitur berstatus *partly implemented*: bagian "Implemented today" di halaman fitur adalah yang sudah
jalan, sisanya masih proposal.

::: info Backend
Backend API **belum diputuskan secara final** di knowledge. Yang terverifikasi adalah kontrak yang
diimplementasikan frontend di service-nya dan ditegakkan oleh mock **MSW**. Beberapa dokumen menyebut
backend Go (`invitation-service-go`) yang sudah mengikuti sebagian kontrak (mis. migrasi RSVP `maybe`).
:::

## Urutan otoritas

Saat dua dokumen bertentangan:

```
ADR  >  feature spec / contract  >  standard  >  overview
```

Aturan coding rinci yang selalu terbaru ada di skill repo web
`.claude/skills/invitation-frontend-architecture/SKILL.md`; [Konvensi frontend](/standards/frontend-conventions)
hanya merangkumnya.

## Repositori

| Repo | Peran |
|---|---|
| `invitation-web` (GitHub `YIDTech/invitation-web`) | Next.js: landing page, dashboard, editor, halaman undangan publik |
| `invitation-mcp` | MCP server + knowledge base (sumber portal ini) |
| `iam-service` / SSO | Identitas & sesi (IAM) |
| Invitation backend API | Disajikan di `NEXT_PUBLIC_API_URL`; di development di-mock dengan MSW |

## Cara membaca portal

1. [Arsitektur](/overview/architecture) — stack, route map, struktur modul, mocking.
2. [Ringkasan status fitur](/features/) — apa yang sudah jalan dan apa yang belum.
3. [REST API](/contracts/api) dan [Domain model](/contracts/domain-model) sebelum menyentuh data.
4. [ADR](/adr/) untuk memahami *kenapa* sesuatu dibuat seperti itu.
