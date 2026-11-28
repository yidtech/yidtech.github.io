# Domain model

<Badge type="tip" text="verified" /> · sumber: `contract.domain-model` v6

::: tip Tenancy
Setiap record milik owner membawa `workspaceId` (Invitation, Rsvp, Guest, Media, Order, CheckIn). API
mengisinya dari workspace request, **tidak pernah** dari body.
:::

## Workspace

```ts
interface Workspace {
  id: string; name: string
  kind: 'personal' | 'business'   // personal dibuat untuk setiap user
  ownerId: string
  role: 'owner' | 'admin' | 'editor' | 'usher' | 'client' // role peminta; saat ini hanya owner
  createdAt: string; updatedAt: string
}
```

## Invitation

```ts
type InvitationStatus = 'draft' | 'published' | 'archived'
type InvitationTimezone = 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura' // WIB / WITA / WIT

interface Invitation {
  id: string
  workspaceId: string             // tetap setelah dibuat
  slug: string                    // "/<slug>": 3–60 karakter, a-z0-9-, daftar reserved
  title: string
  status: InvitationStatus
  type?: EventTypeId              // ADR-0005; tetap setelah dibuat
  details?: EventDetails          // salah satu dari empat bentuk (ADR-0005)
  couple: { bride: InvitationPerson; groom: InvitationPerson } // LEGACY read-only
  themeId: string                 // ADR-0004
  themeOverrides: ThemeOverrides
  templateId: string              // "classic" | "split"
  widgets?: WidgetInstance[]
  sections: InvitationSection[]   // LEGACY read-only
  events: InvitationEvent[]       // sesi
  timezone: InvitationTimezone
  createdAt: string; updatedAt: string
  publishedAt: string | null; archivedAt: string | null
}

interface InvitationEvent {
  id: string; name: string        // "Akad Nikah", "Resepsi"
  date: string                    // "YYYY-MM-DD" di timezone undangan
  startTime: string; endTime: string | null // "HH:mm"; null = sampai selesai
  venueName: string; address: string; mapsUrl: string | null
}
```

Selalu baca data acara lewat `getInvitationDetails` / `getInvitationProfile` (`src/utils/event-types`), jangan `couple`/`details` langsung.

### Siklus hidup

```
            publish                 archive
   draft ───────────▶ published ───────────▶ archived
     ▲  ◀─────────────    │                     │
     │     unpublish      └──── archive ────────┤
     └──────────────────── restore ─────────────┘
```

Publish butuh profil lengkap (nama sesuai jenis acara) dan minimal satu sesi lengkap (`getPublishBlockers`).
Undangan published tidak bisa dihapus. Aturan ada di `invitation.rules.ts` dan dipakai bersama oleh UI dan mock.

## RSVP

```ts
interface Rsvp {
  id: string; workspaceId: string; invitationId: string
  guestId: string | null          // tamu terdaftar via link personal; null = anonim
  name: string; attending: boolean; maybe?: boolean
  guests: number                  // 0 bila tidak hadir
  message: string; createdAt: string; updatedAt?: string
}
```

## Tamu & check-in

```ts
interface Guest {
  id: string; workspaceId: string; invitationId: string
  fullname: string; description: string; phone_number: string; group_name: string
  pax: number                     // 1–10; membatasi RSVP personal
  token: string                   // "gt_" + 32 hex, opaque, bisa dirotasi
  source: 'list' | 'walk_in'
  createdAt: string; updatedAt: string
}

interface PublicGuest { token: string; name: string; pax: number
  rsvp: { attending: boolean; guests: number; message: string } | null; checkinEnabled: boolean }

interface CheckIn { id: string; workspaceId: string; invitationId: string; eventId: string; guestId: string
  arrivedPax: number; souvenirAt: string | null; note: string
  clientId: string; deviceId: string; checkedInAt: string } // clientId = idempotency key perangkat
```

## Billing (uang = integer rupiah)

```ts
type Entitlements = Partial<Record<EntitlementKey, boolean | number>> // -1 = unlimited

interface Plan { id: string; name: string; kind: 'free' | 'one_off' | 'subscription' | 'credit_pack'
  priceIdr: number; entitlements: Entitlements }

interface InvitationUpgrade { id: string; workspaceId: string; invitationId: string; planId: string
  source: 'purchase' | 'voucher' | 'admin'; activeUntil: string; createdAt: string }

interface Order { id: string; workspaceId: string; planId: string; planName: string
  invitationId: string; invitationTitle: string
  priceIdr: number; discountIdr: number; amountIdr: number; voucherCode: string | null
  status: 'pending' | 'paid' | 'failed' | 'expired'
  gateway: 'mock' | 'midtrans' | 'xendit'; paymentUrl: string
  expiresAt: string; paidAt: string | null; createdAt: string }
```

## Proposal

- `Guest` target: `name`, `nickname`, `salutation`, `phone` (ternormalisasi), `group`, `notes`, `sharedAt`, `shareCount`.
- `MessageTemplate { id, ownerId | null, name, channel: "whatsapp", body, isDefault }`.
- Lihat juga model proposal di [Workspace](/features/workspaces-teams), [Billing](/features/plans-billing) dan [Check-in](/features/event-checkin).
