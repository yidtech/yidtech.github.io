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
| [0006](/adr/0006-automated-pr-review) | Review PR otomatis berbasis knowledge base | 📝 proposed |
| [0007](/adr/0007-keycloak-oidc) | Keycloak (OIDC) menggantikan IAM kustom untuk sign-in | ✅ accepted, terimplementasi |
| [0008](/adr/0008-account-flows-and-onboarding) | Halaman akun mandiri (daftar, verifikasi, reset) & onboarding awal | ✅ accepted, terimplementasi |
