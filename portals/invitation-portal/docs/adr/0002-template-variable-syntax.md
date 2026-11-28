# ADR-0002: Sintaks variabel template

**Status:** 📝 proposed

## Konteks
Pesan WhatsApp dan konten undangan harus dipersonalisasi per tamu dengan placeholder yang bisa diketik host,
mis. `[user.name]`, `[user.fullname]`.

## Keputusan
- Token `[namespace.key]` — huruf kecil, digit, `_`; minimal satu titik.
- Fallback opsional: `[user.salutation|Bapak/Ibu]`. Escape: `\[user.name]`.
- Nilai kosong tanpa fallback → string kosong (tidak pernah token mentah).
- **`user.*` = penerima (tamu)**; pengirim/pemilik = `host.*`.
- Namespace: `user`, `host`, `event`, `couple` (pernikahan saja), `invitation`.
- Registry `template-variables.json` adalah satu-satunya sumber kebenaran.
- Kurung siku dipilih ketimbang `{{ }}` karena mudah diketik di keyboard HP dan tidak bentrok dengan
  karakter format WhatsApp (`* _ ~ \``).

## Konsekuensi
- Teks seperti `[catatan]` (tanpa titik) dibiarkan; `[User.Name]` adalah error validasi.
- Implementasi referensi: `invitation-mcp/src/template.js`; harus di-port ke
  `invitation-web/src/utils/template-engine/` dengan test identik. **Belum di-port.**

Lihat [Variabel template](/contracts/template-variables) dan [Share WhatsApp](/features/whatsapp-share).
