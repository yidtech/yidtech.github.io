# Keputusan Arsitektur (ADR)

ADR mencatat keputusan penting beserta konteks dan konsekuensinya. Dalam urutan otoritas, **ADR menang**
atas spec fitur, kontrak, standar dan overview. ADR yang digantikan tetap disimpan dan ditandai *superseded*.

| # | Judul | Status |
|---|---|---|
| [0001](/adr/0001-knowledge-mcp) | Knowledge engineering disajikan lewat MCP server | ✅ accepted |
| [0002](/adr/0002-template-variable-syntax) | Sintaks variabel template `[namespace.key\|fallback]` | 📝 proposed |
| [0003](/adr/0003-builder-document-schema) | Output builder = dokumen JSON section berversi | ⛔ superseded oleh 0004 |
| [0004](/adr/0004-widget-design-document) | Desain undangan = theme preset + overrides + template + daftar widget | ✅ accepted, terimplementasi |
| [0005](/adr/0005-event-types) | Jenis acara dengan detail per jenis (di luar pernikahan) | ✅ accepted, core terimplementasi |
| [0006](/adr/0006-auth-bff-token-strategy) | Autentikasi lewat BFF Next.js | ✅ accepted, diamandemen 0007 |
| [0007](/adr/0007-nextauth-iam-federation) | Auth.js dengan Google, GitHub & password IAM, difederasikan ke IAM | ✅ accepted |
