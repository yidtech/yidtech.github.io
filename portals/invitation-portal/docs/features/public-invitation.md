# Halaman undangan publik (`/<slug>`)

<Badge type="tip" text="verified" /> · sumber: `feature.public-invitation` v3

Tamu membuka **`/<slug>`**. Hanya undangan berstatus `published` yang ada secara publik (API menjawab 404
untuk draft/archived tanpa membocorkan bahwa slug terpakai).

## Data & rendering

- `getPublishedInvitation(slug)` — `"use cache"`, `cacheLife("minutes")`, `cacheTag("invitation:<slug>")`,
  dipakai bersama oleh page, `generateMetadata` dan OG image. Slug tidak valid / reserved tidak memanggil API.
- `resolveDesign()` → theme (fallback ke preset bila tidak valid), template, widget yang valid. Halaman
  publik **tidak pernah rusak** karena data tersimpan yang buruk.
- `InvitationRenderer mode="live"` dirender di server dalam `<Suspense>`; hanya bagian interaktif yang
  hydrate (countdown, tombol salin, pemutar musik, form RSVP).
- Perubahan tampil dalam hitungan menit (webhook `revalidateTag` belum dipasang).

## Link personal `?to=<token>`

- Token tamu `gt_…` diekstrak lalu `GET /public/invitations/:slug/guests/:token` →
  `PublicGuest { token, name, pax, rsvp, checkinEnabled }` (tidak pernah nomor HP, grup atau catatan).
- Lookup tamu **tidak di-cache**; undangannya tetap di-cache. Token tidak dikenal atau error apa pun →
  halaman dirender tanpa personalisasi.
- Cover: "Kepada Yth. Bapak/Ibu/Saudara/i", nama tamu, "Undangan untuk N orang" bila pax > 1.
- RSVP diisi awal dan dibatasi pax ([RSVP tamu](/features/guest-rsvp)).
- Bila plan mencakup check-in, halaman ditutup dengan **QR tamu** (`@rc-component/qrcode`; antd tidak dimuat di halaman publik).
- Metadata dan OG image **tidak** dipersonalisasi.

## Privasi & SEO

- Undangan berisi data pribadi → **`noindex, nofollow` secara default** (`ALLOW_SEARCH_INDEXING = false`).
  `robots.ts` tetap mengizinkan crawl agar noindex terlihat; `sitemap.ts` hanya berisi `/`.
- Open Graph: gambar 1200×630 berwarna theme dengan nama, tanggal acara pertama dan venue.
- URL share: `invitationUrl(slug)` (`NEXT_PUBLIC_SITE_URL`).

## Musik

Widget `music` menampilkan pemutar mengambang (file audio atau YouTube IFrame). Mulai diputar pada interaksi
pertama tamu (aturan autoplay) dan berhenti saat tab disembunyikan.

## Known issues

- Masih ada `console.log` debug section undangan di `page.tsx` (mencatat data pribadi di server).
- Musik bisa mulai lagi saat tombol apa pun ditekan setelah di-pause.
