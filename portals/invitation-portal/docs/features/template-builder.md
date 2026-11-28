# Widget builder (editor)

<Badge type="tip" text="verified" /> · sumber: `feature.template-builder` v5 · keputusan: [ADR-0004](/adr/0004-widget-design-document)

Editor layar penuh di **`/editor/:id`** (route group `(editor)`, tanpa sider). Mengedit field desain undangan
dan merender kanvas dengan **`InvitationRenderer` yang sama** dengan halaman publik (`mode="preview"`).

## Layar

```
Topbar    : kembali | judul | device (desktop/tablet/mobile) | undo redo | reset | tag unsaved | Simpan
Rail kiri : Widgets (cari + kategori, klik/drag untuk menambah) | Layers (urut, visibilitas, kunci)
            | Template (classic / split) | Preset (7 theme)
Kanvas    : renderer asli dalam frame device; klik memilih widget; toolbar (pindah, duplikat, sembunyi, kunci, hapus)
Tab kanan : Properties (per widget, dari schema) | Styles (warna, tipografi, spacing, komponen, background)
```

## Widget (17)

| Kelompok | Widget |
|---|---|
| Dasar | heading, text, image, divider, spacer, button |
| Undangan | cover, couple (Profil), events, countdown, location, gallery, loveStory, rsvp, gift, footer, music |

Setiap widget = `definition.ts` tanpa React (schema zod props, default, field setting, kontrol style,
`maxInstances`, `validate`) + `renderer.tsx`. Widget `music` memutar file audio atau video YouTube
(dipilih lewat drawer pencarian → `GET /api/v1/youtube/search`).

## Gaya layout & animasi

- `theme.layout.style`: `minimal | classic | modern | floral | nocturne` (di-expose sebagai `data-inv-layout`).
  `nocturne` menata ulang setiap widget lewat CSS berbasis token (ticket stub acara, RSVP tersegmentasi, dll.).
- **Animasi per widget** (`motion`): `reveal | parallax | scrollytelling | pinned | zoom | smooth`, intensitas
  0–100, transisi (arah, durasi, delay, easing, once). Bisa di-undo.
- **Interaksi per theme**: cursor follower, tombol magnetik, hover `none | lift | glow | tilt`.
- Tanpa JS atau dengan `prefers-reduced-motion`, konten tetap tampil tanpa efek.
- Daftar preset berasal dari `GET /themes` (seed Go `internal/seed/themes.json`); ekspor ulang setiap kali
  preset berubah.

## State (Redux `design`)

- `current` / `saved` = `{ theme, templateId, widgets }`; satu riwayat undo untuk theme **dan** widget
  (batas 50, edit dalam 800 ms dengan key sama digabung).
- Guard reducer: id unik, `maxInstances`, widget terkunci tidak bisa dipindah/diubah/dihapus.
- Validasi = schema theme + `validateWidgetList`; **Simpan dinonaktifkan selama ada error**. Masalah kontras
  (WCAG AA) muncul sebagai peringatan.
- Simpan = `PATCH /invitations/:id` dengan `{ themeId, themeOverrides, templateId, widgets }`. Peringatan
  `beforeunload` melindungi perubahan yang belum disimpan.
- Dokumen di-reset saat ganti workspace.

## Shortcut

Delete/Backspace hapus · Cmd/Ctrl+D duplikat · Alt+↑/↓ pindah · Cmd/Ctrl+Z / Shift+Z undo/redo · Esc batal pilih.

## Gap yang diketahui

- Tidak ada autosave, pemulihan draft, atau cek versi (last write wins).
- Belum ada galeri template desain.
- Navigasi dalam aplikasi tidak memperingatkan perubahan belum tersimpan (hanya tutup tab / reload).
- Variabel template di teks widget ([ADR-0002](/adr/0002-template-variable-syntax)) belum didukung.
