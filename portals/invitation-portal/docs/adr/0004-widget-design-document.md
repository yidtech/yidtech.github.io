# ADR-0004: Desain undangan berbasis widget

**Status:** ✅ accepted (terimplementasi). **Menggantikan** [ADR-0003](/adr/0003-builder-document-schema).

## Konteks
Saat membangun editor, tampilan, struktur dan konten ternyata berubah secara independen (ganti theme tanpa
menyentuh konten; pakai ulang preset), dan dibutuhkan blok dasar (heading, teks, gambar, tombol).

## Keputusan
Undangan menyimpan empat field desain independen (tanpa HTML, tanpa dokumen tunggal):

| Field | Arti | Aturan |
|---|---|---|
| `themeId` | preset dari registry theme | `ThemeConfigSchema` = sumber kebenaran (`THEME_SCHEMA_VERSION`); theme tidak terikat template |
| `themeOverrides` | hanya nilai yang berbeda dari preset | jangan pernah simpan theme lengkap |
| `templateId` | struktur halaman (`classic`, `split`) | dari registry template |
| `widgets` | `WidgetInstance[]` berurutan | `{ id, type, visible, locked, props, styles, responsive }`; id `w_<uuid>`; divalidasi `validateWidgetList` |

- `sections` legacy hanya dibaca dan dikonversi ke widget bila `widgets` tidak ada. Kode baru tidak menulis `sections`.
- Halaman publik tidak pernah rusak karena data buruk: theme tidak valid → preset, widget tidak valid dibuang (`resolveDesign`).
  Mock API menolak desain tidak valid dengan 422.
- Kanvas builder dan halaman publik memakai renderer yang sama.

## Konsekuensi
- Menambah blok = menambah widget (definisi + renderer + entri registry), bukan tipe section baru.
- Mengubah bentuk `ThemeConfigSchema` butuh menaikkan `THEME_SCHEMA_VERSION` + migrasi.
- Tidak ada `version` di level dokumen → simpan bersamaan = last-write-wins.
- Data desain milik undangan, sehingga milik workspace-nya.
