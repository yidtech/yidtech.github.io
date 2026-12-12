# ADR-0006: Review PR otomatis berbasis knowledge base

**Status:** 📝 proposed (2026-12-03) · sumber: `adr.0006-automated-pr-review` v1

## Konteks

Sebagian besar perubahan di `invitation-web` ditulis oleh AI coding agent. Review manual kerap mengulang pengecekan yang sama: isolasi tenant (`workspaceId`), envelope + kode `INV-DD-NNN`, `useTranslation`, hook kolom tabel, paritas MSW, `noindex` halaman publik, dan pembaruan dokumen knowledge.

## Keputusan

1. **Setiap PR ke `development` / `main` direview otomatis** menggunakan katalog aturan `standard.code-review` (`REV-<AREA>-NN`) dengan mirror mesin `contracts/review-rules.json`. Bot hanya memberi komentar (tidak pernah approve/merge/push).
2. **Konteks diambil lewat MCP `invitation-knowledge`** sesuai path yang berubah, mengikuti hierarki otoritas: **ADR > feature spec / contract > standard > overview**.
3. **Gate severity:** `blocker` menggagalkan check hingga diperbaiki atau di-override tertulis; `major` butuh keputusan reviewer manusia; `minor`/`nit` tidak memblokir.
4. **Proposed ≠ implemented:** reviewer tidak boleh menuntut fitur dari dokumen berstatus `proposed`, tetapi wajib menegakkan kesesuaian terhadap ADR yang diterima dan dokumen `verified`.
5. **Knowledge drift masuk review:** PR yang menyentuh `source_files` atau menambah endpoint/kode error/rute harus memperbarui knowledge base dan melampirkan hasil `check_knowledge_consistency`.
