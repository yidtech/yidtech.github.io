# ADR-0005: Jenis acara dengan detail per jenis

**Status:** ✅ accepted; core terimplementasi. Bagian "Implementasi" menang atas teks keputusan awal.

## Konteks
Produk bergeser dari aplikasi undangan pernikahan menjadi SaaS untuk **acara apa pun**. Model lama spesifik
pernikahan (`Invitation.couple` wajib, ~35 file membaca `couple`). Yang sudah agnostik: theme, template,
widget, sesi, tamu, RSVP, halaman publik dan publish.

## Keputusan
1. **`Invitation.type: EventTypeId`** dipilih saat membuat, dari **registry jenis acara** (`src/utils/event-types/`,
   tanpa React): `wedding, engagement, birthday, aqiqah, khitanan, syukuran, reunion, graduation, corporate, seminar, other`.
2. **`Invitation.details`** menggantikan `couple`: JSON yang bentuknya didefinisikan per jenis oleh schema zod.
3. **Jenis tetap setelah dibuat** (v1); untuk jenis lain, buat undangan baru.
4. Widget mendeklarasikan `eventTypes?` (kosong = semua jenis).
5. Template dan preset theme tetap agnostik; registry hanya memilih default per jenis.

## Implementasi
Empat bentuk detail (bukan satu schema per jenis):

| Bentuk | Jenis acara | Isi |
|---|---|---|
| `couple` | wedding, engagement | `{ groom, bride }` |
| `person` | birthday, aqiqah, khitanan, graduation | `{ person, age, institution }` |
| `host` | syukuran, reunion, other | `{ hostName, description }` |
| `organization` | corporate, seminar | `{ organizer, description, speakers[] }` |

- Pembaca tidak pernah menyentuh `details` langsung: `getInvitationDetails`, `getInvitationProfile`,
  `getDetailsBlockers`, `getInvitationHeadline`, `getDefaultSectionHeading`.
- Widget `couple` yang tersimpan menjadi widget **Profil** generik; `loveStory` hanya untuk wedding/engagement;
  `gift` hanya untuk perayaan personal.
- Form: pemilih jenis saat create, tag jenis read-only saat edit, `DetailsFields` per bentuk.
- Mock API: create menerima `type` (default wedding) + `details`; PATCH memvalidasi `details` terhadap jenis
  tersimpan dan menolak perubahan `type` (422).
- Belum: namespace variabel template per jenis (`celebrant.*`, `organizer.*`), rekomendasi template per jenis.

## Migrasi
Undangan lama: `type = "wedding"`, `details = couple`. `couple` menjadi **legacy read-only**. Body `couple`
pada undangan pernikahan diterima sebagai alias selama masa deprecation.

## Alternatif yang ditolak
Aplikasi/model terpisah per jenis (duplikasi semua fitur) · kolom opsional per jenis (model jarang yang terus
membengkak) · key/value bebas (tanpa validasi, form, variabel, aturan publish).

## Konsekuensi
Menambah jenis acara = entri registry + label untuk tamu + widget/rekomendasi opsional. Tanpa tabel atau route baru.
Backend menyimpan `details` sebagai JSON (mis. JSONB).
