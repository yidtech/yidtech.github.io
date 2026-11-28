# RSVP tamu

<Badge type="tip" text="verified" /> · sumber: `feature.guest-rsvp` v4 · PR #1 (merged ke `development`)

## Sisi tamu (`/<slug>`)

- Muncul bila halaman punya **widget RSVP yang terlihat**; pengaturan diambil dari widget: `message`,
  `deadline` (`YYYY-MM-DD`, inklusif, di timezone undangan), `maxGuests` (1–10).
- Field: nama (1–80), hadir ya/tidak, jumlah tamu (hanya saat hadir; 0 bila tidak), pesan (≤ 500).
- Dikirim lewat **Server Action** (`submitRsvpAction`) dengan `useActionState` — tetap jalan sebelum hydrate
  (progressive enhancement). Action memeriksa ulang aturan lalu memanggil `POST /public/invitations/:slug/rsvps`.
- State: mengirim, sukses, ditutup (lewat deadline), tidak tersedia, error field, gagal umum. Teks di `LABELS.rsvp`.
- Preview editor dan demo landing merender markup inert; pengiriman tidak pernah dipalsukan.

## Link personal

Halaman dengan `?to=<token>` mengikat token ke Server Action: tamu dicari, `maxGuests` dibatasi
`min(maxGuests widget, pax tamu)`, form diisi nama dan jawaban sebelumnya. Jawaban kedua **memperbarui**
jawaban lama (200, id sama). Token tidak dikenal/dirotasi diterima sebagai jawaban anonim (`guestId: null`).

## Jawaban "Mungkin"

Hanya bila widget `allowMaybe`. Disimpan sebagai `attending: false, maybe: true, guests: 0`. Backend Go
(migrasi `0007_rsvp_maybe`) menyimpan kolom `rsvps.maybe` dan hanya menerimanya bila widget mengizinkan.

## Pengaturan widget RSVP

`message`, `deadline`, `maxGuests`, `eventId`, `capacity` (dashboard saja, tidak ditegakkan), `allowMaybe`,
`askGuests`, `askMessage`, `layout` (`card` | `ticket`), `showCover` + `imageUrl`, `buttonLabel`.

## Sisi owner

- **Drawer Balasan** (editor): menggabungkan daftar tamu dengan jawaban — setiap tamu "Menunggu" sampai
  menjawab lewat link-nya; kursi terisi vs kapasitas, filter, tabel kehadiran, ekspor CSV.
- **Panel RSVP** di `/invitations/:id`: ringkasan (jawaban, hadir, tidak hadir, total tamu hadir) + tabel.

## Aturan bersama

`rsvp.rules.ts` (ringan, aman di client), `rsvp.schema.ts` (`validateRsvpSubmission`), `rsvp.config.ts`
(`getRsvpConfig` dari widget RSVP pertama yang terlihat dan valid). Dipakai form, Server Action, dashboard
dan mock. Tenancy: `Rsvp.workspaceId` disalin dari undangannya.

## Keterbatasan

- RSVP anonim tidak punya identitas/dedupe (rate limit = urusan backend).
- Di mock dev, Server Action menulis ke store Node sedangkan dashboard membaca store browser.
- Kontrak masih proposal frontend; konfirmasi dengan backend.
