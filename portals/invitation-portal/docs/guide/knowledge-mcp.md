# Knowledge MCP (`invitation-knowledge`)

Knowledge platform disajikan oleh MCP server stdio di repo `invitation-mcp`
(keputusan: [ADR-0001](/adr/0001-knowledge-mcp)). AI agent memanggilnya sebelum mengimplementasikan fitur
dan menjaga dokumen tetap sinkron setelahnya.

## Isi knowledge base

```
knowledge/
  overview/    architecture, product-roadmap, saas-features
  features/    auth, template-builder, public-invitation, guest-rsvp, guest-management,
               whatsapp-share, workspaces-teams, plans-billing, event-checkin, dashboard-layout
  contracts/   api, domain-model, template-variables.json
  standards/   error-codes, frontend-conventions
  adrs/        0001 … 0007
```

Setiap dokumen adalah Markdown dengan frontmatter:
`id, title, category (overview|standard|feature|contract|adr), status (verified|proposed), version,
updated (YYYY-MM-DD), tags, source_files, related`. Setiap dokumen juga tersedia sebagai resource
`knowledge://<id>`.

## Tools

| Tool | Fungsi |
|---|---|
| `get_architecture_overview` | Gambaran sistem, route map, struktur modul, verified vs proposed |
| `get_feature_spec` | Spesifikasi fitur: `dashboard`, `template-builder`, `public-invitation`, `guest-rsvp`, `whatsapp-share`, `guest-management`, `plans-billing`, `workspaces-teams`, `event-checkin` |
| `list_documents`, `get_document`, `search_knowledge` | Navigasi & pencarian |
| `list_template_variables` | Registry variabel (`[user.name]`, `[event.date]`, …) + template default |
| `validate_message_template` | Validasi template + preview render + link `wa.me` |
| `check_knowledge_consistency` | `issues` (wajib diperbaiki) + `warnings` (`stale_source`) |

## Menjalankan

Butuh Node ≥ 20 (atau Docker). Letakkan repo bersebelahan: `invitation-mcp` dan `invitation-web`.

```bash
npm ci          # wajib sekali; tanpa node_modules server langsung exit (CONNECTION_CLOSED)
npm test        # juga menjalankan consistency check terhadap ../invitation-web
```

Daftarkan ke Claude Code dari folder `invitation-web` (scope `local`):

::: code-group
```bash [Docker (disarankan)]
claude mcp add invitation-knowledge --scope local -- \
  docker compose -f /ABS/PATH/invitation-mcp/docker-compose.yaml run --rm -T invitation-mcp
```
```bash [Node]
claude mcp add invitation-knowledge --scope local -- node /ABS/PATH/invitation-mcp/src/index.js \
  --root /ABS/PATH/invitation-mcp --web-root /ABS/PATH/invitation-web
```
:::

Cek dengan `claude mcp get invitation-knowledge` (harus *Connected*) atau `/mcp` di dalam sesi.
Container Docker memakai `network_mode: none`, me-mount `invitation-web` read-only dan folder `knowledge`
langsung (edit dokumen tanpa rebuild image).

## Consistency check

- **issues** — frontmatter tidak valid, `related` rusak, dokumen `verified` tanpa `source_files`, file sumber
  tidak ada di web root, entri `get_feature_spec` tanpa dokumen.
- **warnings / `stale_source`** — file sumber punya commit git lebih baru dari tanggal `updated` dokumen,
  jadi isi dokumen mungkin perlu ditinjau. Keberadaan file **bukan** bukti dokumen masih benar.
- Dokumen mencerminkan branch yang di-checkout di web root.

## Mengubah knowledge

- `verified` wajib punya `source_files` (path relatif ke root `invitation-web`); `proposed` = desain target.
- Setelah mengubah dokumen: naikkan `version`, set `updated` ke hari ini, lalu `npm test`.
- ADR yang digantikan tetap disimpan, ditandai *superseded by …*.
- Variabel template baru **hanya** ditambahkan di `knowledge/contracts/template-variables.json`.
- Fitur baru untuk `get_feature_spec`: tambahkan di `FEATURES` (`src/knowledge.js`).
- Setelah knowledge berubah, perbarui juga halaman ringkasan yang terkait di portal ini.
