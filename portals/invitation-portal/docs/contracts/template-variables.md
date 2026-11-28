# Variabel template

<Badge type="warning" text="proposed" /> · sumber: `contract.template-variables` (JSON) · sintaks: [ADR-0002](/adr/0002-template-variable-syntax)

`knowledge/contracts/template-variables.json` adalah **satu-satunya sumber kebenaran** variabel template.
Web app, backend dan MCP harus memakai daftar yang sama — tambahkan variabel di sana dulu.

## Sintaks

```
[namespace.key]              nilai atau string kosong
[namespace.key|fallback]     fallback bila nilai kosong
\[namespace.key]             ditampilkan literal
```

Regex: `\[([a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+)(?:\|([^\]\n]*))?\]` · Batas pesan WhatsApp: 4096 karakter.

## Namespace

### `user` — penerima undangan (tamu)

| Variabel | Tipe | Wajib | Contoh |
|---|---|---|---|
| `user.name` | string | ✓ | Budi (fallback ke fullname) |
| `user.fullname` | string | ✓ | Budi Santoso |
| `user.nickname` | string | | Bud |
| `user.salutation` | string | | Bapak |
| `user.group` | string | | Keluarga |
| `user.pax` | number | | 2 |
| `user.phone` | string | | 6281234567890 — *hanya konten, tidak boleh di WhatsApp* |

### `host` — pemilik / pengirim

| Variabel | Wajib | Contoh |
|---|---|---|
| `host.name` | ✓ | Keluarga Besar Santoso |
| `host.phone` | | 6289876543210 |

### `event` — sesi utama

| Variabel | Wajib | Contoh |
|---|---|---|
| `event.title` | ✓ | Pernikahan Rina & Dimas |
| `event.date` | ✓ | Sabtu, 12 Desember 2026 |
| `event.time` | | 10.00 - 13.00 WIB |
| `event.venue` | | Gedung Serbaguna Melati |
| `event.address` | | Jl. Melati No. 10, Bandung |
| `event.maps_url` | | https://maps.app.goo.gl/xxxx |

### `couple` — khusus pernikahan

`couple.groom_name`, `couple.bride_name`, `couple.groom_fullname`, `couple.bride_fullname`.

### `invitation` — link & metadata

| Variabel | Wajib | Keterangan |
|---|---|---|
| `invitation.url` | ✓ | Link personal untuk tamu ini |
| `invitation.rsvp_url` | | Link RSVP langsung |
| `invitation.title` | ✓ | Judul undangan |

## Template default

::: details `wa.wedding.formal` — Pernikahan, formal
```
Assalamu'alaikum Warahmatullahi Wabarakatuh

Kepada Yth.
*[user.salutation|Bapak/Ibu/Saudara/i] [user.fullname]*

Tanpa mengurangi rasa hormat, perkenankan kami mengundang [user.salutation|Bapak/Ibu/Saudara/i]
untuk menghadiri acara *[event.title]* yang akan diselenggarakan pada:

📅 [event.date]
⏰ [event.time|Waktu menyusul]
📍 [event.venue|Lokasi menyusul]

Informasi lengkap dan konfirmasi kehadiran:
[invitation.url]

Merupakan suatu kebahagiaan bagi kami apabila [user.salutation|Bapak/Ibu/Saudara/i] berkenan hadir.

Wassalamu'alaikum Warahmatullahi Wabarakatuh

Kami yang berbahagia,
*[host.name]*
```
:::

::: details `wa.casual` — Santai
```
Halo [user.name]! 👋

Kamu diundang ke *[event.title]* tanggal [event.date] ya.
Detailnya di sini: [invitation.url]

Ditunggu kehadirannya! 🙏
— [host.name]
```
:::

## Rencana

Namespace per jenis acara (`celebrant.*`, `organizer.*`) akan ditambahkan di registry, bukan di kode
([ADR-0005](/adr/0005-event-types)).
