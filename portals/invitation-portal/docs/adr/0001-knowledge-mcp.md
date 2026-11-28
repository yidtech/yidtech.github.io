# ADR-0001: Knowledge MCP server

**Status:** ✅ accepted (2026-11-17)

## Konteks
Platform dibangun sebagian besar dengan AI coding agent. Tanpa sumber kebenaran bersama, agent menciptakan
route, nama variabel dan bentuk data yang berbeda di setiap sesi.

## Keputusan
Simpan arsitektur, konvensi, spec fitur, kontrak dan ADR sebagai Markdown (+ satu registry JSON) di
`invitation-mcp/knowledge/` dan sajikan lewat MCP server stdio `invitation-knowledge`. Setiap dokumen
mendeklarasikan `status: verified | proposed`, `source_files` dan `related` di frontmatter.

## Konsekuensi
- Agent wajib memanggil MCP sebelum mengimplementasikan fitur dan menjaga dokumen tetap sinkron sesudahnya.
- `check_knowledge_consistency` mendeteksi dokumen yang merujuk file yang sudah tidak ada.
- Saat spec proposed diimplementasikan, ubah ke `verified` dan isi `source_files`.
- (2026-11-22) Consistency check juga melaporkan `stale_source`: file sumber dengan commit lebih baru dari
  tanggal `updated` dokumen. Keberadaan file bukan bukti dokumen masih benar.

Lihat [Knowledge MCP](/guide/knowledge-mcp).
