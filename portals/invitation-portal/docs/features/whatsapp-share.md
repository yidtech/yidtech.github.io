# Share WhatsApp

<Badge type="warning" text="proposed" /> · sumber: `feature.whatsapp-share` v2 · sintaks: [ADR-0002](/adr/0002-template-variable-syntax)

Host mengirim pesan WhatsApp personal ke setiap tamu dari **template pesan** yang berisi variabel:

```
Halo [user.name]! Kamu diundang ke *[event.title]* tanggal [event.date].
Detail: [invitation.url]
```

Daftar variabel lengkap: [Variabel template](/contracts/template-variables).

## Template pesan (`/message-templates`)

- CRUD template milik user: `{ id, name, channel: "whatsapp", body, isDefault }`.
- Template default sistem tampil read-only dan bisa diduplikasi.
- Editor: textarea + **pemilih variabel** (chip per namespace) + preview live + toolbar format WhatsApp
  (`*bold*`, `_italic_`, `~strike~`, ```` ```mono``` ````).
- Validasi saat simpan: variabel tidak dikenal / sintaks salah = error; variabel opsional tanpa fallback = peringatan.

## Halaman share

1. Pilih template (default terpilih).
2. Tabel tamu dengan filter (grup, sudah/belum dibagikan, punya nomor). Per baris: preview, tombol **Kirim**, status.
3. **Kirim** membuka `https://wa.me/<phone>?text=<encodeURIComponent(pesan)>` dan menandai `shared_at`.
4. Tamu tanpa nomor: `https://wa.me/?text=…` atau "Salin pesan".
5. "Kirim berikutnya" menelusuri tamu satu per satu (browser memblokir banyak tab sekaligus). Tidak ada kirim
   massal otomatis di MVP.

## Aturan render

- Nilai kosong → teks fallback dari `[x|fallback]`, jika tidak ada → string kosong. **Jangan pernah** menampilkan token mentah.
- `\[` dirender sebagai `[` literal.
- Normalisasi nomor (Indonesia): buang non-digit, `+62`→`62`, `0`→`62`, `8`→`628…`; valid bila 8–15 digit.
- Maksimal 4096 karakter setelah render (peringatan di atasnya).

## Status implementasi

Engine referensi ada di `invitation-mcp/src/template.js` (parse, validate, render, normalisasi nomor,
URL wa.me) dan harus di-port ke `invitation-web/src/utils/template-engine/` beserta test-nya. Belum ada kode
web yang memakai variabel template.

## Masa depan

WhatsApp Business Cloud API dengan template resmi (variabel dipetakan ke parameter posisi `{{1}}`) dan status
terkirim/dibaca via webhook.
