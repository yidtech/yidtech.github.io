# ADR-0003: Skema dokumen builder

**Status:** ⛔ superseded oleh [ADR-0004](/adr/0004-widget-design-document) (2026-11-22). Disimpan untuk sejarah; **jangan diimplementasikan**.

## Proposal awal (2026-11-17)
Builder menghasilkan satu dokumen JSON `{ schemaVersion, theme: { palette, fonts, backgroundImage, music }, sections: Section[] }`
dengan tipe section `cover, opening, couple, event, countdown, gallery, love_story, rsvp, gift, wishes, closing, music`,
disimpan dengan `version` untuk optimistic concurrency.

## Kenapa digantikan
Implementasi memisahkan tampilan (theme preset + overrides), struktur (template) dan konten (daftar widget)
supaya masing-masing bisa berubah sendiri, serta menambahkan widget dasar di samping blok undangan.

Ide yang belum terbawa: blok `opening`/`wishes`/`closing`, `version` per simpan untuk deteksi konflik.
